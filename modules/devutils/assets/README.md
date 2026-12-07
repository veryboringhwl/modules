# Devutils

Developer tooling for Spotify. Everything here is opt-in: enable this module.

## Spicetify global

While devutils is enabled, the std public barrels are exposed on the
Spicetify global. std itself does not publish a global.

Flat host services and third-party bindings:

    Spicetify.Platform
    Spicetify.URI
    Spicetify.Color
    Spicetify.Locale
    Spicetify.GraphQL
    Spicetify.Settings
    Spicetify.Bridge
    Spicetify.Ads
    Spicetify.BrowserMetrics
    Spicetify.Translations
    Spicetify.React
    Spicetify.ReactDOM
    Spicetify.ReactRouter
    Spicetify.ReactQuery
    Spicetify.Tippy

Full std barrels:

    Spicetify.Core
    Spicetify.Components
    Spicetify.Hooks
    Spicetify.Registers

The keys are removed again when devutils is disabled.

## React DevTools overlay

Spotify hides bare direct children of body with display: none. React DevTools'
highlighter container is one of those, so its overlay is created in the DOM but
stays invisible. The stylesheet restores the highlighter container without
disabling the rule for other elements.

## Devtools and employee mode

Enabling this module enables the native DevTools product state and employee
mode. The employee-mode patch is installed by this module.

The module metadata declares:

    "lifecycleAdvice": "restart-needed"

Available values:

    not-needed
    reload-suggested
    reload-needed
    restart-needed

If the field is omitted, the presence of `entries.patches` or
`entries.preload` decides. Dynamic setting changes can still call
setAdviceSource from JavaScript when the advice depends on the value that
changed.
