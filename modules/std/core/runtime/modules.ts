import { sourceOf } from "../match.ts";
import { getExecutedExports, isModuleStarted } from "./events.ts";
import { getModuleRequire } from "./instance.ts";

import type { ModuleFactory, ModuleId } from "./types.ts";

export interface ModuleEntry {
  id: ModuleId;
  factory: ModuleFactory;
}

export interface ModuleSourceMatch extends ModuleEntry {
  source: string;
}

export function getModuleFactory(id: ModuleId): ModuleFactory | undefined {
  const factory = getModuleRequire()?.m?.[String(id)];
  return typeof factory === "function" ? factory : undefined;
}

export function forEachModuleFactory(
  callback: (id: ModuleId, factory: ModuleFactory) => void
): void {
  const require = getModuleRequire();
  if (!require) {
    return;
  }

  for (const [id, factory] of Object.entries(require.m)) {
    if (typeof factory !== "function") {
      continue;
    }

    callback(id, factory);
  }
}

export function getModuleSource(id: ModuleId): string | undefined {
  const factory = getModuleFactory(id);
  return factory ? sourceOf(factory) : undefined;
}

export function findModulesBySource(needle: string): ModuleEntry[] {
  const entries: ModuleEntry[] = [];

  forEachModuleFactory((id, factory) => {
    if (sourceOf(factory).includes(needle)) {
      entries.push({ id, factory });
    }
  });

  return entries;
}

export function findModuleBySource(needle: string): {
  entry: ModuleEntry | undefined;
  count: number;
} {
  const entries = findModulesBySource(needle);
  return { entry: entries[0], count: entries.length };
}

export function findModuleIdsBySource(needle: string): ModuleId[] {
  return findModulesBySource(needle).map((entry) => entry.id);
}

export function isModuleCached(id: ModuleId): boolean {
  return isModuleStarted(id);
}

export function requireModule<T = unknown>(id: ModuleId): T {
  const require = getModuleRequire();
  if (!require) {
    throw new Error("[std:runtime] module runtime unavailable");
  }

  return require(id) as T;
}

export function getModuleExports<T = unknown>(id: ModuleId): T | undefined {
  return getExecutedExports<T>(id);
}
