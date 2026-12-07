import { hide } from "/modules/std/components/index.ts";
import { createRegistrar } from "/modules/std/core/index.ts";

import { StyleSmithButton } from "./button.tsx";
import { createStyleSmith } from "./src/state.ts";
import { disposeStructuralOverrides, installStructuralOverrides } from "./src/structure.ts";

import type { LoadContext } from "/hooks/module.ts";

export default function (context: LoadContext) {
  const state = createStyleSmith(context.module);
  installStructuralOverrides();

  context.scope.defer(() => {
    hide();
    disposeStructuralOverrides();
    state.dispose();
  });

  const registrar = createRegistrar(context.scope);
  registrar.register("topbarLeftButton", <StyleSmithButton state={state} />);
}
