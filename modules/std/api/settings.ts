import { lazyObject } from "../core/late.ts";
import { platformReady } from "./platform.ts";
import { createStorage } from "./storage.ts";

import type { Platform } from "./platform.ts";
import type { ModuleInstance } from "/hooks/module.ts";

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export interface Setting<T> {
  readonly key: string;
  get(): T;
  set(value: T): void;
  subscribe(listener: (value: T) => void): () => void;
}

export type SettingsDefinition = Record<string, JsonValue>;

export type ModuleSettings<D extends SettingsDefinition> = {
  readonly [K in keyof D]: Setting<D[K]>;
};

function createBoundSetting<T extends JsonValue>(
  key: string,
  defaultValue: T,
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem">
): Setting<T> {
  const listeners = new Set<(value: T) => void>();

  return {
    key,
    get: () => {
      const raw = storage.getItem(key);
      return raw === null ? defaultValue : (JSON.parse(raw) as T);
    },
    set: (value) => {
      storage.setItem(key, JSON.stringify(value));
      for (const listener of listeners) {
        listener(value);
      }
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }
  };
}

export function createSettings<D extends SettingsDefinition>(
  module: ModuleInstance,
  defaults: D
): ModuleSettings<D> {
  const storage = createStorage(module);
  const settings: Record<string, Setting<JsonValue>> = {};

  for (const [key, defaultValue] of Object.entries(defaults)) {
    settings[key] = createBoundSetting(key, defaultValue, storage);
  }

  return Object.freeze(settings) as ModuleSettings<D>;
}

export type SpotifySettings = ReturnType<Platform["getSettingsAPI"]>;

export const Settings: SpotifySettings = lazyObject<SpotifySettings>(
  "Spotify Settings",
  platformReady.then((platform) => platform.getSettingsAPI())
);
