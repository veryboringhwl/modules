# std

The standard library for Spicetify v3 — one module, six internal layers.

## Structure

| Folder        | Contents                                                                                                                                                                                            | Imports                             |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `core/`       | Webpack runtime (`runtime/`), source matching (`match`), module/export lookup (`module`, `export`), lazy components, `createApi`, registry, signal, events                                          | nothing                             |
| `libs/`       | npm packages surfaced from the app bundle: React stack, `classnames`, `Mousetrap`, `Tippy`, `Notistack`, Redux/RTK, React Query/Router, `Scheduler`, `XState`, `Zustand`, `Semver`, `Reselect`, ... | `core`                              |
| `hooks/`      | React hooks for consumers: `reactHooks`, `filterContext`, `useRegistry`                                                                                                                             | `core`, `api`                       |
| `api/`        | Spotify platform APIs: `Platform`, `URI`, `Color`, `Locale`, `GraphQLDefs`, `Bridge`, event bus, settings, storage, logger, DOM                                                                     | `core`, `libs`                      |
| `components/` | Spotify UI: Encore (`UI`), Spotify internals (`reactComponents`), std-authored components                                                                                                           | `core`, `libs`, `api`, `hooks`      |
| `registers/`  | Shell integration: registry + patches for menu, navlinks, playbar, panels, routes, root, settings, topbar                                                                                           | `core`, `libs`, `api`, `components` |

Dependency direction is strictly one-way: `core ← libs ← hooks ← api ← components/registers`.
Each layer exposes a single public barrel; consumer modules import from barrels, never internals.

## Exposure

std exposes what the app actually ships. It does not reimplement Spotify APIs.

- `Platform` forwards every service the app registers (110 `get*` methods over the
  runtime registry), plus built-ins such as `getPlayerAPI`, `getSettingsAPI`, `getCosmos`,
  `getPubSubAPI`, `getMetadataExtensions` and `getDataPool`.
- `UI` contains the Encore components the app imports with a static `data-encore-id`
  marker. An entry resolves when its chunk executes; `hasResolved` reports readiness.
- `components` exposes app-level pieces that are stable enough to compose with
  (`Dialog`, `ConfirmDialog`, `ContextMenu`, `Menu`, `Tracklist`, panels, settings rows,
  `QRCode`, `ProgressBarBase`, ...), matched by source or `displayName`.
- `libs` re-exports bundled npm packages. Anything the app bundles but does not
  export under a stable name is left alone rather than guessed at.
- `Bridge` exposes the desktop bridge store the debug window uses
  (`getCosmosMessages`, `sendCosmosRequest`, `executeEsperantoCall`, ...).
- Page-local components (artist page, now-playing internals, about sections) are
  intentionally not exposed: they depend on page data and change with the route.

## Loading

The mixin installs the webpack runtime and registers every module patch before the app executes.
`std/load` registers the event handlers through the platform boot hook and then awaits
`platformReady`, so every dependent module loads after the app has a platform. Consumers declare
`std` as a dependency; no module code needs a readiness check.

Late-bound values never surface as `undefined`:

- `Platform`, `Tippy`, `Mousetrap` and `classnames` are forwarding proxies built with
  `lazyObject` / `lazyCallable`. Calls, property access and `new` resolve to the real value;
  using them before it exists throws `<name> is not ready yet`.
- `createApi` members backed by promises are fail-fast getters with the same behaviour.
- `React` and `ReactDOM` are captured during the app entry and are ready before any module loads.

Consumers import the subpath they use (`/modules/std/api/...`, `/modules/std/components/...`), so a
module that only needs the platform API never waits for the component layer.

## Patches

The patcher lives in hooks and is shared by hooks built-ins, std, and extensions:

```ts
import { createPatcher, replace } from "/hooks/patch.ts";

const patch = createPatcher("std/my-feature");

patch.module("marker", "my-patch", (source) => source.replace(...));
```

- `module` rewrites one webpack module factory before it runs. The matcher is the same
  `string | RegExp | { matches, mode }` vocabulary as `moduleBySource`.
- `runtime(filter, name, apply)` runs against a module export after it executes.
- `file(path, name, transform)` is only for the rspack bootstrap and non-module assets.
- `waitForGlobal(name)` resolves when the app assigns a global.

Every patch requires a name and reports as `owner/name`. A patch that leaves the source
unchanged is treated as a failure.

The runtime derives a `needle` from plain string matches and `{ mode: "all" }` matches, and uses
all needles as one alternation to skip modules that cannot match. Regex-only matches pass
`{ needle: "literal" }` when a literal is known to be required; without one the matcher runs for
every module.

Module patches apply when the module executes. Lazy chunks are wrapped as they are pushed, so a
patch registered at boot still applies when the route loads. A module that already executed cannot
be source-patched; use `runtime` for that.

## Registers

`registrar.register(type, node)` adds to a registry. Menu items are inserted at the top of
every context menu, before the app's own items:

```tsx
registrar.register(
  "menu",
  <MenuItem divider="after" onClick={openPanel}>
    Open panel
  </MenuItem>
);
```

Items are mounted inside the same React Aria menu, so keyboard, focus and ARIA behave natively.
`divider="before" | "after" | "both"` on `MenuItem` adds the standard separator, and multiple
registered items render in registration order.

## Development

```
bun run fmt
bun run lint
bun run check
creator build --modules std
```
