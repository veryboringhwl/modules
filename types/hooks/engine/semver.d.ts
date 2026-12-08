export interface SemVer {
    readonly major: number;
    readonly minor: number;
    readonly patch: number;
    readonly prerelease: ReadonlyArray<string | number>;
    readonly build: ReadonlyArray<string>;
    readonly raw: string;
}
export interface Comparator {
    readonly operator: "=" | "<" | "<=" | ">" | ">=";
    readonly version: SemVer;
}
export interface VersionRange {
    readonly raw: string;
    readonly alternatives: ReadonlyArray<ReadonlyArray<Comparator>>;
}
export declare function parse(input: string): SemVer;
export declare function compare(left: SemVer, right: SemVer): number;
export declare function parseRange(input: string): VersionRange;
export declare function satisfies(version: SemVer, range: VersionRange): boolean;
export declare function matches(version: string, range: string): boolean;
