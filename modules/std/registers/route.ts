import { replace } from "/hooks/patch.ts";

import { getStdInternal } from "../core/internal.ts";
import { Registry, registerRegistry } from "../core/registry.ts";
import { createStdPatcher, deferStd } from "../core/scope.ts";

import type React from "react";

const registry = new Registry<React.ReactNode>();
deferStd(registerRegistry("route", registry));

getStdInternal().__renderRoutes = () => registry.all();

const patch = createStdPatcher("std/route");

patch.module(
  'path:"/search/*"',
  "route",
  replace(
    /(\(0,[a-zA-Z_$][\w$]*\.jsx\)\([a-zA-Z_$][\w$]*\.[a-zA-Z_$][\w$]*,\{[^{]*path:"\/search\/\*")/,
    "...globalThis.__Internal.__renderRoutes(),$1"
  )
);

patch.module(
  '["","/","/home/",',
  "spicetify-topbar",
  replace('["","/","/home/",', '["","/","/home/","/spicetify/*",'),
  { lazy: true }
);
