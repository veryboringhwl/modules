import { lazyCallable } from "../core/late.ts";
import { exportByProps } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type MousetrapT from "mousetrap";

const ready = mappings.export<typeof MousetrapT>("lib/mousetrap", exportByProps("addKeycodes"));

export const Mousetrap: typeof MousetrapT = lazyCallable("Mousetrap", ready);
