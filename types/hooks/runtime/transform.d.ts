export type Transform = (input: string, path: string) => string;
export interface SourceTransform {
    name: string;
    glob: RegExp;
    transform: Transform;
    required?: boolean;
    priority?: number;
}
export declare function addSourceTransform(patch: SourceTransform): () => void;
export declare function getTransforms(): readonly SourceTransform[];
