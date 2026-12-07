import { replace } from "/hooks/patch.ts";

import { getStdInternal } from "../core/internal.ts";
import { Registry, registerRegistry } from "../core/registry.ts";
import { createStdPatcher, deferStd, ignoreStdAbort } from "../core/scope.ts";

import type React from "react";
import type { createMachine as createMachineT } from "xstate";

export type StateMachine = ReturnType<typeof createMachineT>;
export let Machine: StateMachine;

// fix this later

const registry = new (class extends Registry<React.ReactNode> {
  static NodeHash = Symbol.for("NodeHash");

  getHash(value: React.ReactNode) {
    if (!this.has(value)) {
      return null;
    }
    // @ts-expect-error
    const hash = value[this.constructor.NodeHash];
    const state = `bespoke_${hash}`;
    const event = `bespoke_${hash}_button_click`;
    return { state, event };
  }

  override add(value: React.ReactNode, onEntry?: any, onExit?: any): this {
    const hash = crypto.randomUUID();
    // @ts-expect-error
    value[this.constructor.NodeHash] = hash;
    const state = `bespoke_${hash}`;
    const event = `bespoke_${hash}_button_click`;

    stateToNode.set(state, value);

    ON[event] = {
      target: state
    };

    STATES[state] = {
      on: Object.setPrototypeOf(
        {
          [event]: {
            target: "disabled"
          }
        },
        ON
      )
    };

    if (onEntry) {
      const entry = `bespoke_${hash}_entry`;
      STATES[state].entry = [entry];
      ACTIONS[entry] = onEntry;
    }
    if (onExit) {
      const exit = `bespoke_${hash}_exit`;
      const { states } = Machine.config;
      if (states?.[state]) {
        states[state].exit = [exit];
      }
      ACTIONS[exit] = onExit;
    }

    return super.add(value);
  }

  override delete(item: React.ReactNode): boolean {
    // @ts-expect-error
    const hash = item[this.constructor.NodeHash];
    const state = `bespoke_${hash}`;
    const event = `bespoke_${hash}_button_click`;

    stateToNode.delete(state);

    delete ON[event];
    return super.delete(item);
  }
})();
deferStd(registerRegistry("panel", registry));

const stateToNode = new Map<string, React.ReactNode>();

getStdInternal().__renderPanel = (state: string) => {
  if (!state.startsWith("bespoke_")) {
    return null;
  }

  return stateToNode.get(state);
};

let ON: Record<string, any> = {};
const STATES: Record<string, any> = {};
const ACTIONS: Record<string, any> = {};

const patch = createStdPatcher("std/panel");

void patch
  .waitForGlobal<StateMachine>("__Internal.__Machine", ($) => {
    Machine = $;

    queueMicrotask(() => {
      ON = {
        ...ON,
        ...Machine.config.states?.["disabled"]?.on,
        panel_close_click: [
          {
            target: "disabled"
          }
        ]
      };
      delete ON["playback_autoplay_context_changed"];

      for (const [_k, v] of Object.entries(Machine.config.states!)) {
        v.on = new Proxy(v.on!, {
          get(target, p, _receiver) {
            // @ts-expect-error
            if (p.startsWith("bespoke_")) {
              // @ts-expect-error
              return ON[p];
            }
            // @ts-expect-error
            return target[p];
          }
        });
      }

      Object.setPrototypeOf(Machine.config.states!, STATES);
      //@ts-expect-error
      Machine._options.actions = ACTIONS;
    });
  })
  .catch(ignoreStdAbort);

patch.module('id:"RightPanelState', "machine", (source) =>
  source.replace(
    /(=\(0,[a-zA-Z_$][\w$]*\.[a-zA-Z_$][\w$]+\)\(\{id:"RightPanelState)/,
    "=globalThis.__Internal.__Machine$1"
  )
);

patch.module(
  { matches: ["PanelSection:()=>", "pageId"], mode: "all" },
  "panel-section",
  replace(
    /("PanelSection"[\s\S]*?pageId[\s\S]*?children\s*:\s*\[\s*)(?=(?:(?!isActive:)[\s\S])*?isActive:\s*([a-zA-Z_$][\w$]*)\s*===)/,
    "$1globalThis.__Internal.__renderPanel($2),"
  ),
  { lazy: true }
);
