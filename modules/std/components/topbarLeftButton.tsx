import { React } from "../libs/react.ts";
import { Tooltip } from "./app.ts";
import { UI } from "./encore.ts";

export type TopbarLeftButtonProps = {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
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
        {...(React.isValidElement(icon)
          ? { iconOnly: (props: Record<string, unknown>) => React.cloneElement(icon, props) }
          : {})}
        onClick={onClick}
        size="medium"
      ></UI.ButtonTertiary>
    </Tooltip>
  );
};
