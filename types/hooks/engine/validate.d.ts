import type { Catalog, Metadata, Vault } from "./types.js";
export declare function validateMetadata(value: unknown, identifier: string): Metadata;
export declare function validateCatalog(value: unknown): Catalog;
export declare function validateVault(value: unknown): Vault;
