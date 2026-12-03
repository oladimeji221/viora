// ─────────────────────────────────────────────────────────────
//  Import a batch of new photos as products (Cloudinary + Sanity)
//
//    node scripts/import-batch.mjs <photo-folder> <spec.json> [--dry-run]
//
//  The spec refers to photos by file name. Exact duplicate files in the
//  folder (same bytes, different name) are treated as one photo.
//  Safe to re-run: products that already exist are not overwritten, photos
//  already on Cloudinary/on a product are not added twice.
// ─────────────────────────────────────────────────────────────
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { v2 as cloudinary } from 'cloudinary'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
try { process.loadEnvFile(path.join(ROOT, '.env')) } catch { /* no .env */ }
const [dir, specFile] = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const DRY = process.argv.includes('--dry-run')
if (!dir || !specFile) { console.error('usage: node scripts/import-batch.mjs <folder> <spec.json> [--dry-run]'); process.exit(1) }

const { SANITY_PROJECT_ID = '6egp4zqy', SANITY_DATASET = 'production', SANITY_WRITE_TOKEN, CLOUDINARY_URL } = process.env
if (!DRY && (!SANITY_WRITE_TOKEN || !CLOUDINARY_URL)) { console.error('Need SANITY_WRITE_TOKEN and CLOUDINARY_URL in .env'); process.exit(1) }
if (CLOUDINARY_URL) {
  const u = new URL(CLOUDINARY_URL)
  cloudinary.config({ cloud_name: u.hostname, api_key: decodeURIComponent(u.username), api_secret: decodeURIComponent(u.password), secure: true })
}
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'))

// ── photos in the folder; exact duplicates collapse onto the first name ──
const byHash = new Map()
const photos = fs.readdirSync(dir).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort().filter((f) => {
  const h = crypto.createHash('md5').update(fs.readFileSync(path.join(dir, f))).digest('hex')
  if (byHash.has(h)) return false
  byHash.set(h, f); return true
})

// ── every photo must be used exactly once (or skipped on purpose) ──
const uses = new Map()
const note = (i, who) => uses.set(i, [...(uses.get(i) || []), who])
spec.skip.forEach((i) => note(i, 'skip'))
spec.addToExisting.forEach((a) => a.photos.forEach((i) => note(i, a.code)))
spec.products.forEach((p) => p.photos.forEach((i) => note(i, p.code)))
const problems = []
photos.forEach((f) => { const u = uses.get(f) || []; if (u.length !== 1) problems.push(`${f} used ${u.length}x ${u.join(',')}`) })
for (const f of uses.keys()) if (!photos.includes(f)) problems.push(`${f} is not in the folder (or is a duplicate of another file)`)
const codes = spec.products.map((p) => p.code)
codes.filter((c, i) => codes.indexOf(c) !== i).forEach((c) => problems.push(`duplicate code ${c}`))
console.log(`${photos.length} photos · ${spec.products.length} new products · ${spec.addToExisting.length} existing products get photos · ${spec.skip.length} skipped`)
if (problems.length) { console.error('Problems:\n  ' + problems.join('\n  ')); process.exit(1) }

// ── Sanity helpers ──
const api = `https://${SANITY_PROJECT_ID}.api.sanity.io/v2024-10-01/data`
const headers = { Authorization: `Bearer ${SANITY_WRITE_TOKEN}`, 'Content-Type': 'application/json' }
const query = async (q, params = {}) => {
  const u = new URLSearchParams({ query: q }); for (const [k, v] of Object.entries(params)) u.set('$' + k, JSON.stringify(v))
  const r = await fetch(`${api}/query/${SANITY_DATASET}?${u}`, { headers }); return (await r.json()).result
}
const mutate = async (mutations) => {
  const r = await fetch(`${api}/mutate/${SANITY_DATASET}?visibility=sync`, { method: 'POST', headers, body: JSON.stringify({ mutations }) })
  if (!r.ok) throw new Error(`Sanity ${r.status}: ${await r.text()}`)
}

const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const key = () => crypto.randomBytes(5).toString('hex')
async function upload(file, name) {
  const public_id = name
  if (DRY) return { _type: 'cloudinary.asset', _key: key(), public_id: `viora/products/${public_id}` }
  const r = await cloudinary.uploader.upload(path.join(dir, file), {
    folder: 'viora/products', public_id, overwrite: false, unique_filename: false, resource_type: 'image',
  })
  return {
    _type: 'cloudinary.asset', _key: key(), public_id: r.public_id, resource_type: r.resource_type, type: r.type,
    format: r.format, version: r.version, url: r.url, secure_url: r.secure_url, width: r.width, height: r.height,
    bytes: r.bytes, created_at: r.created_at,
  }
}

// ── 1. new category (and make room for it in the order) ──
const cats = DRY ? [] : await query('*[_type == "category"]{_id, "slug": slug.current, order}')
const catId = (s) => `category-${s}`
if (spec.newCategory && !cats.some((c) => c._id === spec.newCategory._id)) {
  const n = spec.newCategory
  const shift = cats.filter((c) => (c.order ?? 0) >= n.order).map((c) => ({ patch: { id: c._id, inc: { order: 1 } } }))
  console.log(`+ category "${n.title}" at position ${n.order} (${shift.length} cases move down one)`)
  if (!DRY) await mutate([...shift, { createIfNotExists: {
    _id: n._id, _type: 'category', title: n.title, slug: { _type: 'slug', current: n.slug }, short: n.short,
    intro: n.intro, wall: n.wall, useCloseups: false, hidden: false, order: n.order,
  } }])
}

// ── 2. new products ──
const existing = new Set(DRY ? [] : await query('*[_type == "product"].code'))
let done = 0, uploaded = 0
const startOrder = 100
for (const [n, p] of spec.products.entries()) {
  if (existing.has(p.code)) { console.log(`= ${p.code} already exists, skipped`); continue }
  const base = slug(p.name)
  const images = []
  for (const [j, i] of p.photos.entries()) { images.push(await upload(i, `${base}-${j + 1}`)); uploaded++ }
  const doc = {
    _id: `product-${p.code.toLowerCase()}`, _type: 'product', name: p.name, code: p.code,
    ...(p.price != null ? { price: p.price } : {}), description: p.description, includes: p.includes,
    categories: p.cases.map((c) => ({ _type: 'reference', _ref: catId(c), _key: key() })),
    images, sold: false, hidden: false, order: startOrder + n,
  }
  if (!DRY) await mutate([{ createIfNotExists: doc }])
  done++
  process.stdout.write(`\r  products ${done}/${spec.products.length} · photos uploaded ${uploaded}   `)
}
console.log()

// ── 3. extra photos for products already in the shop ──
for (const a of spec.addToExisting) {
  const prod = DRY ? { _id: '?', name: a.code, ids: [] } : await query('*[_type == "product" && code == $code][0]{_id, name, "ids": images[].public_id}', { code: a.code })
  if (!prod) { console.log(`! ${a.code} not found, skipped`); continue }
  const add = []
  for (const [j, i] of a.photos.entries()) {
    const asset = await upload(i, `${slug(prod.name)}-extra-${j + 1}`)
    if (!prod.ids?.includes(asset.public_id)) add.push(asset)
  }
  if (add.length && !DRY) await mutate([{ patch: { id: prod._id, insert: { after: 'images[-1]', items: add } } }])
  console.log(`+ ${add.length} photo(s) added to ${prod.name} (${a.code})`)
}
console.log(DRY ? 'Dry run: nothing uploaded or saved.' : '✓ Done.')
