import { React } from "/modules/std/libs/index.ts";

import { Schemer } from "../src/schemer.ts";

import type { EntityContext } from "../src/schemer.ts";

interface ContextOption {
  key: string;
  label: string;
  context: EntityContext;
}

function useContexts(kind: "palette" | "configlet"): ContextOption[] {
  const instances = React.useSyncExternalStore(Schemer.subscribe, Schemer.getSnapshot);

  return instances.flatMap((schemer) => {
    const registered = kind === "palette" ? schemer.palettes : schemer.configlets;
    return [...registered.values()].map((entry) => ({
      key: contextKey(entry.context),
      label: `${schemer.getModuleIdentifier()} / ${entry.name}`,
      context: entry.context
    }));
  });
}

function contextKey(context: EntityContext): string {
  return `${context.module}\u0000${context.id}`;
}

interface ContextSelectProps {
  kind: "palette" | "configlet";
  value: EntityContext | null;
  onChange: (context: EntityContext | null) => void;
}

export const ContextSelect = ({ kind, value, onChange }: ContextSelectProps) => {
  const options = useContexts(kind);
  const valueKey = value ? contextKey(value) : "";
  const current = options.some((option) => option.key === valueKey) ? valueKey : "";

  return (
    <label className="ss-context">
      <span>Base</span>
      <select
        className="ss-context__select"
        onChange={(event) => {
          const selected = options.find((option) => option.key === event.target.value);
          onChange(selected?.context ?? null);
        }}
        value={current}
      >
        <option value="">Spotify default</option>
        {options.map((option) => (
          <option key={option.key} value={option.key}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
};
