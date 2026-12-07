export { Platform } from "./platform.ts";
export type { Platform as PlatformT } from "./platform.ts";

export { URI } from "./uri.ts";
export type { IsThisURIType, ParsableAsURI, URIClass, URITypes } from "./uri.ts";

export { Color, colorReady } from "./color.ts";

export { Locale, createUrlLocale } from "./locale.ts";
export type { LocaleT } from "./locale.ts";

export { GraphQL, GraphQLDefs } from "./graphql.ts";
export type { GraphQLApi, GraphQLDef, GraphQLOp } from "./graphql.ts";

export { createEventBus, startEventHandlers } from "./events.ts";
export type { EventBus, SongProgress } from "./events.ts";

export { createSettings, Settings } from "./settings.ts";
export type {
  JsonValue,
  ModuleSettings,
  SettingsDefinition,
  Setting,
  SpotifySettings
} from "./settings.ts";

export { Bridge } from "./bridge.ts";
export type { BridgeApi } from "./bridge.ts";
export { Ads } from "./ads.ts";
export type { AdsApi } from "./ads.ts";
export { BrowserMetrics } from "./browserMetrics.ts";
export type { BrowserMetricsApi } from "./browserMetrics.ts";
export { Translations, translationsReady } from "./translations.ts";
export type { TranslationsApi } from "./translations.ts";

export { createStorage } from "./storage.ts";
export { createSyncedStorage } from "./syncedStorage.ts";
