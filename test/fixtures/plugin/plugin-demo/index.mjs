import { defineComponent, h, inject } from 'vue'
import { defineM3Plugin, usePluginLocale } from '@m3ui-vue/m3ui-vue/kit'

const messages = { en: { anchor: 'Drop anchor' }, es: { anchor: 'Fondear' } }

export const MDemoBoat = defineComponent({
  name: 'MDemoBoat',
  setup() {
    const t = usePluginLocale('demo', messages)
    const installed = inject('demo-installed', false)
    return () => h('p', { id: 'boat', 'data-installed': String(installed) }, t.anchor)
  },
})

export function useDemoSpeed() {
  return 12
}

export default defineM3Plugin({
  name: 'm3ui-vue-plugin-demo',
  colors: { boat: '#0077b6' },
  install(app) {
    app.provide('demo-installed', true)
  },
})
