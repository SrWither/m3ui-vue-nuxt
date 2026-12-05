import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { $fetch, setup } from '@nuxt/test-utils/e2e'

describe('dir', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/rtl', import.meta.url)),
  })

  it('sets dir="rtl" on <html> from the Arabic preset alone', async () => {
    expect(await $fetch<string>('/')).toMatch(/<html[^>]*dir="rtl"/)
  })

  it('renders the drawer on the page\'s side from the server on, so hydration doesn\'t move it', async () => {
    // Needs m3ui-vue ≥ 1.9.0 (createM3UI({ dir })): an older one renders it left to right on the server
    const drawer = (await $fetch<string>('/')).match(/<[a-z]+ [^>]*class="nd-inline [^"]*"/)?.[0]
    expect(drawer).toContain('border-l ')
    expect(drawer).not.toContain('border-r ')
  })

  it('ripple: false turns the ripple off from the server render on', async () => {
    expect(await $fetch<string>('/')).toMatch(/<html[^>]*data-m3-ripple="off"/)
  })
})
