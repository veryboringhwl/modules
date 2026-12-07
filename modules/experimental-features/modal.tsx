import { lazyComponent, UI } from "/modules/std/components/index.ts";

import { loadRemoteConfigPanel } from "./remoteConfig.ts";

import type { LazyComponent } from "/modules/std/components/index.ts";

const RemoteConfigPanel: LazyComponent<Record<string, never>> =
  lazyComponent<Record<string, never>>(loadRemoteConfigPanel);

const CloseIcon = () => (
  <UI.Icon fill="currentcolor" height="16" viewBox="0 0 16 16" width="16">
    <path d="M2.47 2.47a.75.75 0 0 1 1.06 0L8 6.94l4.47-4.47a.75.75 0 1 1 1.06 1.06L9.06 8l4.47 4.47a.75.75 0 1 1-1.06 1.06L8 9.06l-4.47 4.47a.75.75 0 0 1-1.06-1.06L6.94 8 2.47 3.53a.75.75 0 0 1 0-1.06Z" />
  </UI.Icon>
);

export const RemoteConfigModal = ({ onClose }: { onClose: () => void }) => (
  <div className="exp-features__container">
    <div className="exp-features__header">
      <UI.Text as="h1" variant="titleSmall">
        Remote Config
      </UI.Text>
      <button
        aria-label="Close remote config"
        className="exp-features__close"
        onClick={onClose}
        type="button"
      >
        <CloseIcon />
      </button>
    </div>
    <div className="exp-features__panel">
      <RemoteConfigPanel />
    </div>
  </div>
);
