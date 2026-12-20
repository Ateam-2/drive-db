// POST /api/logout：ログイン情報（Cookie）を消す
import { clearCookie, json, sameOrigin } from '../_lib/util.js';

export async function onRequestPost({ request }) {
  if (!sameOrigin(request)) return json({ error: 'origin' }, 403);
  return json({ ok: true }, 200, { 'set-cookie': clearCookie() });
}
