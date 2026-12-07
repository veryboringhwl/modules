import { replace } from "/hooks/patch.ts";

import { getStdInternal } from "../core/internal.ts";
import { Registry, registerRegistry } from "../core/registry.ts";
import { createStdPatcher, deferStd } from "../core/scope.ts";
import { React } from "../libs/react.ts";
import { SettingsSections } from "./render.tsx";

import type { ReactNode } from "react";

const registry = new Registry<ReactNode>();
deferStd(registerRegistry("settingsSection", registry));

getStdInternal().__renderSettingSections = () => [
  React.createElement(SettingsSections, { registry })
];

const SETTINGS_CHUNK = "useSectionMatchState() must be used within";
const SETTINGS_PAGE_CHILDREN =
  /("data-testid":"settings-page",\s*)children:(\[[^\]]*\]|[A-Za-z_$][\w$]*)/;

const addSettingsSections = (_match: string, prefix: string, children: string): string => {
  const inner = children.startsWith("[") ? children.slice(1, -1) : children;

  return `${prefix}children:[${inner},...globalThis.__Internal.__renderSettingSections()]`;
};

const patch = createStdPatcher("std/settings-page");

patch.module(SETTINGS_CHUNK, "slot", replace(SETTINGS_PAGE_CHILDREN, addSettingsSections), {
  needle: '"data-testid":"settings-page"',
  priority: 10,
  lazy: true
});
