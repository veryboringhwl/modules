import type { ModuleFactory, ModuleId } from "./types.ts";

type ExecutedListener = (id: ModuleId, exports: any) => void;
type DefinedListener = (id: ModuleId, factory: ModuleFactory) => void;

const executedExports = new Map<string, any>();
const startedModules = new Set<string>();
const executedListeners = new Set<ExecutedListener>();
const definedListeners = new Set<DefinedListener>();
let executedVersion = 0;
let entryModuleId: string | undefined;
let depth = 0;

export function markModuleStart(id: ModuleId): void {
  const key = String(id);
  startedModules.add(key);

  if (depth === 0 && entryModuleId === undefined) {
    entryModuleId = key;
  }

  depth++;
}

export function markModuleEnd(): void {
  depth--;
}

export function getEntryModuleId(): string | undefined {
  return entryModuleId;
}

export function getExecutedExports<T = unknown>(id: ModuleId): T | undefined {
  return executedExports.get(String(id)) as T | undefined;
}

export function isModuleStarted(id: ModuleId): boolean {
  return startedModules.has(String(id));
}

export function* getExecutedModules(): Generator<[string, any]> {
  yield* executedExports;
}

export function getExecutedVersion(): number {
  return executedVersion;
}

export function isModuleExecuted(id: ModuleId): boolean {
  return executedExports.has(String(id));
}

export function emitModuleExecuted(id: ModuleId, exports: any): void {
  executedExports.set(String(id), exports);
  executedVersion++;

  for (const listener of executedListeners) {
    try {
      listener(id, exports);
    } catch (error) {
      console.warn("[std:runtime] executed listener error", String(id), error);
    }
  }
}

export function onModuleExecuted(listener: ExecutedListener): () => void {
  for (const [id, exports] of getExecutedModules()) {
    listener(id, exports);
  }

  executedListeners.add(listener);
  return () => {
    executedListeners.delete(listener);
  };
}

export function emitModuleDefined(id: ModuleId, factory: ModuleFactory): void {
  for (const listener of definedListeners) {
    try {
      listener(id, factory);
    } catch (error) {
      console.warn("[std:runtime] defined listener error", String(id), error);
    }
  }
}

export function onModuleDefined(listener: DefinedListener): () => void {
  definedListeners.add(listener);
  return () => {
    definedListeners.delete(listener);
  };
}
