import { BRIDGE_VERSION } from "/hooks/internal.ts";

import { getStdInternal, disposeStdInternal, installStdInternal } from "./core/internal.ts";
import { moduleRuntimeReady } from "./core/runtime/index.ts";
import { deferStd, setStdScope } from "./core/scope.ts";

import type { PatchContext } from "/hooks/module.ts";

export default async (context: PatchContext) => {
  const bridge = getStdInternal();
  if (bridge.__bridgeVersion !== BRIDGE_VERSION) {
    throw new Error(
      `std requires hooks bridge v${BRIDGE_VERSION} but the loaded hooks exposes v${String(bridge.__bridgeVersion)}`
    );
  }

  setStdScope(context.scope);
  installStdInternal();
  deferStd(disposeStdInternal);

  await import("./core/runtime/index.ts");
  await import("./core/runtime/install.ts");
  await import("./core/patchBackend.ts");
  await import("./core/index.ts");

  const [platform] = await Promise.all([
    import("./api/platform.ts"),
    import("./libs/redux.ts"),
    import("./libs/notistack.ts"),
    import("./libs/tippy.ts"),
    import("./libs/reactQuery.ts"),
    import("./api/graphql.ts"),
    import("./components/settingsSection.tsx")
  ]);

  await import("./registers/index.ts");

  getStdInternal().__appReady = Promise.all([platform.platformReady, moduleRuntimeReady]).then(
    () => undefined
  );
};
