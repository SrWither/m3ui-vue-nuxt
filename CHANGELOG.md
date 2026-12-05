# Changelog

All notable changes to `@m3ui-vue/nuxt` are documented here.
This project adheres to [Semantic Versioning](https://semver.org/).

---

## [0.10.0] - Unreleased

### Added
- `plugins`: m3ui-vue plugins by package name, installed with the library; their package.json `m3ui` manifest (`components`, `composables`, `styles`) is auto-imported. Needs `@m3ui-vue/m3ui-vue` 1.14.0

## [0.9.0] - 2026-12-05

### Changed
- Tested with `@m3ui-vue/m3ui-vue` 1.13.2
- **The `'ar'` locale preset sets `dir="rtl"`** (on `<html>` and for server rendering) unless `dir` or `app.head.htmlAttrs.dir` say otherwise

### Fixed
- A `seed` default shows from the first paint on a first visit: the server generates its CSS once and the theme script applies it (`@m3ui-vue/m3ui-vue` 1.13.2)
- `MLink` treated absolute links to the site itself as external on the server: the plugin passes the request's host (`@m3ui-vue/m3ui-vue` 1.13.2)

## [0.8.2] - 2026-12-05

### Changed
- Tested with `@m3ui-vue/m3ui-vue` 1.13.0: `MMenuBar` is auto-imported like the rest

## [0.8.1] - 2026-12-04

### Changed
- The repository moved to the `m3ui-vue` GitHub organization (github.com/m3ui-vue/m3ui-vue-nuxt)
- Tested with `@m3ui-vue/m3ui-vue` 1.12.0: its games components (MSpinWheel, MRoulette, MSlotMachine…) are auto-imported like the rest

## [0.8.0] - 2026-12-04

### Added
- `motionScheme` option: `'expressive'` gives the components that follow the app's motion scheme M3 Expressive's springs, from the server render on (sets `data-m3-motion-scheme` on `<html>`). Needs `@m3ui-vue/m3ui-vue` 1.11.0
- `reducedMotion` option: `'always'` cuts animations down whatever the device says (sets `data-m3-motion="reduce"` on `<html>`). Needs 1.11.0
- `locale: 'pl'` (Polish preset, lib 1.11.0)
- `useConfirm` auto-imported as `useM3Confirm`

### Changed
- Tested with `@m3ui-vue/m3ui-vue` 1.11.0 (the playground and the dev dependency are on `^1.11.0`)

## [0.7.0] - 2026-11-30

### Added
- `ripple` option: `false` turns the press ripple off everywhere, from the server render on (sets `data-m3-ripple="off"` on `<html>` and passes `ripple: false` to `createM3UI()`). Needs `@m3ui-vue/m3ui-vue` 1.10.0
- `useUndo` auto-imported as `useM3Undo` (like every composable the library adds, from its API index)

### Changed
- Tested with `@m3ui-vue/m3ui-vue` 1.10.1 (the playground and the dev dependency are on `^1.10.1`)

---

## [0.6.0] - 2026-11-29

### Added
- `dir` option (`'ltr' | 'rtl'`): `'rtl'` sets `dir="rtl"` on `<html>` and passes it to `createM3UI({ dir })`, so server rendering places what depends on the direction (`MNavigationDrawer`'s edge) on the page's side instead of jumping once hydrated. Without it, a `dir` in `app.head.htmlAttrs` is used. Needs `@m3ui-vue/m3ui-vue` 1.9.0
- `locale: 'ar'` (Arabic), and Arabic for `locale: 'auto'`

### Changed
- Tested with `@m3ui-vue/m3ui-vue` 1.9.0 (the playground and the dev dependency are on `^1.9.0`), which adds right-to-left support

---

## [0.5.3] - 2026-11-28

### Changed
- Tested with `@m3ui-vue/m3ui-vue` 1.8.1 (the playground and the dev dependency are on `^1.8.1`); its new components (`MSpreadsheet`, `MFormRenderer`, `MFormBuilder`) are auto-imported like the rest, and `MPdfSigner`, from the library's new `/pdf-sign` entry, when `pdf-lib` is installed (it needs `pdfjs-dist` too). The spreadsheet formula helpers (`createSheetEvaluator`, `shiftFormula`…) aren't composables, so they aren't auto-imported: import them from `@m3ui-vue/m3ui-vue`

---

## [0.5.2] - 2026-11-27

### Changed
- Tested with `@m3ui-vue/m3ui-vue` 1.7.0 (the playground and the dev dependency are on `^1.7.0`); its new components (`MForm`, `MMapRoute`, `MTrackingTimeline`) are auto-imported like the rest. The validation rules (`required`, `email`, `minLength`…) aren't composables, so they aren't auto-imported: import them from `@m3ui-vue/m3ui-vue`

---

## [0.5.1] - 2026-11-26

### Changed
- Tested with `@m3ui-vue/m3ui-vue` 1.6.2 (the playground and the dev dependency are on `^1.6.2`); its new components (`MFilterBuilder`, `MMentionField`, `MCronField`, `MDashboardGrid`, `MDiffViewer`, `MNotificationCenter`, `MMapCluster`, `MMapDraw`, `MAddressField`…) are auto-imported like the rest

---

## [0.5.0] - 2026-11-23

### Added
- `mapWorker` option (default `true`): with `maplibre-gl` 6 installed, the module emits MapLibre's worker and hands its URL to `MMap` (`setMapWorker()`) in the browser. maplibre-gl 6 runs its worker from a file of its own, and without this the maps stay blank. Set it to `false` to call `setMapWorker()` yourself; maplibre-gl 5 needs nothing. Needs `@m3ui-vue/m3ui-vue` 1.6.0

### Changed
- Tested with `@m3ui-vue/m3ui-vue` 1.6.0 (the playground and the dev dependency are on `^1.6.0`)

---

## [0.4.3] - 2026-11-22

### Changed
- Tested with `@m3ui-vue/m3ui-vue` 1.5.1 (the playground and the dev dependency are on `^1.5.1`): the form fields' long-content fix needs no change to the module, and server rendering passes with it

---

## [0.4.2] - 2026-11-17

### Changed
- Tested with `@m3ui-vue/m3ui-vue` 1.4.0 (the playground and the dev dependency are on `^1.4.0`). Its new components (`MPosKeypad`, `MSeatMap`, `MCreditCardInput`, `MOdontogram`, `MQuiz`, `MCertificate`…) are registered from the library's API index with no change to the module, and server rendering passes with them

---

## [0.4.1] - 2026-10-31

### Fixed
- `MPdfViewer` and `useM3Pdf` (`@m3ui-vue/m3ui-vue` 1.3.0's `/pdf` entry) were registered even without `pdfjs-dist` installed, so using one failed at build time on a missing import; they're now registered only with it, like the other optional entry points. The rest of 1.3.0 (media players, `MFlow`, `MGantt`, the drawing canvas, `MFloorPlan`; `useM3MediaPlayer`, `useM3Flow`, `useM3FlowNode`, `useM3Gantt`, `useM3ResourceTimeline`, `useM3Drawing`) needs nothing more and is auto-imported from the library's API index; the README lists them

## [0.4.0] - 2026-10-23

### Added
- `storagePrefix`: as in `createM3UI()` (`'shop'` → `shop-m3-theme`, `shop-m3-palette`…), so apps on one domain under different paths keep their own theme, palette and contrast. The server reads the prefixed cookies (theme, palette, contrast, viewport) and the inlined `themeInitScript()` uses the prefixed keys. Needs `@m3ui-vue/m3ui-vue` 1.2.2

## [0.3.0] - 2026-10-22

### Added
- `viewportHints` (default `false`): asks Chromium for the window's exact size with client hints (`Accept-CH` / `Critical-CH: Sec-CH-Viewport-Width, Sec-CH-Viewport-Height`, plus `Vary`), so the adaptive layouts render at it on a first visit too, at the cost of that visit's request being repeated once. Needs `cookies`

### Changed
- **A first visit renders the adaptive layouts (`MNavigationSuite`, `MListDetail`, `MSupportingPane`) for the kind of device instead of compact**, with `@m3ui-vue/m3ui-vue` 1.2.0 or later (its `viewportFromHeaders`: phone, tablet or desktop from `Sec-CH-UA-Mobile` and the user agent): a desktop gets its rail from the first paint. The size is worked out on the server and handed to the client in the payload, so hydration matches. With an older library, as before

## [0.2.4] - 2026-10-21

### Fixed
- The `MMap` components and the `useM3Map`, `useM3MapLayers` and `useM3MapFilter` composables were registered even without `maplibre-gl` installed, so using one failed at build time on a missing import instead of being unknown. They're now registered only with it, like the other optional entry points; the README lists them, and `useM3Confetti`

## [0.2.0] - 2026-10-19

### Added
- `cookies` (default `true`): the theme, the palette and the contrast level are kept in cookies too and passed to the library as `initialState`, so the server renders with the user's choice. `useM3Theme()` and `useM3ColorPalette()` report it during server rendering and hydration, and UI built from them (a theme toggle's icon, a selected palette swatch) needs no `<ClientOnly>`. **Before, they reported the defaults on the server; now, without cookies yet, they report the configured defaults (`palette`, `contrast`) instead of the baseline.** Needs `@m3ui-vue/m3ui-vue` 1.0.3
- The `palette` option autocompletes the built-in palette ids (the library's `PaletteId`, 1.0.3)
- `locale: 'auto'`: the components' built-in text follows `@nuxtjs/i18n`'s current language, on the server and when it switches. A language tag picks its language's preset (`es-AR` → Spanish), English otherwise. All seven presets are bundled with it (about 11 kB gzipped)
- With `cookies`, the window's size is kept in a cookie too (`m3-viewport`) and passed to the library, so from a user's second visit on the adaptive layouts (`MNavigationSuite`, `MListDetail`, `MSupportingPane`) render for their screen on the server: a desktop gets its rail from the first paint instead of compact then rail

### Changed
- The README marks server-side rendering and this module as beta, with where to report problems
- A browser test hydrates a fixture app in Chromium (overlays open on load, cookies of a returning user, a phone) and fails on any hydration warning. It found two bugs fixed in `@m3ui-vue/m3ui-vue` 1.0.3: an `MLightbox` open on load, and a choice kept only in a cookie being reset

## [0.1.1] - 2026-10-19

### Changed
- The README says to keep `vue` in the app's own dependencies. No changes to the module itself; the first release published from CI through npm's trusted publishing

## [0.1.0] - 2026-10-19

### Added
- First release: installs `createM3UI()` with the module's options (`m3ui` in `nuxt.config`; `locale` takes a preset's code), auto-imports the components (the optional-entry ones only when their dependency is installed) and the composables with an `M3` prefix (`useM3Theme`…), adds `@m3ui-vue/m3ui-vue/styles`, and inlines `themeInitScript()` in `<head>` so the user's dark mode, palette and contrast are on the server-rendered page before the first paint. Needs `@m3ui-vue/m3ui-vue` 1.0.2 or later
