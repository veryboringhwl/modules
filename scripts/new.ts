/* oxlint-disable no-console */

import { runCreator } from "./vars.ts";

const result = runCreator(["new", ...process.argv.slice(2)], { stdio: "inherit" });
process.exit(result.status ?? 1);
