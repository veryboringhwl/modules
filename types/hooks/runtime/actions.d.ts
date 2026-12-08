export declare const DAEMON_ACTIONS: readonly ["install", "install-enable", "enable", "disable", "uninstall", "forget", "restart"];
export type DaemonAction = (typeof DAEMON_ACTIONS)[number];
