// Save (create or replace) products, categories and shop details.
import { method, send, bad, guard, mutate, query } from '../../server/lib.js'

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : undefined)
const bool = (v) => v === true
const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined)
const key = () => Math.random().toString(36).slice(2, 10)
const SAFE_ID = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,120}$/

function asset(a) {
  if (!a || typeof a !== 'object' || typeof a.secure_url !== 'string') return undefined
  if (!a.secure_url.startsWith('https://res.cloudinary.com/')) return undefined
  const pick = ['public_id', 'resource_type', 'type', 'format', 'version', 'url', 'secure_url', 'width', 'height', 'bytes', 'created_at']
  return { _type: 'cloudinary.asset', ...Object.fromEntries(pick.filter((k) => a[k] != null).map((k) => [k, a[k]])) }
}

const clean = {
  product(d) {
    const images = (Array.isArray(d.images) ? d.images : []).map(asset).filter(Boolean).slice(0, 20).map((a) => ({ ...a, _key: key() }))
    const cats = (Array.isArray(d.categories) ? d.categories : []).filter((id) => typeof id === 'string' && SAFE_ID.test(id))
    const out = {
      _type: 'product',
      name: str(d.name, 70), code: str(d.code, 30)?.toUpperCase(), price: num(d.price),
      description: str(d.description, 400) || '',
      includes: (Array.isArray(d.includes) ? d.includes : []).map((x) => str(x, 40)).filter(Boolean).slice(0, 12),
      categories: [...new Set(cats)].map((id) => ({ _type: 'reference', _ref: id, _key: key() })),
      images, sold: bool(d.sold), hidden: bool(d.hidden), order: num(d.order),
    }
    const close = asset(d.closeup); if (close) out.closeup = close
    if (!out.name) throw new Error('Please give the product a name')
    if (!out.code) throw new Error('Please give the product a code')
    if (!out.categories.length) throw new Error('Pick at least one display case')
    if (!out.images.length) throw new Error('Add at least one photo')
    return out
  },
  category(d) {
    const slug = str(d.slug, 40)?.toLowerCase().replace(/[^a-z0-9-]/g, '')
    const out = {
      _type: 'category',
      title: str(d.title, 60), slug: { _type: 'slug', current: slug }, short: str(d.short, 20) || str(d.title, 20),
      intro: str(d.intro, 260) || '', wall: str(d.wall, 20) || 'onyx',
      useCloseups: bool(d.useCloseups), hidden: bool(d.hidden), order: num(d.order) ?? 99,
    }
    if (!out.title) throw new Error('Please give the category a name')
    if (!slug) throw new Error('Category needs a web name')
    return out
  },
  siteSettings(d) {
    const wa = str(d.whatsapp, 20)?.replace(/\D/g, '')
    if (!wa || wa.length < 10) throw new Error('WhatsApp number looks too short')
    const out = {
      _type: 'siteSettings', whatsapp: wa,
      instagram: str(d.instagram, 40)?.replace(/^@/, '') || '', tiktok: str(d.tiktok, 40)?.replace(/^@/, '') || '',
      email: str(d.email, 80) || '', phone: str(d.phone, 30) || '',
    }
    for (const f of ['windowLeft', 'windowRight', 'welcomePhoto', 'closingPhoto']) { const a = asset(d[f]); if (a) out[f] = a }
    return out
  },
}

export default async function handler(req, res) {
  if (!method(req, res, 'POST') || !guard(req, res)) return
  const docs = Array.isArray(req.body?.docs) ? req.body.docs : []
  if (!docs.length || docs.length > 60) return bad(res, 'Nothing to save')
  try {
    const out = docs.map((d) => {
      const type = d?._type
      if (!clean[type]) throw new Error('Unknown item')
      const id = type === 'siteSettings' ? 'siteSettings' : String(d._id || '')
      if (type !== 'siteSettings' && (!SAFE_ID.test(id) || !id.startsWith(type + '-'))) throw new Error('Bad id')
      return { _id: id, ...clean[type](d) }
    })
    // product codes must stay unique
    for (const p of out.filter((d) => d._type === 'product')) {
      const clash = await query('*[_type == "product" && code == $code && _id != $id][0].name', { code: p.code, id: p._id })
      if (clash) throw new Error(`The code ${p.code} is already used by "${clash}"`)
    }
    await mutate(out.map((d) => ({ createOrReplace: d })))
    send(res, 200, { ok: true, ids: out.map((d) => d._id) })
  } catch (e) {
    bad(res, e.message)
  }
}
