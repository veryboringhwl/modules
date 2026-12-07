export class Registry<E> extends Set<E> {
  #listeners = new Set<() => void>();
  #version = 0;
  #snapshot: readonly E[] = [];

  get version(): number {
    return this.#version;
  }

  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);

    return () => {
      this.#listeners.delete(listener);
    };
  };

  #changed(): void {
    this.#version++;
    this.#snapshot = Object.freeze(Array.from(this));

    for (const listener of this.#listeners) {
      listener();
    }
  }

  public all(): readonly E[] {
    return this.#snapshot;
  }

  override add(value: E): this {
    const { size } = this;
    super.add(value);

    if (this.size !== size) {
      this.#changed();
    }

    return this;
  }

  override delete(value: E): boolean {
    const deleted = super.delete(value);

    if (deleted) {
      this.#changed();
    }

    return deleted;
  }

  override clear(): void {
    if (this.size === 0) {
      return;
    }

    super.clear();
    this.#changed();
  }
}

export const registries = new Map<string, Registry<any>>();

export function registerRegistry(name: string, registry: Registry<any>): () => void {
  if (registries.has(name)) {
    throw new Error(`Registry '${name}' is already registered`);
  }

  registries.set(name, registry);

  return () => {
    if (registries.get(name) === registry) {
      registries.delete(name);
    }
  };
}

export function getRegistry<E>(name: string): Registry<E> {
  const registry = registries.get(name);
  if (registry === undefined) {
    throw new Error(`Registry '${name}' is not registered. Is the 'std' patches entry running?`);
  }

  return registry as Registry<E>;
}
