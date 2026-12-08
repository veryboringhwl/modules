import type { DaemonAction } from "./actions.js";
export declare function isDaemonOpen(): boolean;
export declare function sendRequest(action: DaemonAction, params: Record<string, string | string[]>): Promise<boolean>;
