import { React } from "../libs/react.ts";

import type { Setting } from "../api/settings.ts";

export interface UseSettingResult<T> {
  value: T;
  setValue: (value: T) => void;
}

export function useSetting<T>(setting: Setting<T>): UseSettingResult<T> {
  const [value, setValue] = React.useState<T>(() => setting.get());

  React.useEffect(() => {
    setValue(setting.get());
    return setting.subscribe((next) => {
      setValue(next);
    });
  }, [setting]);

  const update = React.useCallback(
    (next: T) => {
      setting.set(next);
    },
    [setting]
  );

  return { value, setValue: update };
}
