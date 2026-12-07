import "./menu.tsx";
import "./navlink.tsx";
import "./panel.ts";
import "./playbarButton.tsx";
import "./playbarWidget.tsx";
import "./root.ts";
import "./route.ts";
import "./topbarLeftButton.tsx";
import "./topbarRightButton.tsx";
import "./settingsSection.ts";

export { useMenuItem } from "../hooks/useMenuItem.ts";
export { Machine, type StateMachine } from "./panel.ts";
export { NavLink, type NavLinkProps } from "./navlink.tsx";
export { NowPlayingBarButton, type NowPlayingBarButtonProps } from "./playbarButton.tsx";
export { PlaybarWidget, type PlaybarWidgetProps } from "./playbarWidget.tsx";
export { TopbarLeftButton, type TopbarLeftButtonProps } from "./topbarLeftButton.tsx";
export { TopBarActionButton, type TopBarActionButtonProps } from "./topbarRightButton.tsx";

export type RegisterType =
  | "menu"
  | "navlink"
  | "panel"
  | "playbarButton"
  | "playbarWidget"
  | "rootChild"
  | "rootProvider"
  | "route"
  | "settingsSection"
  | "topbarLeftButton"
  | "topbarRightButton";
