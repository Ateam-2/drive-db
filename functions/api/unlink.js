// POST /api/unlink：自分の連携を消す（本人用データそのものは配信側の !データ削除 で消える）
import { json, readSession, sameOrigin } from '../_lib/util.js';

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'origin' }, 403);
  const sub = await readSession(request, env);
  if (!sub) return json({ error: 'login required' }, 401);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM links WHERE google_sub = ?').bind(sub),
    env.DB.prepare('DELETE FROM link_codes WHERE google_sub = ?').bind(sub),
  ]);
  return json({ ok: true });
}
