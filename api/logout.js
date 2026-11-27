import { method, send, endSession } from '../server/lib.js'

export default function handler(req, res) {
  if (!method(req, res, 'POST')) return
  endSession(res)
  send(res, 200, { ok: true })
}
