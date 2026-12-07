import { lazyComponent } from "../components/lazyComponent.ts";
import { selectFirst, selectSource } from "../core/export.ts";
import { createApi } from "../core/late.ts";
import { moduleBySource } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type { LazyComponent } from "../components/lazyComponent.ts";
import type {
  createRoutesFromChildren as createRoutesFromChildrenT,
  Navigate as NavigateT,
  Outlet as OutletT,
  Route as RouteT,
  Router as RouterT,
  Routes as RoutesT,
  useHref as useHrefT,
  useLocation as useLocationT,
  useMatch as useMatchT,
  useNavigate as useNavigateT,
  useNavigationType as useNavigationTypeT,
  useParams as useParamsT,
  useResolvedPath as useResolvedPathT
} from "react-router";

const ROUTES_REGEX =
  /\([a-zA-Z_$][\w$]*\)\{let\{children:[a-zA-Z_$][\w$]*,location:[a-zA-Z_$][\w$]*\}=[a-zA-Z_$][\w$]*/;

const routerModule = moduleBySource(ROUTES_REGEX);

export type ReactRouterApi = {
  useHref: typeof useHrefT;
  useLocation: typeof useLocationT;
  useMatch: typeof useMatchT;
  useNavigate: typeof useNavigateT;
  useNavigationType: typeof useNavigationTypeT;
  useParams: typeof useParamsT;
  useResolvedPath: typeof useResolvedPathT;
  Router: typeof RouterT;
  Routes: typeof RoutesT;
  Route: typeof RouteT;
  Navigate: typeof NavigateT;
  Outlet: typeof OutletT;
  createRoutesFromChildren: typeof createRoutesFromChildrenT;
  InstrumentedNavigate: LazyComponent<any>;
};

export const ReactRouter = createApi<ReactRouterApi>({
  useHref: mappings.module(
    "lib/react-router/useHref",
    routerModule,
    selectSource(/\.createHref\(/)
  ),
  useLocation: mappings.module(
    "lib/react-router/useLocation",
    routerModule,
    selectSource(new RegExp(String.raw`\i\.useContext\(\i\)\.location`))
  ),
  useMatch: mappings.module(
    "lib/react-router/useMatch",
    routerModule,
    selectSource(new RegExp(String.raw`let\{pathname:\i\}=\i\(\)`))
  ),
  useNavigate: mappings.module(
    "lib/react-router/useNavigate",
    routerModule,
    selectSource(new RegExp(String.raw`\.UseNavigateStable`))
  ),
  useNavigationType: mappings.module(
    "lib/react-router/useNavigationType",
    routerModule,
    selectSource(new RegExp(String.raw`\i\.useContext\(\i\)\.navigationType`))
  ),
  useParams: mappings.module(
    "lib/react-router/useParams",
    routerModule,
    selectSource(new RegExp(String.raw`let\{matches:\i\}=\i\.useContext\(`))
  ),
  useResolvedPath: mappings.module(
    "lib/react-router/useResolvedPath",
    routerModule,
    selectSource(new RegExp(String.raw`,\{pathname:\i\}=\i\(\),[\s\S]*?return\s*\i\.useMemo\(`))
  ),
  Router: mappings.module(
    "lib/react-router/Router",
    routerModule,
    selectSource({ matches: ["navigationType", "static"], mode: "all" })
  ),
  Routes: mappings.module("lib/react-router/Routes", routerModule, selectSource(ROUTES_REGEX)),
  Route: mappings.module(
    "lib/react-router/Route",
    routerModule,
    selectSource(
      /^function [a-zA-Z_$][\w$]*\([a-zA-Z_$][\w$]*\)\{\(0,[a-zA-Z_$][\w$]*\.[a-zA-Z_$][\w$]*\)\(!1\)\}$/
    )
  ),
  Navigate: mappings.module(
    "lib/react-router/Navigate",
    routerModule,
    selectSource(new RegExp(String.raw`\.useEffect\(`))
  ),
  Outlet: mappings.module(
    "lib/react-router/Outlet",
    routerModule,
    selectSource(new RegExp(String.raw`\i\.useContext\(\i\)\.outlet`))
  ),
  createRoutesFromChildren: mappings.module(
    "lib/react-router/createRoutesFromChildren",
    routerModule,
    selectSource(new RegExp(String.raw`\.Children\.forEach\(`))
  ),
  InstrumentedNavigate: lazyComponent(
    mappings.module(
      "lib/react-router/instrumented-navigate",
      moduleBySource(new RegExp(String.raw`interactionId\?\?\i\.getInteractionId`)),
      selectFirst
    )
  )
});
