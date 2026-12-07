import { mappings } from "../core/scope.ts";

export let FilterContext: any;

mappings.onExport<any>(
  "hooks/filter-context",
  (value) =>
    value !== null && typeof value === "object" && (value as any)._currentValue2?.setFilter,
  (value) => {
    FilterContext = value;
  }
);
