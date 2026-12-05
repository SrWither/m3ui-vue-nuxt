import { computed } from 'vue'
import * as m3 from '@m3ui-vue/m3ui-vue'
import { createM3UI, themeInitScript, type M3InitialState } from '@m3ui-vue/m3ui-vue'
import { defineNuxtPlugin, useCookie, useHead, useRequestEvent, useRequestHeaders, useRequestURL, useState } from '#app'
import { autoLocale, cookies, locale, localePresets, options, plugins, themeScript, viewportHints } from '#build/m3ui.options.mjs'

type Viewport = { width: number, height: number }
// m3ui-vue ≥ 1.2.0: the cookie, the viewport client hints, or a guess from the kind of device on a first visit
const fromHeaders = (m3 as { viewportFromHeaders?: (headers: Record<string, string | undefined>, options?: { storagePrefix?: string }) => Viewport | undefined }).viewportFromHeaders
// m3ui-vue ≥ 1.2.2: `storagePrefix` names every cookie `<prefix>-m3-…`, so apps on one origin under different paths
// keep their own choices
const prefix = (options as { storagePrefix?: string }).storagePrefix ?? ''
const key = (name: string) => (prefix ? `${prefix}-${name}` : name)
const HINTS = 'Sec-CH-Viewport-Width, Sec-CH-Viewport-Height'
// m3ui-vue ≥ 1.13.2: the seed default's CSS for the theme script, generated once per server (the seed doesn't change)
const seedPaletteCss = (m3 as { seedPaletteCss?: (seed: string, options?: object) => Promise<string> }).seedPaletteCss
let seedCss: Promise<string | undefined> | undefined

interface I18n {
  locale: { value: string }
  localeProperties?: { value: { language?: string } }
}

export default defineNuxtPlugin({
  name: 'm3ui',
  enforce: 'pre',
  async setup(nuxtApp) {
    // The user's choice from the cookies the library writes, read the same on the server and the client, so both
    // render it (and the client switches to what it has stored once hydrated)
    const read = (name: string) => useCookie<string | undefined>(key(name), { decode: decodeURIComponent, readonly: true }).value
    // The window's size: the adaptive layouts render for it instead of compact. Worked out on the server from the
    // request and handed to the client in the payload, so hydration renders the same
    const viewport = useState<Viewport | null>('m3ui-viewport', () => {
      if (import.meta.server && fromHeaders) return fromHeaders(useRequestHeaders(), { storagePrefix: prefix }) ?? null
      const [width, height] = (read('m3-viewport') ?? '').split('x').map(Number)
      return width && height ? { width, height } : null
    })
    // Ask Chromium for the exact size: Critical-CH makes it repeat a first visit's request once with the hints
    if (import.meta.server && cookies && viewportHints) {
      const res = useRequestEvent()?.node.res
      if (res && !res.headersSent) {
        res.setHeader('Accept-CH', HINTS)
        res.setHeader('Critical-CH', HINTS)
        const vary = [res.getHeader('Vary')].flat().filter(Boolean).join(', ')
        res.setHeader('Vary', vary ? `${vary}, ${HINTS}` : HINTS)
      }
    }
    // m3ui-vue ≥ 1.13.2: the request's host, so MLink tells links to this site from external ones on the server too
    const host = import.meta.server ? useRequestURL().host : undefined
    const initialState = cookies
      ? {
          theme: read('m3-theme'),
          palette: read('m3-palette'),
          contrast: read('m3-contrast'),
          viewport: viewport.value ?? undefined,
          host,
        } as M3InitialState
      : host ? { host } as M3InitialState : undefined

    // locale: 'auto' follows @nuxtjs/i18n's current language. Read lazily, on the first render: its plugin runs after
    // this one
    const appLocale = autoLocale
      ? computed(() => {
          const i18n = (nuxtApp as { $i18n?: I18n }).$i18n
          const tag = i18n?.localeProperties?.value.language || i18n?.locale.value || ''
          return localePresets[tag.toLowerCase().split('-')[0]!] ?? {}
        })
      : locale

    // isHydrating: the adaptive layouts and the composables render their first client frame like the server did
    nuxtApp.vueApp.use(createM3UI({ ...options, ...(plugins.length ? { plugins } : {}), locale: appLocale, cookies, initialState, isHydrating: () => !!nuxtApp.isHydrating }))

    // Before the first paint: the server-rendered page otherwise shows light mode and the default palette until the
    // app's JS applies the user's choice
    if (import.meta.server && themeScript) {
      // A seed default (and no palette): its CSS goes in the script, so the first visit shows it from the first paint
      const seed = (options as { seed?: string }).seed
      if (seed && !options.palette && seedPaletteCss) {
        seedCss ??= seedPaletteCss(seed, (options as { seedOptions?: object }).seedOptions).catch(() => undefined)
      }
      const css = seedCss ? await seedCss : undefined
      useHead({
        script: [{
          key: 'm3ui-theme',
          innerHTML: themeInitScript({ palette: options.palette, contrast: options.contrast, persistPalette: options.persistPalette, storagePrefix: prefix, seedCss: css } as Parameters<typeof themeInitScript>[0]),
          tagPriority: 'critical',
        }],
      })
    }
  },
})
