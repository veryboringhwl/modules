import { lazyCallable } from "../core/late.ts";
import { moduleBySource } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type classNames from "classnames";

const ready = mappings.module<typeof classNames>(
  "lib/classnames",
  moduleBySource("window.classNames"),
  (exports) => {
    if (typeof exports !== "function") {
      throw new TypeError("classnames module did not export a function");
    }

    return exports as typeof classNames;
  }
);

export const classnames: typeof classNames = lazyCallable("classnames", ready);
