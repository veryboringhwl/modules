import { EventChannel } from "../core/eventChannel.ts";
import { Platform } from "./platform.ts";

import type { ModuleInstance } from "/hooks/module.ts";
import type { PlayerAPIState } from "/hooks/PlatformAutoGen.d.ts";

export type SongProgress = {
  readonly positionMs: number;
  readonly isPaused: boolean;
  readonly trackUri: string | null;
};

type HistoryLocation = {
  hash: string;
  key: string;
  pathname: string;
  search: string;
  state: {
    navigationalRoot: string;
  };
};

function interpolateProgress(state: unknown): SongProgress {
  if (!state || typeof state !== "object") {
    return { positionMs: 0, isPaused: true, trackUri: null };
  }
  const s = state as PlayerAPIState;
  const base = s.positionAsOfTimestamp ?? 0;
  const isPaused = s.isPaused === true;
  const capturedAt = s.timestamp;
  let positionMs = base;
  if (!isPaused && capturedAt !== undefined) {
    const delta = Date.now() - capturedAt;
    if (delta > 0) {
      positionMs = base + delta;
    }
  }
  return {
    positionMs,
    isPaused,
    trackUri: s.item?.uri ?? null
  };
}

const newEventBus = () => {
  const PlayerAPI = Platform.getPlayerAPI();
  const History = Platform.getHistory();

  const playerState = PlayerAPI.getState();
  return {
    Player: {
      state_updated: new EventChannel(playerState),
      status_changed: new EventChannel(playerState),
      song_changed: new EventChannel(playerState),
      onprogress: new EventChannel<SongProgress>(interpolateProgress(playerState))
    },
    History: {
      updated: new EventChannel(History.location)
    }
  };
};

let cachedEventBus: EventBus | undefined;

const getEventBus = (): EventBus => (cachedEventBus ??= newEventBus());

export type EventBus = ReturnType<typeof newEventBus>;

function linkChannels(source: unknown, target: unknown, disposers: Array<() => void>): void {
  if (source instanceof EventChannel) {
    if (target instanceof EventChannel) {
      disposers.push(source.subscribe((value: unknown) => target.next(value)));
    }
    return;
  }

  if (
    source !== null &&
    target !== null &&
    typeof source === "object" &&
    typeof target === "object"
  ) {
    const sourceGroup = source as Record<string, unknown>;
    const targetGroup = target as Record<string, unknown>;
    for (const key of Object.keys(sourceGroup)) {
      linkChannels(sourceGroup[key], targetGroup[key], disposers);
    }
  }
}

export const createEventBus = (mod: ModuleInstance) => {
  const eventBus = newEventBus();
  const disposers: Array<() => void> = [];
  linkChannels(getEventBus(), eventBus, disposers);

  mod.scope.defer(() => {
    for (const dispose of disposers) {
      dispose();
    }
  });

  return eventBus;
};

let previousState: PlayerAPIState | null = null;
const playerListener = ({ data: state }: { data: PlayerAPIState }) => {
  const EventBus = getEventBus();
  EventBus.Player.state_updated.next(state);
  if (state?.item?.uri !== previousState?.item?.uri) {
    EventBus.Player.song_changed.next(state);
  }
  if (
    state?.isPaused !== previousState?.isPaused ||
    state?.isBuffering !== previousState?.isBuffering
  ) {
    EventBus.Player.status_changed.next(state);
  }
  EventBus.Player.onprogress.next(interpolateProgress(state));
  previousState = state;
};

const historyListener = (location: HistoryLocation) => getEventBus().History.updated.next(location);

export function startEventHandlers(): () => void {
  const playerEvents = Platform.getPlayerAPI().getEvents() as unknown as {
    addListener(event: "update", listener: (event: { data: PlayerAPIState }) => void): () => void;
  };
  const cancelPlayerListener = playerEvents.addListener("update", playerListener);
  const cancelHistoryListener = Platform.getHistory().listen(
    historyListener
  ) as unknown as () => void;

  return () => {
    cancelPlayerListener();
    cancelHistoryListener();
  };
}
