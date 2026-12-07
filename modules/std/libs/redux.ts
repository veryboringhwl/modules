import { lazyComponent } from "../components/lazyComponent.ts";
import { createApi } from "../core/late.ts";
import { componentBySource, exportBySource } from "../core/match.ts";
import { createStdPatcher, mappings } from "../core/scope.ts";

import type React from "react";
import type {
  connect as connectT,
  ProviderProps,
  useSelector as useSelectorT,
  useDispatch as useDispatchT,
  useStore as useStoreT
} from "react-redux";
import type {
  applyMiddleware as applyMiddlewareT,
  combineReducers as combineReducersT,
  compose as composeT,
  createStore as createStoreT,
  Store as StoreT
} from "redux";

export type ReduxStoreT = StoreT;

export type ReduxApi = {
  store: StoreT;
  Provider: React.FC<ProviderProps>;
  connect: typeof connectT;
  useSelector: typeof useSelectorT;
  useDispatch: typeof useDispatchT;
  useStore: typeof useStoreT;
  combineReducers: typeof combineReducersT;
  applyMiddleware: typeof applyMiddlewareT;
  compose: typeof composeT;
  createStore: typeof createStoreT;
};

const patch = createStdPatcher("std/redux");

patch.module({ matches: ["store:", "platform:"], mode: "all" }, "store", (source) =>
  source.replace(
    /\.jsx\)\(([a-zA-Z_$][\w$]*),\{store:([a-zA-Z_$][\w$]*),platform:([a-zA-Z_$][\w$]*)\}\)/,
    ".jsx)($1,{store:globalThis.__Internal.__ReduxStore=$2,platform:globalThis.__Internal.__Platform=$3})"
  )
);

export const reduxReady = patch.waitForGlobal<ReduxStoreT>("__Internal.__ReduxStore");

export const Redux = createApi<ReduxApi>({
  store: reduxReady,
  Provider: lazyComponent<any>(
    mappings.export<any>(
      "redux/Provider",
      componentBySource({ matches: ["notifyNestedSubs", "serverState"], mode: "all" })
    )
  ),
  connect: mappings.export<typeof connectT>("redux/connect", exportBySource("initMapStateToProps")),
  useSelector: mappings.export<typeof useSelectorT>(
    "redux/useSelector",
    exportBySource({
      matches: [new RegExp(String.raw`{equalityFn:\i`), "addNestedSub"],
      mode: "all"
    })
  ),
  useDispatch: mappings.export<typeof useDispatchT>(
    "redux/useDispatch",
    exportBySource(new RegExp(String.raw`=>\i\(\)\.dispatch`))
  ),
  useStore: mappings.export<typeof useStoreT>(
    "redux/useStore",
    exportBySource(new RegExp(String.raw`let\{store:\i\}=\i\(\)`))
  ),
  combineReducers: mappings.export<typeof combineReducersT>(
    "redux/combineReducers",
    exportBySource(new RegExp(String.raw`type:\i\.PROBE_UNKNOWN_ACTION\(\)`))
  ),
  applyMiddleware: mappings.export<typeof applyMiddlewareT>(
    "redux/applyMiddleware",
    exportBySource({ matches: ["getState", "dispatch:", "map("], mode: "all" })
  ),
  compose: mappings.export<typeof composeT>(
    "redux/compose",
    exportBySource({
      matches: [new RegExp(String.raw`0===\i\.length`), "void 0,arguments"],
      mode: "all"
    })
  ),
  createStore: mappings.export<typeof createStoreT>(
    "redux/createStore",
    exportBySource("replaceReducer")
  )
});
