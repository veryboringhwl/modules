export declare function yieldToMain(): Promise<void>;
export declare function startTiming(label: string): () => void;
export declare function measureAsync(name: string, task: () => unknown | Promise<unknown>): Promise<number>;
