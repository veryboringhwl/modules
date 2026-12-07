import { getInternal } from "/hooks/internal.ts";

import type { InternalBridge } from "/hooks/internal.ts";

export interface StdInternal extends InternalBridge {
  __Platform?: unknown;
  __ReduxStore?: unknown;
  __Tippy?: unknown;
  __NotistackProvider?: unknown;
  __ReactQuery?: unknown;
  __Machine?: unknown;
  __MenuContext?: unknown;
  __SettingsSection?: unknown;
  __SettingsSectionTitle?: unknown;
  __SettingsRow?: unknown;
  __SettingsRowStart?: unknown;
  __SettingsRowEnd?: unknown;
  __SettingsLabel?: unknown;
  __SettingsDescription?: unknown;
  __NowPlayingBarButton?: unknown;
  __TopBarActionButton?: unknown;
  __renderMenuItems?: (...args: any[]) => any;
  __withMenuItems?: (...args: any[]) => any;
  __renderNavLinks?: (...args: any[]) => any;
  __renderPanel?: (...args: any[]) => any;
  __renderPlaybarButtons?: (...args: any[]) => any;
  __renderPlaybarWidgets?: (...args: any[]) => any;
  __renderRootChildren?: (...args: any[]) => any;
  __renderRootProviders?: (...args: any[]) => any;
  __renderRoutes?: (...args: any[]) => any;
  __renderSettingSections?: (...args: any[]) => any;
  __renderTopbarLeftButtons?: (...args: any[]) => any;
  __renderTopbarRightButtons?: (...args: any[]) => any;
  __findModules?: ((needle: string) => unknown) | undefined;
  __moduleSource?: ((id: string) => string | undefined) | undefined;
  __patchedSource?: ((id: string) => unknown) | undefined;
}

const STD_KEYS = [
  "__Platform",
  "__ReduxStore",
  "__Tippy",
  "__NotistackProvider",
  "__ReactQuery",
  "__Machine",
  "__MenuContext",
  "__SettingsSection",
  "__SettingsSectionTitle",
  "__SettingsRow",
  "__SettingsRowStart",
  "__SettingsRowEnd",
  "__SettingsLabel",
  "__SettingsDescription",
  "__NowPlayingBarButton",
  "__TopBarActionButton",
  "__renderMenuItems",
  "__withMenuItems",
  "__renderNavLinks",
  "__renderPanel",
  "__renderPlaybarButtons",
  "__renderPlaybarWidgets",
  "__renderRootChildren",
  "__renderRootProviders",
  "__renderRoutes",
  "__renderSettingSections",
  "__renderTopbarLeftButtons",
  "__renderTopbarRightButtons",
  "__diagnostics",
  "__findModules",
  "__moduleSource",
  "__patchedSource"
] as const satisfies readonly (keyof StdInternal)[];

export function installStdInternal(): void {
  getInternal();
}

export function getStdInternal(): StdInternal {
  return getInternal() as StdInternal;
}

export function disposeStdInternal(): void {
  const internal = getInternal();
  for (const key of STD_KEYS) {
    delete internal[key];
  }
}
