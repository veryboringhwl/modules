import { lazyObject } from "../core/late.ts";
import { defineLazyProperty } from "../core/late.ts";
import { createStdPatcher } from "../core/scope.ts";

import type { PlatformAutoGen } from "/hooks/PlatformAutoGen.d.ts";

export type Platform = PlatformAutoGen;

const patch = createStdPatcher("std/platform");

const ready = patch.waitForGlobal<Platform>("__Internal.__Platform", (platform) => {
  const registry = (platform as unknown as { getRegistry(): any }).getRegistry();

  for (const service of registry._map.keys()) {
    const getter = `get${service.description}`;
    if (Object.hasOwn(platform, getter)) {
      continue;
    }

    defineLazyProperty(platform, getter as keyof Platform, () => () => registry.resolve(service));
  }
});

export const platformReady: Promise<Platform> = ready;

export const Platform: Platform = lazyObject("Platform", ready);

const PLATFORM_OBJECT = /\{(?=version:[^,]+,container:)/;

patch.module(
  PLATFORM_OBJECT,
  "capture",
  (source) => source.replace(PLATFORM_OBJECT, "globalThis.__Internal.__Platform={"),
  { needle: ",container:" }
);
