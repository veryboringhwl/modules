import { matchesSource, createExtendedRegExp } from "../match.ts";
import { tryEvaluateFactory } from "./factory.ts";
import { getModuleSource, forEachModuleFactory } from "./modules.ts";
import { normalizeFactorySource } from "./source.ts";

import type { ModuleId } from "./types.ts";

export interface PatchDraft {
  find: string;
  match: string;
  replace: string;
  moduleId?: string;
}

interface Excerpt {
  lead: string;
  mark: string;
  tail: string;
  clippedStart: boolean;
  clippedEnd: boolean;
}

export interface PatchTestResult {
  ok: boolean;
  error?: string;
  candidates: string[];
  moduleId?: string;
  matchCount: number;
  groups: Array<string | undefined>;
  changed: boolean;
  compile?: { ok: true } | { ok: false; error: string };
  about?: { before: string; after: string };
}

const REGEX_LITERAL = /^\/(.+)\/([a-z]*)$/s;
const CONTEXT = 160;

function parseValue(text: string): string | RegExp {
  const literal = REGEX_LITERAL.exec(text);
  return literal ? new RegExp(literal[1] ?? "", literal[2] ?? "") : text;
}

function excerpt(code: string, start: number, end: number): Excerpt {
  const from = Math.max(0, start - CONTEXT);
  const to = Math.min(code.length, end + CONTEXT);
  return {
    lead: code.slice(from, start),
    mark: code.slice(start, end),
    tail: code.slice(end, to),
    clippedStart: from > 0,
    clippedEnd: to < code.length
  };
}

export function testPatchDraft(draft: PatchDraft): PatchTestResult {
  const result: PatchTestResult = {
    ok: false,
    candidates: [],
    matchCount: 0,
    groups: [],
    changed: false
  };

  let find: string | RegExp;
  let match: string | RegExp;

  try {
    find = parseValue(draft.find);
    match = parseValue(draft.match);
  } catch (error) {
    result.error = "invalid pattern: " + (error instanceof Error ? error.message : String(error));
    return result;
  }

  forEachModuleFactory((id) => {
    if (matchesSource(getModuleSource(id) ?? "", find)) {
      result.candidates.push(String(id));
    }
  });

  if (result.candidates.length === 0) {
    result.error = "find matched no module";
    return result;
  }

  const moduleId =
    draft.moduleId !== undefined && result.candidates.includes(draft.moduleId)
      ? draft.moduleId
      : result.candidates[0];

  if (moduleId === undefined) {
    result.error = "find matched no module";
    return result;
  }

  result.moduleId = moduleId;

  const source = normalizeFactorySource(getModuleSource(moduleId) ?? "");
  if (!source) {
    result.error = "module source is not available";
    return result;
  }

  const matcher = typeof match === "string" ? match : createExtendedRegExp(match);
  const matches: Array<{ index: number; length: number; groups: Array<string | undefined> }> = [];

  if (typeof matcher === "string") {
    const index = source.indexOf(matcher);
    if (index !== -1) {
      matches.push({ index, length: matcher.length, groups: [] });
    }
  } else if (matcher.flags.includes("g")) {
    for (const found of source.matchAll(matcher)) {
      matches.push({ index: found.index ?? 0, length: found[0].length, groups: found.slice(1) });
      if (matches.length >= 1000) {
        break;
      }
    }
  } else {
    const found = new RegExp(matcher.source, matcher.flags).exec(source);
    if (found) {
      matches.push({ index: found.index, length: found[0].length, groups: found.slice(1) });
    }
  }

  result.matchCount = matches.length;
  if (matches.length === 0) {
    result.error = "match found nothing in module " + moduleId;
    return result;
  }

  const first = matches[0]!;
  const sourceExcerpt = excerpt(source, first.index, first.index + first.length);
  result.groups = first.groups;

  let patched: string;
  try {
    patched = source.replace(matcher as never, draft.replace as never);
  } catch (error) {
    result.error = "replace threw: " + (error instanceof Error ? error.message : String(error));
    return result;
  }

  result.changed = patched !== source;
  if (!result.changed) {
    result.error = "match was found but replacement changed nothing";
    return result;
  }

  const patchedExcerpt = excerpt(patched, first.index, first.index + first.length);
  result.about = {
    before: sourceExcerpt.lead + "[[" + sourceExcerpt.mark + "]]" + sourceExcerpt.tail,
    after: patchedExcerpt.lead + "[[" + patchedExcerpt.mark + "]]" + patchedExcerpt.tail
  };

  const compiled = tryEvaluateFactory(patched, moduleId, ["std/patch-helper"]);
  if (compiled.factory) {
    result.compile = { ok: true };
    result.ok = true;
  } else {
    result.compile = { ok: false, error: compiled.error ?? "compiled to a non-function" };
    result.error = result.compile.error;
  }

  return result;
}

export type { ModuleId };
