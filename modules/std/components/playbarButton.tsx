import { classnames } from "../libs/classnames.ts";
import { React } from "../libs/react.ts";
import { Tooltip } from "./app.ts";
import { UI } from "./encore.ts";

export type PlaybarButtonProps = {
  label: string;
  isActive?: boolean;
  isActiveNoIndicator?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  onClick: () => void;
};

export const PlaybarButton = ({
  label,
  isActive = false,
  isActiveNoIndicator = false,
  disabled = false,
  icon,
  onClick
}: PlaybarButtonProps) => {
  return (
    <Tooltip label={label}>
      <UI.ButtonTertiary
        aria-label={label}
        aria-pressed={isActive}
        className={classnames("nowPlayingBar__button", {
          ["nowPlayingBar__buttonIndicator"]: isActive,
          ["nowPlayingBar__buttonActive"]: isActive || isActiveNoIndicator
        })}
        data-active={isActive.toString()}
        disabled={disabled}
        {...(React.isValidElement(icon)
          ? { iconOnly: (props: Record<string, unknown>) => React.cloneElement(icon, props) }
          : {})}
        onClick={onClick}
        size="small"
      />
    </Tooltip>
  );
};
