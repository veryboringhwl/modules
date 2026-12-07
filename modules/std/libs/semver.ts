import { lazyObject } from "../core/late.ts";
import { exportByProps } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type * as SemverT from "semver";

const ready = mappings.export<typeof SemverT>(
  "lib/semver",
  exportByProps("satisfies", "coerce", "SEMVER_SPEC_VERSION")
);

export const Semver: typeof SemverT = lazyObject("Semver", ready);
