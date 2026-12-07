import { getHealthSnapshot } from "/hooks/health.js";
import { getInternal } from "/hooks/internal.ts";

import { getStdInternal } from "./internal.ts";
import { getMappingCandidateMap, getMappingReport } from "./mappings.ts";
import {
  diagnosePatches,
  findChunkId,
  findModulesBySource,
  getChunkName,
  getChunkNames,
  getExecutedPatchedSource,
  getModuleSource,
  getPatchStats,
  isChunkLoaded,
  isModuleExecuted
} from "./runtime/index.ts";
import { testPatchDraft } from "./runtime/testPatch.ts";

import type { PatchDiagnosis } from "./runtime/index.ts";
import type { PatchDraft, PatchTestResult } from "./runtime/testPatch.ts";

export interface PatchDiagnostic extends PatchDiagnosis {
  outcomes: Array<{
    id: string;
    state: string;
    applied: number;
    attempted: number;
    errors: string[];
    conflicts: string[];
  }>;
}

export interface ChunkDiagnostic {
  id: string;
  name: string;
  loaded: boolean;
}

export interface MappingDiagnostic {
  name: string;
  status: "dormant" | "pending" | "resolved" | "error";
  owner: string;
  required: boolean;
  detail?: string;
  candidates: string[];

  executedCandidates: string[];
}

export interface Diagnostics {
  health: ReturnType<typeof getHealthSnapshot>;
  mappings: MappingDiagnostic[];
  missingRequired: string[];
  patches: PatchDiagnostic[];
  chunks: ChunkDiagnostic[];
  build: { spotify: string; hooks: string };
}

export function getDiagnostics(): Diagnostics {
  const stats = new Map(getPatchStats().map((stat) => [stat.name, stat]));
  const candidates = getMappingCandidateMap();
  const patches = diagnosePatches(undefined, {
    isChunkLoaded: (name) => {
      const id = findChunkId(name);
      return id !== undefined && isChunkLoaded(id);
    }
  });

  return {
    health: getHealthSnapshot(),
    mappings: getMappingReport().map((mapping) => {
      const ids = (candidates.get(mapping.name) ?? []).map(String);
      return {
        ...mapping,
        candidates: ids,
        executedCandidates: ids.filter((id) => isModuleExecuted(id))
      };
    }),
    missingRequired: patches
      .filter(
        (patch) =>
          patch.required &&
          patch.health !== "applied" &&
          patch.health !== "skipped" &&
          patch.health !== "waiting"
      )
      .map((patch) => patch.name),
    chunks: Object.entries(getChunkNames()).map(([id, name]) => ({
      id,
      name,
      loaded: isChunkLoaded(id)
    })),
    patches: patches.map((patch) => {
      const stat = stats.get(patch.name);
      return {
        ...patch,
        outcomes: stat
          ? [...stat.outcomes.values()].map((outcome) => ({
              id: String(outcome.id),
              state: outcome.state,
              applied: outcome.applied,
              attempted: outcome.attempted,
              errors: outcome.errors,
              conflicts: outcome.conflicts.map((conflict) => conflict.name)
            }))
          : []
      };
    }),
    build: {
      spotify: getInternal().__spotifyBuild,
      hooks: getInternal().__hooksVersion
    }
  };
}

export function installDiagnosticsGlobal(): () => void {
  const internal = getStdInternal();
  if (internal.__diagnostics) {
    throw new Error("[std] diagnostics are already installed");
  }

  internal.__diagnostics = getDiagnostics;
  internal.__testPatch = (draft: unknown) => testPatchDraft(draft as PatchDraft);
  internal.__findModules = (needle: string) =>
    findModulesBySource(needle).map(({ id }) => ({
      id: String(id),
      chunk: getChunkName(id),
      sourceLength: getModuleSource(id)?.length ?? 0
    }));
  internal.__moduleSource = (id: string) => getModuleSource(id);
  internal.__patchedSource = (id: string) => getExecutedPatchedSource(id);

  return () => {
    if (internal.__diagnostics === getDiagnostics) {
      internal.__diagnostics = undefined;
    }
    internal.__testPatch = undefined;
    internal.__findModules = undefined;
    internal.__moduleSource = undefined;
    internal.__patchedSource = undefined;
  };
}

export type { PatchDraft, PatchTestResult };
