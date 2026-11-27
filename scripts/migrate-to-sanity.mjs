// ─────────────────────────────────────────────────────────────
//  One-time migration: current catalogue → Cloudinary + Sanity
//
//    npm run migrate -- --dry-run    (shows what would happen)
//    npm run migrate                 (does it)
//
//  Needs a .env file (never committed) with:
//    CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
//    SANITY_PROJECT_ID=xxxxxxxx
//    SANITY_DATASET=production
//    SANITY_WRITE_TOKEN=sk...      (sanity.io/manage → API → Tokens → Editor)
//
//  Safe to re-run: photos already on Cloudinary are reused, and documents are
//  replaced by fixed IDs, so nothing is duplicated. NOTE: re-running overwrites
//  edits made in the dashboard to the migrated products/categories.
// ─────────────────────────────────────────────────────────────
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { v2 as cloudinary } from 'cloudinary'
import { cases, products } from '../src/data/products.js'
import { WALLS } from '../src/data/walls.js'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const DRY = process.argv.includes('--dry-run')
try { process.loadEnvFile(path.join(ROOT, '.env')) } catch { /* no .env yet */ }
const { SANITY_PROJECT_ID, SANITY_DATASET = 'production', SANITY_WRITE_TOKEN, CLOUDINARY_URL } = process.env
const FOLDER = 'viora/products'
if (CLOUDINARY_URL) {
  const u = new URL(CLOUDINARY_URL) // cloudinary://key:secret@cloud
  cloudinary.config({ cloud_name: u.hostname, api_key: decodeURIComponent(u.username), api_secret: decodeURIComponent(u.password), secure: true })
}

for (const [k, v] of Object.entries({ CLOUDINARY_URL, SANITY_PROJECT_ID, SANITY_WRITE_TOKEN })) {
  if (!v && !DRY) { console.error(`Missing ${k} in .env`); process.exit(1) }
}

// ── 1. photos → Cloudinary ──────────────────────────────────
const originals = fs.readdirSync(path.join(ROOT, 'images')).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
const fileFor = (id) => originals.find((f) => f.replace(' 2', '').slice(0, 8).toLowerCase() === id)

const usedIds = new Set()
products.forEach((p) => {
  p.images.forEach((i) => usedIds.add(i))
  Object.values(p.detail || {}).forEach((d) => usedIds.add(d.img))
})
const sitePhotos = { windowLeft: '3383cd92', windowRight: '3caf6eaf', welcomePhoto: 'img_9134', closingPhoto: '841b42da' }
Object.values(sitePhotos).forEach((i) => usedIds.add(i))

const assets = {}
let n = 0
for (const id of usedIds) {
  const file = fileFor(id)
  if (!file) { console.warn(`  ! no original photo for ${id}`); continue }
  n++
  if (DRY) { console.log(`  would upload ${file} → ${FOLDER}/${id}`); continue }
  const r = await cloudinary.uploader.upload(path.join(ROOT, 'images', file), {
    folder: FOLDER, public_id: id, overwrite: false, unique_filename: false, resource_type: 'image',
  })
  assets[id] = r
  process.stdout.write(`\r  photos ${n}/${usedIds.size}`)
}
console.log(`\n✓ ${n} photos ${DRY ? 'found' : 'on Cloudinary'}`)

let k = 0
const asset = (id) => {
  const r = assets[id]
  if (!r) return DRY ? { _type: 'cloudinary.asset', _key: `k${k++}`, public_id: `${FOLDER}/${id}` } : null
  return {
    _type: 'cloudinary.asset', _key: `k${k++}`,
    public_id: r.public_id, resource_type: r.resource_type, type: r.type, format: r.format,
    version: r.version, url: r.url, secure_url: r.secure_url, width: r.width, height: r.height,
    bytes: r.bytes, created_at: r.created_at, tags: r.tags || [],
  }
}
const strip = ({ _key, ...a }) => a // single (non-array) asset fields have no _key

// ── 2. documents → Sanity ───────────────────────────────────
const wallFor = (velvet) => Object.entries(WALLS).find(([, w]) => w.velvet === velvet)?.[0] || 'onyx'
const docs = []

cases.forEach((c, i) => docs.push({
  _id: `category-${c.id}`, _type: 'category',
  title: c.title, slug: { _type: 'slug', current: c.id }, short: c.short, intro: c.intro,
  wall: wallFor(c.velvet), useCloseups: c.id === 'earrings', order: i + 1, hidden: false,
}))

products.forEach((p, i) => {
  const close = Object.values(p.detail || {})[0]?.img
  docs.push({
    _id: `product-${p.code.toLowerCase()}`, _type: 'product',
    name: p.name, code: p.code, price: p.price ?? undefined, description: p.description,
    includes: p.includes || [], sold: !!p.sold, hidden: false, order: i + 1,
    categories: p.cases.map((id, j) => ({ _type: 'reference', _ref: `category-${id}`, _key: `c${j}` })),
    images: p.images.map(asset).filter(Boolean),
    ...(close ? { closeup: strip(asset(close)) } : {}),
  })
})

const local = (await import('../src/config.js').catch(() => null))?.store
docs.push({
  _id: 'siteSettings', _type: 'siteSettings',
  whatsapp: process.env.WHATSAPP || local?.whatsapp || '2348000000000',
  instagram: process.env.INSTAGRAM || '',
  ...Object.fromEntries(Object.entries(sitePhotos).map(([f, id]) => [f, strip(asset(id))])),
})

console.log(`✓ ${cases.length} categories, ${products.length} products, shop details`)
if (DRY) { console.log('Dry run, nothing written. Example product:\n', JSON.stringify(docs.find((d) => d._type === 'product'), null, 2)); process.exit(0) }

const res = await fetch(`https://${SANITY_PROJECT_ID}.api.sanity.io/v2024-10-01/data/mutate/${SANITY_DATASET}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${SANITY_WRITE_TOKEN}` },
  body: JSON.stringify({ mutations: docs.map((d) => ({ createOrReplace: d })) }),
})
if (!res.ok) { console.error('Sanity error', res.status, await res.text()); process.exit(1) }
console.log('✓ Saved to Sanity. Open the dashboard to see everything.')
