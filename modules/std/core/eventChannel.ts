import type { Disposer } from "./late.ts";

export class EventChannel<T> {
  #value: T;
  #listeners = new Set<(value: T) => void>();

  constructor(initial: T) {
    this.#value = initial;
  }

  get value(): T {
    return this.#value;
  }

  next(value: T): void {
    this.#value = value;

    for (const listener of this.#listeners) {
      listener(value);
    }
  }

  subscribe(listener: (value: T) => void): Disposer {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  }
}
