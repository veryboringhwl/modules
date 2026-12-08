import type { ModuleInstance } from "./instance.js";
import type { Module } from "./tree.js";
import type { ModuleIdentifier } from "./types.js";
export declare function getRecommendedModules(): readonly ModuleIdentifier[];
export interface ModuleUpdateInfo {
    id: string;
    current: string;
    target: string;
    enabled: boolean;
}
export declare function fetchModuleUpdates(): Promise<ModuleUpdateInfo[]>;
export declare function applyModuleUpdates(): Promise<ModuleUpdateInfo[]>;
export declare function fetchDisablePlan(identifier: string): Promise<string[]>;
export declare function loadLocalModules(): Promise<Module[]>;
export declare function loadCatalogModules(): Promise<boolean>;
export declare function refreshLocalModules(): Promise<void>;
export declare function getEnabledInstances(): ModuleInstance[];
export declare function loadEnabledPatches(): Promise<void>;
export declare function loadEnabledCss(): Promise<void>;
export declare function startEnabledModules(): Promise<void>;
