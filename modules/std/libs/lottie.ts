import { lazyObject } from "../core/late.ts";
import { exportByProps } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type * as LottieT from "lottie-web";

const ready = mappings.export<typeof LottieT>(
  "lib/lottie",
  exportByProps("loadAnimation", "setQuality")
);

export const Lottie: typeof LottieT = lazyObject("Lottie", ready);
