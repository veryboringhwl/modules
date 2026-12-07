import { createLogger } from "/modules/std/core/index.ts";

import { disposeDevtoolsSubscription, enableDevtools, enableEmployeeMode } from "./features.ts";
import { installSpicetifyGlobal } from "./spicetify.ts";

import type { LoadContext } from "/hooks/module.ts";

export default async function (context: LoadContext): Promise<() => void> {
  const logger = createLogger(context.module);
  const disposeSpicetify = installSpicetifyGlobal();

  await Promise.all([enableDevtools(logger), enableEmployeeMode(logger)]);

  return () => {
    disposeSpicetify();
    disposeDevtoolsSubscription();
  };
}
