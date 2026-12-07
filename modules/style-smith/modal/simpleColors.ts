import type { ColorSet, FlatColorKey } from "../src/theme.ts";

export interface SimpleColor {
  id: string;
  group: string;
  label: string;
  description: string;
  set: ColorSet;
  key: FlatColorKey;
}

export const SIMPLE_COLORS: readonly SimpleColor[] = [
  {
    id: "shell-background",
    group: "Shell",
    label: "Shell background",
    description:
      "The app frame behind the content: panel gaps, global navigation and the now-playing bar.",
    set: "appFrame",
    key: "backgroundBase"
  },
  {
    id: "shell-text",
    group: "Shell",
    label: "Shell text and icons",
    description: "Text and icons on the app frame, global navigation and now-playing bar.",
    set: "appFrame",
    key: "textBase"
  },
  {
    id: "app-background",
    group: "Surfaces",
    label: "App background",
    description: "Main view, library, right sidebar and other content panels.",
    set: "base",
    key: "backgroundBase"
  },
  {
    id: "elevated-background",
    group: "Surfaces",
    label: "Elevated surfaces",
    description: "Cards, menus, dialogs, tooltips and other elevated panels.",
    set: "base",
    key: "backgroundElevatedBase"
  },
  {
    id: "tinted-background",
    group: "Surfaces",
    label: "Tinted surfaces",
    description: "Inputs, chips, secondary buttons and subtle filled surfaces.",
    set: "base",
    key: "backgroundTintedBase"
  },
  {
    id: "hover-background",
    group: "Surfaces",
    label: "Hover background",
    description: "Hovered rows, cards and interactive surfaces.",
    set: "base",
    key: "backgroundHighlight"
  },
  {
    id: "pressed-background",
    group: "Surfaces",
    label: "Pressed background",
    description: "Pressed rows, cards and interactive surfaces.",
    set: "base",
    key: "backgroundPress"
  },
  {
    id: "tinted-hover",
    group: "Surfaces",
    label: "Tinted hover",
    description: "Hovered inputs, chips and secondary controls.",
    set: "base",
    key: "backgroundTintedHighlight"
  },
  {
    id: "tinted-pressed",
    group: "Surfaces",
    label: "Tinted pressed",
    description: "Pressed inputs, chips and secondary controls.",
    set: "base",
    key: "backgroundTintedPress"
  },
  {
    id: "primary-text",
    group: "Text and icons",
    label: "Primary text",
    description: "Track names, headings and primary labels.",
    set: "base",
    key: "textBase"
  },
  {
    id: "secondary-text",
    group: "Text and icons",
    label: "Secondary text",
    description: "Artist names, metadata, captions and placeholders.",
    set: "base",
    key: "textSubdued"
  },
  {
    id: "primary-icon",
    group: "Text and icons",
    label: "Primary icons and borders",
    description: "Icons, outlines, dividers and control borders.",
    set: "base",
    key: "essentialBase"
  },
  {
    id: "subtle-icon",
    group: "Text and icons",
    label: "Subtle icons and dividers",
    description: "Disabled icons, subtle borders and separators.",
    set: "base",
    key: "essentialSubdued"
  },
  {
    id: "accent-text",
    group: "Text and icons",
    label: "Accent text and links",
    description: "Green links, active labels and accent icons.",
    set: "base",
    key: "textBrightAccent"
  },
  {
    id: "accent-background",
    group: "Accents",
    label: "Accent background",
    description: "Primary buttons, play button, toggles and selected states.",
    set: "brightAccent",
    key: "backgroundBase"
  },
  {
    id: "accent-text-on",
    group: "Accents",
    label: "Text on accent",
    description: "Text and icons inside accent-coloured buttons.",
    set: "brightAccent",
    key: "textBase"
  },
  {
    id: "negative",
    group: "Status",
    label: "Negative",
    description: "Delete/remove actions and error states.",
    set: "negative",
    key: "backgroundBase"
  },
  {
    id: "warning",
    group: "Status",
    label: "Warning",
    description: "Warnings and caution states.",
    set: "warning",
    key: "backgroundBase"
  },
  {
    id: "positive",
    group: "Status",
    label: "Positive",
    description: "Success and playing states.",
    set: "positive",
    key: "backgroundBase"
  },
  {
    id: "announcement",
    group: "Status",
    label: "Announcement",
    description: "Informational banners and highlights.",
    set: "announcement",
    key: "backgroundBase"
  }
] as const;

export interface SimpleGroup {
  group: string;
  colors: readonly SimpleColor[];
}

export const SIMPLE_GROUPS: readonly SimpleGroup[] = SIMPLE_COLORS.reduce<SimpleGroup[]>(
  (groups, color) => {
    const current = groups.at(-1);

    if (current?.group === color.group) {
      return [...groups.slice(0, -1), { ...current, colors: [...current.colors, color] }];
    }

    return [...groups, { group: color.group, colors: [color] }];
  },
  []
);
