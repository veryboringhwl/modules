import { Color } from "/modules/std/api/index.ts";
import { Toggle, Tooltip } from "/modules/std/components/index.ts";
import { React } from "/modules/std/libs/index.ts";

import { COLOR_SETS, FLAT_COLOR_KEYS } from "../src/theme.ts";
import { startCase, toKebabCase } from "../src/util.ts";
import { ContextSelect } from "./context.tsx";
import { SIMPLE_GROUPS } from "./simpleColors.ts";

import type { PaletteManager } from "../src/palette.ts";
import type { Palette, ColorSet, FlatColorKey, ThemeType } from "../src/theme.ts";
import type { SimpleColor } from "./simpleColors.ts";

type PaletteMode = "simple" | "advanced";

interface PaletteEditorProps {
  palette: Palette;
  manager: PaletteManager;
}

export const PaletteEditor = ({ palette, manager }: PaletteEditorProps) => {
  const [mode, setMode] = React.useState<PaletteMode>("simple");
  const [set, setSet] = React.useState<ColorSet>("base");
  const [name, setName] = React.useState(palette.name);
  const colors = React.useSyncExternalStore(
    (listener) => manager.subscribe(listener),
    () => palette.theme.getColors()
  );
  const scheme = colors[set];
  const active = manager.isActive(palette);

  React.useEffect(() => {
    setName(palette.name);
  }, [palette.id, palette.name]);

  const rename = (next: string) => {
    setName(next);
    manager.rename(palette, next);
  };

  const updateColor = (type: ThemeType, target: ColorSet, key: FlatColorKey, color: Color) => {
    manager.setColor(palette, type, target, key, color);
  };

  return (
    <div className="ss-editor">
      <div className="ss-toolbar">
        <input
          className="ss-name"
          onChange={(event) => rename(event.target.value)}
          placeholder="Palette name"
          value={name}
        />
        <ContextSelect
          kind="palette"
          onChange={(context) => manager.setContext(palette, context)}
          value={palette.context}
        />
        <Toggle value={active} onSelected={() => manager.toggle(palette)} />
        <span className={`ss-active${active ? " ss-active--on" : ""}`}>
          {active ? "Active" : "Inactive"}
        </span>
        <button
          className="ss-button"
          onClick={() => manager.reset(palette)}
          title="Restore Spotify's stock Encore colors"
          type="button"
        >
          Reset
        </button>
        <button
          className="ss-button ss-button--danger"
          onClick={() => manager.delete(palette)}
          type="button"
        >
          Delete
        </button>
      </div>

      {active ? null : (
        <p className="ss-hint">Edits are saved but not applied. Enable the palette to preview.</p>
      )}

      <div className="ss-modes" role="tablist">
        <button
          aria-selected={mode === "simple"}
          className={`ss-mode${mode === "simple" ? " ss-mode--active" : ""}`}
          onClick={() => setMode("simple")}
          role="tab"
          type="button"
        >
          Simple
        </button>
        <button
          aria-selected={mode === "advanced"}
          className={`ss-mode${mode === "advanced" ? " ss-mode--active" : ""}`}
          onClick={() => setMode("advanced")}
          role="tab"
          type="button"
        >
          Advanced
        </button>
      </div>

      {mode === "advanced" ? (
        <div className="ss-sets" role="tablist">
          {COLOR_SETS.map((colorSet) => (
            <button
              aria-selected={colorSet === set}
              className={`ss-set${colorSet === set ? " ss-set--active" : ""}`}
              key={colorSet}
              onClick={() => setSet(colorSet)}
              role="tab"
              type="button"
            >
              {startCase(colorSet)}
            </button>
          ))}
        </div>
      ) : null}

      <div className="ss-fields">
        <div className="ss-fields__head">
          <span>Attribute</span>
          <span>Dark</span>
          <span>Light</span>
        </div>

        {mode === "simple"
          ? SIMPLE_GROUPS.map((group) => (
              <React.Fragment key={group.group}>
                <div className="ss-group">{group.group}</div>
                {group.colors.map((color) => (
                  <SimpleField
                    color={color}
                    key={color.id}
                    onChange={updateColor}
                    themeColors={colors}
                  />
                ))}
              </React.Fragment>
            ))
          : FLAT_COLOR_KEYS.map((key) => (
              <div className="ss-field" key={key}>
                <span
                  className="ss-field__label"
                  title={`--${toKebabCase(key)} (${startCase(set)} set)`}
                >
                  {startCase(key)}
                </span>
                <ColorInput
                  color={scheme[key].dark}
                  onChange={(color) => updateColor("dark", set, key, color)}
                />
                <ColorInput
                  color={scheme[key].light}
                  onChange={(color) => updateColor("light", set, key, color)}
                />
              </div>
            ))}
      </div>
    </div>
  );
};

interface SimpleFieldProps {
  color: SimpleColor;
  themeColors: ReturnType<Palette["theme"]["getColors"]>;
  onChange: (type: ThemeType, set: ColorSet, key: FlatColorKey, color: Color) => void;
}

const SimpleField = ({ color, themeColors, onChange }: SimpleFieldProps) => {
  const value = themeColors[color.set][color.key];

  return (
    <div className="ss-field">
      <span className="ss-field__label">
        <span className="ss-field__name">{color.label}</span>
        <Tooltip label={color.description} placement="top">
          <span aria-label={color.description} className="ss-help">
            ?
          </span>
        </Tooltip>
      </span>
      <ColorInput
        color={value.dark}
        onChange={(next) => onChange("dark", color.set, color.key, next)}
      />
      <ColorInput
        color={value.light}
        onChange={(next) => onChange("light", color.set, color.key, next)}
      />
    </div>
  );
};

interface ColorInputProps {
  color: Color;
  onChange: (color: Color) => void;
}

const ColorInput = ({ color, onChange }: ColorInputProps) => {
  const value = color.toCSS(Color.Format.HEXA);
  const [text, setText] = React.useState(value);
  const [editing, setEditing] = React.useState(false);

  React.useEffect(() => {
    if (!editing) {
      setText(value);
    }
  }, [value, editing]);

  const commit = () => {
    setEditing(false);
    const next = text.trim();

    if (next.length === 0) {
      setText(value);
      return;
    }

    const hex = next.replace(/^#/, "");
    const isHex = /^[0-9a-f]+$/i.test(hex);
    let normalized = next;

    if (isHex && (hex.length === 3 || hex.length === 4)) {
      normalized = `#${[...hex].map((digit) => digit + digit).join("")}`;
    } else if (isHex && (hex.length === 6 || hex.length === 8)) {
      normalized = `#${hex}`;
    }

    try {
      const color = Color.fromCSS(normalized);
      setText(color.toCSS(Color.Format.HEXA));
      onChange(color);
    } catch {
      setText(value);
    }
  };

  return (
    <div className="ss-color">
      <input
        aria-label="Pick color"
        className="ss-color__picker"
        onChange={(event) => onChange(Color.fromCSS(event.target.value))}
        type="color"
        value={value.slice(0, 7)}
      />
      <input
        aria-label="Color value"
        className="ss-color__text"
        onBlur={commit}
        onChange={(event) => setText(event.target.value)}
        onFocus={() => setEditing(true)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.currentTarget.blur();
          } else if (event.key === "Escape") {
            setEditing(false);
            setText(value);
            event.currentTarget.blur();
          }
        }}
        spellCheck={false}
        type="text"
        value={text}
      />
    </div>
  );
};
