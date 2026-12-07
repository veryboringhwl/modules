export const WRAPPED_FACTORY = Symbol("std.wrapped.factory");

export const ORIGINAL_FACTORY = Symbol("std.original.factory");

export function factorySource(factory: unknown): string {
  if (typeof factory !== "function") {
    return "";
  }

  const original = (factory as unknown as Record<PropertyKey, unknown>)[ORIGINAL_FACTORY];
  return Function.prototype.toString.call(typeof original === "function" ? original : factory);
}

export function sourceOf(value: unknown): string {
  return typeof value === "function" ? factorySource(value) : "";
}

export function normalizeFactorySource(raw: string): string {
  const source = raw.trim();

  if (
    source.startsWith("function") ||
    source.startsWith("async function") ||
    source.startsWith("(") ||
    /^(?:async\s+)?[A-Za-z_$][\w$]*\s*=>/.test(source)
  ) {
    return source;
  }

  const firstParen = source.indexOf("(");
  const firstBrace = source.indexOf("{");
  if (firstParen > 0 && firstParen < firstBrace) {
    return "function" + source.slice(firstParen);
  }

  return source;
}
