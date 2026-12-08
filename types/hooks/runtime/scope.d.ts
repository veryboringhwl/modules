export type ScopePhase = "patch" | "load" | "disposed";
export declare class ModuleScope {
    #private;
    readonly id: string;
    readonly signal: AbortSignal;
    constructor(id: string);
    get disposed(): boolean;
    get phase(): ScopePhase;
    get hasFactoryPatches(): boolean;
    assertPatchPhase(operation: string): void;
    beginLoad(): void;
    markFactoryPatch(id: string): () => void;
    defer(dispose: () => void | PromiseLike<void>): void;
    onDispose(dispose: () => void): void;
    assertActive(operation: string): void;
    dispose(reason?: string): Promise<void>;
}
export declare class ScopeAbortError extends Error {
    readonly scopeId: string;
    constructor(scopeId: string, reason: string);
}
export declare const SYSTEM_SCOPE: ModuleScope;
