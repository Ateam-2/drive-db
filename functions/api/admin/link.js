// POST /api/admin/link（配信用ノートPCだけ）：!連携 のコードとドライバーIDを結びつける
// 送るもの: { "code": "123456", "driverId": "9d0c89f7de" }
import { CODE_TTL_MS, DRIVER_ID, isAdmin, json, readJson } from '../../_lib/util.js';

export async function onRequestPost({ request, env }) {
  if (!(await isAdmin(request, env))) return json({ error: 'forbidden' }, 403);
  let b;
  try { b = await readJson(request, 10_000); } catch { return json({ error: 'bad request' }, 400); }
  const code = String(b.code || '').normalize('NFKC').replace(/\s+/g, '');
  const driverId = String(b.driverId || '');
  if (!/^\d{6}$/.test(code) || !DRIVER_ID.test(driverId)) return json({ ok: false, reason: 'format' });
  const now = Date.now();
  // コードは使った瞬間に消す。あとから同じコードを打っても無効
  const row = await env.DB.prepare('DELETE FROM link_codes WHERE code = ? AND created_at >= ? RETURNING google_sub')
    .bind(code, now - CODE_TTL_MS).first();
  if (!row) return json({ ok: false, reason: 'not_found' });
  await env.DB.prepare(
    'INSERT INTO links (google_sub, driver_id, linked_at) VALUES (?, ?, ?) ON CONFLICT(google_sub) DO UPDATE SET driver_id = excluded.driver_id, linked_at = excluded.linked_at'
  ).bind(row.google_sub, driverId, now).run();
  return json({ ok: true });
}
