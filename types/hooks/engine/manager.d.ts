import type { ModuleInstance } from "./instance.js";
import type { Module } from "./tree.js";
export declare const ModuleManager: {
    install(instance: ModuleInstance): Promise<boolean>;
    enable(instance: ModuleInstance): Promise<boolean>;
    disable(module: Module, cascade?: boolean): Promise<boolean>;
    uninstall(instance: ModuleInstance): Promise<boolean>;
    forget(instance: ModuleInstance): Promise<boolean>;
};
