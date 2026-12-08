export type NoticeLevel = "info" | "warning" | "error";
export interface NoticeAction {
    label: string;
    onClick: () => void;
    primary?: boolean;
}
export interface NoticeOptions {
    id: string;
    message: string;
    actions?: NoticeAction[];
    level?: NoticeLevel;
}
export interface ModalAction {
    label: string;
    onClick: () => void;
    primary?: boolean;
}
export interface ModalOptions {
    title: string;
    message: string;
    actions: ModalAction[];
}
export declare function showNotice(options: NoticeOptions): void;
export declare function dismissNotice(id: string): void;
export declare function showModal(options: ModalOptions): void;
export declare function closeModal(): void;
export { clearDiagnostic, showDiagnostic } from "./diagnosticsOverlay.js";
