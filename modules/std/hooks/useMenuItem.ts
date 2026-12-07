import { getStdInternal } from "../core/internal.ts";
import { React } from "../libs/react.ts";

export type MenuContext = {
  props: any;
  trigger: string;
  target: HTMLElement;
};

export const useMenuItem = () =>
  React.useContext(getStdInternal().__MenuContext as React.Context<MenuContext>);
