/* oxlint-disable no-console */

import { installModules, resolveModuleDirs } from "./vars.ts";

await installModules(await resolveModuleDirs(process.argv.slice(2)));
