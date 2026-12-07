import { UI } from "../components/encore.ts";
import { React } from "../libs/react.ts";
import { CarouselItem, DragToScroll, ListBox, ListBoxItem } from "./app.ts";

export const TreeNodeVal = Symbol.for("TreeNodeVal");
export type Tree<E> = {
  [TreeNodeVal]?: E;
  [key: string]: Tree<E>;
};

export type RTree<E> = {
  [TreeNodeVal]: E;
  [key: string]: Tree<E>;
};

export type FilterOpt = { key: string; filter: Tree<React.ReactNode> };
export type RFilterOpt = { key: string; filter: Required<Tree<React.ReactNode>> };

export interface ChipFilterProps {
  availableFilters: RFilterOpt[];
  selectedFilters: RFilterOpt[];
  toggleFilter: (filter: RFilterOpt) => void;
  clearFilters?: () => void;
  clearLabel?: string;
  className?: string;
}
export const ChipFilter = React.memo(
  ({
    availableFilters,
    selectedFilters,
    toggleFilter,
    clearFilters,
    clearLabel = "Clear filters",
    className
  }: ChipFilterProps) => {
    const filters = [
      ...selectedFilters.map((filter) => ({ filter, selected: true })),
      ...availableFilters.map((filter) => ({ filter, selected: false }))
    ];

    return (
      filters.length > 0 && (
        <DragToScroll
          className={className}
          dragToScrollOptions={{ isDisabled: false }}
          role="presentation"
        >
          <ListBox
            aria-label="Filter options"
            className="filterChips__container"
            orientation="horizontal"
          >
            {selectedFilters.length > 0 && clearFilters ? (
              <ListBoxItem key="clear" onAction={clearFilters} textValue={clearLabel}>
                <CarouselItem>
                  <UI.ChipClear
                    aria-label={clearLabel}
                    as="div"
                    className="filterChips__chip"
                    role="presentation"
                    style={{ marginBlockEnd: 0, willChange: "transform, opacity" }}
                    tabIndex={-1}
                  />
                </CarouselItem>
              </ListBoxItem>
            ) : null}
            {filters.map(({ filter, selected }, index) => (
              <ListBoxItem
                className={
                  selected && index > 0 && selectedFilters.length > 0
                    ? "filterChips__chipContainer"
                    : undefined
                }
                key={filter.key}
                onAction={() => toggleFilter(filter)}
                style={{ "--chip-index": index } as React.CSSProperties}
                textValue={String(filter.filter[TreeNodeVal] ?? filter.key)}
              >
                <CarouselItem>
                  <UI.Chip
                    as="div"
                    role="presentation"
                    secondary={selected && index > 0}
                    selected={selected}
                    selectedColorSet="invertedLight"
                    style={{ marginBlockEnd: 0, willChange: "transform, opacity" }}
                    tabIndex={-1}
                  >
                    {filter.filter[TreeNodeVal]}
                  </UI.Chip>
                </CarouselItem>
              </ListBoxItem>
            ))}
          </ListBox>
        </DragToScroll>
      )
    );
  }
);
