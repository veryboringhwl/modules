import { Platform } from "/modules/std/api/index.ts";
import { exportByProps, exportsNow } from "/modules/std/core/index.ts";

type EsperantoTransport = ReturnType<typeof Platform.getEsperantoTransport>;

export interface SettingsClient {
  updateAdServerEndpoint(params: { slotIds: string[]; url: string }): Promise<unknown>;
  updateDisplayTimeInterval(params: { slotId: string; timeInterval: bigint }): Promise<unknown>;
  updateStreamTimeInterval(params: { slotId: string; timeInterval: bigint }): Promise<unknown>;
  updateExpiryTimeInterval(params: { slotId: string; timeInterval: bigint }): Promise<unknown>;
}

export interface SlotsClient {
  subSlot(params: { slotId: string }, callback: (data: unknown) => void): Subscription;
  clearAllAds(params: { slotId: string }): Promise<unknown>;
  getSlots(): Promise<{ adSlots: { slotId: string }[] }>;
}

export interface Subscription {
  cancel(): void;
}

export interface ProductStateResponseEvent {
  method: string;
  message: { pairs?: Record<string, string> };
}

export interface ProductStateClient {
  options: {
    onResponse?: ((event: ProductStateResponseEvent) => void) | undefined;
  };
}

export interface ProductStateApi {
  cache: { clear(): void };
  productStateApi: ProductStateClient;
}

export interface AdsManagers {
  audio: { disable(): void };
  inStreamApi: { disable(): void };
  leaderboard: { disableLeaderboard(): void };
  vto: { manager: { disable(): void } };
}

interface ServiceConstructor<T> {
  SERVICE_ID: string;
  new (transport: EsperantoTransport): T;
}

function getEsperantoClient<T>(serviceId: string): T {
  const Service = exportsNow(exportByProps("SERVICE_ID")).find(
    (candidate) => typeof candidate === "function" && candidate.SERVICE_ID === serviceId
  ) as ServiceConstructor<T> | undefined;

  if (!Service) {
    throw new Error(`No Esperanto client registered for service '${serviceId}'`);
  }

  return new Service(Platform.getEsperantoTransport());
}

export const settingsClient = getEsperantoClient<SettingsClient>(
  "spotify.ads.esperanto.proto.Settings"
);

export const slotsClient = getEsperantoClient<SlotsClient>("spotify.ads.esperanto.proto.Slots");
