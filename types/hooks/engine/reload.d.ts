export type ReloadOutcome = "reloaded" | "client-reload" | "failed";
export declare function reloadModules(identifiers: string[]): Promise<ReloadOutcome>;
