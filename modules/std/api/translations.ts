import { lazyObject } from "../core/late.ts";
import { mappings } from "../core/scope.ts";

export interface TranslationsApi {
  get(key: string, ...args: unknown[]): string;
  getUntranslated(key: string, ...args: unknown[]): string;
  formatTranslation(key: string, ...args: unknown[]): string;
  getTranslations(): Record<string, string>;
  getLocaleForTranslation(): string;
  getLocaleForFormatting(): string;
  getLocaleForURLPath(): string;
  getLocaleForSmartling(): string;
  getSeparator(): string;
  formatNumber(value: number, options?: Intl.NumberFormatOptions): string;
  formatNumberCompact(value: number, options?: Intl.NumberFormatOptions): string;
  formatDate(value: Date | number, options?: Intl.DateTimeFormatOptions): string;
  formatRelativeDate(value: Date | number, options?: Intl.RelativeTimeFormatOptions): string;
  [key: string]: unknown;
}

function findTranslations(exports: unknown): TranslationsApi {
  if (!exports || typeof exports !== "object") {
    throw new Error("std:translations received an invalid module exports object");
  }

  for (const value of Object.values(exports)) {
    if (!value || typeof value !== "object") {
      continue;
    }

    const candidate = value as Partial<TranslationsApi>;
    if (typeof candidate.get === "function" && typeof candidate.getTranslations === "function") {
      return value as TranslationsApi;
    }
  }

  throw new Error("std:translations could not find Spotify's i18n instance");
}

export const translationsReady = mappings.module<TranslationsApi>(
  "core/translations",
  "getTranslations(){return this._translations}",
  findTranslations
);

export const Translations: TranslationsApi = lazyObject("Translations", translationsReady);
