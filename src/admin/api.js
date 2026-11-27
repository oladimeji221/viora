// Browser side of the dashboard: talks only to our own /api functions.
// (The Sanity token and Cloudinary secret never reach the browser.)
import { reactive } from 'vue'

const base = '/api/'

async function call(path, body) {
  const r = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await r.json().catch(() => ({}))
  if (r.status === 401 && path.startsWith('admin/')) state.authed = false
  if (!r.ok) throw new Error(data.error || 'Something went wrong, please try again')
  return data
}

export const state = reactive({
  authed: null, // null = checking
  loading: false,
  products: [],
  categories: [],
  settings: {},
  toast: null,
})

let toastTimer
export function toast(text, kind = 'ok') {
  state.toast = { text, kind }
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (state.toast = null), kind === 'error' ? 5000 : 2600)
}

export async function checkSession() {
  try { state.authed = (await call('session')).authed } catch { state.authed = false }
}
export async function login(password) {
  await call('login', { password })
  state.authed = true
}
export async function logout() {
  await call('logout', {}).catch(() => {})
  state.authed = false
}

// ── data ──
export async function load() {
  state.loading = true
  try {
    const d = await call('admin/data')
    state.products = d.products || []
    state.categories = d.categories || []
    state.settings = d.settings || {}
  } finally {
    state.loading = false
  }
}
export async function save(docs) {
  await call('admin/save', { docs: Array.isArray(docs) ? docs : [docs] })
  await load()
}
export async function remove(id) {
  await call('admin/delete', { id })
  await load()
}

// ── photos → Cloudinary ──
async function shrink(file, max = 2000) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file // HEIC etc: let Cloudinary convert
  const bmp = await createImageBitmap(file).catch(() => null)
  if (!bmp) return file
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  if (scale === 1 && file.size < 1.5e6) return file
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
  return new Promise((res) => c.toBlob((b) => res(b || file), 'image/jpeg', 0.88))
}

export async function uploadPhoto(file) {
  const [sig, small] = await Promise.all([call('admin/sign-upload', {}), shrink(file)])
  const form = new FormData()
  form.append('file', small)
  form.append('api_key', sig.apiKey)
  form.append('timestamp', sig.timestamp)
  form.append('folder', sig.folder)
  form.append('signature', sig.signature)
  const r = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, { method: 'POST', body: form })
  const a = await r.json()
  if (!r.ok) throw new Error(a?.error?.message || 'Photo upload failed')
  return {
    _type: 'cloudinary.asset',
    public_id: a.public_id, resource_type: a.resource_type, type: a.type, format: a.format, version: a.version,
    url: a.url, secure_url: a.secure_url, width: a.width, height: a.height, bytes: a.bytes, created_at: a.created_at,
  }
}

export const thumb = (a, w = 300) =>
  a?.secure_url ? a.secure_url.replace('/upload/', `/upload/c_fill,g_auto,ar_4:5,w_${w},f_auto,q_auto/`) : ''

export const naira = (n) => (n == null || n === '' ? '' : '₦' + Number(n).toLocaleString('en-NG'))
