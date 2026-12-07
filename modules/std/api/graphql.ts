import { createApi } from "../core/late.ts";
import { exportBySource, sourceOf } from "../core/match.ts";
import { forEachModuleFactory, onModuleExecuted } from "../core/runtime/index.ts";
import { onModuleDefined, onModuleRequireReady } from "../core/runtime/index.ts";
import { deferStd, mappings } from "../core/scope.ts";
import { platformReady } from "./platform.ts";

export type GraphQLOp = "query" | "mutation";
export type GraphQLDef<N extends string, O extends GraphQLOp> = {
  name: N;
  operation: O;
  sha256Hash: string;
  value: null;
};
export type GraphQLDefs = {
  [O in GraphQLOp]: { [N in string]: GraphQLDef<N, O> };
};

export const GraphQLDefs = {
  query: {},
  mutation: {}
} as GraphQLDefs;

const GRAPHQL_DEFINITION =
  /new [\w$]+\.[\w$]+\("(?<name>\w+)","(?<operation>query|mutation)","(?<sha256Hash>[a-f0-9]{64})",null\)/g;

function addDefinition(operation: GraphQLOp, name: string, sha256Hash: string): void {
  GraphQLDefs[operation][name] = { name, operation, sha256Hash, value: null };
}

function collectDefinitions(factory: unknown): void {
  if (typeof factory !== "function") {
    return;
  }

  for (const match of sourceOf(factory).matchAll(GRAPHQL_DEFINITION)) {
    const { groups } = match;
    if (!groups) continue;
    addDefinition(
      groups["operation"] as GraphQLOp,
      groups["name"] as string,
      groups["sha256Hash"] as string
    );
  }
}

function scanDefinedModules(): void {
  forEachModuleFactory((_id, factory) => collectDefinitions(factory));
}

deferStd(onModuleRequireReady(scanDefinedModules));

deferStd(
  onModuleDefined((_id, factory) => {
    collectDefinitions(factory);
  })
);

const isGraphQLDef = (value: unknown): value is GraphQLDef<string, GraphQLOp> => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const def = value as {
    name?: unknown;
    operation?: unknown;
    sha256Hash?: unknown;
    value?: unknown;
  };

  return (
    typeof def.name === "string" &&
    (def.operation === "query" || def.operation === "mutation") &&
    typeof def.sha256Hash === "string" &&
    def.sha256Hash.length === 64 &&
    Object.hasOwn(def, "value") &&
    Object.hasOwn(def, "sha256Hash")
  );
};

deferStd(
  onModuleExecuted((_id, exports) => {
    if (!exports || typeof exports !== "object") {
      return;
    }

    for (const value of Object.values(exports)) {
      if (isGraphQLDef(value)) {
        GraphQLDefs[value.operation][value.name] = value;
      }
    }
  })
);

export type GraphQLApi = {
  Request: (query: unknown, variables: unknown) => Promise<unknown>;
  Context: any;
  Handler: any;
};

export const GraphQL = createApi<GraphQLApi>({
  Request: platformReady.then((platform) => platform.getGraphQLLoader()),
  Context: mappings.export<any>(
    "api/graphql/context",
    exportBySource({ matches: ["subscription", "mutation"], mode: "all" })
  ),
  Handler: mappings.export<any>(
    "api/graphql/handler",
    exportBySource("GraphQL subscriptions are not supported")
  )
});
