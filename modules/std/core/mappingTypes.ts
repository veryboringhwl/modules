import type { TranslationsApi } from "../api/translations.ts";
import type { SettingsComponents } from "../components/settingsSection.tsx";
import type {
  PlayerQueue,
  RepeatControls,
  SeekControls,
  ShuffleControls,
  SleepTimerControls,
  UsePlayback,
  UsePlayPause,
  UsePlayerSelector,
  VolumeControls
} from "../hooks/player.ts";
import type {
  connect as connectT,
  useSelector as useSelectorT,
  useDispatch as useDispatchT,
  useStore as useStoreT
} from "react-redux";
import type {
  applyMiddleware as applyMiddlewareT,
  combineReducers as combineReducersT,
  compose as composeT,
  createStore as createStoreT
} from "redux";

declare module "./mappings.ts" {
  interface MappingRegistry {
    "settings/components": SettingsComponents;
    "core/translations": TranslationsApi;

    "player/usePlayerSelector": UsePlayerSelector;
    "player/usePlayback": UsePlayback;
    "player/useRepeat": () => RepeatControls;
    "player/useShuffle": () => ShuffleControls;
    "player/usePlayerEvent": (event: string, callback: (event: unknown) => void) => void;
    "player/useQueue": () => PlayerQueue;
    "player/useSeek": () => SeekControls;
    "player/useVolume": () => VolumeControls;
    "player/useSleepTimer": () => SleepTimerControls;
    "player/useReferrer": () => string;
    "player/usePlayPause": UsePlayPause;

    "redux/connect": typeof connectT;
    "redux/useSelector": typeof useSelectorT;
    "redux/useDispatch": typeof useDispatchT;
    "redux/useStore": typeof useStoreT;
    "redux/combineReducers": typeof combineReducersT;
    "redux/applyMiddleware": typeof applyMiddlewareT;
    "redux/compose": typeof composeT;
    "redux/createStore": typeof createStoreT;

    [key: `ui/${string}`]: unknown;
    [key: `component/${string}`]: unknown;
    [key: `notistack/${string}`]: unknown;
  }
}
