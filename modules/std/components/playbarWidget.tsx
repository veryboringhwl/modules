import { React } from "../libs/react.ts";
import { Tooltip } from "./app.ts";
import { UI } from "./encore.ts";

export type PlaybarWidgetProps = {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
};

export const PlaybarWidget = ({ label, icon, onClick }: PlaybarWidgetProps) => {
  return (
    <Tooltip label={label}>
      <UI.ButtonTertiary
        aria-label={label}
        condensed
        {...(React.isValidElement(icon)
          ? { iconOnly: (props: Record<string, unknown>) => React.cloneElement(icon, props) }
          : {})}
        onClick={onClick}
        size="small"
      />
    </Tooltip>
  );
};
