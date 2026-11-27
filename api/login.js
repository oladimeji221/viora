import { method, send, bad, passwordOk, startSession, tooManyTries, noteFailure } from '../server/lib.js'

export default async function handler(req, res) {
  if (!method(req, res, 'POST')) return
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0]
  if (tooManyTries(ip)) return bad(res, 'Too many attempts. Please wait 15 minutes.', 429)
  if (!process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) return bad(res, 'Dashboard password is not set up yet', 500)
  if (!passwordOk(req.body?.password)) {
    noteFailure(ip)
    await new Promise((r) => setTimeout(r, 800))
    return bad(res, 'That password is not correct', 401)
  }
  startSession(res)
  send(res, 200, { ok: true })
}
