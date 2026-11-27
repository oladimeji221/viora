// Gives the browser a short-lived signature to upload ONE photo straight to Cloudinary.
import { method, send, bad, guard, cloudinary, signUpload } from '../../server/lib.js'

export default function handler(req, res) {
  if (!method(req, res, 'POST') || !guard(req, res)) return
  try {
    const { cloudName, apiKey } = cloudinary()
    const params = { folder: 'viora/products', timestamp: Math.floor(Date.now() / 1000) }
    send(res, 200, { cloudName, apiKey, ...params, signature: signUpload(params) })
  } catch (e) {
    bad(res, e.message, 500)
  }
}
