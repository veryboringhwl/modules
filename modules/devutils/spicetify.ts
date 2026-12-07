import * as Api from "/modules/std/api/index.ts";
import * as Components from "/modules/std/components/index.ts";
import * as Core from "/modules/std/core/index.ts";
import * as Hooks from "/modules/std/hooks/index.ts";
import * as Libs from "/modules/std/libs/index.ts";
import * as Registers from "/modules/std/registers/index.ts";

type AnyObject = Record<string, unknown>;

interface InstalledKey {
  key: string;
  previous: unknown;
  present: boolean;
}

const SURFACE: AnyObject = {
  ...Api,
  ...Libs,
  Core,
  Components,
  Hooks,
  Registers
};

function isObject(value: unknown): value is AnyObject {
  return (typeof value === "object" && value !== null) || typeof value === "function";
}

export function installSpicetifyGlobal(): () => void {
  const root = globalThis as unknown as AnyObject;
  const existing = root["Spicetify"];

  if (existing !== undefined && !isObject(existing)) {
    throw new Error("[devutils] globalThis.Spicetify is not an object");
  }

  const spicetify = existing ?? {};
  const created = existing === undefined;
  const installed: InstalledKey[] = [];

  for (const [key, value] of Object.entries(SURFACE)) {
    installed.push({
      key,
      previous: spicetify[key],
      present: Object.prototype.hasOwnProperty.call(spicetify, key)
    });
    spicetify[key] = value;
  }

  if (created) {
    Object.defineProperty(root, "Spicetify", {
      value: spicetify,
      configurable: true,
      enumerable: true,
      writable: true
    });
  }

  return () => {
    for (const { key, previous, present } of installed) {
      if (!Object.is(spicetify[key], SURFACE[key])) {
        continue;
      }

      if (present) {
        spicetify[key] = previous;
      } else {
        delete spicetify[key];
      }
    }

    if (created && root["Spicetify"] === spicetify && Object.keys(spicetify).length === 0) {
      delete root["Spicetify"];
    }
  };
}
