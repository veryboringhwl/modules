import { matchesExportSource } from "./match.ts";
import { getExecutedModules, getExecutedVersion, onModuleExecuted } from "./runtime/index.ts";

import type { Disposer } from "./late.ts";
import type { AnyMatch, ExportFilter } from "./match.ts";
import type { ModuleId } from "./runtime/types.ts";

interface CacheEntry<T> {
  version: number;
  value: T;
}

const valueCache = new WeakMap<ExportFilter, CacheEntry<any>>();
const listCache = new WeakMap<ExportFilter, CacheEntry<any[]>>();

function shouldIgnoreValue(value: any): boolean {
  if (value === undefined || value === null) {
    return true;
  }

  if (
    typeof window !== "undefined" &&
    (value === window || value === document || value === document.documentElement)
  ) {
    return true;
  }

  return value?.[Symbol.toStringTag] === "DOMTokenList";
}

export function findMatchingValues(exports: any, filter: ExportFilter): any[] {
  if (shouldIgnoreValue(exports)) {
    return [];
  }

  const matches: any[] = [];
  if (filter(exports)) {
    matches.push(exports);
  }

  if (exports && typeof exports === "object") {
    for (const value of Object.values(exports)) {
      if (!shouldIgnoreValue(value) && filter(value)) {
        matches.push(value);
      }
    }
  }

  return matches;
}

export function findMatchingValue(exports: any, filter: ExportFilter): any | undefined {
  if (!shouldIgnoreValue(exports) && filter(exports)) {
    return exports;
  }

  if (!exports || typeof exports !== "object") {
    return undefined;
  }

  for (const value of Object.values(exports)) {
    if (!shouldIgnoreValue(value) && filter(value)) {
      return value;
    }
  }

  return undefined;
}

export function exportNow<T = any>(filter: ExportFilter): T | undefined {
  const version = getExecutedVersion();
  const cached = valueCache.get(filter);

  if (cached && cached.version === version) {
    return cached.value as T | undefined;
  }

  for (const [, exports] of getExecutedModules()) {
    const value = findMatchingValue(exports, filter);
    if (value !== undefined) {
      valueCache.set(filter, { version, value });
      return value as T;
    }
  }

  valueCache.set(filter, { version, value: undefined });
  return undefined;
}

export function exportsNow<T = any>(filter: ExportFilter): T[] {
  const version = getExecutedVersion();
  const cached = listCache.get(filter);

  if (cached && cached.version === version) {
    return cached.value as T[];
  }

  const matches: T[] = [];
  for (const [, exports] of getExecutedModules()) {
    matches.push(...(findMatchingValues(exports, filter) as T[]));
  }

  listCache.set(filter, { version, value: matches });
  return matches;
}

export interface OnExportOptions {
  all?: boolean;

  signal?: AbortSignal;
}

export function onExport(
  filter: ExportFilter,
  listener: (value: any, id: ModuleId) => void,
  options: OnExportOptions = {}
): Disposer {
  if (options.signal?.aborted) {
    return () => {};
  }

  let active = true;
  const holder: { off?: Disposer } = {};

  const stop = () => {
    if (!active) {
      return;
    }
    active = false;
    holder.off?.();
    options.signal?.removeEventListener("abort", stop);
  };

  const unsubscribe = onModuleExecuted((id, exports) => {
    if (!active) {
      return;
    }

    for (const value of findMatchingValues(exports, filter)) {
      listener(value, id);
      if (options.all !== true) {
        stop();
        return;
      }
    }
  });

  holder.off = unsubscribe;
  options.signal?.addEventListener("abort", stop, { once: true });
  if (!active) {
    unsubscribe();
    options.signal?.removeEventListener("abort", stop);
  }

  return stop;
}

export const selectFirst = (exports: any): any => Object.values(exports)[0];

export const selectFunction = (exports: any): any =>
  Object.values(exports).find((value) => typeof value === "function");

export const selectComponent = (exports: any): any =>
  Object.values(exports).find(
    (value) => value && typeof value === "object" && Object.hasOwn(value, "$$typeof")
  );

export const selectAny = (exports: any): any =>
  Object.values(exports).find(
    (value) => typeof value === "function" || (value !== null && typeof value === "object")
  );

export const selectWhere =
  (filter: ExportFilter) =>
  (exports: any): any =>
    Object.values(exports).find(filter);

export const selectSource =
  (match: AnyMatch) =>
  (exports: any): any =>
    Object.values(exports).find((value) => matchesExportSource(value, match));
