import { Toggle } from "/modules/std/components/index.ts";
import { React } from "/modules/std/libs/index.ts";

import { ContextSelect } from "./context.tsx";

import type { Configlet, ConfigletManager } from "../src/configlet.ts";

interface ConfigletEditorProps {
  configlet: Configlet;
  manager: ConfigletManager;
}

export const ConfigletEditor = ({ configlet, manager }: ConfigletEditorProps) => {
  const [name, setName] = React.useState(configlet.name);

  React.useEffect(() => {
    setName(configlet.name);
  }, [configlet.id, configlet.name]);

  const rename = (next: string) => {
    setName(next);
    manager.rename(configlet, next);
  };

  return (
    <div className="ss-editor">
      <div className="ss-toolbar">
        <input
          className="ss-name"
          onChange={(event) => rename(event.target.value)}
          placeholder="Configlet name"
          value={name}
        />
        <ContextSelect
          kind="configlet"
          onChange={(context) => manager.setContext(configlet, context)}
          value={configlet.context}
        />
        <Toggle value={manager.isActive(configlet)} onSelected={() => manager.toggle(configlet)} />
        <button
          className="ss-button ss-button--danger"
          onClick={() => manager.delete(configlet)}
          type="button"
        >
          Delete
        </button>
      </div>

      <p className="ss-hint">
        Configlets are plain CSS applied to the whole client. Active configlets stack in list order.
      </p>

      <textarea
        className="ss-code"
        onChange={(event) => manager.setCSS(configlet, event.target.value)}
        spellCheck={false}
        value={configlet.css}
      />
    </div>
  );
};
