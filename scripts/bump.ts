/* oxlint-disable no-console */

import { appendFile, readdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { inc } from "semver";

import { OFFICIAL_MODULES } from "./vars.ts";

type Bump = "major" | "minor" | "patch";
type Metadata = { name?: unknown; version?: unknown };

const ROOT = resolve(import.meta.dirname!, "..");
const MODULES_ROOT = join(ROOT, "modules");
const PACKAGE_PATH = join(ROOT, "package.json");
const bumpArg = process.argv[2] ?? "patch";

if (bumpArg !== "major" && bumpArg !== "minor" && bumpArg !== "patch") {
  console.error("usage: bun run bump <major|minor|patch> [module ...]");
  process.exit(1);
}

const bump: Bump = bumpArg;
const requested = process.argv.slice(3).join(" ").split(/\s+/).filter(Boolean);

function bumpVersion(version: unknown, label: string): string {
  if (typeof version !== "string") {
    throw new Error(label + " has no version string");
  }

  const next = inc(version, bump);
  if (next === null) {
    throw new Error(label + " has invalid version '" + version + "'");
  }
  return next;
}

async function moduleDirectories(): Promise<string[]> {
  const entries = await readdir(MODULES_ROOT, { withFileTypes: true });
  const available = new Set(
    entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name)
  );
  return OFFICIAL_MODULES.filter((name) => available.has(name));
}

async function bumpModule(name: string): Promise<{ name: string; from: string; to: string }> {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) {
    throw new Error("invalid module name '" + name + "'");
  }

  const path = join(MODULES_ROOT, name, "metadata.json");
  const metadata = JSON.parse(await readFile(path, "utf8")) as Metadata;
  const from = typeof metadata.version === "string" ? metadata.version : null;
  if (from === null) {
    throw new Error("module '" + name + "' has no version string");
  }

  const to = bumpVersion(from, "module '" + name + "'");
  metadata.version = to;
  await writeFile(path, JSON.stringify(metadata, null, 2) + "\n");
  return { name, from, to };
}

const names = requested.length > 0 ? requested : await moduleDirectories();
const results: Array<{ name: string; from: string; to: string }> = [];

for (const name of names) {
  results.push(await bumpModule(name));
}

const packageJson = JSON.parse(await readFile(PACKAGE_PATH, "utf8")) as Metadata;
const packageFrom = typeof packageJson.version === "string" ? packageJson.version : "0.0.0";
const packageTo = bumpVersion(packageFrom, "modules package");
packageJson.version = packageTo;
await writeFile(PACKAGE_PATH, JSON.stringify(packageJson, null, 2) + "\n");

for (const result of results) {
  console.log("  " + result.name + ": " + result.from + " -> " + result.to);
}
console.log("  modules: " + packageFrom + " -> " + packageTo);

const output = process.env["GITHUB_OUTPUT"];
if (output) {
  await appendFile(output, "version=" + packageTo + "\n");
}
