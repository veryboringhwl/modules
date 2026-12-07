import { deleteHealth, deleteIssues, updateHealth } from "/hooks/health.js";
import { getInternal } from "/hooks/internal.ts";
import { clearDiagnostic, showDiagnostic } from "/hooks/runtime/overlay.js";
import { reportError } from "/hooks/runtime/report.js";

import { emitModuleExecuted, isModuleExecuted, markModuleEnd, markModuleStart } from "./events.ts";
import {
  messageOf,
  runPatch as runEnginePatch,
  stateFor as engineStateFor
} from "./patchEngine.ts";
import {
  factorySource,
  normalizeFactorySource,
  ORIGINAL_FACTORY,
  WRAPPED_FACTORY
} from "./source.ts";

import type { PatchConflict, PatchOutcome, PatchState } from "./patchEngine.ts";
import type { ModuleFactory, ModuleId, ModuleMap, ModuleRecord, ModuleRequire } from "./types.ts";
import type { ModuleTransform, PatchOptions, PatchReplacement } from "/hooks/patch.ts";

export interface ModuleTransformPatch extends PatchOptions {
  name: string;

  matches(source: string, id: ModuleId): boolean;
  transform?: ModuleTransform;
  replacements?: readonly PatchReplacement[];
}

export type ModulePatchState = PatchState;

export interface ModulePatchOutcome {
  id: ModuleId;
  state: ModulePatchState;
  applied: number;
  attempted: number;
  errors: string[];
  conflicts: PatchConflict[];
}

export type PatchHealth =
  | "applied"
  | "partial"
  | "failed"
  | "skipped"
  | "waiting"
  | "broken"
  | "ambiguous";

export interface PatchDiagnosis {
  name: string;
  required: boolean;
  all: boolean;
  health: PatchHealth;
  candidates: string[];
}

interface PatchStat {
  name: string;
  required: boolean;
  all: boolean;

  matched: Set<string>;

  applied: Set<string>;

  ambiguous: Set<string>;
  outcomes: Map<string, ModulePatchOutcome>;
  skipped: number;
  lastError?: unknown;
}

interface PatchPrefilter {
  pattern: RegExp | null;
  unconditional: readonly ModuleTransformPatch[];
}

interface PatchedFactory {
  original: ModuleFactory;
  factory: ModuleFactory;

  source: string | null;
  generation: number;
  patchedBy: string[];
}

interface PatchedSourceInfo {
  id: string;
  source: string;
  patchedBy: string[];
}

interface Step {
  patch: ModuleTransformPatch;

  name: string;
  before: string;
  after: string;
  state: ModulePatchState;
  applied: number;
  attempted: number;
  errors: string[];
  conflicts: PatchConflict[];
}

const modulePatches = new Set<ModuleTransformPatch>();
const patchStats = new Map<string, PatchStat>();
const patchedFactories = new Map<ModuleId, PatchedFactory>();

const executedPatchedSources = new Map<string, PatchedSourceInfo>();

let prefilter: PatchPrefilter | null = null;
let ordered: ModuleTransformPatch[] | null = null;
let patchGeneration = 0;

function orderedPatches(): readonly ModuleTransformPatch[] {
  ordered ??= [...modulePatches].sort((left, right) => {
    const priority = (right.priority ?? 0) - (left.priority ?? 0);
    return priority !== 0 ? priority : left.name.localeCompare(right.name);
  });
  return ordered;
}

export function getModulePatches(): readonly ModuleTransformPatch[] {
  return orderedPatches();
}

export function getPatchStats(): readonly PatchStat[] {
  return [...patchStats.values()].sort((left, right) => left.name.localeCompare(right.name));
}

function statFor(patch: ModuleTransformPatch): PatchStat {
  let stat = patchStats.get(patch.name);

  if (!stat) {
    stat = {
      name: patch.name,
      required: patch.required === true,
      all: patch.all === true,
      matched: new Set(),
      applied: new Set(),
      ambiguous: new Set(),
      outcomes: new Map(),
      skipped: 0
    };
    patchStats.set(patch.name, stat);
  }

  return stat;
}

const REGEXP_SPECIALS = /[.*+?^${}()|[\]\\]/g;
const escapeRegExp = (value: string): string => value.replace(REGEXP_SPECIALS, "\\$&");

function getPrefilter(): PatchPrefilter {
  if (prefilter) {
    return prefilter;
  }

  const needles = new Set<string>();
  const unconditional: ModuleTransformPatch[] = [];

  for (const patch of modulePatches) {
    if (patch.needle) {
      needles.add(patch.needle);
    } else {
      unconditional.push(patch);
    }
  }

  prefilter = {
    pattern: needles.size > 0 ? new RegExp([...needles].map(escapeRegExp).join("|")) : null,
    unconditional: unconditional.sort((left, right) => left.name.localeCompare(right.name))
  };

  return prefilter;
}

function evaluateFactory(
  source: string,
  id: ModuleId,
  patchedBy: readonly string[]
): ModuleFactory {
  const sanitized = normalizeFactorySource(source);
  const header =
    "// Rspack Module " + String(id) + " - Patched by Spicetify (" + patchedBy.join(", ") + ")";
  const code = `${header}\n(${sanitized}\n)\n//# sourceURL=https://xpui.app.spotify.com/patched/RspackModule${String(id)}.js`;
  // oxlint-disable-next-line no-eval
  const evaluated = (0, eval)(code);

  if (typeof evaluated !== "function") {
    throw new Error("module transform did not evaluate to a function");
  }

  return evaluated as ModuleFactory;
}

export function tryEvaluateFactory(
  source: string,
  id: ModuleId,
  patchedBy: readonly string[]
): { factory: ModuleFactory | null; error: string | null } {
  try {
    return { factory: evaluateFactory(source, id, patchedBy), error: null };
  } catch (error) {
    return { factory: null, error: messageOf(error) };
  }
}

function stateOf(outcome: PatchOutcome, patch: ModuleTransformPatch): ModulePatchState {
  return engineStateFor(outcome, patch.group === true);
}
function summarize(stat: PatchStat): string {
  const outcomes = [...stat.outcomes.values()];
  const applied = outcomes.filter((outcome) => outcome.state === "applied").length;
  const partial = outcomes.filter((outcome) => outcome.state === "partial").length;
  const failed = outcomes.filter((outcome) => outcome.state === "failed").length;
  const skipped = outcomes.filter((outcome) => outcome.state === "skipped").length;
  const conflicts = new Set(
    outcomes.flatMap((outcome) => outcome.conflicts.map((conflict) => conflict.name))
  );
  const parts: string[] = [];

  if (failed > 0) {
    parts.push(failed + " failed");
  }
  if (partial > 0) {
    parts.push(partial + " partial");
  }
  if (applied > 0) {
    parts.push(applied + " applied");
  }
  if (skipped > 0) {
    parts.push(skipped + " skipped");
  }
  if (stat.ambiguous.size > 0) {
    parts.push(stat.ambiguous.size + " ambiguous");
  }
  if (conflicts.size > 0) {
    parts.push("conflicts: " + [...conflicts].join(", "));
  }
  if (stat.skipped > 0) {
    parts.push(stat.skipped + " prerequisites false");
  }

  return parts.join(", ");
}

function statusFor(stat: PatchStat): "pending" | "ok" | "warn" | "error" {
  const outcomes = [...stat.outcomes.values()];

  if (outcomes.some((outcome) => outcome.state === "failed")) {
    return "error";
  }

  if (outcomes.some((outcome) => outcome.state === "partial") || stat.ambiguous.size > 0) {
    return "warn";
  }

  if (stat.skipped > 0 && outcomes.length === 0) {
    return "ok";
  }

  if (stat.matched.size === 0) {
    return "pending";
  }

  return "ok";
}

function refreshPatchHealth(patch: ModuleTransformPatch): void {
  const stat = statFor(patch);
  const failed = [...stat.outcomes.values()].filter((outcome) => outcome.state === "failed").length;

  updateHealth("module-patch:" + patch.name, {
    kind: "module-patch",
    name: patch.name,
    status: statusFor(stat),
    matches: stat.matched.size,
    changes: stat.applied.size,
    errors: failed,
    detail: summarize(stat),
    ...(stat.lastError === undefined ? {} : { lastError: stat.lastError }),
    replace: true
  });
}

function recordOutcome(patch: ModuleTransformPatch, outcome: ModulePatchOutcome): void {
  const stat = statFor(patch);
  stat.outcomes.set(String(outcome.id), outcome);

  if (outcome.errors.length > 0) {
    stat.lastError = outcome.errors[0];
  }

  refreshPatchHealth(patch);

  if (statusFor(stat) === "ok") {
    clearDiagnostic("patch '" + patch.name + "'");
    deleteIssues("diagnostic:patch '" + patch.name + "'");
    deleteIssues("patch '" + patch.name + "'");
  }
}

function reportPatchError(patch: ModuleTransformPatch, error: string): void {
  const failure = new Error(error);
  const stat = statFor(patch);
  stat.lastError = error;
  refreshPatchHealth(patch);

  showDiagnostic("patch '" + patch.name + "'", failure);
}

function recoverByCompile(
  id: ModuleId,
  originalSource: string,
  steps: readonly Step[],
  compiledError: string
): { source: string; names: string[]; steps: Step[] } {
  let source = originalSource;
  const names: string[] = [];
  const resolved: Step[] = [];

  for (const original of steps) {
    if (original.state === "failed" || original.state === "skipped") {
      resolved.push(original);
      continue;
    }

    const outcome = runEnginePatch(original.patch, id, source, resolved);
    const grouped = original.patch.group === true;
    const state = stateOf(outcome, original.patch);
    const failedGroup = grouped && state === "failed";
    const next = failedGroup ? source : outcome.next;
    const step: Step = {
      patch: original.patch,
      name: original.patch.name,
      before: source,
      after: next,
      state,
      applied: failedGroup ? 0 : outcome.applied,
      attempted: outcome.attempted,
      errors: failedGroup
        ? [...outcome.errors, "rolled back after " + outcome.failed + " replacement failure(s)"]
        : outcome.errors,
      conflicts: outcome.conflicts
    };

    if (next !== source) {
      const retry = tryEvaluateFactory(next, id, [...names, original.patch.name]);
      if (retry.factory) {
        source = next;
        names.push(original.patch.name);
      } else {
        step.state = "failed";
        step.applied = 0;
        step.after = source;
        step.errors.push(
          "module " +
            String(id) +
            ": patched code does not compile, patch reverted: " +
            (retry.error ?? "unknown error")
        );
      }
    } else if (state === "applied") {
      step.state = "failed";
      step.errors.push("module " + String(id) + ": transform produced no source change");
    }

    resolved.push(step);
    recordOutcome(original.patch, {
      id,
      state: step.state,
      applied: step.applied,
      attempted: step.attempted,
      errors: step.errors,
      conflicts: step.conflicts
    });

    if (step.state === "failed") {
      for (const error of step.errors) {
        reportPatchError(original.patch, error);
      }
    }
  }

  const final = tryEvaluateFactory(source, id, names);
  if (!final.factory) {
    const message =
      "no patch combination compiles; original module kept: " + (final.error ?? compiledError);
    reportError(
      "evaluating patched module " + String(id),
      new Error(message),
      "patch:eval:" + String(id)
    );

    for (const step of resolved) {
      if (step.state !== "applied" && step.state !== "partial") {
        continue;
      }

      step.state = "failed";
      step.applied = 0;
      step.after = originalSource;
      step.errors.push(message);
      recordOutcome(step.patch, {
        id,
        state: step.state,
        applied: 0,
        attempted: step.attempted,
        errors: step.errors,
        conflicts: step.conflicts
      });
      reportPatchError(step.patch, message);
    }

    return { source: originalSource, names: [], steps: resolved };
  }

  return { source, names, steps: resolved };
}

function applyModulePatches(
  id: ModuleId,
  original: ModuleFactory
): { factory: ModuleFactory; patchedBy: string[]; source: string | null } {
  if (modulePatches.size === 0) {
    return { factory: original, patchedBy: [], source: null };
  }

  const originalSource = factorySource(original);
  let source = originalSource;
  const steps: Step[] = [];
  const patchedBy: string[] = [];
  const filter = getPrefilter();
  const ordered = orderedPatches();
  const candidates =
    filter.pattern && !filter.pattern.test(originalSource)
      ? ordered.filter((patch) => filter.unconditional.includes(patch))
      : ordered;

  for (const patch of candidates) {
    if (patch.prerequisite) {
      let enabled = false;

      try {
        enabled = patch.prerequisite();
      } catch (error) {
        reportPatchError(patch, "prerequisite threw: " + messageOf(error));
        continue;
      }

      if (!enabled) {
        statFor(patch).skipped++;
        refreshPatchHealth(patch);
        continue;
      }
    }

    let applies = false;

    try {
      applies = patch.matches(originalSource, id);
    } catch (error) {
      reportPatchError(patch, "matcher threw on module " + String(id) + ": " + messageOf(error));
      continue;
    }

    if (!applies) {
      continue;
    }

    const stat = statFor(patch);
    const key = String(id);
    const alreadyMatched = stat.matched.size > 0 && !stat.matched.has(key);
    stat.matched.add(key);

    if (!patch.all && alreadyMatched) {
      stat.ambiguous.add(key);
      refreshPatchHealth(patch);
      continue;
    }

    const before = source;
    const outcome = runEnginePatch(patch, id, source, steps);
    const state = stateOf(outcome, patch);
    const failedGroup = patch.group === true && state === "failed";
    const next = failedGroup ? before : outcome.next;
    const applied = failedGroup ? 0 : outcome.applied;
    const errors = failedGroup
      ? [...outcome.errors, "rolled back after " + outcome.failed + " replacement failure(s)"]
      : outcome.errors;

    steps.push({
      patch,
      name: patch.name,
      before,
      after: next,
      state,
      applied,
      attempted: outcome.attempted,
      errors,
      conflicts: outcome.conflicts
    });

    if (next !== before) {
      source = next;
      stat.applied.add(key);
      patchedBy.push(patch.name);
    }

    if (state === "failed") {
      for (const error of errors) {
        reportPatchError(patch, error);
      }
    }

    recordOutcome(patch, {
      id,
      state,
      applied,
      attempted: outcome.attempted,
      errors,
      conflicts: outcome.conflicts
    });
  }

  if (source === originalSource) {
    return { factory: original, patchedBy: [], source: null };
  }

  const compiled = tryEvaluateFactory(source, id, patchedBy);
  if (compiled.factory) {
    return { factory: compiled.factory, patchedBy, source };
  }

  const recovered = recoverByCompile(id, originalSource, steps, compiled.error ?? "unknown error");
  if (recovered.source === originalSource) {
    return { factory: original, patchedBy: [], source: null };
  }

  const retry = tryEvaluateFactory(recovered.source, id, recovered.names);
  if (retry.factory) {
    return { factory: retry.factory, patchedBy: recovered.names, source: recovered.source };
  }

  return { factory: original, patchedBy: [], source: null };
}

function getPatchedFactory(id: ModuleId, original: ModuleFactory): PatchedFactory {
  const cached = patchedFactories.get(id);

  if (cached && cached.generation === patchGeneration && cached.original === original) {
    return cached;
  }

  const result = applyModulePatches(id, original);
  const entry: PatchedFactory = {
    original,
    factory: result.factory,
    source: result.source,
    generation: patchGeneration,
    patchedBy: result.patchedBy
  };

  patchedFactories.set(id, entry);
  return entry;
}

export function wrapFactory(id: ModuleId, original: ModuleFactory): ModuleFactory {
  if ((original as any)[WRAPPED_FACTORY]) {
    return original;
  }

  const wrapped = function (
    this: unknown,
    module: ModuleRecord,
    exports: any,
    require: ModuleRequire
  ) {
    const entry = getPatchedFactory(id, original);
    markModuleStart(id);

    try {
      const result = Reflect.apply(entry.factory, this, [module, exports, require]);
      emitModuleExecuted(id, module.exports);

      if (entry.source !== null && entry.patchedBy.length > 0) {
        executedPatchedSources.set(String(id), {
          id: String(id),
          source: entry.source,
          patchedBy: [...entry.patchedBy]
        });
      }

      patchedFactories.delete(id);
      require.m[String(id)] = original;
      return result;
    } catch (error) {
      const detail = entry.patchedBy.length > 0 ? " (" + entry.patchedBy.join(", ") + ")" : "";
      reportError("module execution " + String(id) + detail, error, "module:" + String(id));
      throw error;
    } finally {
      markModuleEnd();
    }
  } as ModuleFactory;

  (wrapped as any)[WRAPPED_FACTORY] = true;
  (wrapped as any)[ORIGINAL_FACTORY] = original;
  wrapped.toString = () => factorySource(original);

  return wrapped;
}

export function invalidateModulePatches(): void {
  patchGeneration++;
  patchedFactories.clear();
}

export function getExecutedPatchedSource(id: ModuleId): PatchedSourceInfo | undefined {
  return executedPatchedSources.get(String(id));
}

export function addModuleTransform(patch: ModuleTransformPatch): () => void {
  modulePatches.add(patch);
  patchStats.delete(patch.name);
  deleteHealth("module-patch:" + patch.name);
  deleteIssues("patch:" + patch.name);
  deleteIssues("diagnostic:patch '" + patch.name + "'");
  deleteIssues("patch '" + patch.name + "'");
  prefilter = null;
  ordered = null;
  invalidateModulePatches();

  updateHealth("module-patch:" + patch.name, {
    kind: "module-patch",
    name: patch.name,
    status: "pending",
    detail: patch.required ? "required" : ""
  });

  return () => {
    modulePatches.delete(patch);
    patchStats.delete(patch.name);
    deleteHealth("module-patch:" + patch.name);
    prefilter = null;
    ordered = null;
    invalidateModulePatches();
  };
}

export function wrapFactories(modules: ModuleMap): Array<[ModuleId, ModuleFactory]> {
  const defined: Array<[ModuleId, ModuleFactory]> = [];

  for (const [id, factory] of Object.entries(modules)) {
    if (
      typeof factory !== "function" ||
      (factory as any)[WRAPPED_FACTORY] ||
      isModuleExecuted(id)
    ) {
      continue;
    }

    modules[id] = wrapFactory(id, factory);
    defined.push([id, factory]);
  }

  return defined;
}

export interface DiagnosisOptions {
  isChunkLoaded?: (name: string) => boolean;
}

export function diagnosePatches(
  only?: (patch: ModuleTransformPatch) => boolean,
  options: DiagnosisOptions = {}
): PatchDiagnosis[] {
  const patches = only === undefined ? orderedPatches() : orderedPatches().filter(only);
  if (patches.length === 0) {
    return [];
  }

  const factories: Array<[string, string]> = [];
  const require = getInternal().__webpackRequire as ModuleRequire | undefined;
  if (require?.m) {
    for (const [id, factory] of Object.entries(require.m)) {
      if (typeof factory === "function") {
        factories.push([id, factorySource(factory)]);
      }
    }
  }

  return patches.map((patch) => {
    const stat = patchStats.get(patch.name);
    const candidates: string[] = [];

    for (const [id, source] of factories) {
      if (patch.needle !== undefined && !source.includes(patch.needle)) {
        continue;
      }

      try {
        if (patch.matches(source, id)) {
          candidates.push(id);
        }
      } catch (error) {
        reportPatchError(
          patch,
          "matcher threw while diagnosing module " + String(id) + ": " + messageOf(error)
        );
      }
    }

    const outcomes = stat ? [...stat.outcomes.values()] : [];
    let health: PatchHealth;

    if (outcomes.some((outcome) => outcome.state === "failed")) {
      health = "failed";
    } else if (outcomes.some((outcome) => outcome.state === "partial")) {
      health = "partial";
    } else if (stat && stat.ambiguous.size > 0) {
      health = "ambiguous";
    } else if (outcomes.length > 0) {
      health = outcomes.every((outcome) => outcome.state === "skipped") ? "skipped" : "applied";
    } else if (candidates.length === 0) {
      const chunkLoaded =
        patch.chunk === undefined ? undefined : options.isChunkLoaded?.(patch.chunk);
      health =
        patch.lazy === true && chunkLoaded !== true
          ? "waiting"
          : stat && stat.skipped > 0
            ? "skipped"
            : "broken";
    } else if (stat && stat.skipped > 0 && stat.matched.size === 0) {
      health = "skipped";
    } else {
      health = "waiting";
    }

    return {
      name: patch.name,
      required: patch.required === true,
      all: patch.all === true,
      health,
      candidates
    };
  });
}

function requiredFailures(options: DiagnosisOptions = {}): string[] {
  return diagnosePatches((patch) => patch.required === true, options)
    .filter(
      (patch) =>
        patch.health !== "applied" && patch.health !== "skipped" && patch.health !== "waiting"
    )
    .map((patch) => patch.name);
}

export function getRequiredPatchFailures(options: DiagnosisOptions = {}): string[] {
  return requiredFailures(options);
}

export function getMissingRequiredPatches(options: DiagnosisOptions = {}): string[] {
  return requiredFailures(options);
}
