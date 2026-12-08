export declare function adoptStyleSheet(sheet: CSSStyleSheet): void;
export declare function releaseStyleSheet(sheet: CSSStyleSheet): void;
export type StylesheetInstallOutcome = "replaced" | "already" | "missing";
export declare function replaceStylesheetLink(path: string, url: string): Promise<StylesheetInstallOutcome>;
