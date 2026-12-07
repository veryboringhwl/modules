import { getStdInternal } from "../core/internal.ts";
import { createStdPatcher, mappings } from "../core/scope.ts";
import { lazyComponent } from "./lazyComponent.ts";

import type { LazyComponent } from "./lazyComponent.ts";
import type { ComponentType, ReactNode } from "react";

export type RowProps = {
  children?: ReactNode;
  filterMatchQuery?: string | undefined;
  className?: string | undefined;
};

export type RowStartProps = {
  children?: ReactNode;
  canHaveSubtitle?: boolean | undefined;
  className?: string | undefined;
  id?: string | undefined;
};

export type RowEndProps = {
  children?: ReactNode;
};

export type LabelProps = {
  children?: ReactNode;
  htmlFor?: string | undefined;
  semanticColor?: string | undefined;
  variant?: string | undefined;
  className?: string | undefined;
  disabled?: boolean | undefined;
  htmlString?: string | undefined;
};

export type DescriptionProps = {
  children?: ReactNode;
  id?: string | undefined;
  as?: string | undefined;
};

export type SectionProps = {
  children?: ReactNode;
  filterMatchQuery?: string | undefined;
  className?: string | undefined;
};

export type SectionTitleProps = {
  children?: ReactNode;
  className?: string | undefined;
  semanticColor?: string | undefined;
  disabled?: boolean | undefined;
};

export interface SettingsComponents {
  Section: ComponentType<SectionProps>;
  SectionTitle: ComponentType<SectionTitleProps>;
  Row: ComponentType<RowProps>;
  RowStart: ComponentType<RowStartProps>;
  RowEnd: ComponentType<RowEndProps>;
  Label: ComponentType<LabelProps>;
  Description: ComponentType<DescriptionProps>;
}

export type SettingsSectionProps = SectionProps;
export type SettingsSectionTitleProps = SectionTitleProps;
export type SettingsRowProps = RowProps;
export type SettingsRowStartProps = RowStartProps;
export type SettingsRowEndProps = RowEndProps;
export type SettingsLabelProps = LabelProps;
export type SettingsDescriptionProps = DescriptionProps;

const patch = createStdPatcher("std/settings-components");

const SECTION =
  /function\s+([A-Za-z_$][\w$]*)\s*\(([A-Za-z_$][\w$]*)\)\s*\{\s*return\s*\(0,[A-Za-z_$][\w$]*\.jsx\)\(([A-Za-z_$][\w$]*),\s*\{\s*children:\s*\(0,[A-Za-z_$][\w$]*\.jsx\)\(([A-Za-z_$][\w$]*),\s*\{\s*\.\.\.\2\s*\}\s*\)\s*\}\s*\)\s*\}/;
const SECTION_TITLE =
  /function\s+([A-Za-z_$][\w$]*)\s*\(\{children:[A-Za-z_$][\w$]*,className:[A-Za-z_$][\w$]*,semanticColor:[A-Za-z_$][\w$]*="textBase",disabled:[A-Za-z_$][\w$]*\}\)/;
const LABEL =
  /function\s+([A-Za-z_$][\w$]*)\s*\(\{htmlString:[A-Za-z_$][\w$]*,children:[A-Za-z_$][\w$]*,htmlFor:[A-Za-z_$][\w$]*,/;
const DESCRIPTION =
  /function\s+([A-Za-z_$][\w$]*)\s*\(\{as:[A-Za-z_$][\w$]*,children:[A-Za-z_$][\w$]*,id:[A-Za-z_$][\w$]*\}\)/;
const ROW =
  /([A-Za-z_$][\w$]*)\s*=\s*\(0,([A-Za-z_$][\w$]*)\.forwardRef\)\(\({children:([A-Za-z_$][\w$]*),filterMatchQuery:([A-Za-z_$][\w$]*),className:([A-Za-z_$][\w$]*)\},([A-Za-z_$][\w$]*)\)=>/;
const ROW_START =
  /([A-Za-z_$][\w$]*)\s*=\s*\(\{className:([A-Za-z_$][\w$]*),children:([A-Za-z_$][\w$]*),canHaveSubtitle:([A-Za-z_$][\w$]*),id:([A-Za-z_$][\w$]*)\}\)=>/;
const ROW_END =
  /([A-Za-z_$][\w$]*)\s*=\s*\(\{children:([A-Za-z_$][\w$]*)\}\)=>\(0,([A-Za-z_$][\w$]*)\.jsx\)\("div",\{className:"([^"]+)",children:([A-Za-z_$][\w$]*)\}\)/;

const SETTINGS_CHUNK = "useSectionMatchState() must be used within";
const CAPTURED = [
  "__SettingsSection",
  "__SettingsSectionTitle",
  "__SettingsLabel",
  "__SettingsDescription",
  "__SettingsRow",
  "__SettingsRowStart",
  "__SettingsRowEnd"
] as const;

patch.module(
  SETTINGS_CHUNK,
  "ui",
  (source) => {
    const next = source
      .replace(SECTION, "globalThis.__Internal.__SettingsSection=$1;$&")
      .replace(SECTION_TITLE, "globalThis.__Internal.__SettingsSectionTitle=$1;$&")
      .replace(LABEL, "globalThis.__Internal.__SettingsLabel=$1;$&")
      .replace(DESCRIPTION, "globalThis.__Internal.__SettingsDescription=$1;$&")
      .replace(
        ROW,
        "$1=globalThis.__Internal.__SettingsRow=(0,$2.forwardRef)(({children:$3,filterMatchQuery:$4,className:$5},$6)=>"
      )
      .replace(
        ROW_START,
        "$1=globalThis.__Internal.__SettingsRowStart=({className:$2,children:$3,canHaveSubtitle:$4,id:$5})=>"
      )
      .replace(
        ROW_END,
        '$1=globalThis.__Internal.__SettingsRowEnd=({children:$2})=>(0,$3.jsx)("div",{className:"$4",children:$5})'
      );

    for (const name of CAPTURED) {
      if (!next.includes(`globalThis.__Internal.${name}=`)) {
        throw new Error(`std/settings-components: could not capture Spotify's ${name} component`);
      }
    }

    return next;
  },
  { lazy: true }
);

const settingsComponents = mappings.deferModule<SettingsComponents>(
  "settings/components",
  SETTINGS_CHUNK,
  () => {
    const internal = getStdInternal();
    const captured: SettingsComponents = {
      Section: internal.__SettingsSection as ComponentType<SectionProps>,
      SectionTitle: internal.__SettingsSectionTitle as ComponentType<SectionTitleProps>,
      Row: internal.__SettingsRow as ComponentType<RowProps>,
      RowStart: internal.__SettingsRowStart as ComponentType<RowStartProps>,
      RowEnd: internal.__SettingsRowEnd as ComponentType<RowEndProps>,
      Label: internal.__SettingsLabel as ComponentType<LabelProps>,
      Description: internal.__SettingsDescription as ComponentType<DescriptionProps>
    };

    if (Object.values(captured).some((component) => component === undefined)) {
      throw new Error("std/settings-components: settings primitives were not captured");
    }

    return captured;
  }
);

export const SettingsSection: LazyComponent<SectionProps> = lazyComponent<SectionProps>(() =>
  settingsComponents.get().then((components) => components.Section)
);

export const SettingsSectionTitle: LazyComponent<SectionTitleProps> =
  lazyComponent<SectionTitleProps>(() =>
    settingsComponents.get().then((components) => components.SectionTitle)
  );

export const SettingsRow: LazyComponent<RowProps> = lazyComponent<RowProps>(() =>
  settingsComponents.get().then((components) => components.Row)
);

export const SettingsRowStart: LazyComponent<RowStartProps> = lazyComponent<RowStartProps>(() =>
  settingsComponents.get().then((components) => components.RowStart)
);

export const SettingsRowEnd: LazyComponent<RowEndProps> = lazyComponent<RowEndProps>(() =>
  settingsComponents.get().then((components) => components.RowEnd)
);

export const SettingsLabel: LazyComponent<LabelProps> = lazyComponent<LabelProps>(() =>
  settingsComponents.get().then((components) => components.Label)
);

export const SettingsDescription: LazyComponent<DescriptionProps> = lazyComponent<DescriptionProps>(
  () => settingsComponents.get().then((components) => components.Description)
);
