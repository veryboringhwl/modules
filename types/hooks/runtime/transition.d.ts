export declare class Transition {
    #private;
    wait(): Promise<void>;
    run<T>(task: () => T | Promise<T>): Promise<T>;
}
