/* oxlint-disable no-console */

import { resolveModuleDirs, uninstallModules } from "./vars.ts";

await uninstallModules(await resolveModuleDirs(process.argv.slice(2)));
