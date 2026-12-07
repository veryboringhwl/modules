import { Platform } from "../api/platform.ts";
import { exportByProps, exportBySource, sourceOf } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

export let DragHandler: Function;

mappings.onExport<Function>(
  "hooks/drag-handler",
  exportBySource({ matches: ["dataTransfer", "data-dragging"], mode: "all" }),
  (value) => {
    DragHandler = value;
  }
);

export let usePanelAPI: Function;

mappings.onExport<Function>(
  "hooks/panel-api",
  exportBySource({ matches: ["panelSend", "context"], mode: "all" }),
  (value) => {
    usePanelAPI = value;
  }
);

export let useContextMenuState: Function;

mappings.onExport<Function>(
  "hooks/context-menu-state",
  exportBySource("useContextMenuState"),
  (value) => {
    useContextMenuState = value;
  }
);

export let imageAnalysis: Function;

mappings.onExport<Function>(
  "hooks/image-analysis",
  exportBySource(/![a-zA-Z_$][\w$]*\.isFallback|\{extractColor/),
  (value) => {
    imageAnalysis = value;
  }
);

export let fallbackPreset: any;

mappings.onExport<any>("hooks/fallback-preset", exportByProps("colorDark"), (value) => {
  fallbackPreset = value;
});

export let getPlayContext: Function;

mappings.onExport<Function>(
  "hooks/play-context",
  exportBySource({ matches: ["referrerIdentifier", "usePlayContextItem"], mode: "all" }),
  (value) => {
    getPlayContext = value;
  }
);

export let useTrackListColumns: Function;

mappings.onExport<Function>(
  "hooks/track-list-columns",
  exportBySource("useTrackListColumns"),
  (value) => {
    useTrackListColumns = value;
  }
);

export let usePanelStateMachine: () => [state: any, actor: any, machine: any];

mappings.onExport<() => [state: any, actor: any, machine: any]>(
  "hooks/panel-state-machine",
  exportBySource("usePanelStateMachine"),
  (value) => {
    usePanelStateMachine = value;
  }
);

export let useExtractedColor: Function;

mappings.onExport<Function>(
  "hooks/extracted-color",
  (v) =>
    typeof v === "function" &&
    (sourceOf(v).includes("extracted-color") ||
      (sourceOf(v).includes("colorRaw") && sourceOf(v).includes("useEffect"))),
  (value) => {
    useExtractedColor = value;
  }
);

export const extractColorPreset = async (image: any) => {
  const analysis = await imageAnalysis(Platform.getGraphQLLoader(), image);

  return analysis;
};

export let useInView: typeof import("react-intersection-observer").useInView;

mappings.onExport<typeof import("react-intersection-observer").useInView>(
  "hooks/in-view",
  exportBySource({ matches: ["triggerOnce", "fallbackInView"], mode: "all" }),
  (value) => {
    useInView = value;
  }
);
