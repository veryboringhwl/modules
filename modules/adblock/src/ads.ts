import { Platform } from "/modules/std/api/index.ts";
import { Redux } from "/modules/std/libs/index.ts";

import type { AdsManagers } from "./clients.ts";

export function disableAdManagers(): void {
  const managers = Platform.getAdManagers() as unknown as AdsManagers;

  managers.audio.disable();
  managers.inStreamApi.disable();
  managers.leaderboard.disableLeaderboard();
  managers.vto.manager.disable();
}

export function configureReduxState(): () => void {
  let requestCount = 0;
  let permanentlyDisabled = false;

  const pause = (): void => {
    if (permanentlyDisabled) {
      return;
    }

    const { adsEnabled, isPremium, isHptoHidden } = Redux.store.getState().ads.root;

    if (!adsEnabled && isPremium && isHptoHidden) {
      requestCount = 0;
      return;
    }

    requestCount += 1;

    if (requestCount > 5) {
      permanentlyDisabled = true;
      return;
    }

    if (adsEnabled) {
      Redux.store.dispatch({ type: "root/setAdsDisabled" });
    }

    if (!isPremium) {
      Redux.store.dispatch({ type: "root/setPremium", payload: true });
    }

    if (!isHptoHidden) {
      Redux.store.dispatch({ type: "root/setHptoHidden", payload: true });
    }
  };

  pause();
  Redux.store.dispatch({ type: "root/postHideHpto" });

  return Redux.store.subscribe(pause);
}

export async function configureExpFeatures(): Promise<void> {
  const REMOTE_CONFIG_OVERRIDES: Readonly<Record<string, boolean>> = {
    enableInAppMessaging: false,
    hideUpgradeCTA: true,
    enablePremiumUserForMiniPlayer: true,
    enableHpto: false,
    enableSponsoredPlaylistV2: false
  };

  for (const [name, value] of Object.entries(REMOTE_CONFIG_OVERRIDES)) {
    await Platform.getRemoteConfigDebugAPI().setOverride({
      ref: { name, source: "web", type: "boolean" },
      value
    });
  }
}
