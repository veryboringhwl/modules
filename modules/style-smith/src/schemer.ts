import type { PaletteTheme } from "./theme.ts";
import type { ModuleInstance } from "/hooks/module.ts";

export interface EntityContext {
  module: string;
  id: string;
}

export interface RegisteredPalette {
  context: EntityContext;
  name: string;
  theme: PaletteTheme;
}

export interface RegisteredConfiglet {
  context: EntityContext;
  name: string;
  css: string;
}

const listeners = new Set<() => void>();
let version = 0;
let snapshot: Schemer[] = [];

function notify(): void {
  version += 1;
  snapshot = [...Schemer.INSTANCES.values()];
  for (const listener of listeners) {
    listener();
  }
}

export class Schemer {
  static readonly INSTANCES = new Map<string, Schemer>();

  readonly palettes = new Map<string, RegisteredPalette>();
  readonly configlets = new Map<string, RegisteredConfiglet>();

  constructor(private readonly mod: ModuleInstance) {
    const module = mod.getModuleIdentifier();
    if (Schemer.INSTANCES.has(module)) {
      throw new Error(`[style-smith] a Schemer already exists for '${module}'`);
    }

    Schemer.INSTANCES.set(module, this);
    notify();
    mod.scope.defer(() => {
      if (Schemer.INSTANCES.get(module) === this) {
        Schemer.INSTANCES.delete(module);
        notify();
      }
    });
  }

  getModuleIdentifier(): string {
    return this.mod.getModuleIdentifier();
  }

  registerPalette(id: string, name: string, theme: PaletteTheme): this {
    this.palettes.set(id, {
      context: { module: this.getModuleIdentifier(), id },
      name,
      theme
    });
    notify();
    return this;
  }

  registerConfiglet(id: string, name: string, css: string): this {
    this.configlets.set(id, {
      context: { module: this.getModuleIdentifier(), id },
      name,
      css
    });
    notify();
    return this;
  }

  static instances(): Schemer[] {
    return [...Schemer.INSTANCES.values()];
  }

  static getSnapshot(): Schemer[] {
    return snapshot;
  }

  static getPalette(context: EntityContext): RegisteredPalette | null {
    return Schemer.INSTANCES.get(context.module)?.palettes.get(context.id) ?? null;
  }

  static getConfiglet(context: EntityContext): RegisteredConfiglet | null {
    return Schemer.INSTANCES.get(context.module)?.configlets.get(context.id) ?? null;
  }

  static subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  static getVersion(): number {
    return version;
  }
}

export function createSchemer(mod: ModuleInstance): Schemer {
  return new Schemer(mod);
}
