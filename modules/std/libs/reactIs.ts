import { lazyObject } from "../core/late.ts";
import { exportByProps } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type * as ReactIsT from "react-is";

const ready = mappings.export<typeof ReactIsT>(
  "lib/react-is",
  exportByProps("isValidElementType", "typeOf", "isFragment")
);

export const ReactIs: typeof ReactIsT = lazyObject("ReactIs", ready);
