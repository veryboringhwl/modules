import { exportByProps } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type ReactT from "react";

export type ReactJSX = {
  jsx: typeof ReactT.createElement;
  jsxs: typeof ReactT.createElement;
  Fragment: typeof ReactT.Fragment;
};

export let ReactJSX: ReactJSX;
export let jsx: typeof ReactT.createElement;
export let jsxs: typeof ReactT.createElement;
export let Fragment: typeof ReactT.Fragment;

mappings.onExport<ReactJSX>("lib/react-jsx", exportByProps("jsx"), (value) => {
  ReactJSX = value;
  ({ jsx, jsxs, Fragment } = value);
});
