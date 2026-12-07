import type { ModuleInstance } from "/hooks/module.ts";

export const createStorage = (mod: ModuleInstance) => {
  const hookedNativeStorageMethods = new Set(["getItem", "setItem", "removeItem"]);

  return new Proxy(globalThis.localStorage, {
    get(target, p, receiver) {
      const func: unknown = Reflect.get(target, p, receiver);

      if (
        typeof p === "string" &&
        hookedNativeStorageMethods.has(p) &&
        typeof func === "function"
      ) {
        return (key: string, ...data: any[]) =>
          func.call(target, `module:${mod.getModuleIdentifier()}:${key}`, ...data);
      }

      return func;
    }
  });
};
