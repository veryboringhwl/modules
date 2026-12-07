/* oxlint-disable no-console */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";

export const MODULE_ROOT = resolve(import.meta.dirname!, "..");
export const MODULES_DIR = join(MODULE_ROOT, "modules");
export const OFFICIAL_MODULES = [
  "std",
  "marketplace",
  "style-smith",
  "adblock",
  "experimental-features",
  "spicetify-theme"
] as const;
export const REPO_ROOT = resolve(MODULE_ROOT, "..");
export const CREATOR_ENTRY = join(REPO_ROOT, "creator", "jsr", "mod.ts");
export const LOCAL_CREATOR_BIN = join(
  REPO_ROOT,
  "creator",
  "target",
  "release",
  process.platform === "win32" ? "creator.exe" : "creator"
);

export function runCreator(
  args: string[],
  options: { cwd?: string; stdio?: "pipe" | "inherit" } = {}
) {
  const cwd = options.cwd ?? MODULE_ROOT;
  const stdio = options.stdio ?? "inherit";
  const bin = process.env["CREATOR_BIN"] ?? LOCAL_CREATOR_BIN;

  if (existsSync(bin)) {
    return spawnSync(bin, args, { cwd, stdio, encoding: "utf-8" });
  }

  return spawnSync("bun", ["run", CREATOR_ENTRY, ...args], {
    cwd,
    stdio,
    encoding: "utf-8"
  });
}

export async function getFullId(module: string): Promise<string> {
  const metadataPath = join(MODULES_DIR, module, "metadata.json");
  const metadata = JSON.parse(await readFile(metadataPath, "utf-8"));
  return `${module}@${metadata.version}`;
}

export function moduleName(dir: string): string {
  return dir.replaceAll("\\", "/").split("/").pop() ?? dir;
}

export function runSpicetify(args: string[]): void {
  const result = spawnSync("spicetify", args, { cwd: MODULE_ROOT, stdio: "inherit" });
  if (result.error || result.status !== 0) {
    console.error(
      `spicetify ${args.join(" ")} failed: ` +
        String(result.error ?? `exit ${String(result.status)}`)
    );
    process.exit(result.status ?? 1);
  }
}

export function buildModules(dirs: string[]): void {
  if (dirs.length === 0) {
    return;
  }

  const result = runCreator(["build", "--modules", ...dirs, "--react-compiler"], {
    cwd: MODULE_ROOT,
    stdio: "inherit"
  });

  if (result.status !== 0) {
    throw new Error(`module build failed with code ${String(result.status)}`);
  }
}

export async function installModules(dirs: string[]): Promise<void> {
  for (const dir of dirs) {
    const id = await getFullId(moduleName(dir));
    console.log(`Installing ${id}`);
    runSpicetify(["pkg", "install", id, dir]);
    runSpicetify(["pkg", "enable", id]);
  }
}

export async function uninstallModules(dirs: string[]): Promise<void> {
  for (const dir of dirs) {
    const id = await getFullId(moduleName(dir));
    console.log(`Uninstalling ${id}`);
    runSpicetify(["pkg", "uninstall", id, "--cascade"]);
  }
}

export async function resolveModuleDirs(args: string[]): Promise<string[]> {
  const dirs = await getModuleDirs();
  if (args.length === 0) {
    return dirs;
  }

  return args.map((arg) => {
    const normalized = arg.replaceAll("\\", "/");
    const known = dirs.find(
      (dir) => moduleName(dir) === normalized || dir.replaceAll("\\", "/") === normalized
    );

    if (known) {
      return known;
    }

    if (normalized.includes("/")) {
      return arg;
    }

    return join("modules", arg);
  });
}

export async function getModuleDirs(): Promise<string[]> {
  const dirs: string[] = [];
  try {
    const entries = await readdir(MODULES_DIR, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory() && existsSync(join(MODULES_DIR, entry.name, "metadata.json"))) {
        dirs.push(join("modules", entry.name));
      }
    }
  } catch {
    console.warn("The 'modules' directory was not found.");
  }
  return dirs;
}
