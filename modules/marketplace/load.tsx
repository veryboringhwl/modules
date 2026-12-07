import { createSettings, type Setting } from "/modules/std/api/index.ts";
import {
  SettingsDescription,
  SettingsLabel,
  SettingsRow,
  SettingsRowEnd,
  SettingsRowStart,
  SettingsSection,
  SettingsSectionTitle
} from "/modules/std/components/index.ts";
import { Toggle } from "/modules/std/components/index.ts";
import { createRegistrar } from "/modules/std/core/index.ts";
import { useSetting } from "/modules/std/hooks/index.ts";
import { React, ReactRouter } from "/modules/std/libs/index.ts";

import { MarketplaceNavLink } from "./src/shared/components/MarketplaceNavLink.tsx";

import type { LoadContext } from "/hooks/module.ts";

const MarketplaceSettings = ({ setting }: { setting: Setting<boolean> }) => {
  const { value, setValue } = useSetting(setting);

  return (
    <SettingsSection filterMatchQuery="marketplace">
      <SettingsSectionTitle>Marketplace</SettingsSectionTitle>
      <SettingsRow filterMatchQuery="Hide recommended modules">
        <SettingsRowStart canHaveSubtitle>
          <SettingsLabel htmlFor="marketplace-hide-recommended">
            Hide recommended modules
          </SettingsLabel>
          <SettingsDescription>
            Hide modules the recommended set includes from the catalog.
          </SettingsDescription>
        </SettingsRowStart>
        <SettingsRowEnd>
          <Toggle
            id="marketplace-hide-recommended"
            value={value}
            onSelected={(next: boolean) => setValue(next)}
          />
        </SettingsRowEnd>
      </SettingsRow>
    </SettingsSection>
  );
};

export default async function (context: LoadContext) {
  const marketplaceSettings = createSettings(context.module, {
    hideRecommendedModules: false
  });
  const registrar = createRegistrar(context.scope);

  const LazyApp = React.lazy(() => import("./src/app/MarketplaceApp.tsx"));
  registrar.register(
    "route",
    <ReactRouter.Route
      element={<LazyApp hideRecommendedModules={marketplaceSettings.hideRecommendedModules} />}
      path="/spicetify/marketplace/*"
    />
  );

  registrar.register("navlink", <MarketplaceNavLink />);
  registrar.register(
    "settingsSection",
    <MarketplaceSettings setting={marketplaceSettings.hideRecommendedModules} />
  );
}
