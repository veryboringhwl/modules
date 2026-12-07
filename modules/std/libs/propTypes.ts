import { lazyObject } from "../core/late.ts";
import { exportByProps } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type * as PropTypesT from "prop-types";

const ready = mappings.export<typeof PropTypesT>(
  "lib/prop-types",
  exportByProps("checkPropTypes", "resetWarningCache")
);

export const PropTypes: typeof PropTypesT = lazyObject("PropTypes", ready);
