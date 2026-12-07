import { sourceOf } from "./runtime/source.ts";

import type { ModuleFactory, ModuleId } from "./runtime/types.ts";

export type Match = string | RegExp;
export type AnyMatch = Match | { matches: Match[]; mode: "any" | "all" };
export type ModuleMatcher = (id: ModuleId, factory: ModuleFactory) => boolean;
export type ExportFilter = (value: unknown) => boolean;
export type ExportSelector<T> = (exports: any) => T;

const IDENTIFIER_REGEX = String.raw`(?:[A-Za-z_$][\w$]*)`;
const IDENTIFIER_TOKEN = String.raw`\i`;

const compiledRegExps = new WeakMap<RegExp, RegExp>();
const compiledMatchers = new WeakMap<object, (source: string) => boolean>();

export { sourceOf };

export const createExtendedRegExp = (regex: RegExp): RegExp => {
  let compiled = compiledRegExps.get(regex);

  if (!compiled) {
    compiled = regex.source.includes(IDENTIFIER_TOKEN)
      ? new RegExp(regex.source.replaceAll(IDENTIFIER_TOKEN, IDENTIFIER_REGEX), regex.flags)
      : regex;
    compiledRegExps.set(regex, compiled);
  }

  return compiled;
};

function matcherFor(match: AnyMatch): (source: string) => boolean {
  if (typeof match === "string") {
    return (source) => source.includes(match);
  }

  if (match instanceof RegExp) {
    const regex = createExtendedRegExp(match);

    return (source) => {
      regex.lastIndex = 0;
      return regex.test(source);
    };
  }

  let compiled = compiledMatchers.get(match);

  if (!compiled) {
    const candidates = match.matches.map(matcherFor);
    compiled =
      match.mode === "all"
        ? (source) => candidates.every((candidate) => candidate(source))
        : (source) => candidates.some((candidate) => candidate(source));
    compiledMatchers.set(match, compiled);
  }

  return compiled;
}

export function matchesSource(source: string, match: AnyMatch): boolean {
  return matcherFor(match)(source);
}

export const moduleBySource =
  (match: AnyMatch): ModuleMatcher =>
  (_id, factory) =>
    matchesSource(sourceOf(factory), match);

export const exportBySource =
  (match: AnyMatch): ExportFilter =>
  (value) =>
    typeof value === "function" && matchesSource(sourceOf(value), match);

export const exportByProps =
  (...props: string[]): ExportFilter =>
  (value) =>
    value !== null &&
    (typeof value === "object" || typeof value === "function") &&
    props.every((prop) => prop in (value as object));

export function matchesExportSource(value: unknown, match: AnyMatch): boolean {
  if (typeof value === "function") {
    return matchesSource(sourceOf(value), match);
  }

  if (typeof value !== "object" || value === null || !(value as any).$$typeof) {
    return false;
  }

  const component = value as any;
  if (component.render && matchesSource(sourceOf(component.render), match)) {
    return true;
  }

  const { type } = component;
  if (typeof type === "function") {
    return matchesSource(sourceOf(type), match);
  }

  if (typeof type === "object" && type !== null) {
    return matchesSource(sourceOf(type.render ?? type), match);
  }

  return false;
}

export const componentBySource =
  (match: AnyMatch): ExportFilter =>
  (value) =>
    matchesExportSource(value, match);

export const componentByName = (name: string): ExportFilter => {
  const match: AnyMatch = {
    matches: [
      new RegExp(String.raw`"data-encore-id":\s*\i\.\i\.${name}\b`),
      new RegExp(`"data-testid":"${name}"`)
    ],
    mode: "any"
  };

  const named = (value: unknown): boolean => {
    if (typeof value === "function") {
      return matchesSource(sourceOf(value), match) || (value as any).displayName === name;
    }

    if (typeof value !== "object" || value === null) {
      return false;
    }

    const component = value as any;
    if (!component.$$typeof || (!component.render && !component.type)) {
      return false;
    }

    return (
      component.displayName === name ||
      component.type?.displayName === name ||
      component.render?.displayName === name
    );
  };

  return (value) => {
    if (named(value)) {
      return true;
    }

    if (typeof value !== "object" || value === null || !(value as any).$$typeof) {
      return false;
    }

    const component = value as any;
    if (component.render && named(component.render)) {
      return true;
    }

    const { type } = component;
    if (type === value) {
      return false;
    }

    return named(type) || (type?.render ? named(type.render) : false);
  };
};
