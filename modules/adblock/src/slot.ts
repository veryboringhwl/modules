import { createLogger } from "/modules/std/core/index.ts";

import { settingsClient, slotsClient } from "./clients.ts";

import type { Subscription } from "./clients.ts";
import type { ModuleInstance } from "/hooks/module.ts";

const MAX_UINT64 = 2n ** 64n - 1n;

const AD_SERVER_URL = "https://ads.invalid/";

export async function configureSlots(mod: ModuleInstance): Promise<() => void> {
  const logger = createLogger(mod);
  const { adSlots } = await slotsClient.getSlots();
  const subscriptions: Subscription[] = [];
  const clearing = new Set<string>();

  async function clearSlot(slotId: string): Promise<void> {
    try {
      await slotsClient.clearAllAds({ slotId });
      await settingsClient.updateAdServerEndpoint({ slotIds: [slotId], url: AD_SERVER_URL });
      await settingsClient.updateStreamTimeInterval({ slotId, timeInterval: MAX_UINT64 });
      await settingsClient.updateDisplayTimeInterval({ slotId, timeInterval: MAX_UINT64 });
      await settingsClient.updateExpiryTimeInterval({ slotId, timeInterval: MAX_UINT64 });
    } catch (error: unknown) {
      logger.error(`Failed to configure ad slot '${slotId}'`, error);
    } finally {
      clearing.delete(slotId);
    }
  }

  function scheduleClear(slotId: string): void {
    if (clearing.has(slotId)) {
      return;
    }

    clearing.add(slotId);
    void clearSlot(slotId);
  }

  for (const { slotId } of adSlots) {
    subscriptions.push(slotsClient.subSlot({ slotId }, () => scheduleClear(slotId)));
    scheduleClear(slotId);
  }

  return () => {
    for (const subscription of subscriptions) {
      subscription.cancel();
    }

    subscriptions.length = 0;
  };
}
