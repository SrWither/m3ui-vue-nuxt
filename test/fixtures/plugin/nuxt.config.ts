import { fileURLToPath } from 'node:url'
import M3UI from '../../../src/module'

export default defineNuxtConfig({
  modules: [M3UI],
  // A plugin package as it would be installed: resolved by name, with its package.json beside its entry
  alias: { 'm3ui-vue-plugin-demo': fileURLToPath(new URL('./plugin-demo/index.mjs', import.meta.url)) },
  m3ui: {
    locale: 'es',
    plugins: ['m3ui-vue-plugin-demo'],
  },
})
