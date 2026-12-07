import { lazyObject } from "../core/late.ts";
import { exportByProps } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type * as Base64T from "js-base64";

const ready = mappings.export<typeof Base64T>(
  "lib/base64",
  exportByProps("fromBase64", "toBase64", "encode", "decode")
);

export const Base64: typeof Base64T = lazyObject("Base64", ready);
