/* oxlint-disable no-console */

import { MODULE_ROOT, resolveModuleDirs, runCreator } from "./vars.ts";
const args = process.argv.slice(2);
const dirs = await resolveModuleDirs(args);

console.log(`Watching ${dirs.length} module(s)`);

const result = runCreator(["watch", "--modules", ...dirs, "--react-compiler"], {
  cwd: MODULE_ROOT,
  stdio: "inherit"
});

process.exit(result.status ?? 1);
