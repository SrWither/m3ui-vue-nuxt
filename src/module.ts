import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { addComponent, addImports, addPlugin, addTemplate, addTypeTemplate, createResolver, defineNuxtModule, hasNuxtModule, resolvePath, tryResolveModule, useLogger } from '@nuxt/kit'
import type { M3Locale, M3UIOptions } from '@m3ui-vue/m3ui-vue'

const LIB = '@m3ui-vue/m3ui-vue'

/** The presets shipped in `@m3ui-vue/m3ui-vue/locales`, by language code. English is the built-in default. */
const LOCALE_PRESETS = { es: 'esLocale', fr: 'frLocale', pt: 'ptLocale', de: 'deLocale', ja: 'jaLocale', zh: 'zhLocale', ko: 'koLocale', ar: 'arLocale', pl: 'plLocale' } as const
export type LocalePreset = keyof typeof LOCALE_PRESETS | 'en'
/** Presets of right-to-left languages: they set `dir="rtl"` unless `dir` says otherwise */
const RTL_PRESETS: readonly string[] = ['ar']

/** Components living in their own entry point, registered only when their optional peer dependency is installed. */
const OPTIONAL_ENTRIES: Record<string, string> = {
  [`${LIB}/chart`]: 'chart.js',
  [`${LIB}/code-editor`]: 'codemirror',
  [`${LIB}/markdown`]: 'markdown-it',
  [`${LIB}/rich-text-editor`]: '@tiptap/vue-3',
  [`${LIB}/terminal`]: '@xterm/xterm',
  [`${LIB}/qrcode`]: 'qrcode-generator',
  [`${LIB}/barcode`]: 'jsbarcode',
  [`${LIB}/map`]: 'maplibre-gl',
  [`${LIB}/pdf`]: 'pdfjs-dist',
  [`${LIB}/pdf-sign`]: 'pdf-lib',
}

/** What a plugin package declares in its package.json under `m3ui`, so the module can wire it up */
interface PluginManifest {
  /** Component names exported from the package's main entry */
  components?: string[]
  /** Composable names exported from the package's main entry (imported as they are, no prefix) */
  composables?: string[]
  /** A stylesheet to add, like the library's own `/styles` (`'m3ui-vue-plugin-boats/styles'`) */
  styles?: string
}

/** The package.json of an installed package: walk up from its resolved entry to the folder named after it */
function readPackageJson(entry: string, name: string): { m3ui?: PluginManifest } | undefined {
  let dir = dirname(entry)
  while (dir !== dirname(dir)) {
    const file = join(dir, 'package.json')
    if (existsSync(file)) {
      const pkg = JSON.parse(readFileSync(file, 'utf8'))
      if (pkg.name === name) return pkg
    }
    dir = dirname(dir)
  }
}

export interface ModuleOptions extends Omit<M3UIOptions, 'locale' | 'plugins'> {
  /**
   * Built-in text: a preset's language code (`'es'`, `'fr'`, `'pt'`, `'de'`, `'ja'`, `'zh'`, `'ko'`, `'ar'`, `'pl'` from lib 1.11.0; `'en'` is the
   * default), your own strings, which override English, or `'auto'` to follow `@nuxtjs/i18n`'s current language
   * (by its language tag, `es-AR` → `es`; English where there's no preset), switching with it.
   */
  locale?: LocalePreset | 'auto' | Partial<M3Locale>
  /**
   * A prefix for every cookie and localStorage key the library keeps (`'shop'` → `shop-m3-theme`, `shop-m3-palette`…),
   * so apps on the same domain under different paths (`example.com/admin`, `example.com/shop`) keep their own theme,
   * palette and contrast; the server reads the prefixed cookies. Letters, digits, `-` and `_`. Needs
   * `@m3ui-vue/m3ui-vue` 1.2.2.
   */
  storagePrefix?: string
  /** Auto-import the components (`<MButton>`…). Each one is bundled only where it's used. Default `true`. */
  components?: boolean
  /**
   * Auto-import the composables, prefixed so they can't clash with other modules: `useTheme` becomes `useM3Theme`,
   * `useColorPalette` `useM3ColorPalette`… Set the `prefix`, or `false` to import them yourself from
   * `@m3ui-vue/m3ui-vue`. Default `{ prefix: 'M3' }`.
   */
  composables?: boolean | { prefix?: string }
  /**
   * m3ui-vue plugins to install, by package name (`['m3ui-vue-plugin-boats']`): each one's default export (a
   * `defineM3Plugin()`) is installed with the library, and what its package.json lists under `m3ui` is wired up:
   * its components and composables auto-imported, its stylesheet added. Its Tailwind theme (`@import
   * 'm3ui-vue-plugin-boats/theme'`) still goes in your CSS, after the library's.
   */
  plugins?: string[]
  /** Add the components' own stylesheet (`@m3ui-vue/m3ui-vue/styles`). Default `true`. */
  css?: boolean
  /**
   * Remember the theme, the palette and the contrast level in cookies too, so the server renders with the user's
   * choice: `useM3Theme()` and `useM3ColorPalette()` report it during server rendering and hydration, and UI built
   * from them needs no `<ClientOnly>`. The window's size goes in one too, so the adaptive layouts (`MNavigationSuite`,
   * `MListDetail`, `MSupportingPane`) render for the user's screen instead of compact. Default `true`.
   */
  cookies?: boolean
  /**
   * Ask Chromium for the window's exact size with client hints (`Accept-CH` / `Critical-CH: Sec-CH-Viewport-Width,
   * Sec-CH-Viewport-Height`), so the adaptive layouts render at it even on a first visit. It costs that first
   * visit one repeated request in Chromium; later visits have the size in a cookie anyway. Without it, a first
   * visit renders at a size guessed from the kind of device (phone, tablet, desktop). Needs `cookies`. Default `false`.
   */
  viewportHints?: boolean
  /**
   * Inline `themeInitScript()` in `<head>`, so dark mode, the palette and the contrast level the user picked are
   * on the server-rendered page before the first paint. Default `true`.
   */
  themeScript?: boolean
  /**
   * With maplibre-gl 6 installed, hand its worker to `MMap` (`setMapWorker()`) in the browser: v6 runs its worker from
   * a file of its own, which the bundler has to emit, or the maps stay blank. Set `false` to call `setMapWorker()`
   * yourself. maplibre-gl 5 needs nothing. Needs `@m3ui-vue/m3ui-vue` 1.6.0. Default `true`.
   */
  mapWorker?: boolean
  /**
   * The app's reading direction. `'rtl'` sets `dir="rtl"` on `<html>` and tells the components on the server, so
   * what they place by the direction while rendering (the edge `MNavigationDrawer` sits on) matches the page instead
   * of jumping once hydrated. Without it, a `dir` in `app.head.htmlAttrs` is used, else `'rtl'` with a right-to-left
   * `locale` preset (`'ar'`). Needs `@m3ui-vue/m3ui-vue` 1.9.0.
   */
  dir?: 'ltr' | 'rtl'
  /**
   * `false` turns off the press ripple everywhere (the state layer stays): sets `data-m3-ripple="off"` on `<html>`,
   * so it's off from the server render on. Needs `@m3ui-vue/m3ui-vue` 1.10.0.
   */
  ripple?: boolean
  /**
   * `'expressive'` gives the components that follow the app's motion scheme its bouncier springs: sets
   * `data-m3-motion-scheme` on `<html>`. Needs `@m3ui-vue/m3ui-vue` 1.11.0.
   */
  motionScheme?: 'standard' | 'expressive'
  /**
   * `'always'` cuts animations down whatever the device's setting: sets `data-m3-motion="reduce"` on `<html>`, so
   * it applies from the server render on. Needs `@m3ui-vue/m3ui-vue` 1.11.0.
   */
  reducedMotion?: 'system' | 'always'
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: '@m3ui-vue/nuxt',
    configKey: 'm3ui',
    compatibility: { nuxt: '>=3.0.0' },
  },
  defaults: {
    components: true,
    composables: { prefix: 'M3' },
    css: true,
    cookies: true,
    viewportHints: false,
    themeScript: true,
    mapWorker: true,
  },
  async setup(options, nuxt) {
    const logger = useLogger('@m3ui-vue/nuxt')
    const resolver = createResolver(import.meta.url)
    const { components, composables, css, cookies, viewportHints, themeScript, mapWorker, locale, plugins: pluginPackages = [], ...plugin } = options

    // The reading direction: set on <html> when given here, else read from the app's own htmlAttrs, and handed to
    // the plugin so server rendering knows it
    const htmlAttrs = (nuxt.options.app.head.htmlAttrs ??= {}) as { 'dir'?: string, 'data-m3-ripple'?: string, 'data-m3-motion-scheme'?: string, 'data-m3-motion'?: string }
    if (options.ripple === false) htmlAttrs['data-m3-ripple'] = 'off'
    if (options.motionScheme === 'expressive') htmlAttrs['data-m3-motion-scheme'] = 'expressive'
    if (options.reducedMotion === 'always') htmlAttrs['data-m3-motion'] = 'reduce'
    if (options.dir) htmlAttrs.dir = options.dir
    else if (htmlAttrs.dir === 'rtl' || htmlAttrs.dir === 'ltr') plugin.dir = htmlAttrs.dir
    // An Arabic preset reads right to left: the page gets the direction too, not only the strings
    else if (typeof locale === 'string' && RTL_PRESETS.includes(locale)) htmlAttrs.dir = plugin.dir = 'rtl'

    // The library's own API index (dist/api.json) lists every component and composable with its entry point
    const entry = await resolvePath(LIB, { extensions: ['.js', '.mjs'] })
    let api: { components: { name: string, import: string }[], values: { name: string, import: string }[] }
    try {
      api = JSON.parse(readFileSync(join(dirname(entry), 'api.json'), 'utf8'))
    }
    catch {
      logger.error(`Couldn't read ${LIB}'s dist/api.json: is ${LIB} installed?`)
      return
    }

    // An optional entry point counts only when its peer dependency is installed
    const available = new Map<string, boolean>()
    const isAvailable = async (from: string) => {
      const peer = OPTIONAL_ENTRIES[from]
      if (!peer) return true
      if (!available.has(from)) available.set(from, !!(await tryResolveModule(peer, nuxt.options.modulesDir)))
      return available.get(from)!
    }

    if (components) {
      for (const component of api.components) {
        if (!(await isAvailable(component.import))) continue
        addComponent({ name: component.name, export: component.name, filePath: component.import })
      }
    }

    if (composables) {
      const prefix = typeof composables === 'object' ? composables.prefix ?? '' : 'M3'
      const values = []
      for (const value of api.values) {
        if (/^use[A-Z]/.test(value.name) && await isAvailable(value.import)) values.push(value)
      }
      addImports(values.map(value => ({ name: value.name, as: `use${prefix}${value.name.slice(3)}`, from: value.import })))
    }

    if (css) nuxt.options.css.push(`${LIB}/styles`)

    // Plugin packages: their default export goes to createM3UI({ plugins }), their manifest says what to import
    const installed: string[] = []
    for (const name of pluginPackages) {
      let pluginEntry: string
      try {
        pluginEntry = await resolvePath(name, { extensions: ['.js', '.mjs'] })
        if (!existsSync(pluginEntry)) throw new Error('missing')
      }
      catch {
        logger.error(`m3ui plugin '${name}' isn't installed`)
        continue
      }
      installed.push(name)
      const manifest = readPackageJson(pluginEntry, name)?.m3ui ?? {}
      if (components) {
        for (const component of manifest.components ?? []) addComponent({ name: component, export: component, filePath: name })
      }
      if (composables && manifest.composables?.length) addImports(manifest.composables.map(value => ({ name: value, from: name })))
      if (manifest.styles) nuxt.options.css.push(manifest.styles)
    }

    // maplibre-gl 6 loads its worker from its own file: Vite emits it with `?worker&url`, and MMap gets its URL
    if (mapWorker && api.values.some(value => value.name === 'setMapWorker') && await isAvailable(`${LIB}/map`)) {
      const pkg = await tryResolveModule('maplibre-gl/package.json', nuxt.options.modulesDir)
      const major = pkg ? Number(JSON.parse(readFileSync(pkg, 'utf8')).version.split('.')[0]) : 0
      if (major >= 6) {
        const template = addTemplate({
          filename: 'm3ui-map-worker.client.mjs',
          getContents: () => [
            `import { defineNuxtPlugin } from '#app'`,
            `import { setMapWorker } from '${LIB}/map'`,
            `import mapWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'`,
            `export default defineNuxtPlugin(() => { setMapWorker(mapWorker) })`,
          ].join('\n'),
        })
        addPlugin({ src: template.dst, mode: 'client' })
      }
    }

    // The plugin's options, with the locale preset imported by name so only that one is bundled ('auto' needs them all)
    const auto = locale === 'auto'
    const preset = typeof locale === 'string' && locale !== 'en' && !auto ? LOCALE_PRESETS[locale] : undefined
    if (typeof locale === 'string' && locale !== 'en' && !auto && !preset) logger.warn(`Unknown locale preset '${locale}', using English`)
    if (auto) {
      nuxt.hook('modules:done', () => {
        if (!hasNuxtModule('@nuxtjs/i18n')) logger.warn(`locale: 'auto' follows @nuxtjs/i18n, which isn't installed: using English`)
      })
    }
    addTemplate({
      filename: 'm3ui.options.mjs',
      getContents: () => [
        preset ? `import { ${preset} } from '${LIB}/locales'` : '',
        ...installed.map((name, i) => `import m3Plugin${i} from '${name}'`),
        `export const plugins = [${installed.map((_, i) => `m3Plugin${i}`).join(', ')}]`,
        auto ? `import * as presets from '${LIB}/locales'` : '',
        `export const options = ${JSON.stringify(plugin)}`,
        `export const locale = ${preset ?? (typeof locale === 'object' ? JSON.stringify(locale) : 'undefined')}`,
        `export const autoLocale = ${auto}`,
        `export const localePresets = ${auto ? `{ ${Object.entries(LOCALE_PRESETS).map(([code, name]) => `${code}: presets.${name}`).join(', ')} }` : '{}'}`,
        `export const cookies = ${JSON.stringify(cookies)}`,
        `export const viewportHints = ${JSON.stringify(!!viewportHints)}`,
        `export const themeScript = ${JSON.stringify(themeScript)}`,
      ].join('\n'),
    })
    addTypeTemplate({
      filename: 'types/m3ui.options.d.ts',
      getContents: () => [
        `declare module '#build/m3ui.options.mjs' {`,
        `  export const options: import('${LIB}').M3UIOptions`,
        `  export const plugins: import('vue').Plugin[]`,
        `  export const locale: Partial<import('${LIB}').M3Locale> | undefined`,
        `  export const autoLocale: boolean`,
        `  export const localePresets: Record<string, Partial<import('${LIB}').M3Locale>>`,
        `  export const cookies: boolean`,
        `  export const viewportHints: boolean`,
        `  export const themeScript: boolean`,
        `}`,
      ].join('\n'),
    })

    addPlugin(resolver.resolve('./runtime/plugin'))
  },
})
