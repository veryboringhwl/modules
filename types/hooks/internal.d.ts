export declare const BRIDGE_VERSION = 2;
export interface InternalBridge {
    __bridgeVersion: number;
    __hooksVersion: string;
    __spotifyBuild: string;
    __applyTransforms?: ((path: string) => Promise<string>) | undefined;
    __applyChunkTransforms?: ((path: string) => Promise<string>) | undefined;
    __interceptNavigationUri?: ((uri: unknown) => boolean) | undefined;
    __webpackRequire?: unknown;
    __appReady?: Promise<unknown> | undefined;
    __diagnostics?: (() => unknown) | undefined;
    __health?: (() => unknown) | undefined;
    __timings?: (() => unknown) | undefined;
    __timingsSummary?: (() => void) | undefined;
    __testPatch?: ((draft: unknown) => unknown) | undefined;
    __reload?: ((modules: string[]) => Promise<"reloaded" | "client-reload" | "failed">) | undefined;
    [name: string]: unknown;
}
export declare function getInternal(): InternalBridge;
