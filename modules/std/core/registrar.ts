import { registries } from "./registry.ts";

import type { ModuleScope } from "/hooks/runtime/scope.js";

type RegistryLike = {
  add(...args: any[]): unknown;
  delete(...args: any[]): boolean;
};

export class Registrar {
  private readonly ledger = new Map<any, Set<string>>();

  public register(type: string, ...args: any[]): void {
    const registry = registries.get(type) as RegistryLike | undefined;
    if (!registry) {
      throw new Error(
        `No registry is registered for type '${type}'. Is the 'std' patches entry running?`
      );
    }

    const types = this.ledger.get(args[0]) ?? new Set<string>();
    types.add(type);
    this.ledger.set(args[0], types);
    registry.add(...args);
  }

  public unregister(type: string, ...args: any[]): void {
    const registry = registries.get(type) as RegistryLike | undefined;
    if (!registry) {
      return;
    }

    const types = this.ledger.get(args[0]);
    types?.delete(type);
    if (types?.size === 0) {
      this.ledger.delete(args[0]);
    }

    registry.delete(...args);
  }

  public dispose(): void {
    for (const [item, types] of [...this.ledger]) {
      for (const type of types) {
        this.unregister(type, item);
      }
    }

    this.ledger.clear();
  }
}

export const createRegistrar = (scope: ModuleScope): Registrar => {
  const registrar = new Registrar();
  scope.defer(() => {
    registrar.dispose();
  });
  return registrar;
};
