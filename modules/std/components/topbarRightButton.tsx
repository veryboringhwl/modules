import { React } from "../libs/react.ts";
import { Tooltip } from "./app.ts";
import { UI } from "./encore.ts";

export type TopbarRightButtonProps = {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
};

export const TopbarRightButton: React.FC<TopbarRightButtonProps> = ({
  label,
  disabled,
  icon,
  onClick
}: TopbarRightButtonProps) => {
  return (
    <Tooltip label={label}>
      <UI.ButtonTertiary
        aria-label={label}
        className="topBar__actionButton"
        condensedAll
        disabled={disabled}
        onClick={onClick}
        size="small"
      >
        {icon && React.isValidElement<{ size?: string }>(icon)
          ? React.cloneElement(icon, { size: "small" })
          : icon}
      </UI.ButtonTertiary>
    </Tooltip>
  );
};
