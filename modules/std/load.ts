import { updateHealth } from "/hooks/health.js";

import { startEventHandlers } from "./api/events.ts";
import { platformReady } from "./api/platform.ts";
import { installDiagnosticsGlobal } from "./core/diagnostics.ts";
import {
  diagnosePatches,
  findChunkId,
  isChunkLoaded,
  moduleRuntimeReady
} from "./core/runtime/index.ts";

import type { LoadContext } from "/hooks/module.ts";

export default async (context: LoadContext) => {
  const disposeDiagnostics = installDiagnosticsGlobal();
  context.scope.defer(disposeDiagnostics);

  const { showDiagnostic } = await import("/hooks/runtime/overlay.js");

  void moduleRuntimeReady
    .then(() => {
      if (context.scope.disposed) {
        return;
      }

      const problems = diagnosePatches((patch) => patch.required === true, {
        isChunkLoaded: (name) => {
          const id = findChunkId(name);
          return id !== undefined && isChunkLoaded(id);
        }
      }).filter(
        (patch) =>
          patch.health !== "applied" && patch.health !== "skipped" && patch.health !== "waiting"
      );

      if (problems.length > 0) {
        showDiagnostic(
          "std required patches",
          new Error(
            "required module patches are not healthy: " +
              problems.map((patch) => patch.name + " (" + patch.health + ")").join(", ")
          )
        );
      }

      updateHealth("readiness:std", {
        kind: "readiness",
        name: "std/load",
        status: problems.length === 0 ? "ok" : "error",
        matches: 1,
        changes: problems.length === 0 ? 1 : 0,
        errors: problems.length,
        detail: `runtime ready; required problems=${problems.length}`
      });
    })
    .catch((error: unknown) => showDiagnostic("std runtime", error));

  void platformReady
    .then(() => {
      if (context.scope.disposed) {
        return;
      }

      context.scope.defer(startEventHandlers());
    })
    .catch((error: unknown) => showDiagnostic("std event handlers", error));
};
