"use no memo";

import { React } from "./react.ts";

const sentinel = Symbol.for("react.memo_cache_sentinel");

function createCache(size: number): unknown[] {
  const cache = new Array<unknown>(size);
  for (let index = 0; index < size; index += 1) {
    cache[index] = sentinel;
  }
  Reflect.set(cache, sentinel, true);
  return cache;
}

/**
 * Memo cache used by React Compiler output.
 *
 * React 18.3.1 does not expose `react/compiler-runtime`; this mirrors the
 * behavior of the upstream `react-compiler-runtime` package using only public
 * React APIs.
 */
function useMemoCache(size: number): unknown[] {
  return React.useMemo(() => createCache(size), [size]);
}

export { useMemoCache as c };
