import {
  findModuleBySource,
  findModulesBySource,
  getModuleSource,
  loadChunkById,
  requireModule
} from "/modules/std/core/index.ts";

import type { ModuleTransform } from "/hooks/patch.ts";
import type { ComponentType } from "react";

export const REMOTE_CONFIG_MARKER = "spotify:internal:debug:remote-config-properties";

const DEBUG_WINDOW = "DebugWindowContents";
const LAUNCHER = "SHOW_DEBUG_WINDOW";
const ARROW_COMPONENT = /([A-Za-z_$][\w$]*)=\(\)=>\{/g;
const CHUNK_CALL = /\.e\((\d+)\)/g;

interface ExperimentalFeaturesGlobals {
  remoteConfigPanel?: ComponentType<Record<string, never>>;
}

type ExperimentalFeaturesGlobal = typeof globalThis & {
  __spicetifyExperimentalFeatures?: ExperimentalFeaturesGlobals;
};

function getGlobals(): ExperimentalFeaturesGlobals {
  const target = globalThis as ExperimentalFeaturesGlobal;
  target.__spicetifyExperimentalFeatures ??= {};
  return target.__spicetifyExperimentalFeatures;
}

export const remoteConfigPanelPatch: ModuleTransform = (source) => {
  const markerIndex = source.indexOf(REMOTE_CONFIG_MARKER);
  if (markerIndex < 0) {
    throw new Error("experimental-features: remote config panel marker is missing");
  }

  let panel: string | undefined;
  for (const match of source.slice(0, markerIndex).matchAll(ARROW_COMPONENT)) {
    panel = match[1];
  }

  if (panel === undefined) {
    throw new Error("experimental-features: could not identify Spotify's remote config panel");
  }

  const close = source.lastIndexOf("}");
  if (close < 0) {
    throw new Error("experimental-features: module factory has no closing brace");
  }

  return (
    source.slice(0, close) +
    ";globalThis.__spicetifyExperimentalFeatures={...globalThis.__spicetifyExperimentalFeatures,remoteConfigPanel:" +
    panel +
    "};" +
    source.slice(close)
  );
};

/**
 * Spotify's debug window loads its contents across every chunk the launcher
 * declares. Load them first so the panel module's imports resolve before it runs.
 */
const loadDebugWindowChunks = async (): Promise<void> => {
  const hosts = findModulesBySource(DEBUG_WINDOW)
    .map(({ id }) => ({ source: getModuleSource(id) ?? "" }))
    .filter(({ source }) => source.includes(LAUNCHER) && source.includes(".e("));

  if (hosts.length !== 1) {
    throw new Error(
      "experimental-features: expected one debug window launcher, found " + String(hosts.length)
    );
  }

  const host = hosts[0];
  if (host === undefined) {
    throw new Error("experimental-features: debug window launcher is unavailable");
  }

  const chunks = new Set<number>();
  for (const match of host.source.matchAll(CHUNK_CALL)) {
    chunks.add(Number(match[1]));
  }

  if (chunks.size === 0) {
    throw new Error("experimental-features: debug window launcher has no chunks");
  }

  await Promise.all([...chunks].map((id) => loadChunkById(id)));
};

export const loadRemoteConfigPanel = async (): Promise<ComponentType<Record<string, never>>> => {
  await loadDebugWindowChunks();

  const { entry, count } = findModuleBySource(REMOTE_CONFIG_MARKER);
  if (entry === undefined || count !== 1) {
    throw new Error(
      "experimental-features: expected one remote config module, found " + String(count)
    );
  }

  requireModule(entry.id);

  const panel = getGlobals().remoteConfigPanel;
  if (typeof panel !== "function") {
    throw new Error("experimental-features: Spotify's remote config panel was not captured");
  }

  return panel;
};
