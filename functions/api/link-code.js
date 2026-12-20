// POST /api/link-code：ログインした視聴者に6桁の連携コードを出す（10分で無効・1回きり）
import { CODE_TTL_MS, json, readSession, sameOrigin } from '../_lib/util.js';

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'origin' }, 403);
  const sub = await readSession(request, env);
  if (!sub) return json({ error: 'login required' }, 401);
  const now = Date.now();
  // 期限切れのコードと、この人の前のコードを消す
  await env.DB.batch([
    env.DB.prepare('DELETE FROM link_codes WHERE created_at < ?').bind(now - CODE_TTL_MS),
    env.DB.prepare('DELETE FROM link_codes WHERE google_sub = ?').bind(sub),
  ]);
  for (let tries = 0; tries < 6; tries++) {
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0');
    try {
      await env.DB.prepare('INSERT INTO link_codes (code, google_sub, created_at) VALUES (?, ?, ?)').bind(code, sub, now).run();
      return json({ code, expiresAt: now + CODE_TTL_MS });
    } catch (e) {
      if (!/UNIQUE|constraint/i.test(String(e && e.message))) throw e; // たまたま同じ番号なら作り直す
    }
  }
  return json({ error: 'busy' }, 503);
}
