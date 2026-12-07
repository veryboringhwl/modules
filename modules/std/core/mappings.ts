import { deleteHealth, deleteIssues, updateHealth } from "/hooks/health.js";
import { reportError } from "/hooks/runtime/report.js";
import { ScopeAbortError, SYSTEM_SCOPE } from "/hooks/runtime/scope.js";

import { findMatchingValue } from "./export.ts";
import { matchesSource } from "./match.ts";
import { needleFor } from "./needle.ts";
import { getExecutedModules, onModuleExecuted } from "./runtime/index.ts";
import { forEachModuleFactory, getModuleFactory, getModuleSource } from "./runtime/modules.ts";

import type { AnyMatch, ExportFilter, ModuleMatcher } from "./match.ts";
import type { ModuleFactory, ModuleId } from "./runtime/types.ts";
import type { ModuleScope } from "/hooks/runtime/scope.js";

export interface ModuleMapping<T> {
  name: string;

  needle?: string;

  required?: boolean;

  match?: AnyMatch;

  matcher?: ModuleMatcher;

  select(exports: any): T;
}

export interface ExportMapping<T> {
  name: string;

  needle?: string;

  required?: boolean;

  export: ExportFilter;

  select?(value: any): T;
}

export type MappingDefinition<T> = ModuleMapping<T> | ExportMapping<T>;

export interface MappingOptions {
  signal?: AbortSignal;
}

export interface MappingReport {
  name: string;
  status: "dormant" | "pending" | "resolved" | "error";
  owner: string;
  required: boolean;
  detail?: string;
}

export interface MappingRegistry {}

interface Waiter<T> {
  resolve(value: T): void;
  reject(error: unknown): void;
  cleanup?: () => void;
}

const definitions = new Map<string, MappingDefinition<any>>();

const dormant = new Map<string, MappingDefinition<any>>();
const owners = new Map<string, string>();
const resolved = new Map<string, { value: unknown; owner: string; required: boolean }>();
const waiters = new Map<string, Array<Waiter<any>>>();
const errors = new Map<string, string>();
const boundScopes = new WeakSet<ModuleScope>();
let listenerInstalled = false;
let listenerDisposer: (() => void) | undefined;

function healthId(name: string): string {
  return "mapping:" + name;
}

function installListener(): void {
  if (listenerInstalled) {
    return;
  }

  listenerInstalled = true;
  listenerDisposer = onModuleExecuted((id, exports) => {
    resolveFromModule(id, exports);
  });
}

function stopListenerIfIdle(): void {
  if (definitions.size > 0) {
    return;
  }

  listenerDisposer?.();
  listenerDisposer = undefined;
  listenerInstalled = false;
}

function releaseWaiters(name: string): Array<Waiter<any>> {
  const pending = waiters.get(name);
  if (!pending) {
    return [];
  }

  waiters.delete(name);
  for (const waiter of pending) {
    waiter.cleanup?.();
  }

  return pending;
}

function settle<T>(name: string, value: T, detail: string): void {
  if (resolved.has(name)) {
    return;
  }

  const owner = owners.get(name) ?? "system";
  const required = definitions.get(name)?.required === true;
  resolved.set(name, { value, owner, required });
  definitions.delete(name);
  dormant.delete(name);
  owners.delete(name);
  errors.delete(name);

  updateHealth(healthId(name), {
    kind: "mapping",
    name,
    status: "ok",
    matches: 1,
    changes: 1,
    detail
  });

  for (const waiter of releaseWaiters(name)) {
    waiter.resolve(value);
  }

  stopListenerIfIdle();
}

function fail(name: string, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  errors.set(name, message);

  updateHealth(healthId(name), {
    kind: "mapping",
    name,
    status: "error",
    matches: 1,
    errors: 1,
    lastError: error,
    detail: message
  });

  for (const waiter of releaseWaiters(name)) {
    waiter.reject(error);
  }
}

function tryResolve<T>(
  definition: MappingDefinition<T>,
  id: ModuleId,
  exports: any,
  readSource: () => string
): T | undefined {
  try {
    if (definition.needle !== undefined && !readSource().includes(definition.needle)) {
      return undefined;
    }

    if (!("export" in definition)) {
      const factory = getModuleFactory(id);
      if (!factory) {
        return undefined;
      }

      if (definition.matcher) {
        if (!definition.matcher(id, factory)) {
          return undefined;
        }
      } else if (definition.match) {
        if (!matchesSource(readSource(), definition.match)) {
          return undefined;
        }
      } else {
        return undefined;
      }

      return definition.select(exports);
    }

    const value = findMatchingValue(exports, definition.export);
    if (value === undefined) {
      return undefined;
    }

    return definition.select ? definition.select(value) : (value as T);
  } catch (error) {
    fail(definition.name, error);
    reportError(
      "mapping '" + definition.name + "' on module " + String(id),
      error,
      healthId(definition.name)
    );
    return undefined;
  }
}

function resolveFromModule(id: ModuleId, exports: any): void {
  if (definitions.size === 0) {
    return;
  }

  let source: string | undefined;
  const readSource = (): string => (source ??= getModuleSource(id) ?? "");

  for (const definition of [...definitions.values()]) {
    const value = tryResolve(definition, id, exports, readSource);
    if (value !== undefined) {
      settle(definition.name, value, "module " + String(id));
    }
  }
}

function scanExecuted(): void {
  for (const [id, exports] of getExecutedModules()) {
    resolveFromModule(id, exports);
    if (definitions.size === 0) {
      return;
    }
  }
}

let scanScheduled = false;

function scheduleScan(): void {
  if (scanScheduled) {
    return;
  }

  scanScheduled = true;
  queueMicrotask(() => {
    scanScheduled = false;
    scanExecuted();
  });
}

function bindScope(scope: ModuleScope): void {
  if (scope === SYSTEM_SCOPE || boundScopes.has(scope)) {
    return;
  }

  boundScopes.add(scope);
  scope.onDispose(() => {
    const disposed = disposeMappings(scope.id);
    if (disposed > 0) {
      updateHealth("mapping:dispose:" + scope.id, {
        kind: "mapping",
        name: "dispose:" + scope.id,
        status: "ok",
        detail: disposed + " mappings disposed",
        replace: true
      });
    }
  });
}

export function defineMapping<T>(
  definition: MappingDefinition<T>,
  scope: ModuleScope,
  activate = true
): void {
  const settled = resolved.get(definition.name);
  if (settled) {
    if (settled.owner !== scope.id) {
      throw new Error(
        "mapping '" +
          definition.name +
          "' is already resolved by '" +
          settled.owner +
          "'; '" +
          scope.id +
          "' cannot redefine it"
      );
    }

    updateHealth(healthId(definition.name), {
      kind: "mapping",
      name: definition.name,
      status: "ok",
      detail: "already resolved"
    });
    return;
  }

  const existingOwner = owners.get(definition.name);
  if (existingOwner !== undefined && existingOwner !== scope.id) {
    throw new Error(
      "mapping '" +
        definition.name +
        "' is already owned by '" +
        existingOwner +
        "'; '" +
        scope.id +
        "' cannot redefine it"
    );
  }

  bindScope(scope);
  owners.set(definition.name, scope.id);
  errors.delete(definition.name);

  if (!activate) {
    dormant.set(definition.name, definition);
    return;
  }

  activateMapping(definition.name, definition);
}

function activateMapping(name: string, registered?: MappingDefinition<any>): void {
  if (resolved.has(name) || (definitions.has(name) && registered === undefined)) {
    return;
  }

  const definition = registered ?? dormant.get(name);
  if (!definition) {
    return;
  }

  dormant.delete(name);
  definitions.set(name, definition);

  updateHealth(healthId(name), {
    kind: "mapping",
    name,
    status: "pending",
    detail: ("export" in definition ? "export" : "module") + " owner=" + owners.get(name)
  });

  installListener();
  scheduleScan();
}

export function mappingNow<T = unknown>(name: string): T | undefined {
  return resolved.get(name)?.value as T | undefined;
}

export function disposeMappings(owner: string): number {
  let disposed = 0;

  for (const [name, entry] of resolved) {
    if (entry.owner !== owner) {
      continue;
    }

    resolved.delete(name);
    disposed++;
    deleteHealth(healthId(name));
    deleteIssues(healthId(name));
  }

  for (const name of dormant.keys()) {
    if (owners.get(name) !== owner) {
      continue;
    }

    dormant.delete(name);
    owners.delete(name);
    errors.delete(name);
    disposed++;
  }

  for (const name of definitions.keys()) {
    if (owners.get(name) !== owner) {
      continue;
    }

    definitions.delete(name);
    owners.delete(name);
    errors.delete(name);
    if (resolved.get(name)?.owner === owner) {
      resolved.delete(name);
    }
    disposed++;

    const error = new Error("mapping '" + name + "' was disposed with module '" + owner + "'");
    for (const waiter of releaseWaiters(name)) {
      waiter.reject(error);
    }

    deleteHealth(healthId(name));
    deleteIssues(healthId(name));
  }

  stopListenerIfIdle();

  return disposed;
}

export function getMappingReport(): MappingReport[] {
  const names = new Set([
    ...definitions.keys(),
    ...dormant.keys(),
    ...resolved.keys(),
    ...errors.keys()
  ]);

  return [...names].sort().map((name) => {
    const resolvedEntry = resolved.get(name);
    if (resolvedEntry) {
      return {
        name,
        status: "resolved",
        owner: resolvedEntry.owner,
        required: resolvedEntry.required,
        detail: "resolved"
      };
    }

    const definition = definitions.get(name) ?? dormant.get(name);
    const owner = owners.get(name) ?? "unknown";
    const required = definition?.required === true;

    if (errors.has(name)) {
      return {
        name,
        status: "error",
        owner,
        required,
        detail: errors.get(name) ?? "error"
      };
    }

    if (dormant.has(name)) {
      return {
        name,
        status: "dormant",
        owner,
        required,
        detail: "registered; not requested yet"
      };
    }

    return {
      name,
      status: "pending",
      owner,
      required,
      detail: "waiting for Spotify to execute a matching module"
    };
  });
}

function matchesFactory(
  definition: ModuleMapping<any>,
  id: ModuleId,
  factory: ModuleFactory,
  source: () => string
): boolean {
  if (definition.needle !== undefined && !source().includes(definition.needle)) {
    return false;
  }

  if (definition.matcher) {
    return definition.matcher(id, factory);
  }

  return definition.match !== undefined && matchesSource(source(), definition.match);
}

export function getMappingCandidates(name: string): ModuleId[] {
  const definition = definitions.get(name);
  if (!definition || "export" in definition) {
    return [];
  }

  const candidates: ModuleId[] = [];
  forEachModuleFactory((id, factory) => {
    try {
      if (matchesFactory(definition, id, factory, () => getModuleSource(id) ?? "")) {
        candidates.push(id);
      }
    } catch (error) {
      reportError(
        `mapping '${name}' candidate scan on module ${String(id)}`,
        error,
        "diagnose:" + name
      );
    }
  });

  return candidates;
}

export function getMappingCandidateMap(): Map<string, ModuleId[]> {
  const pending = [...definitions.entries()];
  const candidates = new Map<string, ModuleId[]>(pending.map(([name]) => [name, []]));

  if (pending.length === 0) {
    return candidates;
  }

  const moduleMappings = pending.filter(
    (entry): entry is [string, ModuleMapping<any>] => !("export" in entry[1])
  );
  const exportMappings = pending.filter(
    (entry): entry is [string, ExportMapping<any>] => "export" in entry[1]
  );

  if (moduleMappings.length > 0) {
    forEachModuleFactory((id, factory) => {
      let source: string | undefined;
      const readSource = (): string => (source ??= getModuleSource(id) ?? "");

      for (const [name, definition] of moduleMappings) {
        try {
          if (matchesFactory(definition, id, factory, readSource)) {
            candidates.get(name)?.push(id);
          }
        } catch (error) {
          reportError(
            `mapping '${name}' candidate scan on module ${String(id)}`,
            error,
            "diagnose:" + name
          );
        }
      }
    });
  }

  if (exportMappings.length > 0) {
    for (const [id, exports] of getExecutedModules()) {
      for (const [name, definition] of exportMappings) {
        try {
          if (findMatchingValue(exports, definition.export) !== undefined) {
            candidates.get(name)?.push(id);
          }
        } catch (error) {
          reportError(
            `mapping '${name}' candidate scan on module ${String(id)}`,
            error,
            "diagnose:" + name
          );
        }
      }
    }
  }

  return candidates;
}
export function whenMapping<K extends keyof MappingRegistry>(
  name: K,
  options?: MappingOptions
): Promise<MappingRegistry[K]>;
export function whenMapping<T = unknown>(name: string, options?: MappingOptions): Promise<T>;
export function whenMapping(name: string, options?: MappingOptions): Promise<unknown> {
  const signal = options?.signal;

  if (signal?.aborted) {
    return Promise.reject(abortReason(signal));
  }

  const resolvedEntry = resolved.get(name);
  if (resolvedEntry) {
    return Promise.resolve(resolvedEntry.value);
  }

  if (dormant.has(name)) {
    activateMapping(name);
  }

  const failure = errors.get(name);
  if (failure !== undefined) {
    return Promise.reject(new Error("[std:mappings] mapping '" + name + "' failed: " + failure));
  }

  if (!definitions.has(name)) {
    const owner = owners.get(name);
    return Promise.reject(
      new Error(
        "[std:mappings] unknown mapping: " +
          name +
          (owner === undefined ? "" : " (owned by " + owner + ")")
      )
    );
  }

  return new Promise((resolve, reject) => {
    const pending = waiters.get(name) ?? [];
    waiters.set(name, pending);

    const waiter: Waiter<unknown> = { resolve, reject };

    if (signal) {
      const onAbort = () => {
        removeWaiter(name, waiter);
        reject(abortReason(signal));
      };

      signal.addEventListener("abort", onAbort, { once: true });
      waiter.cleanup = () => signal.removeEventListener("abort", onAbort);
    }

    pending.push(waiter);

    const late = resolved.get(name);
    if (late) {
      removeWaiter(name, waiter);
      resolve(late.value);
    }
  });
}

export interface MappingEntryOptions {
  needle?: string;

  required?: boolean;
}

export interface MappingHandle<T> {
  readonly name: string;
  get(): Promise<T>;
  now(): T | undefined;
}

export interface Mappings {
  export<T = any>(
    name: string,
    filter: ExportFilter,
    select?: (value: any) => T,
    options?: MappingEntryOptions
  ): Promise<T>;
  module<T = any>(
    name: string,
    query: AnyMatch | ModuleMatcher,
    select: (exports: any) => T,
    options?: MappingEntryOptions
  ): Promise<T>;

  deferExport<T = any>(
    name: string,
    filter: ExportFilter,
    select?: (value: any) => T,
    options?: MappingEntryOptions
  ): MappingHandle<T>;

  deferModule<T = any>(
    name: string,
    query: AnyMatch | ModuleMatcher,
    select: (exports: any) => T,
    options?: MappingEntryOptions
  ): MappingHandle<T>;
  onExport<T = any>(name: string, filter: ExportFilter, listener: (value: T) => void): void;
}

export function createMappings(scope: ModuleScope): Mappings {
  function optionsOf(options: MappingEntryOptions | undefined): MappingEntryOptions {
    return {
      ...(options?.needle === undefined ? {} : { needle: options.needle }),
      ...(options?.required === undefined ? {} : { required: options.required })
    };
  }

  function exportDefinition<T>(
    name: string,
    filter: ExportFilter,
    select: (value: any) => T,
    options?: MappingEntryOptions
  ): ExportMapping<T> {
    return { name, export: filter, select, ...optionsOf(options) };
  }

  function moduleDefinition<T>(
    name: string,
    query: AnyMatch | ModuleMatcher,
    select: (exports: any) => T,
    options?: MappingEntryOptions
  ): ModuleMapping<T> {
    const needle = options?.needle ?? (typeof query === "function" ? undefined : needleFor(query));
    const base = {
      name,
      select,
      ...(needle === undefined ? {} : { needle }),
      ...(options?.required === undefined ? {} : { required: options.required })
    };

    return typeof query === "function" ? { ...base, matcher: query } : { ...base, match: query };
  }

  function define<T>(definition: MappingDefinition<T>): Promise<T> {
    defineMapping(definition, scope);
    return whenMapping<T>(definition.name, { signal: scope.signal });
  }

  function handle<T>(definition: MappingDefinition<T>): MappingHandle<T> {
    defineMapping(definition, scope, false);
    return {
      name: definition.name,
      get: () => whenMapping<T>(definition.name, { signal: scope.signal }),
      now: () => mappingNow<T>(definition.name)
    };
  }

  const api: Mappings = {
    export(name, filter, select = (value) => value as any, options) {
      return define(exportDefinition(name, filter, select, options));
    },
    module(name, query, select, options) {
      return define(moduleDefinition(name, query, select, options));
    },
    deferExport(name, filter, select = (value) => value as any, options) {
      return handle(exportDefinition(name, filter, select, options));
    },
    deferModule(name, query, select, options) {
      return handle(moduleDefinition(name, query, select, options));
    },
    onExport(name, filter, listener) {
      void api
        .export(name, filter)
        .then(listener)
        .catch((error: unknown) => {
          if (!(error instanceof ScopeAbortError)) {
            reportError(`mapping '${name}'`, error, `mapping:${name}`);
          }
        });
    }
  };

  return api;
}

function removeWaiter(name: string, waiter: Waiter<any>): void {
  const pending = waiters.get(name);
  if (!pending) {
    return;
  }

  const index = pending.indexOf(waiter);
  if (index !== -1) {
    pending.splice(index, 1);
  }
  if (pending.length === 0) {
    waiters.delete(name);
  }

  waiter.cleanup?.();
}

function abortReason(signal: AbortSignal): unknown {
  return signal.reason ?? new Error("[std:mappings] aborted");
}
