import { React } from "../libs/react.ts";

import type { Registry } from "../core/registry.ts";

export function useRegistry<E>(registry: Registry<E>): readonly E[] {
  return React.useSyncExternalStore(registry.subscribe, () => registry.all());
}
