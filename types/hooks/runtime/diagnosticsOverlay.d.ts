import type { NoticeAction } from "./overlay.js";
export declare function clearDiagnostic(scope: string): void;
export declare function showDiagnostic(scope: string, error: unknown, options?: {
    fatal?: boolean;
    actions?: NoticeAction[];
}): void;
