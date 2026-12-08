import { LifecycleAdvice } from "../lifecycleAdvice.js";
import type { ModuleInstance } from "./instance.js";
export type ModuleLifecycleAction = "install" | "enable" | "disable" | "uninstall" | "forget";
export declare function getModuleLifecycleAdvice(instance: ModuleInstance): LifecycleAdvice;
export declare function getUnloadLifecycleAdvice(instance: ModuleInstance): LifecycleAdvice;
export declare function adviseModule(instance: ModuleInstance, action: ModuleLifecycleAction): void;
export declare function adviseModuleUnload(instance: ModuleInstance, advice: LifecycleAdvice): void;
