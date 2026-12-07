import type { ModuleId } from "./types.ts";
import type { ModuleTransform, PatchReplacement } from "/hooks/patch.ts";

export type PatchState = "applied" | "partial" | "failed" | "skipped";

export interface PatchConflict {
  name: string;
  module: ModuleId;
  replacement: number;
}

export interface PatchOutcome {
  next: string;

  applied: number;

  attempted: number;

  failed: number;
  errors: string[];
  conflicts: PatchConflict[];
}

export interface EnginePatch {
  name: string;
  group?: boolean;
  transform?: ModuleTransform;
  replacements?: readonly PatchReplacement[];
}

export function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function matchIn(code: string, match: string | RegExp): boolean {
  if (typeof match === "string") {
    return code.includes(match);
  }

  match.lastIndex = 0;
  const found = match.test(code);
  match.lastIndex = 0;
  return found;
}

function matchIndex(code: string, match: string | RegExp): number {
  if (typeof match === "string") {
    return code.indexOf(match);
  }

  match.lastIndex = 0;
  const result = match.exec(code);
  match.lastIndex = 0;
  return result?.index ?? -1;
}

export function lineAt(code: string, index: number): number | undefined {
  if (index < 0) {
    return undefined;
  }

  let line = 1;
  for (let i = 0; i < index; i++) {
    if (code.charCodeAt(i) === 10) {
      line++;
    }
  }

  return line;
}

export function where(source: string, id: ModuleId, match: PatchReplacement["match"]): string {
  const line = lineAt(source, matchIndex(source, match));
  return line === undefined ? `module ${String(id)}` : `module ${String(id)} line ${line}`;
}

export function conflictWith(
  patchName: string,
  match: string | RegExp,
  earlier: readonly { name: string; before: string; after: string; state: PatchState }[]
): string | null {
  for (const step of earlier) {
    if (step.name === patchName || step.state === "skipped" || step.before === step.after) {
      continue;
    }

    if (matchIn(step.before, match) && !matchIn(step.after, match)) {
      return step.name;
    }
  }

  return null;
}

function runReplacements(
  patch: EnginePatch,
  id: ModuleId,
  source: string,
  replacements: readonly PatchReplacement[],
  earlier: readonly { name: string; before: string; after: string; state: PatchState }[]
): PatchOutcome {
  let next = source;
  let applied = 0;
  let failed = 0;
  const errors: string[] = [];
  const conflicts: PatchConflict[] = [];

  for (let index = 0; index < replacements.length; index++) {
    const replacement = replacements[index];
    if (!replacement) {
      continue;
    }

    const required = replacement.optional !== true;
    const previous = next;

    try {
      next = next.replace(replacement.match as never, replacement.replace as never);
    } catch (error) {
      errors.push(
        `${where(source, id, replacement.match)}, replacement ${index}: ${messageOf(error)}`
      );
      failed++;
      continue;
    }

    if (next === previous) {
      if (!required) {
        continue;
      }

      failed++;
      errors.push(
        `${where(source, id, replacement.match)}, replacement ${index} matched nothing: ${String(replacement.match)}`
      );
      const by = conflictWith(patch.name, replacement.match, earlier);
      if (by !== null) {
        conflicts.push({ name: by, module: id, replacement: index });
      }
      continue;
    }

    applied++;
  }

  return { next, applied, attempted: replacements.length, failed, errors, conflicts };
}

function transformOutcome(patch: EnginePatch, id: ModuleId, source: string): PatchOutcome {
  if (!patch.transform) {
    return {
      next: source,
      applied: 0,
      attempted: 0,
      failed: 1,
      errors: [`module ${String(id)}: patch has neither replacements nor a transform`],
      conflicts: []
    };
  }

  try {
    const result = patch.transform(source, id);

    if (typeof result === "string") {
      if (result === source) {
        return {
          next: source,
          applied: 0,
          attempted: 1,
          failed: 1,
          errors: [`module ${String(id)}: transform had no effect`],
          conflicts: []
        };
      }

      return { next: result, applied: 1, attempted: 1, failed: 0, errors: [], conflicts: [] };
    }

    if (typeof result.source !== "string") {
      return {
        next: source,
        applied: 0,
        attempted: 1,
        failed: 1,
        errors: [`module ${String(id)}: transform returned a non-string source`],
        conflicts: []
      };
    }

    const applied = Number.isInteger(result.applied) ? result.applied : -1;
    const attempted = Number.isInteger(result.attempted) ? result.attempted : -1;

    if (applied < 0 || attempted < 0 || applied > attempted) {
      return {
        next: source,
        applied: 0,
        attempted: 1,
        failed: 1,
        errors: [
          `module ${String(id)}: transform returned invalid counts (applied=${result.applied}, attempted=${result.attempted})`
        ],
        conflicts: []
      };
    }

    if (result.source === source) {
      if (applied > 0) {
        return {
          next: source,
          applied: 0,
          attempted,
          failed: 1,
          errors: [
            `module ${String(id)}: transform reported ${applied} applied replacement(s) but did not change the source`
          ],
          conflicts: []
        };
      }

      return { next: source, applied: 0, attempted, failed: 0, errors: [], conflicts: [] };
    }

    if (applied === 0) {
      return {
        next: source,
        applied: 0,
        attempted,
        failed: 1,
        errors: [
          `module ${String(id)}: transform changed the source but reported 0 applied replacements`
        ],
        conflicts: []
      };
    }

    return { next: result.source, applied, attempted, failed: 0, errors: [], conflicts: [] };
  } catch (error) {
    return {
      next: source,
      applied: 0,
      attempted: 1,
      failed: 1,
      errors: [`module ${String(id)}: ${messageOf(error)}`],
      conflicts: []
    };
  }
}

export function runPatch(
  patch: EnginePatch,
  id: ModuleId,
  source: string,
  earlier: readonly { name: string; before: string; after: string; state: PatchState }[]
): PatchOutcome {
  if (patch.replacements) {
    return runReplacements(patch, id, source, patch.replacements, earlier);
  }

  return transformOutcome(patch, id, source);
}

export function stateFor(outcome: PatchOutcome, group: boolean): PatchState {
  if (outcome.failed > 0) {
    if (group) {
      return "failed";
    }

    return outcome.applied > 0 ? "partial" : "failed";
  }

  return outcome.applied > 0 ? "applied" : "skipped";
}
