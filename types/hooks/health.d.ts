export type HealthKind = "boot" | "transform" | "module-patch" | "runtime-patch" | "capture" | "mapping" | "readiness";
export type HealthStatus = "pending" | "ok" | "warn" | "error";
export interface HealthEntry {
    id: string;
    kind: HealthKind;
    name: string;
    status: HealthStatus;
    matches: number;
    changes: number;
    errors: number;
    detail?: string;
    lastError?: unknown;
    updatedAt: number;
}
export interface HealthUpdate {
    kind: HealthKind;
    name: string;
    status?: HealthStatus;
    matches?: number;
    changes?: number;
    errors?: number;
    detail?: string;
    lastError?: unknown;
    replace?: boolean;
}
export interface HealthIssue {
    id: string;
    scope: string;
    message: string;
    cause?: unknown;
    count: number;
    firstAt: number;
    lastAt: number;
}
export interface HealthSnapshot {
    version: string;
    generatedAt: number;
    entries: HealthEntry[];
    issues: HealthIssue[];
    summary: {
        total: number;
        pending: number;
        ok: number;
        warn: number;
        error: number;
    };
}
export declare function updateHealth(id: string, update: HealthUpdate): HealthEntry;
export declare function getHealthEntries(): HealthEntry[];
export declare function deleteHealth(id: string): void;
export declare function deleteIssues(prefix: string): void;
export declare function reportIssue(scope: string, error: unknown, id?: string): HealthIssue;
export declare function getIssues(): HealthIssue[];
export declare function getHealthSnapshot(): HealthSnapshot;
export declare function installHealthGlobal(): void;
