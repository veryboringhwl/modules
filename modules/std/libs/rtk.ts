import { createApi } from "../core/late.ts";
import { exportBySource } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type { createAction as createActionT, createSlice as createSliceT } from "@reduxjs/toolkit";

export type RtkApi = {
  createAction: typeof createActionT;
  createSlice: typeof createSliceT;
};

const ready = {
  createAction: mappings.export<typeof createActionT>(
    "lib/rtk/createAction",
    exportBySource("prepareAction did not return an object")
  ),
  createSlice: mappings.export<typeof createSliceT>(
    "lib/rtk/createSlice",
    exportBySource("required option for createSlice")
  )
};

export const Rtk = createApi<RtkApi>(ready);
