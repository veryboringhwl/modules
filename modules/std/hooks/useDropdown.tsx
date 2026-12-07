import Dropdown, { type DropdownOptions } from "../components/dropdown.tsx";
import { React } from "../libs/react.ts";

export const useDropdown = <O extends DropdownOptions>({
  options,
  storage,
  storageVariable
}: {
  options: O;
  storage?: Storage;
  storageVariable?: string;
}) => {
  const [initialStorageVariable] = React.useState(storageVariable);
  const getDefaultOption = () => Object.keys(options).at(0) as Extract<keyof O, string>;
  const [activeOption, setActiveOption] = React.useState(getDefaultOption);

  React.useEffect(() => {
    if (storage && initialStorageVariable) {
      const stored = storage.getItem(`drop-down:${initialStorageVariable}`);
      if (stored !== null) {
        try {
          const parsed = JSON.parse(stored);
          if (options[parsed as Extract<keyof O, string>]) {
            setActiveOption(parsed as Extract<keyof O, string>);
          }
        } catch {}
      }
    }
  }, [storage, initialStorageVariable, options]);

  const setPersistedActiveOption = React.useCallback(
    (reducer: (state: Extract<keyof O, string>) => Extract<keyof O, string>) => {
      setActiveOption((prev) => {
        const next = reducer(prev);
        if (storage && initialStorageVariable) {
          storage.setItem(`drop-down:${initialStorageVariable}`, JSON.stringify(next));
        }
        return next;
      });
    },
    [storage, initialStorageVariable]
  );

  const dropdown = (
    <Dropdown
      activeOption={activeOption}
      onSwitch={(o: Extract<keyof O, string>) => setPersistedActiveOption(() => o)}
      options={options}
    />
  );

  return [dropdown, activeOption, setPersistedActiveOption] as const;
};
