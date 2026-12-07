import { getEntryModuleId } from "./events.ts";
import { getModuleRequire } from "./instance.ts";

import type { ModuleId } from "./types.ts";

let chunkNames: Record<string, string> | undefined;

function loadChunkNames(): Record<string, string> {
  if (chunkNames) {
    return chunkNames;
  }

  const resolve = getModuleRequire()?.u;
  const names: Record<string, string> = {};

  if (typeof resolve === "function") {
    for (const match of Function.prototype.toString.call(resolve).matchAll(/(\d+):"([^"]+)"/g)) {
      names[match[1]!] = match[2]!;
    }
  }

  chunkNames = names;
  return names;
}

export function findChunkId(name: string): string | undefined {
  for (const [id, chunkName] of Object.entries(loadChunkNames())) {
    if (chunkName === name) {
      return id;
    }
  }

  return undefined;
}

export function getChunkNames(): Readonly<Record<string, string>> {
  return { ...loadChunkNames() };
}

export function getChunkName(id: ModuleId): string | undefined {
  return loadChunkNames()[String(id)];
}

export function getChunkUrl(id: ModuleId): string | undefined {
  return getModuleRequire()?.u?.(id);
}

export function isChunkLoaded(id: ModuleId): boolean {
  return getModuleRequire()?.O?.j?.(id) === true;
}

export function getEntryId(): ModuleId | undefined {
  return getEntryModuleId();
}

export function getPublicPath(): string | undefined {
  return getModuleRequire()?.p;
}

export function getNonce(): string | undefined {
  return getModuleRequire()?.nc;
}

export async function loadChunkById(id: ModuleId): Promise<void> {
  const require = getModuleRequire();
  if (!require?.e) {
    throw new Error("[std:runtime] chunk loader unavailable");
  }

  await require.e(id);
}

export async function loadChunk(name: string): Promise<void> {
  const id = findChunkId(name);
  if (id === undefined) {
    throw new Error(`[std:runtime] chunk not found: ${name}`);
  }

  await loadChunkById(id);
}
