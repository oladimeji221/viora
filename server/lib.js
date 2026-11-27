// Shared helpers for the /api functions (Vercel serverless, Node).
// Secrets live only in environment variables — never sent to the browser.
import crypto from 'node:crypto'

// values pasted into a dashboard sometimes pick up spaces, line breaks or quotes — ignore those
const tidy = (v) => (typeof v === 'string' ? v.trim().replace(/^["'`]+|["'`]+$/g, '').trim() : v)
const env = (k, d) => tidy(process.env[k]) || d
export const PROJECT = () => env('SANITY_PROJECT_ID', '6egp4zqy')
export const DATASET = () => env('SANITY_DATASET', 'production')
const API_VERSION = 'v2024-10-01'

// ── tiny response helpers (work on Vercel and in the local dev shim) ──
export const send = (res, status, body) => {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}
export const bad = (res, msg, status = 400) => send(res, status, { error: msg })

export function method(req, res, m) {
  if (req.method !== m) { bad(res, 'Method not allowed', 405); return false }
  if (m === 'POST' && !String(req.headers['content-type'] || '').includes('application/json')) {
    bad(res, 'Expected JSON', 415); return false
  }
  return true
}

// ── session cookie: "<expiry>.<hmac>" signed with SESSION_SECRET ──
const COOKIE = 'viora_admin'
const DAYS = 30
const sign = (v) => crypto.createHmac('sha256', env('SESSION_SECRET', '')).update(v).digest('base64url')

export function startSession(res) {
  const exp = String(Date.now() + DAYS * 864e5)
  const secure = process.env.NODE_ENV === 'development' ? '' : '; Secure'
  res.setHeader('Set-Cookie', `${COOKIE}=${exp}.${sign(exp)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${DAYS * 86400}${secure}`)
}
export function endSession(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`)
}
export function isAuthed(req) {
  if (!env('SESSION_SECRET')) return false
  const raw = String(req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith(COOKIE + '='))
  if (!raw) return false
  const [exp, mac] = raw.slice(COOKIE.length + 1).split('.')
  if (!exp || !mac || Number(exp) < Date.now()) return false
  const good = sign(exp)
  return mac.length === good.length && crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(good))
}
export function guard(req, res) {
  if (isAuthed(req)) return true
  bad(res, 'Please log in again', 401)
  return false
}

export function passwordOk(given) {
  const real = env('ADMIN_PASSWORD', '')
  if (!real || typeof given !== 'string') return false
  const a = crypto.createHash('sha256').update(given.trim()).digest()
  const b = crypto.createHash('sha256').update(real).digest()
  return crypto.timingSafeEqual(a, b)
}

// simple per-instance brute-force brake on the login endpoint
const tries = new Map()
export function tooManyTries(ip) {
  const now = Date.now()
  const t = (tries.get(ip) || []).filter((x) => now - x < 15 * 60e3)
  tries.set(ip, t)
  return t.length >= 8
}
export const noteFailure = (ip) => tries.set(ip, [...(tries.get(ip) || []), Date.now()])

// ── Sanity (server-side, with the write token) ──
async function sanity(path, init = {}) {
  const token = env('SANITY_WRITE_TOKEN')
  if (!token) throw new Error('SANITY_WRITE_TOKEN is not set')
  const go = () => fetch(`https://${PROJECT()}.api.sanity.io/${API_VERSION}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
  })
  // retry once on a network blip (not on Sanity errors)
  const r = await go().catch(() => new Promise((ok) => setTimeout(ok, 600)).then(go))
  const body = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(body?.error?.description || body?.message || `Sanity error ${r.status}`)
  return body
}
export const query = (q, params = {}) => {
  const p = new URLSearchParams({ query: q, perspective: 'published' })
  for (const [k, v] of Object.entries(params)) p.set('$' + k, JSON.stringify(v))
  return sanity(`/data/query/${DATASET()}?${p}`).then((b) => b.result)
}
export const mutate = (mutations) =>
  sanity(`/data/mutate/${DATASET()}?returnIds=true&visibility=sync`, { method: 'POST', body: JSON.stringify({ mutations }) })

// ── Cloudinary (signed direct uploads from the browser) ──
export function cloudinary() {
  const url = env('CLOUDINARY_URL')
  if (!url) throw new Error('CLOUDINARY_URL is not set')
  const u = new URL(url)
  return { cloudName: u.hostname, apiKey: decodeURIComponent(u.username), apiSecret: decodeURIComponent(u.password) }
}
export function signUpload(params) {
  const { apiSecret } = cloudinary()
  const str = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join('&')
  return crypto.createHash('sha1').update(str + apiSecret).digest('hex')
}
