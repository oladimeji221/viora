import { reactive, computed, watch } from 'vue'
import { byCode } from '../data/catalogue'
import { store, currency, whatsappLink } from '../config'

const KEY = 'viora-tray'
const saved = (() => {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
})()

const state = reactive({
  codes: saved, // unknown codes are skipped in `items` (catalogue may still be loading)
  open: false,
  viewing: null, // { product, caseId }
})

watch(() => [...state.codes], (codes) => localStorage.setItem(KEY, JSON.stringify(codes)))

export function useTray() {
  const items = computed(() => state.codes.map(byCode).filter(Boolean))
  const has = (code) => state.codes.includes(code)
  const toggle = (code) => {
    if (has(code)) state.codes = state.codes.filter((c) => c !== code)
    else state.codes.push(code)
  }
  const remove = (code) => (state.codes = state.codes.filter((c) => c !== code))
  const clear = () => (state.codes = [])

  const total = computed(() => items.value.reduce((s, p) => s + (p.price || 0), 0))
  const unpriced = computed(() => items.value.filter((p) => p.price == null).length)

  const orderLink = computed(() => {
    const lines = items.value.map(
      (p) => `• ${p.name} (${p.code})${p.price ? ' – ' + currency(p.price) : ''}`,
    )
    return whatsappLink(
      `Hello ${store.name}, I'd love to order these pieces:\n\n${lines.join('\n')}\n\nAre they available?`,
    )
  })

  return { state, items, has, toggle, remove, clear, total, unpriced, orderLink }
}

export const singleOrderLink = (p) =>
  whatsappLink(
    `Hello ${store.name}, I'd love to order the ${p.name} (${p.code})${p.price ? ' – ' + currency(p.price) : ''}. Is it available?`,
  )
