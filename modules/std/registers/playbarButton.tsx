import { replaceAll } from "/hooks/patch.ts";

import { lazyComponent } from "../components/lazyComponent.ts";
import { getStdInternal } from "../core/internal.ts";
import { Registry, registerRegistry } from "../core/registry.ts";
import { createStdPatcher, deferStd, mappings } from "../core/scope.ts";
import { React } from "../libs/react.ts";
import { PlaybarButtons } from "./render.tsx";

import type { LazyComponent } from "../components/lazyComponent.ts";
import type { IconProps } from "../components/types.tsx";

const registry = new Registry<React.ReactNode>();
deferStd(registerRegistry("playbarButton", registry));

getStdInternal().__renderPlaybarButtons = () => [React.createElement(PlaybarButtons, { registry })];

const patch = createStdPatcher("std/playbar-button");

patch.module(
  "desktop-npb-extra.queueButton",
  "playbar-button",
  // adds __renderPlaybarButtons in 2 places so both
  // regular row and compact row renders custom buttons
  replaceAll(
    {
      match:
        /(desktop-npb-extra\.queueButton[\s\S]*?className:[\w$]+\(\)\([\w$]+,"[^"]+"\),children:\[)/,
      replace: "$1...globalThis.__Internal.__renderPlaybarButtons(),"
    },
    {
      match: /(desktop-npb-extra\.queueButton[\s\S]*?className:[\w$]+,children:\[)/,
      replace: "$1...globalThis.__Internal.__renderPlaybarButtons(),"
    }
  ),
  { lazy: true }
);

const NOW_PLAYING_BAR_BUTTON =
  /(let\s+[A-Za-z_$][\w$]*)=(\(0,[A-Za-z_$][\w$]*\.forwardRef\)\(\([^)]*\)=>\{[\s\S]*?isActiveNoIndicator[\s\S]*?hideActiveIndicator)/;

patch.module(
  NOW_PLAYING_BAR_BUTTON,
  "now-playing-bar-button",
  (source) => {
    const next = source.replace(
      NOW_PLAYING_BAR_BUTTON,
      "$1=globalThis.__Internal.__NowPlayingBarButton=$2"
    );

    if (next === source) {
      throw new Error("std/playbar-button: could not capture Spotify's NowPlayingBarButton");
    }

    return next;
  },
  { needle: "isActiveNoIndicator" }
);

export interface NowPlayingBarButtonProps {
  label: string;
  icon: React.ComponentType<IconProps>;
  isActive?: boolean | undefined;
  isActiveNoIndicator?: boolean | undefined;
  hideActiveIndicator?: boolean | undefined;
  disabled?: boolean | undefined;
  onToggle?: React.MouseEventHandler<HTMLButtonElement> | undefined;
  className?: string | undefined;
  style?: React.CSSProperties | undefined;
  testId?: string | undefined;
  restoreFocusKey?: string | undefined;
  preserveTrackListSelection?: boolean | undefined;
  ariaDescribedby?: string | undefined;
  dialogExpanded?: boolean | undefined;
}

function capturedNowPlayingBarButton<T>(): () => T {
  return () => {
    const component = getStdInternal().__NowPlayingBarButton;

    if (component === undefined) {
      throw new Error("std/playbar-button: Spotify's NowPlayingBarButton was not captured");
    }

    return component as T;
  };
}

export const NowPlayingBarButton: LazyComponent<NowPlayingBarButtonProps> =
  lazyComponent<NowPlayingBarButtonProps>(
    mappings.deferModule<React.ComponentType<NowPlayingBarButtonProps>>(
      "component/NowPlayingBarButton",
      NOW_PLAYING_BAR_BUTTON,
      capturedNowPlayingBarButton<React.ComponentType<NowPlayingBarButtonProps>>(),
      { needle: "isActiveNoIndicator", required: true }
    )
  );
