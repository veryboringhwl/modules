import { Color } from "/modules/std/api/index.ts";

import { toCamelCase, toKebabCase } from "./util.ts";

import type { EntityContext } from "./schemer.ts";

export const THEME_TYPES = ["dark", "light"] as const;
export type ThemeType = (typeof THEME_TYPES)[number];

export const COLOR_SETS = [
  "base",
  "brightAccent",
  "negative",
  "negativeSubdued",
  "warning",
  "warningSubdued",
  "positive",
  "positiveSubdued",
  "announcement",
  "announcementSubdued",
  "invertedDark",
  "invertedLight",
  "inverted",
  "mutedAccent",
  "appFrame",
  "overMedia"
] as const;
export type ColorSet = (typeof COLOR_SETS)[number];

export const FLAT_COLOR_KEYS = [
  "backgroundBase",
  "backgroundHighlight",
  "backgroundPress",
  "backgroundElevatedBase",
  "backgroundElevatedHighlight",
  "backgroundElevatedPress",
  "backgroundTintedBase",
  "backgroundTintedHighlight",
  "backgroundTintedPress",
  "textBase",
  "textSubdued",
  "textBrightAccent",
  "textNegative",
  "textWarning",
  "textPositive",
  "textAnnouncement",
  "essentialBase",
  "essentialSubdued",
  "essentialBrightAccent",
  "essentialNegative",
  "essentialWarning",
  "essentialPositive",
  "essentialAnnouncement",
  "decorativeBase",
  "decorativeSubdued"
] as const;
export type FlatColorKey = (typeof FLAT_COLOR_KEYS)[number];

export type ColorPair<T> = { dark: T; light: T };
export type FlatColorScheme<T> = Record<FlatColorKey, T>;
export type FlatColorTheme<T> = Record<ColorSet, FlatColorScheme<T>>;

export type SerializedColorPair = { dark?: string; light?: string };
export type SerializedPaletteTheme = Partial<
  Record<ColorSet, Partial<Record<FlatColorKey, SerializedColorPair>>>
>;

export type ColorOverride = { dark?: Color; light?: Color };
export type PaletteOverrides = Partial<
  Record<ColorSet, Partial<Record<FlatColorKey, ColorOverride>>>
>;

function isColorSet(value: string): value is ColorSet {
  return (COLOR_SETS as readonly string[]).includes(value);
}

function cssVar(key: FlatColorKey): string {
  return `--${toKebabCase(key)}`;
}

function collectStyleRules(): CSSStyleRule[] {
  const rules: CSSStyleRule[] = [];

  const visit = (list: CSSRuleList): void => {
    for (const rule of list) {
      if (rule instanceof CSSStyleRule) {
        rules.push(rule);
      } else if (rule instanceof CSSGroupingRule) {
        visit(rule.cssRules);
      }
    }
  };

  for (const sheet of document.styleSheets) {
    if (!(sheet.ownerNode instanceof HTMLLinkElement)) {
      continue;
    }

    try {
      visit(sheet.cssRules);
    } catch {}
  }

  return rules;
}

let defaultThemes: FlatColorTheme<ColorPair<Color>> | null = null;

export function getDefaultThemes(): FlatColorTheme<ColorPair<Color>> {
  if (defaultThemes) {
    return defaultThemes;
  }

  const raw: Record<ThemeType, Partial<Record<ColorSet, Partial<FlatColorScheme<string>>>>> = {
    dark: {},
    light: {}
  };

  for (const rule of collectStyleRules()) {
    for (const type of THEME_TYPES) {
      if (!rule.selectorText.includes(`.encore-${type}-theme`)) {
        continue;
      }

      for (const segment of rule.selectorText.split(",")) {
        if (!segment.includes(`.encore-${type}-theme`)) {
          continue;
        }

        const setMatch = segment.match(/\.encore-([a-z0-9-]+)-set/);
        const set = setMatch ? toCamelCase(setMatch[1]!) : "base";
        if (!isColorSet(set)) {
          continue;
        }

        const values: Partial<FlatColorScheme<string>> = {};
        for (let index = 0; index < rule.style.length; index += 1) {
          const property = rule.style.item(index);
          if (!property.startsWith("--")) {
            continue;
          }

          const key = toCamelCase(property.slice(2));
          if (!(FLAT_COLOR_KEYS as readonly string[]).includes(key)) {
            continue;
          }

          values[key as FlatColorKey] = rule.style.getPropertyValue(property).trim();
        }

        if (Object.keys(values).length === 0) {
          continue;
        }

        raw[type][set] = { ...raw[type][set], ...values };
      }
    }
  }

  const theme = {} as FlatColorTheme<ColorPair<Color>>;

  for (const set of COLOR_SETS) {
    const dark = raw.dark[set];
    const light = raw.light[set];

    if (!dark || !light) {
      throw new Error(`[style-smith] Spotify is missing the '${set}' Encore color set`);
    }

    const scheme = {} as FlatColorScheme<ColorPair<Color>>;

    for (const key of FLAT_COLOR_KEYS) {
      const darkValue = dark[key];
      const lightValue = light[key];

      if (!darkValue || !lightValue) {
        throw new Error(`[style-smith] Spotify is missing '${cssVar(key)}' in set '${set}'`);
      }

      scheme[key] = {
        dark: Color.fromCSS(darkValue),
        light: Color.fromCSS(lightValue)
      };
    }

    theme[set] = scheme;
  }

  defaultThemes = theme;
  return theme;
}

function readPair(
  setData: unknown,
  key: FlatColorKey
): { dark: string | null; light: string | null } {
  if (!setData || typeof setData !== "object") {
    return { dark: null, light: null };
  }

  const direct = (setData as Record<string, unknown>)[key];
  if (!direct || typeof direct !== "object") {
    return { dark: null, light: null };
  }

  const pair = direct as Record<string, unknown>;
  return {
    dark: typeof pair["dark"] === "string" ? pair["dark"] : null,
    light: typeof pair["light"] === "string" ? pair["light"] : null
  };
}

type ColorChannels = { rgb: { r: number; g: number; b: number }; a: number };

function sameColor(left: Color, right: Color): boolean {
  const a = left as unknown as ColorChannels;
  const b = right as unknown as ColorChannels;

  return (
    a.rgb.r === b.rgb.r &&
    a.rgb.g === b.rgb.g &&
    a.rgb.b === b.rgb.b &&
    Math.abs(a.a - b.a) <= 1 / 255 + Number.EPSILON
  );
}

export class PaletteTheme {
  private colors: FlatColorTheme<ColorPair<Color>> | null = null;

  constructor(private readonly overrides: PaletteOverrides = {}) {}

  getColors(): FlatColorTheme<ColorPair<Color>> {
    this.colors ??= this.buildColors();
    return this.colors;
  }

  setColor(type: ThemeType, set: ColorSet, key: FlatColorKey, color: Color): void {
    const scheme = this.overrides[set];
    const pair = scheme?.[key];
    const fallback = getDefaultThemes()[set][key][type];
    const isDefault = sameColor(color, fallback);

    if (isDefault) {
      if (pair && scheme) {
        delete pair[type];

        if (!pair.dark && !pair.light) {
          delete scheme[key];

          if (Object.keys(scheme).length === 0) {
            delete this.overrides[set];
          }
        }
      }
    } else {
      const targetScheme = (this.overrides[set] ??= {});
      const targetPair = (targetScheme[key] ??= {});
      targetPair[type] = color;
    }

    if (this.colors) {
      const targetScheme = this.colors[set];
      this.colors = {
        ...this.colors,
        [set]: {
          ...targetScheme,
          [key]: {
            ...targetScheme[key],
            [type]: isDefault ? fallback : color
          }
        }
      };
    }
  }

  getCSS(): string {
    const blocks: string[] = [];

    for (const type of THEME_TYPES) {
      for (const set of COLOR_SETS) {
        const declarations: string[] = [];

        for (const key of FLAT_COLOR_KEYS) {
          const color = this.overrides[set]?.[key]?.[type];

          if (color) {
            declarations.push(`${cssVar(key)}: ${color.toCSS(Color.Format.HEXA)};`);
          }
        }

        if (declarations.length === 0) {
          continue;
        }

        const selector =
          set === "base"
            ? `.encore-${type}-theme, .encore-${type}-theme .encore-base-set`
            : `.encore-${type}-theme .encore-${toKebabCase(set)}-set`;

        blocks.push(`${selector} {\n  ${declarations.join("\n  ")}\n}`);

        const essentialBase = this.overrides[set]?.essentialBase?.[type];

        if (essentialBase) {
          blocks.push(
            `${selector} > * {\n  --parents-essential-base: ${essentialBase.toCSS(
              Color.Format.HEXA
            )};\n}`
          );
        }
      }
    }

    for (const type of THEME_TYPES) {
      const declarations: string[] = [];
      const base = this.overrides.appFrame?.backgroundBase?.[type];
      const elevated = this.overrides.appFrame?.backgroundElevatedBase?.[type];

      if (base) {
        declarations.push(`--style-smith-app-frame-base: ${base.toCSS(Color.Format.HEXA)};`);
      }

      if (elevated) {
        declarations.push(
          `--style-smith-app-frame-elevated: ${elevated.toCSS(Color.Format.HEXA)};`
        );
      }

      if (declarations.length > 0) {
        blocks.push(`.encore-${type}-theme {\n  ${declarations.join("\n  ")}\n}`);
      }
    }

    return blocks.join("\n\n");
  }

  toJSON(): SerializedPaletteTheme {
    const json: SerializedPaletteTheme = {};

    for (const set of COLOR_SETS) {
      const overrides = this.overrides[set];

      if (!overrides) {
        continue;
      }

      const scheme: Partial<Record<FlatColorKey, SerializedColorPair>> = {};

      for (const key of FLAT_COLOR_KEYS) {
        const pair = overrides[key];

        if (!pair) {
          continue;
        }

        const serialized: SerializedColorPair = {};

        if (pair.dark) {
          serialized.dark = pair.dark.toCSS(Color.Format.HEXA);
        }

        if (pair.light) {
          serialized.light = pair.light.toCSS(Color.Format.HEXA);
        }

        if (serialized.dark !== undefined || serialized.light !== undefined) {
          scheme[key] = serialized;
        }
      }

      if (Object.keys(scheme).length > 0) {
        json[set] = scheme;
      }
    }

    return json;
  }

  static fromJSON(json: unknown): PaletteTheme {
    if (!json || typeof json !== "object") {
      throw new Error("[style-smith] palette theme is not an object");
    }

    const source = json as Record<string, unknown>;
    const defaults = getDefaultThemes();
    const overrides: PaletteOverrides = {};

    for (const set of COLOR_SETS) {
      const scheme: Partial<Record<FlatColorKey, ColorOverride>> = {};

      for (const key of FLAT_COLOR_KEYS) {
        const pair = readPair(source[set], key);
        const fallback = defaults[set][key];
        const dark = pair.dark === null ? null : Color.fromCSS(pair.dark);
        const light = pair.light === null ? null : Color.fromCSS(pair.light);
        const override: ColorOverride = {};

        if (dark && !sameColor(dark, fallback.dark)) {
          override.dark = dark;
        }

        if (light && !sameColor(light, fallback.light)) {
          override.light = light;
        }

        if (override.dark || override.light) {
          scheme[key] = override;
        }
      }

      if (Object.keys(scheme).length > 0) {
        overrides[set] = scheme;
      }
    }

    return new PaletteTheme(overrides);
  }

  static createDefault(): PaletteTheme {
    return new PaletteTheme();
  }

  copy(): PaletteTheme {
    const overrides: PaletteOverrides = {};

    for (const set of COLOR_SETS) {
      const source = this.overrides[set];

      if (!source) {
        continue;
      }

      const scheme: Partial<Record<FlatColorKey, ColorOverride>> = {};

      for (const key of FLAT_COLOR_KEYS) {
        const pair = source[key];

        if (pair) {
          scheme[key] = { ...pair };
        }
      }

      overrides[set] = scheme;
    }

    return new PaletteTheme(overrides);
  }

  private buildColors(): FlatColorTheme<ColorPair<Color>> {
    const defaults = getDefaultThemes();
    const theme = {} as FlatColorTheme<ColorPair<Color>>;

    for (const set of COLOR_SETS) {
      const scheme = {} as FlatColorScheme<ColorPair<Color>>;

      for (const key of FLAT_COLOR_KEYS) {
        const fallback = defaults[set][key];
        const override = this.overrides[set]?.[key];

        scheme[key] = {
          dark: override?.dark ?? fallback.dark,
          light: override?.light ?? fallback.light
        };
      }

      theme[set] = scheme;
    }

    return theme;
  }
}

export interface PaletteJson {
  id: string;
  name: string;
  theme: SerializedPaletteTheme;
  context: EntityContext | null;
}

export class Palette {
  constructor(
    public id: string,
    public name: string,
    public theme: PaletteTheme,
    public context: EntityContext | null = null
  ) {}

  toJSON(): PaletteJson {
    return {
      id: this.id,
      name: this.name,
      theme: this.theme.toJSON(),
      context: this.context
    };
  }

  static fromJSON(json: PaletteJson): Palette {
    return new Palette(json.id, json.name, PaletteTheme.fromJSON(json.theme), json.context);
  }

  static create(name = "New palette"): Palette {
    return new Palette(crypto.randomUUID(), name, PaletteTheme.createDefault());
  }
}

export const SPICETIFY_THEME = new PaletteTheme({
  base: {
    backgroundBase: {
      dark: Color.fromHex("#0a0a0f"),
      light: Color.fromHex("#f7f7f8")
    },
    backgroundElevatedBase: {
      dark: Color.fromHex("#1b1e2c"),
      light: Color.fromHex("#ffffff")
    },
    backgroundElevatedHighlight: {
      dark: Color.fromHex("#252a3d"),
      light: Color.fromHex("#f0f0f2")
    },
    backgroundTintedBase: {
      dark: Color.fromHex("#12141d"),
      light: Color.fromHex("#eeeef1")
    },
    textBase: {
      dark: Color.fromHex("#ffffff"),
      light: Color.fromHex("#121212")
    },
    textSubdued: {
      dark: Color.fromHex("#c0b4b4"),
      light: Color.fromHex("#5e5e64")
    },
    essentialBase: {
      dark: Color.fromHex("#ff4151"),
      light: Color.fromHex("#ff4151")
    },
    decorativeBase: {
      dark: Color.fromHex("#33bacc"),
      light: Color.fromHex("#33bacc")
    }
  },
  brightAccent: {
    textBrightAccent: {
      dark: Color.fromHex("#ff4151"),
      light: Color.fromHex("#ff4151")
    },
    essentialBrightAccent: {
      dark: Color.fromHex("#ff4151"),
      light: Color.fromHex("#ff4151")
    }
  },
  announcement: {
    textAnnouncement: {
      dark: Color.fromHex("#33bacc"),
      light: Color.fromHex("#33bacc")
    },
    essentialAnnouncement: {
      dark: Color.fromHex("#33bacc"),
      light: Color.fromHex("#33bacc")
    }
  },
  appFrame: {
    backgroundBase: {
      dark: Color.fromHex("#0a0a0f"),
      light: Color.fromHex("#f7f7f8")
    },
    backgroundElevatedBase: {
      dark: Color.fromHex("#1b1e2c"),
      light: Color.fromHex("#ffffff")
    }
  }
});
