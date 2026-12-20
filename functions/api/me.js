// GET /api/me：ログインした本人の、連携先ドライバーの本人用データだけを返す
import { CODE_TTL_MS, json, readSession } from '../_lib/util.js';

export async function onRequestGet({ request, env }) {
  const sub = await readSession(request, env);
  if (!sub) return json({ login: false });
  const link = await env.DB.prepare('SELECT driver_id, linked_at FROM links WHERE google_sub = ?').bind(sub).first();
  if (!link) {
    const c = await env.DB.prepare('SELECT code, created_at FROM link_codes WHERE google_sub = ? AND created_at >= ?')
      .bind(sub, Date.now() - CODE_TTL_MS).first();
    return json({ login: true, linked: false, code: c ? { code: c.code, expiresAt: c.created_at + CODE_TTL_MS } : null });
  }
  const row = await env.DB.prepare('SELECT data, updated_at FROM private_data WHERE driver_id = ?').bind(link.driver_id).first();
  let data = null;
  try { data = row ? JSON.parse(row.data) : null; } catch { data = null; }
  return json({ login: true, linked: true, driverId: link.driver_id, linkedAt: link.linked_at, data, updatedAt: row ? row.updated_at : null });
}
