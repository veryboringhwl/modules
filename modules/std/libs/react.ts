import { exportByProps } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type ReactT from "react";
import type ReactDOMServerT from "react-dom";
import type ReactDOMT from "react-dom";

export let React: typeof ReactT;
export let ReactDOM: typeof ReactDOMT;
export let ReactDOMServer: typeof ReactDOMServerT;

const react = mappings.export<typeof ReactT>(
  "lib/react",
  exportByProps("createElement"),
  (value) => value as typeof ReactT
);

export const reactReady = react.then((value) => {
  React = value;
  return value;
});

mappings.onExport<typeof ReactDOMT>("lib/react-dom", exportByProps("createRoot"), (value) => {
  ReactDOM = value;
});

mappings.onExport<typeof ReactDOMServerT>(
  "lib/react-dom-server",
  exportByProps("renderToString"),
  (value) => {
    ReactDOMServer = value;
  }
);
