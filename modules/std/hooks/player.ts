import { lazyCallable } from "../core/late.ts";
import { exportBySource } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type { Platform } from "../api/platform.ts";

export type PlayerAPI = ReturnType<Platform["getPlayerAPI"]>;

export interface PlayerState {
  item?: {
    uri?: string | null;
    name?: string;
    type?: string;
    metadata?: Record<string, string>;
  } | null;
  isPaused?: boolean;
  isBuffering?: boolean;
  positionAsOfTimestamp?: number;
  timestamp?: number;
  duration?: number;
  repeat?: number;
  shuffle?: boolean;
  restrictions?: {
    canPause?: boolean;
    canResume?: boolean;
    canSeek?: boolean;
    canSkipNext?: boolean;
    canSkipPrevious?: boolean;
    canToggleShuffle?: boolean;
    canToggleRepeatContext?: boolean;
    canToggleRepeatTrack?: boolean;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export type UsePlayerSelector = <T>(
  selector: (state: PlayerState) => T,
  equality?: (left: T, right: T) => boolean
) => T;

export interface PlaybackControls {
  playbackStatus: unknown;
  isActive: boolean;
  isPlaying: boolean;
  triggerPlay: (loggingParams?: unknown, action?: () => void) => void;
  togglePlay: (loggingParams?: unknown, action?: () => void) => void;
  usePlayContextPage: (...args: unknown[]) => unknown;
  usePlayContextItem: (...args: unknown[]) => unknown;
}

export type UsePlayback = (
  item: { uri: string },
  options?: { featureIdentifier?: string },
  skipOptions?: unknown
) => PlaybackControls;

export interface RepeatControls {
  repeat: number;
  setRepeat: (mode: number) => void;
  canToggleRepeatContext: boolean;
  canToggleRepeatTrack: boolean;
}

export type PlayerQueue = {
  queued?: Array<{ uri?: string; uid?: string | null; [key: string]: unknown }>;
  [key: string]: unknown;
};

export interface SeekControls {
  seekBackward: (event?: unknown) => number;
  seekForward: (event?: unknown) => number;
  seekOffsetMs: number;
}

export interface VolumeControls {
  volume: number;
  setVolume: (volume: number) => void;
}

export type SleepTimerControls = [
  sleepTimer: unknown,
  setSleepTimer: (timer: unknown) => boolean,
  canSetSleepTimer: (timer: unknown) => boolean
];

export interface PlayPauseOptions {
  trackUri: string;
  featureIdentifier?: string;
  onPlay?: () => unknown;
  onPause?: () => unknown;
  onResume?: () => unknown;
  videoEnabled?: boolean;
  playAsVideo?: boolean;
  switchActiveAudioToVideo?: boolean;
  checkDeviceCompatibility?: boolean;
  onVideoPlay?: () => void;
}

export interface PlayPauseControls {
  playPause: (loggingParams?: unknown) => void | Promise<void>;
  isPlaying: boolean;
  canSwitchToVideo: boolean;
}

export type UsePlayPause = (options: PlayPauseOptions) => PlayPauseControls;

export interface ShuffleControls {
  canToggleShuffle: boolean;
  shuffle: boolean;
  setShuffle: (value: boolean) => void;
  canChangeSpeed: boolean;
  speed: number;
  setSpeed: (value: number) => void;
}

export const usePlayerSelector: UsePlayerSelector = lazyCallable(
  "usePlayerSelector",
  mappings.export<UsePlayerSelector>(
    "player/usePlayerSelector",
    exportBySource({ matches: ["getState(),[", "UPDATE"], mode: "all" })
  )
);

export const usePlayback: UsePlayback = lazyCallable(
  "usePlayback",
  mappings.export<UsePlayback>(
    "player/usePlayback",
    exportBySource({
      matches: ["usePlayContextPage", "usePlayContextItem", "togglePlay", "triggerPlay"],
      mode: "all"
    })
  )
);

export const useRepeat: () => RepeatControls = lazyCallable(
  "useRepeat",
  mappings.export<() => RepeatControls>("player/useRepeat", exportBySource("setRepeat.bind(e)"))
);

export const useShuffle: () => ShuffleControls = lazyCallable(
  "useShuffle",
  mappings.export<() => ShuffleControls>(
    "player/useShuffle",
    exportBySource({ matches: ["speedEsperanto", "setSpeed"], mode: "all" })
  )
);

export const usePlayerEvent: (event: string, callback: (event: unknown) => void) => void =
  lazyCallable(
    "usePlayerEvent",
    mappings.export<(event: string, callback: (event: unknown) => void) => void>(
      "player/usePlayerEvent",
      exportBySource({ matches: ["useLayoutEffect", "getEvents().addListener"], mode: "all" })
    )
  );

export const useQueue: () => PlayerQueue = lazyCallable(
  "useQueue",
  mappings.export<() => PlayerQueue>(
    "player/useQueue",
    exportBySource({ matches: ["getQueue", "QUEUE_UPDATE"], mode: "all" })
  )
);

export const useSeek: () => SeekControls = lazyCallable(
  "useSeek",
  mappings.export<() => SeekControls>(
    "player/useSeek",
    exportBySource({ matches: ["seekBackward", "seekForward", "seekOffsetMs"], mode: "all" })
  )
);

export const useVolume: () => VolumeControls = lazyCallable(
  "useVolume",
  mappings.export<() => VolumeControls>(
    "player/useVolume",
    exportBySource({ matches: ["getVolume", "setVolume", "VOLUME"], mode: "all" })
  )
);

export const useSleepTimer: () => SleepTimerControls = lazyCallable(
  "useSleepTimer",
  mappings.export<() => SleepTimerControls>(
    "player/useSleepTimer",
    exportBySource({ matches: ["setSleepTimer", "sleepTimer"], mode: "all" })
  )
);

export const useReferrer: () => string = lazyCallable(
  "useReferrer",
  mappings.export<() => string>(
    "player/useReferrer",
    exportBySource({ matches: ["useContext", "getReferrer"], mode: "all" })
  )
);

export const usePlayPause: UsePlayPause = lazyCallable(
  "usePlayPause",
  mappings.export<UsePlayPause>(
    "player/usePlayPause",
    exportBySource({ matches: ["playPause", "canSwitchToVideo"], mode: "all" })
  )
);
