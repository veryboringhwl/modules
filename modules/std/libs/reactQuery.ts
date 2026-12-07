// oxlint-disable no-useless-escape

import { selectFunction, selectWhere } from "../core/export.ts";
import { createApi } from "../core/late.ts";
import { createExtendedRegExp, moduleBySource, sourceOf } from "../core/match.ts";
import { createStdPatcher, mappings } from "../core/scope.ts";

import type {
  notifyManager as notifyManagerT,
  QueryClientProvider as QueryClientProviderT,
  QueryClient as QueryClientT,
  useInfiniteQuery as useInfiniteQueryT,
  useMutation as useMutationT,
  useQueryClient as useQueryClientT,
  useQuery as useQueryT
} from "@tanstack/react-query";
import type { PersistQueryClientProvider as PersistQueryClientProviderT } from "@tanstack/react-query-persist-client";

export type ReactQueryApi = {
  QueryClient: typeof QueryClientT;

  PersistQueryClientProvider: typeof PersistQueryClientProviderT;
  QueryClientProvider: typeof QueryClientProviderT;
  notifyManager: typeof notifyManagerT;
  useMutation: typeof useMutationT;
  useQuery: typeof useQueryT;
  useQueryClient: typeof useQueryClientT;
  useInfiniteQuery: typeof useInfiniteQueryT;
};

const isFunction = (value: unknown): value is Function => typeof value === "function";

interface ReactQueryPrivates {
  QueryClient: typeof QueryClientT;
  PersistQueryClientProvider: typeof PersistQueryClientProviderT;
}

const patch = createStdPatcher("std/react-query");

const QUERY_CLIENT_CREATION = createExtendedRegExp(
  /new\s+(\i)\s*\(\{\s*defaultOptions:\{\s*queries:\{\s*gcTime:0/
);
const PERSIST_PROVIDER = createExtendedRegExp(/(\i)=\(\{\s*children:\i,\s*persistOptions:/);

const privates = patch.waitForGlobal<ReactQueryPrivates>("__Internal.__ReactQuery");

patch.module(
  { matches: ["persistOptions", "defaultQueryOptions", "getMutationCache"], mode: "all" },
  "privates",
  (source) => {
    const queryClient = source.match(QUERY_CLIENT_CREATION)?.[1];
    const persistProvider = source.match(PERSIST_PROVIDER)?.[1];

    if (!queryClient || !persistProvider) {
      throw new Error("react-query private declarations changed");
    }

    const end = source.lastIndexOf("}");
    if (end === -1) {
      throw new Error("react-query module body is missing its closing brace");
    }

    return (
      source.slice(0, end) +
      `;globalThis.__Internal.__ReactQuery={QueryClient:${queryClient},PersistQueryClientProvider:${persistProvider}};` +
      source.slice(end)
    );
  },
  { needle: "persistOptions" }
);

const DELEGATING_QUERY_HOOK =
  /function\s+[A-Za-z_$][\w$]*\s*\(\s*[A-Za-z_$][\w$]*\s*,\s*[A-Za-z_$][\w$]*\s*\)\s*\{\s*return\s*\(\s*0\s*,\s*[A-Za-z_$][\w$]*\.[A-Za-z_$][\w$]*\s*\)\s*\(\s*[A-Za-z_$][\w$]*\s*,\s*[A-Za-z_$][\w$]*\.[A-Za-z_$][\w$]*\s*,/;

const isDelegatingHook = (value: unknown): boolean =>
  isFunction(value) && DELEGATING_QUERY_HOOK.test(sourceOf(value));

const isUseQueryClient = (value: unknown): boolean =>
  isFunction(value) && sourceOf(value).includes("No QueryClient set");

export const ReactQuery = createApi<ReactQueryApi>({
  QueryClient: privates.then((value) => value.QueryClient),
  PersistQueryClientProvider: privates.then((value) => value.PersistQueryClientProvider),
  QueryClientProvider: mappings.module(
    "lib/react-query/QueryClientProvider",
    moduleBySource("No QueryClient set, use QueryClientProvider to set one"),
    selectWhere((value) => isFunction(value) && !isUseQueryClient(value))
  ),
  notifyManager: mappings.module(
    "lib/react-query/notifyManager",
    moduleBySource("setBatchNotifyFunction"),
    selectWhere(
      (value: any) =>
        isFunction(value?.batch) && isFunction(value?.batchCalls) && isFunction(value?.schedule)
    )
  ),
  useQuery: mappings.module(
    "lib/react-query/useQuery",
    moduleBySource(DELEGATING_QUERY_HOOK),
    selectWhere(isDelegatingHook)
  ),
  useQueryClient: mappings.module(
    "lib/react-query/useQueryClient",
    moduleBySource("No QueryClient set, use QueryClientProvider to set one"),
    selectWhere(isUseQueryClient)
  ),
  useMutation: mappings.module(
    "lib/react-query/useMutation",
    moduleBySource({ matches: ["mutateAsync", "observerOptionsUpdated"], mode: "all" }),
    selectFunction
  ),
  useInfiniteQuery: mappings.module(
    "lib/react-query/useInfiniteQuery",
    moduleBySource({
      matches: ["fetchPreviousPage", "fetchNextPage", "hasNextPage"],
      mode: "all"
    }),
    selectFunction
  )
});
