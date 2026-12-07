import { lazyObject } from "../core/late.ts";
import { exportByProps } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type { createFocusTrap as createFocusTrapT } from "focus-trap";

const ready = mappings.export<{ createFocusTrap: typeof createFocusTrapT }>(
  "lib/focus-trap",
  exportByProps("createFocusTrap")
);

export const FocusTrap: { createFocusTrap: typeof createFocusTrapT } = lazyObject(
  "FocusTrap",
  ready
);
