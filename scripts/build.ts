/* oxlint-disable no-console */

import { buildModules, resolveModuleDirs } from "./vars.ts";

const dirs = await resolveModuleDirs(process.argv.slice(2));
buildModules(dirs);
console.log("Done");
