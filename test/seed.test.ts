import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { $fetch, setup } from '@nuxt/test-utils/e2e'

describe('seed and host', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/seed', import.meta.url)),
  })

  it('puts the seed palette\'s CSS in the theme script, so a first visit shows it from the first paint', async () => {
    // Needs m3ui-vue ≥ 1.13.2 (seedPaletteCss, themeInitScript({ seedCss }))
    const html = await $fetch<string>('/')
    const script = html.match(/<script[^>]*>(\(function\(o\)[\s\S]*?)<\/script>/)?.[1] ?? ''
    expect(script).toContain('"seedCss":"[data-palette=\'seed\'] {')
    expect(script).toContain('--color-primary:')
  })

  it('tells links to its own host from external ones on the server', async () => {
    // Needs m3ui-vue ≥ 1.13.2 (initialState.host): the page links to its own origin and to another site
    const html = await $fetch<string>('/')
    const own = html.match(/<a [^>]*id="own"[^>]*>/)?.[0]
    const other = html.match(/<a [^>]*id="other"[^>]*>/)?.[0]
    expect(other).toContain('target="_blank"')
    expect(own).toBeDefined()
    expect(own).not.toContain('target="_blank"')
  })
})
