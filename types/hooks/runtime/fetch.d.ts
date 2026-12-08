export declare class HttpError extends Error {
    readonly status: number;
    readonly url: string;
    readonly detail: string;
    constructor(status: number, url: string, detail: string);
}
export declare function fetchText(input: RequestInfo | URL, init?: RequestInit): Promise<string>;
export declare function fetchJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T>;
export interface OptionalFetchOptions {
    quiet?: boolean;
}
export declare function fetchOptionalJson<T>(input: RequestInfo | URL, options?: OptionalFetchOptions): Promise<T | null>;
