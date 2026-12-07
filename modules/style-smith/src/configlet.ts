import { EntityManager } from "./entityManager.ts";
import { Schemer } from "./schemer.ts";

import type { EntityContext } from "./schemer.ts";

export interface ConfigletJson {
  id: string;
  name: string;
  css: string;
  context: EntityContext | null;
}

export class Configlet {
  constructor(
    public id: string,
    public name: string,
    public css: string,
    public context: EntityContext | null = null
  ) {}

  toJSON(): ConfigletJson {
    return {
      id: this.id,
      name: this.name,
      css: this.css,
      context: this.context
    };
  }

  static fromJSON(json: ConfigletJson): Configlet {
    return new Configlet(json.id, json.name, json.css, json.context);
  }

  static create(name = "New configlet"): Configlet {
    return new Configlet(crypto.randomUUID(), name, "/* Add CSS here */\n");
  }
}

export class ConfigletManager extends EntityManager<Configlet> {
  constructor(storage: Storage) {
    super(storage, "configlets", "configlets", "active_configlets_css");
  }

  protected override encode(entity: Configlet): unknown {
    return entity.toJSON();
  }

  protected override decode(value: unknown): Configlet {
    return Configlet.fromJSON(value as ConfigletJson);
  }

  protected override renderCSS(): string {
    return this.getActive()
      .map((entity) => entity.css)
      .join("\n");
  }

  protected override readActive(): string[] {
    return this.read<string[]>("active_configlets", []);
  }

  protected override writeActive(ids: string[]): void {
    this.write("active_configlets", ids);
  }

  createEntity(): Configlet {
    return Configlet.create();
  }

  toggle(entity: Configlet): void {
    this.setActive(entity, !this.isActive(entity));
  }

  setCSS(entity: Configlet, css: string): void {
    entity.css = css;
    this.update(entity);
  }

  setContext(entity: Configlet, context: EntityContext | null): void {
    entity.context = context;
    this.reset(entity);
  }

  reset(entity: Configlet): void {
    const registered = entity.context ? Schemer.getConfiglet(entity.context) : null;
    entity.css = registered?.css ?? "/* Add CSS here */\n";
    this.update(entity);
  }
}
