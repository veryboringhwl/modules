import { React } from "/modules/std/libs/index.ts";

import { ConfigletEditor } from "./configlet.tsx";
import { useEntities } from "./hooks.ts";
import { PaletteEditor } from "./palette.tsx";

import type { StyleSmithState } from "../src/state.ts";

type Tab = "palettes" | "configlets";

interface StyleSmithModalProps {
  state: StyleSmithState;
}

export const StyleSmithModal = ({ state }: StyleSmithModalProps) => {
  const [tab, setTab] = React.useState<Tab>("palettes");
  const [search, setSearch] = React.useState("");
  const [paletteId, setPaletteId] = React.useState<string | null>(null);
  const [configletId, setConfigletId] = React.useState<string | null>(null);

  const palettes = useEntities(state.palettes);
  const configlets = useEntities(state.configlets);

  const selectedPalette =
    palettes.find((palette) => palette.id === paletteId) ??
    palettes.find((palette) => state.palettes.isActive(palette)) ??
    palettes[0] ??
    null;

  const selectedConfiglet =
    configlets.find((configlet) => configlet.id === configletId) ??
    configlets.find((configlet) => state.configlets.isActive(configlet)) ??
    configlets[0] ??
    null;

  const query = search.trim().toLowerCase();
  const filteredPalettes = palettes.filter((palette) => palette.name.toLowerCase().includes(query));
  const filteredConfiglets = configlets.filter((configlet) =>
    configlet.name.toLowerCase().includes(query)
  );

  const createPalette = () => {
    const palette = state.palettes.createEntity();
    state.palettes.add(palette);
    setPaletteId(palette.id);
  };

  const createConfiglet = () => {
    const configlet = state.configlets.createEntity();
    state.configlets.add(configlet);
    setConfigletId(configlet.id);
  };

  return (
    <div className="ss-modal">
      <aside className="ss-sidebar">
        <div className="ss-tabs" role="tablist">
          <button
            aria-selected={tab === "palettes"}
            className={`ss-tab${tab === "palettes" ? " ss-tab--active" : ""}`}
            onClick={() => {
              setTab("palettes");
              setSearch("");
            }}
            role="tab"
            type="button"
          >
            Palettes
            <span className="ss-count">{palettes.length}</span>
          </button>
          <button
            aria-selected={tab === "configlets"}
            className={`ss-tab${tab === "configlets" ? " ss-tab--active" : ""}`}
            onClick={() => {
              setTab("configlets");
              setSearch("");
            }}
            role="tab"
            type="button"
          >
            Configlets
            <span className="ss-count">{configlets.length}</span>
          </button>
        </div>

        <input
          className="ss-search"
          onChange={(event) => setSearch(event.target.value)}
          placeholder={`Search ${tab}`}
          value={search}
        />

        <button
          className="ss-create"
          onClick={tab === "palettes" ? createPalette : createConfiglet}
          type="button"
        >
          + Create {tab === "palettes" ? "palette" : "configlet"}
        </button>

        <div className="ss-list">
          {tab === "palettes"
            ? filteredPalettes.map((palette) => (
                <button
                  className={`ss-list-item${
                    palette === selectedPalette ? " ss-list-item--selected" : ""
                  }`}
                  key={palette.id}
                  onClick={() => setPaletteId(palette.id)}
                  type="button"
                >
                  <span className="ss-list-item__name">{palette.name || "Untitled"}</span>
                  {state.palettes.isActive(palette) ? <span className="ss-list-item__dot" /> : null}
                </button>
              ))
            : filteredConfiglets.map((configlet) => (
                <button
                  className={`ss-list-item${
                    configlet === selectedConfiglet ? " ss-list-item--selected" : ""
                  }`}
                  key={configlet.id}
                  onClick={() => setConfigletId(configlet.id)}
                  type="button"
                >
                  <span className="ss-list-item__name">{configlet.name || "Untitled"}</span>
                  {state.configlets.isActive(configlet) ? (
                    <span className="ss-list-item__dot" />
                  ) : null}
                </button>
              ))}

          {tab === "palettes" && filteredPalettes.length === 0 ? (
            <p className="ss-empty">No palettes yet.</p>
          ) : null}
          {tab === "configlets" && filteredConfiglets.length === 0 ? (
            <p className="ss-empty">No configlets yet.</p>
          ) : null}
        </div>
      </aside>

      <section className="ss-content">
        {tab === "palettes" && selectedPalette ? (
          <PaletteEditor
            key={selectedPalette.id}
            manager={state.palettes}
            palette={selectedPalette}
          />
        ) : null}

        {tab === "configlets" && selectedConfiglet ? (
          <ConfigletEditor
            configlet={selectedConfiglet}
            key={selectedConfiglet.id}
            manager={state.configlets}
          />
        ) : null}

        {((tab === "palettes" && !selectedPalette) ||
          (tab === "configlets" && !selectedConfiglet)) && (
          <div className="ss-empty ss-empty--content">
            <p>Create a {tab === "palettes" ? "palette" : "configlet"} to get started.</p>
          </div>
        )}
      </section>
    </div>
  );
};
