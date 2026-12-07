import { replace } from "/hooks/patch.ts";

import { getStdInternal } from "../core/internal.ts";
import { Registry, registerRegistry } from "../core/registry.ts";
import { createStdPatcher, deferStd } from "../core/scope.ts";
import { React } from "../libs/react.ts";
import { MultiProvider, RootChildren } from "./render.tsx";

const childrenRegistry = new Registry<React.ReactNode>();
const providersRegistry = new Registry<React.ReactNode>();
deferStd(registerRegistry("rootChild", childrenRegistry));
deferStd(registerRegistry("rootProvider", providersRegistry));

export default [childrenRegistry, providersRegistry];

const std = getStdInternal();

std.__renderRootChildren = () => React.createElement(RootChildren, { registry: childrenRegistry });

std.__renderRootProviders = (providers: React.ReactElement[]) =>
  [providers, React.createElement(MultiProvider, { registry: providersRegistry })].flat();

const patch = createStdPatcher("std/root");

patch.module(
  /\bproviders:([a-zA-Z_$][\w$]*),children:\[([^\]]+"data-testid":"root")/,
  "root",
  replace(
    /\bproviders:([a-zA-Z_$][\w$]*),children:\[([^\]]+"data-testid":"root")/,
    "providers:globalThis.__Internal.__renderRootProviders($1),children:[globalThis.__Internal.__renderRootChildren(),$2"
  ),
  { needle: '"data-testid":"root"' }
);
