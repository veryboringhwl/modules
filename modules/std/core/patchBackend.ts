import { updateHealth } from "/hooks/health.js";
import { registerModulePatchBackend } from "/hooks/patch.ts";
import { REPLACEMENTS } from "/hooks/patch.ts";
import { reportError } from "/hooks/runtime/report.js";

import { onExport } from "./export.ts";
import { matchesSource } from "./match.ts";
import { needleFor } from "./needle.ts";
import { addModuleTransform, invalidateModulePatches } from "./runtime/factory.ts";
import { getModuleRequire } from "./runtime/instance.ts";
import { deferStd } from "./scope.ts";

import type { AnyMatch } from "./match.ts";
import type { ModuleId } from "./runtime/types.ts";
import type { ReplacementTransform } from "/hooks/patch.ts";
import type { Disposer } from "/hooks/patch.ts";

const disposeBackend = registerModulePatchBackend({
  module(match, name, transform, options) {
    const needle = options.needle ?? needleFor(match as AnyMatch);
    const replacements = (transform as ReplacementTransform)[REPLACEMENTS];

    if (
      options.required === true &&
      replacements !== undefined &&
      replacements.length > 0 &&
      replacements.every((replacement) => replacement.optional === true)
    ) {
      throw new Error(
        `required patch '${name}' consists only of optional replacements; it can never fail for a missing anchor`
      );
    }

    return addModuleTransform({
      name,
      ...(needle === undefined ? {} : { needle }),
      ...(options.required === undefined ? {} : { required: options.required }),
      ...(options.all === undefined ? {} : { all: options.all }),
      ...(options.group === undefined ? {} : { group: options.group }),
      ...(options.priority === undefined ? {} : { priority: options.priority }),
      ...(options.lazy === undefined ? {} : { lazy: options.lazy }),
      ...(options.chunk === undefined ? {} : { chunk: options.chunk }),
      ...(options.prerequisite === undefined ? {} : { prerequisite: options.prerequisite }),
      matches: (source) => matchesSource(source, match as AnyMatch),
      ...(replacements === undefined ? { transform } : { replacements })
    });
  },
  runtime(filter, name, apply) {
    const applied = new Set<Disposer>();
    const healthId = `runtime-patch:${name}`;

    const unsubscribe = onExport(
      filter,
      (value, id) => {
        try {
          const disposer = apply(value, id);
          if (typeof disposer !== "function") {
            throw new Error(
              `runtime patch '${name}' must return a disposer; without one it cannot be undone on unload`
            );
          }

          applied.add(disposer);

          updateHealth(healthId, {
            kind: "runtime-patch",
            name,
            status: "ok",
            matches: 1,
            changes: 1
          });
        } catch (error) {
          updateHealth(healthId, {
            kind: "runtime-patch",
            name,
            status: "error",
            matches: 1,
            errors: 1,
            lastError: error
          });
          reportError(
            `runtime patch '${name}' on module ${String(id as ModuleId)}`,
            error,
            healthId
          );
        }
      },
      { all: true }
    );

    return () => {
      unsubscribe();

      for (const disposer of applied) {
        disposer();
      }

      applied.clear();
    };
  },
  canApplyPatches() {
    const require = getModuleRequire();
    return !require?.c || Object.keys(require.c).length === 0;
  },
  invalidate() {
    invalidateModulePatches();
  }
});

deferStd(disposeBackend);
