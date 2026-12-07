import { createApi } from "../core/late.ts";
import { exportBySource } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type { assign as assignT, createMachine as createMachineT } from "xstate";

export type InterpretFn = (machine: any, options?: any) => any;

export type XStateApi = {
  createMachine: typeof createMachineT;
  interpret: InterpretFn;
  assign: typeof assignT;
};

const ready = {
  createMachine: mappings.export<typeof createMachineT>(
    "lib/xstate/createMachine",
    exportBySource({ matches: ["_options", "initialState"], mode: "all" })
  ),
  interpret: mappings.export<InterpretFn>(
    "lib/xstate/interpret",
    exportBySource({ matches: ["_machine", "NotStarted"], mode: "all" })
  ),
  assign: mappings.export<typeof assignT>(
    "lib/xstate/assign",
    exportBySource('type:"xstate.assign"')
  )
};

export const XState = createApi<XStateApi>(ready);
