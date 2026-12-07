import type { AnyMatch } from "./match.ts";

export function needleFor(match: AnyMatch): string | undefined {
  if (typeof match === "string") {
    return match;
  }

  if (match instanceof RegExp || match.mode !== "all") {
    return undefined;
  }

  let needle: string | undefined;

  for (const candidate of match.matches) {
    if (typeof candidate === "string" && (!needle || candidate.length > needle.length)) {
      needle = candidate;
    }
  }

  return needle;
}
