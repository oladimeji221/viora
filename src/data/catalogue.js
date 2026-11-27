// ─────────────────────────────────────────────────────────────
//  Live catalogue
//
//  If VITE_SANITY_PROJECT_ID is set, categories, products and shop details are
//  loaded from the Sanity dashboard (images from Cloudinary). Otherwise, or while
//  loading, the built-in catalogue in ./products.js is used.
// ─────────────────────────────────────────────────────────────
import { reactive } from 'vue'
import { cases as localCases, products as localProducts } from './products'
import { WALLS } from './walls'
import { store } from '../config'

export const cases = reactive([...localCases])
export const products = reactive([...localProducts])

export const productsIn = (caseId) => {
  const list = products.filter((p) => p.cases.includes(caseId))
  return list.sort((a, b) => (a.cases[0] === caseId ? 0 : 1) - (b.cases[0] === caseId ? 0 : 1))
}
export const byCode = (code) => products.find((p) => p.code === code)

const projectId = import.meta.env.VITE_SANITY_PROJECT_ID
const dataset = import.meta.env.VITE_SANITY_DATASET || 'production'
export const usingSanity = Boolean(projectId)

const QUERY = `{
  "settings": *[_id == "siteSettings"][0]{
    whatsapp, instagram, tiktok, email, phone, windowLeft, windowRight, welcomePhoto, closingPhoto
  },
  "cases": *[_type == "category" && hidden != true] | order(order asc){
    "id": slug.current, title, short, intro, wall, useCloseups
  },
  "products": *[_type == "product" && hidden != true && count(images) > 0]
    | order(coalesce(order, 9999) asc, name asc){
      name, code, price, description, includes, sold, images, closeup,
      "cases": categories[]->slug.current
  }
}`

const CACHE = 'viora-catalogue'

function apply(data) {
  if (!data?.cases?.length) return false
  const live = data.cases.filter((c) => c.id)
  const closeupCases = live.filter((c) => c.useCloseups).map((c) => c.id)

  const nextCases = live.map((c) => ({
    id: c.id,
    title: c.title,
    short: c.short || c.title,
    intro: c.intro || '',
    ...(WALLS[c.wall] || WALLS.onyx),
  }))
  const nextProducts = (data.products || [])
    .map((p) => ({
      code: p.code,
      name: p.name,
      price: p.price ?? null,
      description: p.description || '',
      includes: p.includes || [],
      sold: !!p.sold,
      images: p.images,
      cases: (p.cases || []).filter(Boolean),
      detail: p.closeup
        ? Object.fromEntries(closeupCases.map((id) => [id, { img: p.closeup }]))
        : undefined,
    }))
    .filter((p) => p.code && p.cases.length)

  cases.splice(0, cases.length, ...nextCases)
  products.splice(0, products.length, ...nextProducts)

  const s = data.settings || {}
  for (const k of ['whatsapp', 'instagram', 'tiktok', 'email', 'phone']) if (s[k] != null) store[k] = s[k]
  for (const k of ['windowLeft', 'windowRight', 'welcomePhoto', 'closingPhoto']) if (s[k]) store.photos[k] = s[k]
  return true
}

export async function loadCatalogue() {
  if (!usingSanity) return
  // show the last known catalogue instantly on repeat visits
  try { apply(JSON.parse(localStorage.getItem(CACHE))) } catch { /* ignore */ }

  // Sanity's CDN query API (public dataset, published content only) — no SDK needed
  const url = `https://${projectId}.apicdn.sanity.io/v2024-10-01/data/query/${dataset}` +
    `?query=${encodeURIComponent(QUERY)}&perspective=published`
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()).result
    if (apply(data)) localStorage.setItem(CACHE, JSON.stringify(data))
  } catch (e) {
    console.warn('[Viora] Could not load the catalogue from Sanity, showing the built-in one.', e)
  }
}
