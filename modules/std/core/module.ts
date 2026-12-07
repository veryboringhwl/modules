import { getExecutedModules } from "./runtime/index.ts";
import { getModuleFactory, getModuleSource } from "./runtime/modules.ts";

import type { ModuleMatcher } from "./match.ts";
import type { ModuleFactory, ModuleId } from "./runtime/types.ts";

export interface Module {
  readonly id: ModuleId;
  readonly factory: ModuleFactory;
  readonly exports: any;
}

export function moduleNow(matcher: ModuleMatcher): Module | undefined {
  for (const [id, exports] of getExecutedModules()) {
    const factory = getModuleFactory(id);
    if (factory && matcher(id, factory)) {
      return { id, factory, exports };
    }
  }

  return undefined;
}

export function moduleMatches(matcher: ModuleMatcher): Module[] {
  const matches: Module[] = [];

  for (const [id, exports] of getExecutedModules()) {
    const factory = getModuleFactory(id);
    if (factory && matcher(id, factory)) {
      matches.push({ id, factory, exports });
    }
  }

  return matches;
}

export function countModules(matcher: ModuleMatcher): number {
  let count = 0;

  for (const [id] of getExecutedModules()) {
    const factory = getModuleFactory(id);
    if (factory && matcher(id, factory)) {
      count++;
    }
  }

  return count;
}

export function moduleSourceOf(module: Module): string {
  return getModuleSource(module.id) ?? "";
}
