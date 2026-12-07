import {
  ChipFilter,
  type FilterOpt,
  type RFilterOpt,
  type Tree,
  TreeNodeVal
} from "../components/chipFilter.tsx";
import { React } from "../libs/react.ts";

export interface ChipFilterOptions {
  clearLabel?: string;
}

export const useChipFilter = (filters: Tree<React.ReactNode>, options: ChipFilterOptions = {}) => {
  const [selectedFilterFullKey, setSelectedFilterFullKey] = React.useState("");

  const selectedFilters = React.useMemo(
    () =>
      selectedFilterFullKey
        .split(".")
        .slice(1)
        .reduce(
          (selectedFilters, selectedFilterFullKeyPart) => {
            const prevSelectedFilter = selectedFilters.at(-1)!;
            const selectedFilter = {
              key: `${prevSelectedFilter.key}.${selectedFilterFullKeyPart}`,
              filter: prevSelectedFilter.filter[selectedFilterFullKeyPart]!
            };
            selectedFilters.push(selectedFilter);
            return selectedFilters;
          },
          [{ key: "", filter: filters }]
        ),
    [filters, selectedFilterFullKey]
  );

  const lastSelectedFilter = selectedFilters.at(-1)!;
  const availableFilters: FilterOpt[] = [];
  for (const [k, v] of Object.entries(lastSelectedFilter.filter)) {
    availableFilters.push({ key: `${lastSelectedFilter.key}.${k}`, filter: v });
  }

  const toggleFilter = React.useCallback(
    (filter: RFilterOpt) => {
      if (filter.key === selectedFilterFullKey) {
        const parts = selectedFilterFullKey.split(".");
        parts.pop();
        setSelectedFilterFullKey(parts.join("."));
      } else {
        setSelectedFilterFullKey(filter.key);
      }
    },
    [selectedFilterFullKey]
  );
  const treeNodeHasVal = (n: FilterOpt): n is RFilterOpt => !!n.filter[TreeNodeVal];

  const clearFilters = React.useCallback(() => {
    setSelectedFilterFullKey("");
  }, []);

  const chipFilter = (
    <ChipFilter
      availableFilters={availableFilters.filter(treeNodeHasVal)}
      selectedFilters={selectedFilters.filter(treeNodeHasVal)}
      toggleFilter={toggleFilter}
      clearFilters={clearFilters}
      {...(options.clearLabel === undefined ? {} : { clearLabel: options.clearLabel })}
    />
  );

  return [
    chipFilter,
    selectedFilters,
    selectedFilterFullKey,
    setSelectedFilterFullKey,
    clearFilters
  ] as const;
};
