import { selectSource, selectWhere } from "../core/export.ts";
import { createApi } from "../core/late.ts";
import { moduleBySource, sourceOf } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type { create as createT, useStore as useStoreT } from "zustand";

const zustandModule = moduleBySource("useSyncExternalStore(e.subscribe");

export type ZustandApi = {
  create: typeof createT;
  useStore: typeof useStoreT;
};

const ready = {
  create: mappings.module<typeof createT>(
    "lib/zustand/create",
    zustandModule,
    selectWhere(
      (value) => typeof value === "function" && !sourceOf(value).includes("useSyncExternalStore")
    )
  ),
  useStore: mappings.module<typeof useStoreT>(
    "lib/zustand/useStore",
    zustandModule,
    selectSource("useSyncExternalStore")
  )
};

export const Zustand = createApi<ZustandApi>(ready);
