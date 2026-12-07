import { lazyObject } from "../core/late.ts";
import { exportByProps } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

export interface AdsApi {
  getMocksList(...args: any[]): any;
  patchTargeting(...args: any[]): any;
  increaseStreamTime(...args: any[]): any;
  overrideAdServerEndpoint(...args: any[]): any;
  overrideAdStatePusherEndpoint(...args: any[]): any;
  manualPodLoad(...args: any[]): any;
  clearSlot(...args: any[]): any;
  triggerSlot(...args: any[]): any;
  subToFormat(...args: any[]): any;
  subToAdState(...args: any[]): any;
  getSlot(...args: any[]): any;
  getAdState(...args: any[]): any;
  getAdSlotConfigurations(...args: any[]): any;
  setRequestHeader(...args: any[]): any;
  removeRequestHeader(...args: any[]): any;
  createSlot(...args: any[]): any;
  createSlotAndOverrideItsAdServerEndpoint(...args: any[]): any;
  enableSlot(...args: any[]): any;
  queueVideoAd(...args: any[]): any;
  applyAdmockerForPodcastAd(...args: any[]): any;
  seekTo(...args: any[]): any;
  getPlayerSnapshot(...args: any[]): any;
  startObservingPlayerAds(...args: any[]): any;
  stopObservingPlayerAds(...args: any[]): any;
  fetchAdAndEnqueue(...args: any[]): any;
  fetchAdAndOverrideEndpoint(...args: any[]): any;
  fetchAdWithOverrides(...args: any[]): any;
}

const ready = mappings.export<AdsApi>(
  "api/ads",
  exportByProps("createSlot", "triggerSlot", "getAdState", "fetchAdAndEnqueue")
);

export const Ads = lazyObject<AdsApi>("Ads", ready);
