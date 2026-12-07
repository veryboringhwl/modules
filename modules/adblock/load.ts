import { createLogger } from "/modules/std/core/index.ts";

import { configureExpFeatures, configureReduxState, disableAdManagers } from "./src/ads.ts";
import { configureProductState } from "./src/productState.ts";
import { configureSlots } from "./src/slot.ts";

import type { LoadContext } from "/hooks/module.ts";

export default async function (context: LoadContext) {
  const mod = context.module;
  const logger = createLogger(mod);

  const [disposeSlots] = await Promise.all([
    configureSlots(mod),
    configureExpFeatures().catch((error: unknown) =>
      logger.error("Failed to apply experimental feature overrides", error)
    )
  ]);

  disableAdManagers();
  const disposeRedux = configureReduxState();
  const disposeProductState = configureProductState();

  logger.info("Loaded successfully");

  return () => {
    disposeSlots();
    disposeRedux();
    disposeProductState();
    logger.info("Unloaded successfully");
  };
}
