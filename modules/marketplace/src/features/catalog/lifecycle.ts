import { LifecycleAdvice } from "/hooks/module.ts";

import { t } from "../../shared/i18n.ts";

import type { ModuleInstance } from "/hooks/module.ts";

const isRestart = (advice: LifecycleAdvice) => advice === LifecycleAdvice.RestartNeeded;

export function getPendingReloadActionLabel(instance: ModuleInstance): string | null {
  const advice = instance.getPageReloadAdvice();
  if (advice === null) {
    return null;
  }

  return isRestart(advice)
    ? t("marketplace.actions.restartRequired")
    : t("marketplace.actions.reloadRequired");
}

export function getPendingReloadStatusLabel(instance: ModuleInstance): string | null {
  const advice = instance.getPageReloadAdvice();
  if (advice === null) {
    return null;
  }

  return isRestart(advice)
    ? t("marketplace.card.status.restartRequired")
    : t("marketplace.card.status.reloadRequired");
}
