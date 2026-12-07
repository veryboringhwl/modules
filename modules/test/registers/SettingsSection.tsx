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
import { useSetting } from "/modules/std/hooks/index.ts";

import type { Setting } from "/modules/std/api/index.ts";

export const TestSettingsSection = ({ setting }: { setting: Setting<boolean> }) => {
  const { value, setValue } = useSetting(setting);

  return (
    <SettingsSection filterMatchQuery="test">
      <SettingsSectionTitle>Test settings</SettingsSectionTitle>
      <SettingsRow filterMatchQuery="Shared test toggle">
        <SettingsRowStart canHaveSubtitle>
          <SettingsLabel htmlFor="test-shared-toggle">Shared test toggle</SettingsLabel>
          <SettingsDescription>
            This value is a module-owned Setting. Other test module files can read or subscribe to
            the same object.
          </SettingsDescription>
        </SettingsRowStart>
        <SettingsRowEnd>
          <Toggle
            id="test-shared-toggle"
            value={value}
            onSelected={(next: boolean) => setValue(next)}
          />
        </SettingsRowEnd>
      </SettingsRow>
    </SettingsSection>
  );
};
