import type { HealthEntry } from "./health.js";
import type { ModuleScope } from "./runtime/scope.js";
export type Disposer = () => void;
export interface PatchOptions {
    needle?: string;
    required?: boolean;
    all?: boolean;
    group?: boolean;
    priority?: number;
    prerequisite?: () => boolean;
    lazy?: boolean;
    chunk?: string;
}
export type ModuleId = keyof any;
export type Match = string | RegExp;
export type ModuleMatch = Match | {
    matches: ModuleMatch[];
    mode: "any" | "all";
};
export type FileTransform = (source: string, path: string) => string;
export interface PatchReplacement {
    match: Match;
    replace: string | ((substring: string, ...args: any[]) => string);
    optional?: boolean;
}
export type ModuleTransformResult = string | {
    source: string;
    applied: number;
    attempted: number;
};
export type ModuleTransform = (source: string, id: ModuleId) => ModuleTransformResult;
export declare const REPLACEMENTS: unique symbol;
export type ReplacementTransform = ModuleTransform & {
    readonly [REPLACEMENTS]?: readonly PatchReplacement[];
};
export type RuntimeFilter = (value: unknown) => boolean;
export type RuntimeApply = (value: unknown, id: ModuleId) => Disposer;
export interface ModulePatchBackend {
    module(match: ModuleMatch, name: string, transform: ModuleTransform, options: PatchOptions): Disposer;
    runtime(filter: RuntimeFilter, name: string, apply: RuntimeApply): Disposer;
    canApplyPatches?(): boolean;
    invalidate?(): void;
}
export interface Patcher {
    readonly owner: string;
    readonly scope: ModuleScope;
    file(path: RegExp, name: string, transform: FileTransform, options?: PatchOptions): Disposer;
    module(match: ModuleMatch, name: string, transform: ModuleTransform, options?: PatchOptions): Disposer;
    runtime(filter: RuntimeFilter, name: string, apply: RuntimeApply): Disposer;
    waitForGlobal<T>(name: string, onAssign?: (value: T) => void): Promise<T>;
    health(): readonly HealthEntry[];
    invalidate(): void;
    dispose(): void;
}
export declare function registerModulePatchBackend(next: ModulePatchBackend): Disposer;
export declare function hasModulePatchBackend(): boolean;
export declare function canApplyPatches(): boolean;
export declare function createPatcher(owner: string, scope: ModuleScope): Patcher;
export declare function createModulePatcher(context: {
    module: {
        getIdentifier(): string;
    };
    scope: ModuleScope;
}): Patcher;
export declare function createSystemPatcher(owner: string): Patcher;
export declare function replace(find: Match, replacement: PatchReplacement["replace"], optional?: boolean): ReplacementTransform;
export declare function replaceAll(...replacements: PatchReplacement[]): ReplacementTransform;
