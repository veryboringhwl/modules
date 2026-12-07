import { updateHealth } from "/hooks/health.js";
import { getInternal } from "/hooks/internal.ts";
import { reportError } from "/hooks/runtime/report.js";

import { emitModuleDefined } from "./events.ts";
import { wrapFactories } from "./factory.ts";

import type { ModuleRequire } from "./types.ts";

export let moduleRequire: ModuleRequire | undefined;

const moduleRequireHooks: Array<(require: ModuleRequire) => void> = [];
const runtime = Promise.withResolvers<ModuleRequire>();
let runtimeSettled = false;

export const moduleRuntimeReady = runtime.promise;

export function getModuleRequire(): ModuleRequire | undefined {
  return moduleRequire ?? (getInternal().__webpackRequire as ModuleRequire | undefined);
}

export function onModuleRequireReady(hook: (require: ModuleRequire) => void): () => void {
  const current = getModuleRequire();
  if (current) {
    hook(current);
    return () => {};
  }

  moduleRequireHooks.push(hook);

  return () => {
    const index = moduleRequireHooks.indexOf(hook);
    if (index !== -1) {
      moduleRequireHooks.splice(index, 1);
    }
  };
}

function flushModuleRequireHooks(require: ModuleRequire): void {
  const hooks = moduleRequireHooks.splice(0, moduleRequireHooks.length);
  for (const hook of hooks) {
    try {
      hook(require);
    } catch (error) {
      reportError("module require subscriber", error, "runtime:subscriber");
    }
  }
}

function looksLikeMainRuntime(candidate: ModuleRequire): boolean {
  const bundlePath = candidate.p;
  return (
    typeof bundlePath === "string" &&
    (bundlePath.startsWith("/") || bundlePath.includes("spotifycdn"))
  );
}

function wrapDefinedFactories(require: ModuleRequire): number {
  const defined = wrapFactories(require.m);
  for (const [id, factory] of defined) {
    emitModuleDefined(id, factory);
  }
  return defined.length;
}

export function clearModuleRequire(): void {
  moduleRequire = undefined;
}

export function setModuleRequire(candidate: ModuleRequire): boolean {
  if (candidate === moduleRequire) {
    return false;
  }

  if (
    typeof candidate !== "function" ||
    !candidate.m ||
    typeof candidate.m !== "object" ||
    !looksLikeMainRuntime(candidate)
  ) {
    return false;
  }

  moduleRequire = candidate;
  getInternal().__webpackRequire = candidate;

  const wrapStarted = performance.now();
  const factories = wrapDefinedFactories(candidate);
  const wrapMs = Math.round(performance.now() - wrapStarted);

  flushModuleRequireHooks(candidate);

  if (!runtimeSettled) {
    runtimeSettled = true;
    runtime.resolve(candidate);
  }

  updateHealth("readiness:runtime", {
    kind: "readiness",
    name: "std/runtime",
    matches: 1,
    changes: 1,
    status: "ok",
    detail: `factories=${factories} wrap=${wrapMs}ms`
  });

  return true;
}
