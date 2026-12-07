/* oxlint-disable no-console */

import { spawnSync } from "node:child_process";
import { cp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const HERE = import.meta.dirname!;
const TYPES_ROOT = resolve(HERE, "..");
const MODULES_ROOT = resolve(TYPES_ROOT, "..");
const REPO_ROOT = resolve(MODULES_ROOT, "..");
const HOOKS_ROOT = join(REPO_ROOT, "hooks");
const TSC = join(MODULES_ROOT, "node_modules", "typescript", "bin", "tsc");
const HOOKS_OUT = join(TYPES_ROOT, "hooks");
const STD_OUT = join(TYPES_ROOT, "std");
const STYLE_SMITH_OUT = join(TYPES_ROOT, "style-smith");
const HOOKS_CONFIG = join(TYPES_ROOT, ".tsconfig.hooks.json");
const STD_CONFIG = join(TYPES_ROOT, ".tsconfig.std.json");
const STYLE_SMITH_CONFIG = join(TYPES_ROOT, ".tsconfig.style-smith.json");

const common = {
  target: "ESNext",
  module: "ESNext",
  moduleResolution: "bundler",
  strict: true,
  declaration: true,
  emitDeclarationOnly: true,
  allowImportingTsExtensions: true,
  skipLibCheck: true,
  esModuleInterop: true,
  allowSyntheticDefaultImports: true,
  types: ["node"]
};

async function clean(path: string) {
  await rm(path, { recursive: true, force: true });
}

async function runTsc(config: string) {
  const result = spawnSync(process.execPath, [TSC, "-p", config], {
    cwd: TYPES_ROOT,
    stdio: "inherit"
  });

  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error("tsc failed with code " + String(result.status));
  }
}

async function countDeclarations(root: string): Promise<number> {
  let count = 0;
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) count += await countDeclarations(path);
    else if (entry.name.endsWith(".d.ts")) count += 1;
  }
  return count;
}

async function buildHooks() {
  const config = {
    compilerOptions: {
      ...common,
      lib: ["DOM", "DOM.Iterable", "ESNext"],
      outDir: "./hooks",
      rootDir: "../../hooks"
    },
    include: [
      "../../hooks/module.ts",
      "../../hooks/patch.ts",
      "../../hooks/env.ts",
      "../../hooks/lifecycleAdvice.ts",
      "../../hooks/PlatformAutoGen.d.ts"
    ]
  };

  await writeFile(HOOKS_CONFIG, JSON.stringify(config, null, 2));
  await runTsc(HOOKS_CONFIG);

  await cp(join(HOOKS_ROOT, "PlatformAutoGen.d.ts"), join(HOOKS_OUT, "PlatformAutoGen.d.ts"));
}

async function buildStd() {
  const config = {
    compilerOptions: {
      ...common,
      jsx: "react-jsx",
      lib: ["DOM", "DOM.Iterable", "ESNext"],
      outDir: "./std",
      rootDir: "../modules/std",
      paths: {
        "/hooks/*": ["./hooks/*"],
        "/modules/std/*": ["../modules/std/*"]
      }
    },
    include: ["../modules/std/**/*.ts", "../modules/std/**/*.tsx"]
  };

  await writeFile(STD_CONFIG, JSON.stringify(config, null, 2));
  await runTsc(STD_CONFIG);
}

async function buildStyleSmith() {
  const config = {
    compilerOptions: {
      ...common,
      jsx: "react-jsx",
      lib: ["DOM", "DOM.Iterable", "ESNext"],
      outDir: "./style-smith",
      rootDir: "../modules/style-smith",
      paths: {
        "/hooks/*": ["./hooks/*"],
        "/modules/std/*": ["./std/*"]
      }
    },
    include: ["../modules/style-smith/**/*.ts", "../modules/style-smith/**/*.tsx"]
  };

  await writeFile(STYLE_SMITH_CONFIG, JSON.stringify(config, null, 2));
  await runTsc(STYLE_SMITH_CONFIG);
}

try {
  await clean(HOOKS_OUT);
  await clean(STD_OUT);
  await clean(STYLE_SMITH_OUT);
  await mkdir(HOOKS_OUT, { recursive: true });
  await mkdir(STD_OUT, { recursive: true });
  await mkdir(STYLE_SMITH_OUT, { recursive: true });

  await buildHooks();
  await buildStd();
  await buildStyleSmith();

  const hooks = await countDeclarations(HOOKS_OUT);
  const std = await countDeclarations(STD_OUT);
  const styleSmith = await countDeclarations(STYLE_SMITH_OUT);
  console.log(`[types] hooks: ${hooks} declaration(s)`);
  console.log(`[types] std: ${std} declaration(s)`);
  console.log(`[types] style-smith: ${styleSmith} declaration(s)`);
} finally {
  await clean(HOOKS_CONFIG);
  await clean(STD_CONFIG);
  await clean(STYLE_SMITH_CONFIG);
}
