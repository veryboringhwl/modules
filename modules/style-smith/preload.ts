import { createStorage } from "/modules/std/api/storage.ts";

import { disposeStructuralOverrides, installStructuralOverrides } from "./src/structure.ts";

import type { PatchContext } from "/hooks/module.ts";

const EARLY_STYLES = [
  ["palettes", "active_palette_css"],
  ["configlets", "active_configlets_css"]
] as const;

export default function (context: PatchContext) {
  const storage = createStorage(context.module);

  installStructuralOverrides();
  context.scope.defer(disposeStructuralOverrides);

  for (const [owner, key] of EARLY_STYLES) {
    const css = storage.getItem(key);
    if (!css) {
      continue;
    }

    const style = document.createElement("style");
    style.setAttribute("data-style-smith", owner);
    style.setAttribute("data-style-smith-preloaded", "");
    style.textContent = css;
    document.head.append(style);
    context.scope.defer(() => style.remove());
  }
}
