import { getStdInternal } from "../core/internal.ts";
import { Registry, registerRegistry } from "../core/registry.ts";
import { createStdPatcher, deferStd } from "../core/scope.ts";
import { React } from "../libs/react.ts";

const menuPatch = createStdPatcher("std/menu-layout");

menuPatch.module(
  { matches: ["getInitialFocusElement", "encore-layout-themes", "EncoreMenu"], mode: "all" },
  "menu-items",
  (source) => {
    const trigger = source.match(/\{triggerElement:([\w_$]+)\}=\(0,[\w_$]+\.fd\)\(\)/)?.[1];
    const withinPopover = source.match(/withinPopover:([\w_$]+)=!1/)?.[1];

    if (!trigger || !withinPopover) {
      throw new Error("menu layout changed");
    }

    const next = source.replace(
      /(\.\.\.[\w_$]+,children:)([\w_$]+)\}/,
      `$1${trigger}&&!${withinPopover}?globalThis.__Internal.__withMenuItems($2):$2}`
    );

    if (next === source) {
      throw new Error("menu children changed");
    }

    return next;
  },
  { needle: "encore-layout-themes" }
);

const registry = new Registry<React.ReactNode>();
deferStd(registerRegistry("menu", registry));

const std = getStdInternal();
const renderMenuItems = () => registry.all();

std.__renderMenuItems = renderMenuItems;

std.__withMenuItems = (children: React.ReactNode) => [
  ...React.Children.toArray(renderMenuItems()),
  ...React.Children.toArray(children)
];

const patch = createStdPatcher("std/menu");

patch.module(
  { matches: ['"data-testid":"context-menu"', "triggerRef"], mode: "all" },
  "context-menu",
  (source) => {
    const react = source.match(/([\w_$]+)\.useRef/)?.[1];
    const args = source.match(
      /\(\{menu:([\w_$]+),[^}]*?trigger:([\w_$]+),[^}]*?triggerRef:([\w_$]+)/
    );

    if (!react || !args) {
      throw new Error("context menu arguments changed");
    }

    const [, menu, trigger, target] = args;
    const next = source.replace(
      /children:\(0,([\w_$]+)\.jsx\)\(([\w_$]+)\.([\w_$]+),\{value:([\w_$]+),children:([\w_$]+)\?([\w_$]+):null\}\)/,
      `children:(0,$1.jsx)($2.$3,{value:$4,children:$5?(0,$1.jsx)((globalThis.__Internal.__MenuContext??=${react}.createContext(null)).Provider,{value:{props:${menu}?.props,trigger:${trigger},target:${target}},children:$6}):null})`
    );

    if (next === source) {
      throw new Error("context menu render changed");
    }

    return next;
  },
  { needle: '"data-testid":"context-menu"' }
);
