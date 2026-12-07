import { createStorage } from "/modules/std/api/index.ts";

import { ConfigletManager } from "./configlet.ts";
import { PaletteManager } from "./palette.ts";
import { getDefaultThemes, Palette, SPICETIFY_THEME } from "./theme.ts";

import type { ModuleInstance } from "/hooks/module.ts";

export interface StyleSmithState {
  palettes: PaletteManager;
  configlets: ConfigletManager;
  dispose(): void;
}

export function createStyleSmith(mod: ModuleInstance): StyleSmithState {
  getDefaultThemes();

  const storage = createStorage(mod);
  const palettes = new PaletteManager(storage);
  const configlets = new ConfigletManager(storage);

  palettes.load();
  if (!palettes.getAll().some((palette) => palette.id === "spicetify")) {
    palettes.add(new Palette("spicetify", "Spicetify", SPICETIFY_THEME.copy()));
  }
  configlets.load();

  return {
    palettes,
    configlets,
    dispose() {
      palettes.dispose();
      configlets.dispose();
    }
  };
}
