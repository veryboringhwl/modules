import { createSchemer } from "/modules/style-smith/src/index.ts";
import { SPICETIFY_THEME } from "/modules/style-smith/src/theme.ts";

import type { LoadContext } from "/hooks/module.ts";

export default function (context: LoadContext) {
  createSchemer(context.module).registerPalette("spicetify", "Spicetify", SPICETIFY_THEME);

  const style = document.createElement("style");
  style.setAttribute("data-spicetify-theme", context.module.getModuleIdentifier());
  style.textContent = SPICETIFY_THEME.getCSS();
  document.head.append(style);
  context.scope.defer(() => style.remove());
}
