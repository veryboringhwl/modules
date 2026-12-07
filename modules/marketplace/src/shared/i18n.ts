import en from "./locales/en.ts";

type Params = Record<string, unknown>;

function lookup(source: unknown, key: string): unknown {
  let current = source;
  for (const part of key.split(".")) {
    if (current === null || typeof current !== "object") {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

function interpolate(template: string, params: Params | undefined): string {
  if (!params) {
    return template;
  }
  return template.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (match, name: string) => {
    const value = params[name];
    return value === undefined ? match : String(value);
  });
}

export function t(key: string, params?: Params): string {
  const value = lookup(en.translation, key);
  if (typeof value !== "string") {
    return key;
  }
  return interpolate(value, params);
}
