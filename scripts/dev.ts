/* oxlint-disable no-console */

import { buildModules, installModules, resolveModuleDirs, runCreator } from "./vars.ts";

const dirs = await resolveModuleDirs(process.argv.slice(2));
if (dirs.length === 0) {
  console.error("usage: bun run dev [module ...]");
  process.exit(1);
}

buildModules(dirs);
await installModules(dirs);

console.log("dev: watching; patch edits trigger a client reload");
runCreator(["watch", "--modules", ...dirs], {
  stdio: "inherit"
});
