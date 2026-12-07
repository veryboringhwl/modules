"use no memo";

import { ScopeAbortError } from "/hooks/runtime/scope.js";

import { defineLazyProperty, isPromiseLike } from "../core/late.ts";
import { React } from "../libs/react.ts";

import type ReactT from "react";

export type LazyComponent<T> = ReactT.FC<T> & {
  hasResolved: boolean;
  resolved: ReactT.ComponentType<T> | undefined;
};

type LazyValue<T> = ReactT.ComponentType<T> | undefined;
type LazyReader<T> = () => LazyValue<T> | PromiseLike<LazyValue<T>>;

/** A promise, a loader, or a mapping handle read when the component first renders. */
export type LazySource<T> =
  | PromiseLike<LazyValue<T>>
  | LazyReader<T>
  | { get(): PromiseLike<LazyValue<T>> };

function readerFor<T>(source: LazySource<T>): LazyReader<T> | undefined {
  if (typeof source === "function") {
    return source;
  }

  if (source !== null && typeof source === "object" && "get" in source) {
    return () => source.get();
  }

  return undefined;
}

export function lazyComponent<T>(source: LazySource<T>): LazyComponent<T> {
  let resolved: LazyValue<T>;
  let settled = false;
  let loading = false;
  const listeners = new Set<() => void>();

  const notify = (): void => {
    for (const listener of listeners) {
      listener();
    }
  };

  const accept = (value: LazyValue<T>): void => {
    resolved = value;
    settled = value !== undefined;
    notify();
  };

  const reject = (error: unknown): void => {
    settled = true;
    loading = false;

    if (!(error instanceof ScopeAbortError)) {
      console.error("[std:component] lazy component failed", error);
    }

    notify();
  };

  const reader = readerFor(source);

  const read = (): LazyValue<T> => {
    if (settled || loading || !reader) {
      return resolved;
    }

    const value = reader();
    if (isPromiseLike(value)) {
      loading = true;
      void Promise.resolve(value).then((next) => {
        loading = false;
        accept(next);
      }, reject);
      return resolved;
    }

    accept(value);
    return resolved;
  };

  if (!reader) {
    const eager = source as PromiseLike<LazyValue<T>>;
    void Promise.resolve(eager).then(accept, reject);
  }

  const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const Lazy = (props: T) => {
    read();
    const Component = React.useSyncExternalStore(
      subscribe,
      () => resolved,
      () => undefined
    );
    return Component ? React.createElement(Component as any, props as any) : null;
  };

  const lazy = Lazy as LazyComponent<T>;
  defineLazyProperty(lazy, "hasResolved", () => settled);
  defineLazyProperty(lazy, "resolved", () => read());

  return lazy;
}
