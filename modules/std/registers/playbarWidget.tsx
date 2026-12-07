import { Tooltip } from "../components/app.ts";
import { UI } from "../components/encore.ts";
import { getStdInternal } from "../core/internal.ts";
import { Registry, registerRegistry } from "../core/registry.ts";
import { createStdPatcher, deferStd } from "../core/scope.ts";
import { React } from "../libs/react.ts";
import { PlaybarWidgets } from "./render.tsx";

import type { IconProps } from "../components/types.tsx";

const registry = new Registry<React.ReactNode>();
deferStd(registerRegistry("playbarWidget", registry));

getStdInternal().__renderPlaybarWidgets = () => [React.createElement(PlaybarWidgets, { registry })];

const patch = createStdPatcher("std/playbar-widget");

patch.module(
  { matches: ["context-item-info-second-row", "data-npb-secondary"], mode: "all" },
  "playbar-widget",
  (source) => {
    const next = source.replace(
      /(className:[\w_$]+,"data-npb-secondary":!0,children:\[[^\]]*)\]/,
      "$1,...globalThis.__Internal.__renderPlaybarWidgets()]"
    );

    if (next === source) {
      throw new Error("now-playing secondary row changed");
    }

    return next;
  },
  { lazy: true }
);

export type PlaybarWidgetProps = {
  label: string;
  icon?: React.ReactElement<IconProps> | undefined;
  onClick: () => void;
};

export const PlaybarWidget = ({ label, icon, onClick }: PlaybarWidgetProps) => {
  return (
    <Tooltip label={label}>
      <UI.ButtonTertiary
        aria-label={label}
        condensed
        {...(React.isValidElement<IconProps>(icon)
          ? { iconOnly: (props: Partial<IconProps>) => React.cloneElement(icon, props) }
          : {})}
        onClick={onClick}
        size="small"
      />
    </Tooltip>
  );
};
