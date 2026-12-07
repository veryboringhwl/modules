import { replace } from "/hooks/patch.ts";

import { Tooltip } from "../components/app.ts";
import { UI } from "../components/encore.ts";
import { getStdInternal } from "../core/internal.ts";
import { Registry, registerRegistry } from "../core/registry.ts";
import { createStdPatcher, deferStd } from "../core/scope.ts";
import { React } from "../libs/react.ts";
import { TopbarLeftButtons } from "./render.tsx";

import type { IconProps } from "../components/types.tsx";

const registry = new Registry<React.ReactNode>();
deferStd(registerRegistry("topbarLeftButton", registry));

getStdInternal().__renderTopbarLeftButtons = () =>
  React.createElement(TopbarLeftButtons, { registry });

const patch = createStdPatcher("std/topbar-left-button");

patch.module(
  "top-bar-forward-button",
  "topbar-left-button",
  replace(
    /("top-bar-forward-button"[^\]]*)/g,
    "$1,globalThis.__Internal.__renderTopbarLeftButtons()"
  )
);

export type TopbarLeftButtonProps = {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  icon?: React.ReactElement<IconProps> | undefined;
  "data-testid"?: string;
};

export const TopbarLeftButton = ({
  label,
  disabled,
  onClick,
  icon,
  "data-testid": dataTestId
}: TopbarLeftButtonProps) => {
  return (
    <Tooltip label={label}>
      <UI.ButtonTertiary
        aria-label={label}
        condensed
        {...(dataTestId === undefined ? {} : { "data-testid": dataTestId })}
        {...(disabled === undefined ? {} : { disabled })}
        {...(React.isValidElement<IconProps>(icon)
          ? { iconOnly: (props: Partial<IconProps>) => React.cloneElement(icon, props) }
          : {})}
        onClick={onClick}
        size="medium"
      ></UI.ButtonTertiary>
    </Tooltip>
  );
};
