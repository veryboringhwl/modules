import { createModulePatcher } from "/hooks/module.ts";

import { REMOTE_CONFIG_MARKER, remoteConfigPanelPatch } from "./remoteConfig.ts";

import type { PatchContext } from "/hooks/module.ts";

export default async function (context: PatchContext) {
  const patch = createModulePatcher(context);

  patch.module(REMOTE_CONFIG_MARKER, "remote-config-panel", remoteConfigPanelPatch, {
    needle: REMOTE_CONFIG_MARKER,
    lazy: true,
    chunk: "xpui-debug-window-contents"
  });
}
