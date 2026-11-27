import { method, send, bad, guard, mutate, query } from '../../server/lib.js'

export default async function handler(req, res) {
  if (!method(req, res, 'POST') || !guard(req, res)) return
  const id = String(req.body?.id || '')
  if (!/^(product|category)-[a-zA-Z0-9._-]+$/.test(id)) return bad(res, 'Bad id')
  try {
    if (id.startsWith('category-')) {
      const n = await query('count(*[_type == "product" && references($id)])', { id })
      if (n) return bad(res, `Move or delete the ${n} product${n > 1 ? 's' : ''} in this category first`)
    }
    await mutate([{ delete: { id } }, { delete: { id: 'drafts.' + id } }])
    send(res, 200, { ok: true })
  } catch (e) {
    bad(res, e.message, 502)
  }
}
