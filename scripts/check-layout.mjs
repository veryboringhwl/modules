/* oxlint-disable no-console */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const HERE = dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const ROOT = resolve(HERE, "..", "modules", "std");
const MODULES_ROOT = resolve(HERE, "..", "modules");
const HOOKS_ROOT = resolve(HERE, "..", "..", "hooks");

const LAYERS = ["core", "host", "api", "libs", "features", "components", "hooks", "registers"];
const ALLOWED = {
  core: new Set(["core"]),
  host: new Set(["core", "host"]),
  api: new Set(["core", "host", "api"]),
  libs: new Set(["core", "host", "api", "libs", "components"]),

  features: new Set(["core", "host", "api", "libs", "hooks", "features"]),
  components: new Set(["core", "host", "api", "libs", "features", "components", "hooks"]),
  hooks: new Set(["core", "host", "api", "libs", "features", "components", "hooks"]),
  registers: new Set([
    "core",
    "host",
    "api",
    "libs",
    "features",
    "components",
    "hooks",
    "registers"
  ])
};
const FORBIDDEN = new Set(["misc", "utils", "helpers", "common", "shared", "_legacy"]);

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(path));
    else out.push(path);
  }
  return out;
}

function layerOf(path) {
  const first = relative(ROOT, path).split(/[\\/]/)[0];
  return LAYERS.includes(first) ? first : null;
}

function withoutExt(path) {
  return path.replace(/\.(tsx?|mts|jsx?|mjs)$/, "");
}

function resolveSpecifier(from, specifier) {
  if (specifier.startsWith("/modules/std/")) {
    return join(ROOT, specifier.slice("/modules/std/".length));
  }
  if (specifier.startsWith("/modules/")) {
    return join(MODULES_ROOT, specifier.slice("/modules/".length));
  }
  if (specifier.startsWith("/hooks/")) {
    return join(HOOKS_ROOT, specifier.slice("/hooks/".length));
  }
  if (specifier.startsWith(".")) {
    return resolve(dirname(from), specifier.split("?")[0]);
  }
  return null;
}

function importsOf(path) {
  const source = readFileSync(path, "utf8");
  const edges = [];
  const re = /(?:^|[\n;}])\s*(import|export)\s+(type\s+)?[\s\S]*?from\s*["']([^"']+)["']/g;
  for (const match of source.matchAll(re)) {
    const index = match.index ?? 0;
    const line = source.slice(0, index).split("\n").length;
    edges.push({ specifier: match[3], typeOnly: match[2] !== undefined, line });
  }
  for (const match of source.matchAll(/import\s*\(\s*["']([^"']+)["']/g)) {
    const index = match.index ?? 0;
    edges.push({
      specifier: match[1],
      typeOnly: false,
      line: source.slice(0, index).split("\n").length
    });
  }
  for (const match of source.matchAll(/\bimport\s*["']([^"']+)["']/g)) {
    const index = match.index ?? 0;
    edges.push({
      specifier: match[1],
      typeOnly: false,
      line: source.slice(0, index).split("\n").length
    });
  }
  return edges;
}

const errors = [];
for (const layer of LAYERS) {
  for (const name of FORBIDDEN) {
    if (existsSync(join(ROOT, layer, name))) {
      errors.push(`forbidden folder name '${layer}/${name}'`);
    }
  }
}

const files = walk(ROOT).filter((path) => /\.[cm]?tsx?$/.test(path) && !path.endsWith(".d.ts"));
const graph = new Map();
let edgeCount = 0;

for (const file of files) {
  const fromLayer = layerOf(file);
  if (!fromLayer) continue;
  const targets = [];
  for (const edge of importsOf(file)) {
    const target = resolveSpecifier(file, edge.specifier);
    if (!target) continue;
    edgeCount++;
    targets.push(withoutExt(target));

    if (target.startsWith(HOOKS_ROOT)) continue;
    if (!target.startsWith(ROOT)) continue;
    const toLayer = layerOf(target);
    if (!toLayer) {
      errors.push(
        `${relative(ROOT, file)}:${edge.line} imports '${edge.specifier}' outside a declared layer`
      );
      continue;
    }
    if (!edge.typeOnly && !ALLOWED[fromLayer].has(toLayer)) {
      errors.push(
        `${relative(ROOT, file)}:${edge.line} ${fromLayer} may not import ${toLayer} ('${edge.specifier}')`
      );
    }
  }
  graph.set(withoutExt(file), targets);
}

const state = new Map();
const stack = [];
function visit(node) {
  state.set(node, 1);
  stack.push(node);
  for (const next of graph.get(node) ?? []) {
    const status = state.get(next) ?? 0;
    if (status === 0) visit(next);
    else if (status === 1) {
      errors.push(
        "import cycle: " +
          [...stack.slice(stack.indexOf(next)), next]
            .map((path) => relative(ROOT, path))
            .join(" -> ")
      );
    }
  }
  stack.pop();
  state.set(node, 2);
}
for (const node of graph.keys()) if ((state.get(node) ?? 0) === 0) visit(node);

const generated = walk(ROOT).filter((path) => /\.js$/.test(path));
for (const path of generated) {
  const rel = relative(ROOT, path);
  const base = path.replace(/\.js$/, "");
  const source = [base + ".ts", base + ".tsx"].find(existsSync);
  if (!source) {
    errors.push(`generated ${rel} has no source`);
    continue;
  }

  const first = readFileSync(path, "utf8").split("\n", 1)[0] ?? "";
  if (!first.includes("@spicetify/generated")) {
    errors.push(`generated ${rel} is missing the generated marker; rebuild`);
  }
}

const names = new Map();
for (const file of walk(MODULES_ROOT).filter((path) => path.endsWith("metadata.json"))) {
  const data = JSON.parse(readFileSync(file, "utf8"));
  if (!data.name) continue;
  const rel = relative(MODULES_ROOT, file);
  if (names.has(data.name)) {
    errors.push(`duplicate module name '${data.name}': ${names.get(data.name)} and ${rel}`);
  } else {
    names.set(data.name, rel);
  }
}

if (errors.length > 0) {
  console.error("[layout] failed");
  for (const error of errors) console.error("  - " + error);
  process.exit(1);
}
console.log(`[layout] ok: ${files.length} files, ${edgeCount} imports, ${names.size} modules`);
