import { lazyCallable } from "../core/late.ts";
import { createStdPatcher } from "../core/scope.ts";

import type tippy from "tippy.js";

export type TippyAPI = typeof tippy;

const patch = createStdPatcher("std/tippy");

export const tippyReady = patch.waitForGlobal<TippyAPI>("__Internal.__Tippy");

export const Tippy: TippyAPI = lazyCallable("Tippy", tippyReady);

patch.module(
  ".setDefaultProps=",
  "tippy",
  (source) =>
    source.replace(/([a-zA-Z_$][\w$]*)\.setDefaultProps=/, "globalThis.__Internal.__Tippy=$1;$&"),
  { all: true }
);
