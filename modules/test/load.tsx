import { Platform, createSettings } from "/modules/std/api/index.ts";
import { createLogger } from "/modules/std/core/index.ts";
import { createRegistrar } from "/modules/std/core/index.ts";
import { React, ReactRouter } from "/modules/std/libs/index.ts";

import {
  TestMenu,
  TestNavLink,
  TestPlaybarButton,
  TestPlaybarWidget,
  TestSettingsSection,
  TestTopbarLeftButton,
  TestTopbarRightButton
} from "./registers/index.ts";

import type { LoadContext, ModuleInstance } from "/hooks/module.ts";

export let module: ModuleInstance;
export let hash: { state: string; event: string } | undefined;
export let logger: Console;
export default function (context: LoadContext) {
  const mod = context.module;
  module = mod;
  const registrar = createRegistrar(context.scope);
  logger = createLogger(context.module);
  const testSettings = createSettings(mod, {
    sharedToggle: false
  });
  registrar.register("topbarLeftButton", <TestTopbarLeftButton />);
  registrar.register("topbarRightButton", <TestTopbarRightButton />);
  registrar.register("playbarButton", <TestPlaybarButton />);
  registrar.register("playbarWidget", <TestPlaybarWidget />);
  const LazyTestRoute = React.lazy(async () => {
    const { TestRoute } = await import("./registers/Route.tsx");
    return { default: TestRoute };
  });

  registrar.register(
    "route",
    <ReactRouter.Route element={<LazyTestRoute />} path="/spicetify/test/*" />
  );
  registrar.register("navlink", <TestNavLink />);
  registrar.register("menu", <TestMenu />);
  registrar.register(
    "settingsSection",
    <TestSettingsSection setting={testSettings.sharedToggle} />
  );

  configureExpFeatures();
}

const configureExpFeatures = async () => {
  const overrides = {
    enableShareDialog: true,
    enableYlxMultiSelect: true,
    enableDebugTools: true
  };

  const RemoteConfigDebugAPI = Platform.getRemoteConfigDebugAPI();
  for (const [key, value] of Object.entries(overrides)) {
    RemoteConfigDebugAPI.setOverride({
      ref: {
        name: key,
        source: "web",
        type: "boolean"
      },
      value
    });
  }
};
