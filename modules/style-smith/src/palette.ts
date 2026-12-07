import { EntityManager } from "./entityManager.ts";
import { Schemer } from "./schemer.ts";
import { Palette, PaletteTheme } from "./theme.ts";

import type { EntityContext } from "./schemer.ts";
import type { ColorSet, FlatColorKey, PaletteJson, ThemeType } from "./theme.ts";
import type { Color } from "/modules/std/api/index.ts";

export class PaletteManager extends EntityManager<Palette> {
  constructor(storage: Storage) {
    super(storage, "palettes", "palettes", "active_palette_css");
  }

  protected override encode(entity: Palette): unknown {
    return entity.toJSON();
  }

  protected override decode(value: unknown): Palette {
    return Palette.fromJSON(value as PaletteJson);
  }

  protected override renderCSS(): string {
    return this.getActive()[0]?.theme.getCSS() ?? "";
  }

  protected override readActive(): string[] {
    const id = this.read<string | null>("active_palette", null);
    return id === null ? [] : [id];
  }

  protected override writeActive(ids: string[]): void {
    this.write("active_palette", ids[0] ?? null);
  }

  createEntity(): Palette {
    return Palette.create();
  }

  toggle(entity: Palette): void {
    this.setActive(entity, !this.isActive(entity), true);
  }

  setColor(entity: Palette, type: ThemeType, set: ColorSet, key: FlatColorKey, color: Color): void {
    entity.theme.setColor(type, set, key, color);
    this.update(entity);
  }

  setContext(entity: Palette, context: EntityContext | null): void {
    entity.context = context;
    this.reset(entity);
  }

  reset(entity: Palette): void {
    const registered = entity.context ? Schemer.getPalette(entity.context) : null;
    entity.theme = registered ? registered.theme.copy() : PaletteTheme.createDefault();
    this.update(entity);
  }
}
