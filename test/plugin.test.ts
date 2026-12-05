import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { $fetch, setup } from '@nuxt/test-utils/e2e'

describe('plugins', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/plugin', import.meta.url)),
  })

  it('installs a plugin package and auto-imports what its manifest lists', async () => {
    // Needs m3ui-vue ≥ 1.14.0 (the /kit entry, createM3UI({ plugins }))
    const html = await $fetch<string>('/')
    expect(html).toMatch(/<p id="boat" data-installed="true">Fondear<\/p>/)
    expect(html).toContain('<p id="speed">12</p>')
  })
})
