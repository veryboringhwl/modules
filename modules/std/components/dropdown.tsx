import { UI } from "../components/encore.ts";
import { React } from "../libs/react.ts";
import { Menu, MenuItem, MenuTrigger } from "./app.ts";
import { createIconComponent } from "./createIconComponent.tsx";

const ChevronIcon = () =>
  createIconComponent({
    icon: `<path d="m14 6-6 6-6-6h12z" />`
  });

export interface OptionProps {
  preview?: boolean;
}
export type DropdownOptions = Record<string, React.FC<OptionProps>>;

interface DropdownMenuProps<O extends DropdownOptions> {
  options: O;
  activeOption: Extract<keyof NoInfer<O>, string>;
  onSwitch: (option: Extract<keyof NoInfer<O>, string>) => void;
}

function Dropdown<O extends DropdownOptions>({
  options,
  activeOption,
  onSwitch
}: DropdownMenuProps<O>) {
  const entries = Object.entries(options) as [Extract<keyof O, string>, React.FC<OptionProps>][];
  const SelectedOption = options[activeOption] as React.ComponentType<OptionProps>;

  if (entries.length === 1) {
    return (
      <UI.ButtonTertiary condensedAll disabled size="small">
        <UI.Type semanticColor="textSubdued" variant="mesto">
          {React.createElement(SelectedOption, { preview: true })}
        </UI.Type>
      </UI.ButtonTertiary>
    );
  }

  return (
    <MenuTrigger
      menu={
        <Menu>
          {entries.map(([option, Children]) => (
            <MenuItem
              aria-checked={option === activeOption}
              key={option}
              onClick={() => onSwitch(option)}
              role="menuitemradio"
            >
              <Children />
            </MenuItem>
          ))}
        </Menu>
      }
      placement="bottom-end"
    >
      {(
        isOpen: boolean,
        toggle: (event: React.MouseEvent) => void,
        ref: React.Ref<HTMLButtonElement>
      ) => (
        <span ref={ref} style={{ display: "inline-flex" }}>
          <UI.ButtonTertiary
            aria-expanded={isOpen}
            condensedAll
            iconTrailing={ChevronIcon}
            onClick={toggle}
            size="small"
          >
            <UI.Type semanticColor="textSubdued" variant="mesto">
              {React.createElement(SelectedOption, { preview: true })}
            </UI.Type>
          </UI.ButtonTertiary>
        </span>
      )}
    </MenuTrigger>
  );
}
export default Dropdown;
