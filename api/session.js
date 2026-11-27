import { send, isAuthed } from '../server/lib.js'

export default function handler(req, res) {
  send(res, 200, { authed: isAuthed(req) })
}
