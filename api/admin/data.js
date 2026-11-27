import { method, send, bad, guard, query } from '../../server/lib.js'

const Q = `{
  "products": *[_type == "product"] | order(coalesce(order, 9999) asc, name asc),
  "categories": *[_type == "category"] | order(order asc),
  "settings": *[_id == "siteSettings"][0]
}`

export default async function handler(req, res) {
  if (!method(req, res, 'GET') || !guard(req, res)) return
  try { send(res, 200, await query(Q)) } catch (e) { bad(res, e.message, 502) }
}
