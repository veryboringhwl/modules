export interface Entity {
  id: string;
  name: string;
}

export abstract class EntityManager<E extends Entity> {
  private readonly entities = new Map<string, E>();
  private readonly active = new Set<string>();
  private readonly listeners = new Set<() => void>();
  private readonly style: HTMLStyleElement;
  private version = 0;
  private snapshot: E[] = [];

  protected constructor(
    protected readonly storage: Storage,
    private readonly listKey: string,
    private readonly itemPrefix: string,
    private readonly cssKey: string
  ) {
    const early = document.querySelector<HTMLStyleElement>(`style[data-style-smith="${listKey}"]`);

    if (early) {
      this.style = early;
    } else {
      this.style = document.createElement("style");
      this.style.setAttribute("data-style-smith", listKey);
      document.head.append(this.style);
    }
  }

  protected abstract encode(entity: E): unknown;
  protected abstract decode(value: unknown): E;
  protected abstract renderCSS(): string;
  protected abstract readActive(): string[];
  protected abstract writeActive(ids: string[]): void;

  abstract createEntity(): E;

  load(): void {
    for (const id of this.read<string[]>(this.listKey, [])) {
      const raw = this.storage.getItem(`${this.itemPrefix}:${id}`);
      if (raw === null) {
        throw new Error(`[style-smith] missing stored ${this.itemPrefix} '${id}'`);
      }

      const entity = this.decode(JSON.parse(raw));
      this.entities.set(entity.id, entity);
    }

    for (const id of this.readActive()) {
      if (!this.entities.has(id)) {
        throw new Error(`[style-smith] active ${this.itemPrefix} '${id}' does not exist`);
      }

      this.active.add(id);
    }

    this.apply();
  }

  getAll(): E[] {
    return [...this.entities.values()];
  }

  getSnapshot(): E[] {
    return this.snapshot;
  }

  getActive(): E[] {
    return [...this.active].map((id) => this.entities.get(id)!);
  }

  isActive(entity: E): boolean {
    return this.active.has(entity.id);
  }

  getVersion(): number {
    return this.version;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  add(entity: E): void {
    this.entities.set(entity.id, entity);
    this.saveEntity(entity);
    this.saveList();
    this.emit();
  }

  update(entity: E): void {
    this.entities.set(entity.id, entity);
    this.saveEntity(entity);
    this.saveList();

    if (this.isActive(entity)) {
      this.apply();
    } else {
      this.emit();
    }
  }

  delete(entity: E): void {
    this.entities.delete(entity.id);
    this.active.delete(entity.id);
    this.storage.removeItem(`${this.itemPrefix}:${entity.id}`);
    this.saveList();
    this.apply();
  }

  rename(entity: E, name: string): void {
    entity.name = name;
    this.saveEntity(entity);
    this.emit();
  }

  setActive(entity: E, active: boolean, exclusive = false): void {
    if (exclusive) {
      this.active.clear();
    }

    if (active) {
      this.active.add(entity.id);
    } else {
      this.active.delete(entity.id);
    }

    this.apply();
  }

  apply(): void {
    const css = this.renderCSS();
    this.style.textContent = css;
    this.storage.setItem(this.cssKey, css);
    this.writeActive([...this.active]);
    this.emit();
  }

  dispose(): void {
    this.style.remove();
    this.listeners.clear();
  }

  protected read<T>(key: string, fallback: T): T {
    const raw = this.storage.getItem(key);
    if (raw === null) {
      return fallback;
    }

    return JSON.parse(raw) as T;
  }

  protected write(key: string, value: unknown): void {
    this.storage.setItem(key, JSON.stringify(value));
  }

  private saveEntity(entity: E): void {
    this.write(`${this.itemPrefix}:${entity.id}`, this.encode(entity));
  }

  private saveList(): void {
    this.write(this.listKey, [...this.entities.keys()]);
  }

  private emit(): void {
    this.version += 1;
    this.snapshot = [...this.entities.values()];
    for (const listener of this.listeners) {
      listener();
    }
  }
}
