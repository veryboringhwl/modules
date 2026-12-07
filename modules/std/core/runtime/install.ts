import { getInternal } from "/hooks/internal.ts";
import { reportError } from "/hooks/runtime/report.js";

import { deferStd } from "../scope.ts";
import { emitModuleDefined } from "./events.ts";
import { wrapFactories } from "./factory.ts";
import { clearModuleRequire, setModuleRequire } from "./instance.ts";

import type { ModuleMap, ModuleRequire } from "./types.ts";

const CHUNK_GLOBAL = "rspackChunk";
const PATCHED_PUSH = Symbol("std.chunk.push");

interface ChunkEntry {
  0: unknown;
  1: ModuleMap | undefined;
}

interface ChunkGlobal {
  readonly length: number;
  readonly [index: number]: ChunkEntry;
  [Symbol.iterator](): IterableIterator<ChunkEntry>;
  push: (entry: ChunkEntry) => unknown;
}

function installChunk(entry: ChunkEntry | undefined): void {
  const modules = entry?.[1];
  if (!modules || typeof modules !== "object") {
    return;
  }

  for (const [id, factory] of wrapFactories(modules)) {
    emitModuleDefined(id, factory);
  }
}

function patchChunkPush(chunk: ChunkGlobal): void {
  const descriptor = Object.getOwnPropertyDescriptor(chunk, "push");
  if (descriptor?.get && (descriptor.get as { [PATCHED_PUSH]?: boolean })[PATCHED_PUSH]) {
    return;
  }

  let current = chunk.push;
  if (typeof current !== "function") {
    throw new Error("[std:runtime] rspack chunk global has no push function");
  }

  const append = current.bind(chunk);

  const handle = function (this: unknown, entry: ChunkEntry): unknown {
    installChunk(entry);
    return current.apply(this, arguments as unknown as [ChunkEntry]);
  };

  (handle as { [PATCHED_PUSH]?: boolean })[PATCHED_PUSH] = true;
  handle.toString = () => Function.prototype.toString.call(current);
  Object.defineProperty(handle, "bind", {
    value: (thisArg: unknown) => append.bind(thisArg)
  });

  Object.defineProperty(chunk, "push", {
    configurable: true,
    get: () => handle,
    set: (next: ChunkGlobal["push"]) => {
      if (typeof next !== "function") {
        throw new TypeError("[std:runtime] rspack chunk push must be a function");
      }
      current = next;
    }
  });
}

function installChunkGlobal(name: string, initial: ChunkGlobal | undefined): void {
  let current: ChunkGlobal | undefined = initial;

  if (initial) {
    patchChunkPush(initial);
    for (const entry of initial) {
      installChunk(entry);
    }
  }

  Object.defineProperty(globalThis, name, {
    configurable: true,
    get: () => current,
    set: (value: ChunkGlobal) => {
      current = value;

      if (!value || typeof value !== "object") {
        reportError(
          `chunk global '${name}'`,
          new Error("assigned a non-array value"),
          `runtime:${name}`
        );
        return;
      }

      patchChunkPush(value);
      for (const entry of value) {
        installChunk(entry);
      }
    }
  });
}

function captureModuleMap(require: ModuleRequire, modules: ModuleMap): void {
  Object.defineProperty(require, "m", {
    configurable: true,
    enumerable: true,
    writable: true,
    value: modules
  });

  Object.defineProperty(require, "p", {
    configurable: true,
    set(this: ModuleRequire, bundlePath: string) {
      Object.defineProperty(this, "p", {
        configurable: true,
        enumerable: true,
        writable: true,
        value: bundlePath
      });

      setModuleRequire(this);
    }
  });

  if (typeof require.p === "string") {
    setModuleRequire(require);
  }
}

function installModuleMapCapture(): () => void {
  const previous = Object.getOwnPropertyDescriptor(Function.prototype, "m");
  if (previous?.set) {
    throw new Error("[std:runtime] Function.prototype.m is already instrumented");
  }

  Object.defineProperty(Function.prototype, "m", {
    configurable: true,
    set(this: ModuleRequire, modules: ModuleMap) {
      captureModuleMap(this, modules);
    }
  });

  return () => {
    if (previous) {
      Object.defineProperty(Function.prototype, "m", previous);
    } else {
      Reflect.deleteProperty(Function.prototype, "m");
    }
  };
}

function installSetterCapture(): () => void {
  const restoreModuleMap = installModuleMapCapture();
  const previousChunk = Object.getOwnPropertyDescriptor(globalThis, CHUNK_GLOBAL);
  installChunkGlobal(
    CHUNK_GLOBAL,
    (globalThis as unknown as Record<string, ChunkGlobal | undefined>)[CHUNK_GLOBAL]
  );

  return () => {
    restoreModuleMap();

    if (previousChunk) {
      Object.defineProperty(globalThis, CHUNK_GLOBAL, previousChunk);
    } else {
      Reflect.deleteProperty(globalThis, CHUNK_GLOBAL);
    }

    clearModuleRequire();
    getInternal().__webpackRequire = undefined;
  };
}

deferStd(installSetterCapture());
