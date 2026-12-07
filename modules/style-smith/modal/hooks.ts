import { React } from "/modules/std/libs/index.ts";

import type { Entity, EntityManager } from "../src/entityManager.ts";

export function useEntities<E extends Entity>(manager: EntityManager<E>): E[] {
  return React.useSyncExternalStore(
    (listener) => manager.subscribe(listener),
    () => manager.getSnapshot()
  );
}
