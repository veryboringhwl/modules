export declare enum LifecycleAdvice {
    NotNeeded = 0,
    ReloadSuggested = 1,
    ReloadNeeded = 2,
    RestartNeeded = 3
}
export declare function getLifecycleAdvice(): LifecycleAdvice;
export declare function subscribeLifecycleAdvice(listener: () => void): () => void;
export declare function setAdviceSource(source: string, advice: LifecycleAdvice): void;
export declare function reportLifecycleAdvice(advice: LifecycleAdvice): void;
export declare function resetLifecycleAdvice(): void;
