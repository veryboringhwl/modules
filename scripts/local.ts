/* oxlint-disable no-console */

import { spawnSync } from "node:child_process";
import { join } from "node:path";

import { MODULE_ROOT, REPO_ROOT, resolveModuleDirs } from "./vars.ts";

const BIN_NAME = process.platform === "win32" ? "creator.exe" : "creator";
const DEFAULT_BIN = join(REPO_ROOT, "creator", "target", "release", BIN_NAME);
const override = process.env["CREATOR_BIN"];
const BIN_PATH = override ?? DEFAULT_BIN;

if (override === undefined) {
  const buildResult = spawnSync("cargo", ["build", "--release"], {
    cwd: join(REPO_ROOT, "creator"),
    stdio: "inherit"
  });
  if (buildResult.status !== 0) process.exit(buildResult.status ?? 1);
}

const [subcommand, ...rest] = process.argv.slice(2);

switch (subcommand) {
  case "build": {
    const dirs = await resolveModuleDirs(rest);
    runOne(["build", "--modules", ...dirs, "--react-compiler"]);
    break;
  }

  case "watch": {
    const dirs = await resolveModuleDirs(rest);
    runOne(["watch", "--modules", ...dirs, "--react-compiler"]);
    break;
  }

  case "release": {
    const dirs = await resolveModuleDirs(rest);
    runOne(["release", ...dirs, "--react-compiler"]);
    break;
  }

  case undefined:
    runOne([]);
    break;

  default:
    runOne([subcommand, ...rest]);
}

function runOne(args: string[]): never {
  const result = spawnSync(BIN_PATH, args, {
    cwd: MODULE_ROOT,
    stdio: "inherit"
  });
  if (result.error) {
    console.error(`failed to run ${BIN_PATH}: ${result.error.message}`);
    process.exit(1);
  }
  process.exit(result.status ?? 1);
}
