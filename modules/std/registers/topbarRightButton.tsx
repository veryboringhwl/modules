import { replace } from "/hooks/patch.ts";

import { lazyComponent } from "../components/lazyComponent.ts";
import { getStdInternal } from "../core/internal.ts";
import { Registry, registerRegistry } from "../core/registry.ts";
import { createStdPatcher, deferStd, mappings } from "../core/scope.ts";
import { React } from "../libs/react.ts";
import { TopbarRightButtons } from "./render.tsx";

import type { LazyComponent } from "../components/lazyComponent.ts";

const registry = new Registry<React.ReactNode>();
deferStd(registerRegistry("topbarRightButton", registry));

getStdInternal().__renderTopbarRightButtons = () =>
  React.createElement(TopbarRightButtons, { registry });

const patch = createStdPatcher("std/topbar-right-button");

patch.module(
  "login-button",
  "topbar-right-button",
  replace(
    /("login-button"[\s\S]*?\(0,[\w$]+\.jsxs\)\("div",\s*\{\s*className:\s*[\w$]+\(\)\([^)]+\),\s*children:\s*\[)/,
    "$1globalThis.__Internal.__renderTopbarRightButtons(),"
  )
);

const TOP_BAR_ACTION_BUTTON =
  /(let\s+[A-Za-z_$][\w$]*)=(\(\{onClick:[A-Za-z_$][\w$]*,tooltipLabel:[A-Za-z_$][\w$]*,ariaLabel:[A-Za-z_$][\w$]*,className:[A-Za-z_$][\w$]*,testId:[A-Za-z_$][\w$]*,children:[A-Za-z_$][\w$]*,restoreFocusKey:[A-Za-z_$][\w$]*,preserveTrackListSelection:[A-Za-z_$][\w$]*=!1,disabled:[A-Za-z_$][\w$]*\}\)=>)/;

patch.module(
  TOP_BAR_ACTION_BUTTON,
  "top-bar-action-button",
  (source) => {
    const next = source.replace(
      TOP_BAR_ACTION_BUTTON,
      "$1=globalThis.__Internal.__TopBarActionButton=$2"
    );

    if (next === source) {
      throw new Error("std/topbar-right-button: could not capture Spotify's TopBarActionButton");
    }

    return next;
  },
  { needle: "tooltipLabel" }
);

export interface TopBarActionButtonProps {
  tooltipLabel: string;
  ariaLabel: string;
  className?: string | undefined;
  testId?: string | undefined;
  children?: React.ReactNode;
  restoreFocusKey?: string | undefined;
  preserveTrackListSelection?: boolean | undefined;
  disabled?: boolean | undefined;
  onClick?: React.MouseEventHandler<HTMLButtonElement> | undefined;
}

function capturedTopBarActionButton<T>(): () => T {
  return () => {
    const component = getStdInternal().__TopBarActionButton;

    if (component === undefined) {
      throw new Error("std/topbar-right-button: Spotify's TopBarActionButton was not captured");
    }

    return component as T;
  };
}

export const TopBarActionButton: LazyComponent<TopBarActionButtonProps> =
  lazyComponent<TopBarActionButtonProps>(
    mappings.deferModule<React.ComponentType<TopBarActionButtonProps>>(
      "component/TopBarActionButton",
      TOP_BAR_ACTION_BUTTON,
      capturedTopBarActionButton<React.ComponentType<TopBarActionButtonProps>>(),
      { needle: "tooltipLabel", required: true }
    )
  );
