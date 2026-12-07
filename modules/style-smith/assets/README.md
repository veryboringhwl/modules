# Style Smith

Create and apply color palettes and CSS configlets for Spotify.

Open the pencil button in the top bar. A palette replaces Spotify's Encore
colors for both the dark and light themes. A configlet is a plain CSS snippet
applied to the whole client.

Style Smith uses Spotify's current Encore color system.

- sets: base, brightAccent, negative, negativeSubdued, warning,
  warningSubdued, positive, positiveSubdued, announcement,
  announcementSubdued, invertedDark, invertedLight, inverted, mutedAccent,
  appFrame, overMedia
- properties: 25 background, text, essential, and decorative colors per set,
  for both dark and light

Default colors are read from the stock client stylesheets, never from theme
output, so an active palette or configlet cannot become the next default. A
palette stores only the colors it actually overrides; everything else follows
Spotify's current Encore values. Spotify hardcodes the app frame, sidebars,
global nav, top banner and now-playing bar backgrounds in its initial layout
stylesheet; Style Smith finds those structural rules at runtime and maps them
to Encore variables without storing build-specific class hashes. Active palette
and configlet CSS is cached and applied from the preload phase before the app
renders, which avoids a flash of Spotify's default colors. Component-level
literal colors are not rewritten blindly; use a configlet when a component
needs a theme-specific override.

The palette editor starts in **Simple** mode: about twenty named controls for the shell, surfaces, text, icons, accents and status colours. **Advanced** mode exposes every Encore set and property. Both write the same sparse overrides.

The **Base** set controls content panels (main view, library, right sidebar).
The **App Frame** set controls the shell around them: the app frame gaps, global
nav, now-playing bar and top banner. Its Background Base defaults to `#000`,
which is why the shell is black while the panels are `#121212`.

Palettes and configlets are stored per module and restored on the next load.
Multiple configlets can be active at once; palettes are exclusive.

## Module API

A module can depend on `style-smith` and register a base palette or configlet
for users to inherit from:

```ts
import { Color } from "/modules/std/api/index.ts";
import { createSchemer, PaletteTheme } from "/modules/style-smith/src/index.ts";

const schemer = createSchemer(mod);

const theme = PaletteTheme.createDefault();
theme.setColor("dark", "base", "backgroundBase", Color.fromHex("#101010"));
schemer.registerPalette("my-palette", "My palette", theme);
schemer.registerConfiglet("my-css", "My configlet", "body { outline: 1px solid red; }");
```

The registration is scoped to the module and removed when it unloads.
