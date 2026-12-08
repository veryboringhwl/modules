import type { ModuleRecord } from "./types.js";
export type BlacklistAction = "disable" | "remove";
export interface BlacklistEntry {
    versions?: string[];
    action: BlacklistAction;
    reason?: string;
}
export interface Blacklist {
    modules: Record<string, BlacklistEntry>;
}
export declare function cachedBlacklist(): Blacklist;
export declare function blacklistAvailable(): boolean;
export declare function fetchBlacklist(): Promise<Blacklist>;
export declare function filterBlocked(identifier: string, stored: ModuleRecord, blacklist: Blacklist): ModuleRecord | null;
export declare function blockedEntry(blacklist: Blacklist, module: string, version: string): BlacklistEntry | null;
