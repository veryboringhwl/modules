import { lazyCallable } from "../core/late.ts";
import { exportBySource } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type { createSelector } from "reselect";

const ready = mappings.export<typeof createSelector>(
  "lib/reselect/createSelector",
  exportBySource("createSelector expects an output function")
);

export const Reselect = {
  createSelector: lazyCallable<typeof createSelector>("Reselect.createSelector", ready)
};
