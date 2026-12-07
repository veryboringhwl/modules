import { UI, display, hide } from "/modules/std/components/index.ts";

import { t } from "../../../shared/i18n.ts";

export const confirmDisable = (identifier: string, dependants: string[]): Promise<boolean> =>
  new Promise((resolve) => {
    const finish = (confirmed: boolean) => {
      hide();
      resolve(confirmed);
    };

    display({
      title: t("marketplace.disableConfirm.title", { module: identifier }),
      isLarge: false,
      content: (
        <div>
          <p>{t("marketplace.disableConfirm.body", { module: identifier })}</p>
          <ul>
            {dependants.map((module) => (
              <li key={module}>{module}</li>
            ))}
          </ul>
          <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
            <UI.ButtonSecondary onClick={() => finish(false)}>
              {t("marketplace.actions.cancel")}
            </UI.ButtonSecondary>
            <UI.ButtonPrimary onClick={() => finish(true)}>
              {t("marketplace.actions.disableAll")}
            </UI.ButtonPrimary>
          </div>
        </div>
      )
    });
  });
