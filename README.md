# @m3ui-vue/nuxt

<p>
  <a href="https://www.npmjs.com/package/@m3ui-vue/nuxt"><img src="https://img.shields.io/npm/v/@m3ui-vue/nuxt?color=blue" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/@m3ui-vue/nuxt"><img src="https://img.shields.io/npm/l/@m3ui-vue/nuxt" alt="license"></a>
</p>

Nuxt module for [m3ui-vue](https://m3ui.dev), the Material Design 3 component library for Vue 3 + Tailwind CSS v4.

It installs the library's plugin, auto-imports its components and composables, adds its stylesheet, and puts the
user's theme (dark mode, palette, contrast) on the server-rendered page before the first paint.

> **Beta.** Server-side rendering and this module are new. Every component renders on the server and is tested
> there, but real apps will find cases we haven't: if something breaks, renders differently on the server, or Vue
> warns about a hydration mismatch, please [open an issue](https://github.com/m3ui-vue/m3ui-vue-nuxt/issues) (or on
> [m3ui-vue](https://github.com/m3ui-vue/m3ui-vue/issues) for a component).

## Install

```bash
pnpm add @m3ui-vue/nuxt @m3ui-vue/m3ui-vue
pnpm add -D tailwindcss @tailwindcss/vite
```

```ts
// nuxt.config.ts
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  css: ['~/assets/main.css'],
  vite: { plugins: [tailwindcss()] },
  m3ui: {
    palette: 'red',
    locale: 'es',
  },
})
```

Keep `vue` in your app's own dependencies, as Nuxt's starter does: with pnpm, an app that only gets Vue through
`nuxt` can end up loading a second copy on the server, which fails to render.

The theme and the palettes are Tailwind CSS, so they go in your own stylesheet, after Tailwind:

```css
/* assets/main.css */
@import 'tailwindcss';
@import '@m3ui-vue/m3ui-vue/theme';
@import '@m3ui-vue/m3ui-vue/palettes';
```

Load the fonts as the [library's README](https://github.com/m3ui-vue/m3ui-vue#fonts) says (Roboto and Material Symbols),
for example in `app.head.link`.

## Usage

Components work in any page or component without importing them:

```vue
<template>
  <MButton @click="toast.success('Saved')">Save</MButton>
</template>

<script setup lang="ts">
const toast = useM3Toast()
</script>
```

Each component is bundled only where it's used. `MChart`, `MCodeEditor`, `MJsonEditor`, `MMarkdown`,
`MRichTextEditor`, `MTerminal`, `MQRCode`, `MBarcode`, the `MMap` family and `MPdfViewer` are registered when their
optional dependency is installed (see the library's README); so are `useMap`, `useMapLayers`, `useMapFilter` and `usePdf`.

The composables are prefixed so they can't clash with other modules (`useDevice`, `useTheme`… are common names):

| Library | Auto-imported as |
|---|---|
| `useTheme` | `useM3Theme` |
| `useThemeTokens` | `useM3ThemeTokens` |
| `useColorPalette` | `useM3ColorPalette` |
| `useToast` | `useM3Toast` |
| `useConfirm` | `useM3Confirm` |
| `useUndo` | `useM3Undo` |
| `useNotification` | `useM3Notification` |
| `useLocale` | `useM3Locale` |
| `useDevice` | `useM3Device` |
| `useWindowSizeClass` | `useM3WindowSizeClass` |
| `useConfetti` | `useM3Confetti` |
| `useFireworks` | `useM3Fireworks` |
| `useReactions` | `useM3Reactions` |
| `useContainerTransform` | `useM3ContainerTransform` |
| `useFieldBg`, `useDebounce`, `useAutoGrow`, `usePageProgress`, `useSpring`, `useScrollReveal` | `useM3FieldBg`, `useM3Debounce`, `useM3AutoGrow`, `useM3PageProgress`, `useM3Spring`, `useM3ScrollReveal` |
| `useMap`, `useMapLayers`, `useMapFilter` (with `maplibre-gl`) | `useM3Map`, `useM3MapLayers`, `useM3MapFilter` |
| `useMediaPlayer`, `useFlow`, `useFlowNode`, `useGantt`, `useResourceTimeline`, `useDrawing`, `useFloorPlan` (`@m3ui-vue/m3ui-vue` 1.3.0; `useFloorPlan` 1.3.1) | `useM3MediaPlayer`, `useM3Flow`, `useM3FlowNode`, `useM3Gantt`, `useM3ResourceTimeline`, `useM3Drawing`, `useM3FloorPlan` |
| `usePdf` (1.3.0, needs `pdfjs-dist`) | `useM3Pdf` |

Anything else (types, `palettes`, `motionSprings`…) is imported from `@m3ui-vue/m3ui-vue` as usual.

## Options

Everything `createM3UI()` takes, plus what the module itself does:

| Option | Default | |
|---|---|---|
| `palette`, `seed`, `seedOptions`, `contrast`, `persistPalette`, `customPalettes`, `themeColor` | | As in `createM3UI()` |
| `locale` | English | A preset's code (`'es'`, `'fr'`, `'pt'`, `'de'`, `'ja'`, `'zh'`, `'ko'`, `'ar'`, `'pl'` from lib 1.11.0), your own strings, or `'auto'` to follow `@nuxtjs/i18n` |
| `components` | `true` | Auto-import the components |
| `composables` | `{ prefix: 'M3' }` | Auto-import the composables with this prefix; `false` to import them yourself |
| `css` | `true` | Add `@m3ui-vue/m3ui-vue/styles` |
| `cookies` | `true` | Keep the theme, palette and contrast in cookies too, so the server renders with them |
| `viewportHints` | `false` | Ask Chromium for the window's exact size with client hints, so the adaptive layouts render at it on a first visit too (that visit's request is repeated once) |
| `themeScript` | `true` | Inline `themeInitScript()` in `<head>` |
| `mapWorker` | `true` | With maplibre-gl 6 installed, emit its worker and hand it to `MMap` (`setMapWorker()`) in the browser, or maps stay blank. `false` to call `setMapWorker()` yourself; maplibre-gl 5 needs nothing (lib 1.6.0) |
| `storagePrefix` | | A prefix for the cookies and stored keys (`'shop'` → `shop-m3-theme`…), so apps on one domain under different paths keep their own theme and palette; the server reads the prefixed cookies. Needs `@m3ui-vue/m3ui-vue` 1.2.2 |
| `plugins` | | m3ui-vue plugins by package name (`['m3ui-vue-plugin-boats']`): each is installed with the library, and the components, composables and stylesheet its package.json lists under `m3ui` are auto-imported/added. Its Tailwind theme still goes in your CSS. Needs `@m3ui-vue/m3ui-vue` 1.14.0 |
| `dir` | | `'rtl'` sets `dir="rtl"` on `<html>` and tells the components on the server, so a drawer renders on the right side from the start (lib 1.9.0). Without it, `'rtl'` with the `'ar'` locale |
| `ripple` | `true` | `false` turns the press ripple off everywhere, from the server render on (`data-m3-ripple="off"` on `<html>`; lib 1.10.0) |
| `motionScheme` | `'standard'` | `'expressive'` gives sheets, drawers, menus and the other components that follow the app's scheme M3 Expressive's bouncier springs (`data-m3-motion-scheme` on `<html>`; lib 1.11.0) |
| `reducedMotion` | `'system'` | `'always'` cuts animations down whatever the device says, from the server render on (`data-m3-motion="reduce"` on `<html>`; lib 1.11.0) |

## With @nuxtjs/i18n

`locale: 'auto'` makes the components' built-in text (pagination, pickers, dialogs…) follow `@nuxtjs/i18n`'s current
language, on the server and when the user switches it. A language tag picks its language's preset (`es-AR` → Spanish);
languages without one fall back to English.

```ts
export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt', '@nuxtjs/i18n'],
  i18n: {
    locales: [{ code: 'en', language: 'en-US' }, { code: 'es', language: 'es-AR' }],
    defaultLocale: 'en',
  },
  m3ui: { locale: 'auto' },
})
```

With `'auto'` all seven presets are bundled (about 11 kB gzipped), since the language can change at any time.

## Server-side rendering

The library keeps the user's theme, palette and contrast in `localStorage`, and with `cookies` (on by default) in
cookies too, which the server reads. So `useM3Theme()` and `useM3ColorPalette()` report the user's choice while the
page renders on the server, and anything built from them (a theme toggle's icon, the selected palette swatch) hydrates
without mismatches, no `<ClientOnly>` needed:

```vue
<template>
  <MIconButton :icon="theme === 'dark' ? 'dark_mode' : 'light_mode'" label="Theme" @click="cycle" />
</template>

<script setup lang="ts">
const { theme, cycle } = useM3Theme()
</script>
```

The inlined script puts dark mode, the palette and the contrast on `<html>` before the page paints. What the server
can't know is the system's preferences: with the `'system'` theme or contrast, `theme` is `'system'` there (whether
the page ends up dark is decided in the browser), and `activeContrast` is `'standard'`. If cookies were cleared but
`localStorage` wasn't, the first render shows the defaults and switches to the stored choice once hydrated. The other way
around, a choice only in the cookies is used too: your server can set `m3-theme`, `m3-palette` or `m3-contrast` to apply
a theme saved in the user's account, for instance.

The adaptive layouts (`MNavigationSuite`, `MListDetail`, `MSupportingPane`) measure their own size, which the server
can't. With `cookies`, the window's size is kept in a cookie too (`m3-viewport`), so from the second visit on they
render on the server for the user's screen (one in a narrower column corrects itself on the client). On a first visit
there's no cookie yet: with `@m3ui-vue/m3ui-vue` 1.2.0 or later the server renders for a size standing for the kind of
device (a phone, a tablet or a desktop, from `Sec-CH-UA-Mobile` and the user agent), and the layout settles on the exact
one once the page is interactive; before 1.2.0, the compact layout. With `viewportHints`, Chromium sends the exact size
on a first visit too: the server asks for it (`Accept-CH` / `Critical-CH: Sec-CH-Viewport-Width,
Sec-CH-Viewport-Height`) and Chromium repeats that first request once with it.

A `seed` default is generated on the server (once) and applied by the theme script before the first paint, so a first
visit shows it too (`@m3ui-vue/m3ui-vue` 1.13.2; before it, the baseline palette until the app loads). `MLink` gets the
request's host, so absolute links to the site itself aren't treated as external on the server (1.13.2).

## Development

```bash
pnpm install
pnpm dev:prepare   # stub the module and generate types
pnpm dev           # the playground, with the library linked from ../m3ui-vue
pnpm test          # builds fixture apps, checks their server-rendered HTML and hydrates one in Chromium
pnpm test:types
```

The hydration test (`test/browser.test.ts`) drives the Chromium already on the machine through `playwright-core` (no
browser download): `/usr/bin/chromium` and the usual paths, or `CHROMIUM_PATH`. It fails on any hydration warning
or page error, including overlays open on load; without a Chromium it's skipped.

`dev:prepare` stubs the module (it loads `src/module.ts` on the fly), and with the stub the editor types the `m3ui`
options in the playground's `nuxt.config.ts` loosely (no autocompletion of palette ids, for instance). `pnpm build`
followed by `nuxi prepare playground` types them like the published package.

## License

MIT
