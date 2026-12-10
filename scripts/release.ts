/* oxlint-disable no-console */

import { OFFICIAL_MODULES, resolveModuleDirs, runCreator } from "./vars.ts";

function option(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
}

const downloadBase = option("--download-base-url") ?? process.env["MODULES_DOWNLOAD_BASE"];
const catalog = option("--catalog") ?? process.env["MODULES_CATALOG"] ?? "vault.json";
const rest: string[] = [];

if (!downloadBase) {
  console.error(
    "A release needs a public download base URL. Pass --download-base-url or set MODULES_DOWNLOAD_BASE. Use bun run build for local builds."
  );
  process.exit(1);
}

for (let index = 2; index < process.argv.length; index += 1) {
  const value = process.argv[index]!;
  if (value === "--download-base-url" || value === "--catalog") {
    index += 1;
    continue;
  }
  rest.push(value);
}

const dirs = await resolveModuleDirs(rest.length === 0 ? [...OFFICIAL_MODULES] : rest);

const RECOMMENDED_MODULES = ["std", "marketplace"];

console.log("Releasing " + dirs.length + " module(s)");

const args = [
  "release",
  ...dirs,
  "--output-dir",
  "dist",
  ...RECOMMENDED_MODULES.flatMap((id) => ["--recommended", id]),
  "--react-compiler"
];

if (downloadBase) {
  args.push("--download-base-url", downloadBase);
}

if (catalog) {
  args.push("--catalog", catalog);
}

const result = runCreator(args, { stdio: "inherit" });
process.exit(result.status ?? 1);
