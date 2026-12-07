import { createPatcher } from "/hooks/patch.ts";
import { reportError } from "/hooks/runtime/report.js";
import { ScopeAbortError } from "/hooks/runtime/scope.js";

import { createMappings } from "./mappings.ts";

import type { Mappings } from "./mappings.ts";
import type { Patcher } from "/hooks/patch.ts";
import type { ModuleScope } from "/hooks/runtime/scope.js";

let scope: ModuleScope | undefined;
let mappingApi: Mappings | undefined;

export function setStdScope(next: ModuleScope): void {
  if (scope) {
    throw new Error("[std] scope is already set for this page");
  }

  scope = next;
}

export function getStdScope(): ModuleScope {
  if (!scope) {
    throw new Error("[std] scope is not set; the std patches entry has not run");
  }

  return scope;
}

export function createStdPatcher(owner: string): Patcher {
  return createPatcher(owner, getStdScope());
}

function getMappings(): Mappings {
  return (mappingApi ??= createMappings(getStdScope()));
}

export const mappings: Mappings = {
  export(name, filter, select, options) {
    return getMappings().export(name, filter, select, options);
  },
  module(name, query, select, options) {
    return getMappings().module(name, query, select, options);
  },
  deferExport(name, filter, select, options) {
    return getMappings().deferExport(name, filter, select, options);
  },
  deferModule(name, query, select, options) {
    return getMappings().deferModule(name, query, select, options);
  },
  onExport(name, filter, listener) {
    getMappings().onExport(name, filter, listener);
  }
};

export function deferStd(dispose: () => void | PromiseLike<void>): void {
  getStdScope().defer(dispose);
}

export function ignoreStdAbort(error: unknown): void {
  if (!(error instanceof ScopeAbortError)) {
    reportError("std mapping", error, "std:mapping");
  }
}
