export interface PatchTiming {
    name: string;
    ms: number;
    changed: boolean;
    ok: boolean;
    path: string;
}
export interface SourceTimingRecord {
    path: string;
    start: number;
    queue: number;
    network: number;
    wait: number;
    daemon: number | null;
    patch: number;
    blob: number;
    total: number;
    bytes: number;
    transformed: boolean;
    detailed: boolean;
    patches: {
        name: string;
        ms: number;
        changed: boolean;
        ok: boolean;
    }[];
}
export interface PhaseTiming {
    name: string;
    start: number;
    ms: number;
    detail?: unknown;
}
export interface PhaseOptions {
    startedAt?: number;
    detail?: unknown;
}
export declare function recordPhase(name: string, ms: number, options?: PhaseOptions): void;
export declare function recordSource(record: SourceTimingRecord): void;
export declare function getTimings(): {
    phases: PhaseTiming[];
    sources: SourceTimingRecord[];
    patches: PatchTiming[];
};
export declare function installTimingsGlobal(): void;
export declare function logTimingsSummary(): void;
