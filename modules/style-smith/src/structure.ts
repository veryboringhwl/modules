const BLACK = new Set(["#000", "#000000", "black", "rgb(0, 0, 0)", "rgba(0, 0, 0, 1)"]);
const WHITE = new Set(["#fff", "#ffffff", "white", "rgb(255, 255, 255)", "rgba(255, 255, 255, 1)"]);

const APP_FRAME = [
  ["app-root", "top-banner top-banner"],
  ["left-sidebar", "grid-area: left-sidebar"],
  ["now-playing-bar", "grid-area: now-playing-bar"],
  ["global-nav", "grid-area: global-nav"],
  ["top-banner", "grid-area: top-banner"]
] as const;

const CONTENT = [
  ["main-view", "grid-area: main-view"],
  ["right-sidebar", "grid-area: right-sidebar"]
] as const;

const SURFACES = [...APP_FRAME, ...CONTENT] as const;

let style: HTMLStyleElement | null = null;

function collectRules(): CSSStyleRule[] {
  const rules: CSSStyleRule[] = [];

  const visit = (list: CSSRuleList): void => {
    for (const rule of list) {
      if (rule instanceof CSSStyleRule) {
        rules.push(rule);
      } else if (rule instanceof CSSGroupingRule) {
        visit(rule.cssRules);
      }
    }
  };

  for (const sheet of document.styleSheets) {
    if (!(sheet.ownerNode instanceof HTMLLinkElement)) {
      continue;
    }

    try {
      visit(sheet.cssRules);
    } catch {}
  }

  return rules;
}

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function isBlack(value: string): boolean {
  return BLACK.has(normalize(value));
}

function isWhite(value: string): boolean {
  return WHITE.has(normalize(value));
}

function structuralClasses(rules: CSSStyleRule[]): Map<string, Set<string>> {
  const surfaces = new Map<string, Set<string>>();

  for (const rule of rules) {
    const text = rule.cssText;

    for (const [surface, marker] of SURFACES) {
      if (!text.includes(marker)) {
        continue;
      }

      const classes = surfaces.get(surface) ?? new Set<string>();

      for (const match of rule.selectorText.matchAll(/\.([A-Za-z0-9_-]+)/g)) {
        if (match[1]) {
          classes.add(match[1]);
        }
      }

      surfaces.set(surface, classes);
    }
  }

  return surfaces;
}

function declarationsFor(rule: CSSStyleRule, appFrame: boolean): string[] {
  const declarations: string[] = [];
  const background = rule.style.getPropertyValue("background-color");
  const color = rule.style.getPropertyValue("color");

  if (background && isBlack(background)) {
    declarations.push(
      `background-color: ${appFrame ? "var(--style-smith-app-frame-base, #000)" : "var(--background-base)"} !important;`
    );
  } else if (background && isWhite(background)) {
    declarations.push(
      `background-color: ${appFrame ? "var(--style-smith-app-frame-elevated, #141414)" : "var(--background-elevated-base)"} !important;`
    );
  }

  if (color && (isBlack(color) || isWhite(color))) {
    declarations.push("color: var(--text-base) !important;");
  }

  return declarations;
}

export function installStructuralOverrides(): void {
  if (!document.head) {
    return;
  }

  style ??= document.querySelector<HTMLStyleElement>('style[data-style-smith="structure"]');

  if (!style) {
    style = document.createElement("style");
    style.setAttribute("data-style-smith", "structure");
    document.head.append(style);
  }

  const rules = collectRules();
  const surfaces = structuralClasses(rules);
  const missing = SURFACES.filter(([surface]) => !surfaces.has(surface)).map(
    ([surface]) => surface
  );

  if (missing.length > 0) {
    console.error(
      `[style-smith] shell surfaces changed: missing ${missing.join(", ")}; hardcoded shell colors are not normalized`
    );
  }

  const frameClasses = new Set([
    ...APP_FRAME.flatMap(([surface]) => [...(surfaces.get(surface) ?? [])])
  ]);
  const contentClasses = new Set([
    ...CONTENT.flatMap(([surface]) => [...(surfaces.get(surface) ?? [])])
  ]);
  const overrides = new Set<string>();

  for (const rule of rules) {
    const appFrame = [...frameClasses].some((name) => rule.selectorText.includes(`.${name}`));
    const content =
      !appFrame && [...contentClasses].some((name) => rule.selectorText.includes(`.${name}`));

    if (!appFrame && !content) {
      continue;
    }

    const declarations = declarationsFor(rule, appFrame);
    if (declarations.length > 0) {
      overrides.add(`${rule.selectorText} { ${declarations.join(" ")} }`);
    }
  }

  style.textContent = [...overrides].join("\n");
  style.setAttribute("data-style-smith-rules", String(overrides.size));
  style.setAttribute("data-style-smith-surfaces", [...surfaces.keys()].join(","));
}

export function disposeStructuralOverrides(): void {
  style?.remove();
  style = null;
}
