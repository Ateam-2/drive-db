// POST /api/admin/sync（配信用ノートPCだけ）：変わった人の本人用データをまとめて書く
// 送るもの: { "upsert": [ { "i": "9d0c89f7de", "d": { ...本人用の項目 } } ], "delete": [ "ドライバーID", ... ] }
// 1回に送れるのは合わせて500人分まで（書き出しスクリプトが小分けにして送る）
import { DRIVER_ID, isAdmin, json, readJson } from '../../_lib/util.js';

const MAX = 500;

export async function onRequestPost({ request, env }) {
  if (!(await isAdmin(request, env))) return json({ error: 'forbidden' }, 403);
  let b;
  try { b = await readJson(request, 3_000_000); } catch { return json({ error: 'bad request' }, 400); }
  const up = Array.isArray(b.upsert) ? b.upsert : [];
  const del = Array.isArray(b.delete) ? b.delete : [];
  if (up.length + del.length > MAX) return json({ error: `too many (max ${MAX})` }, 413);
  const now = Date.now();
  const st = [];
  for (const r of up) {
    if (!r || !DRIVER_ID.test(String(r.i)) || !r.d || typeof r.d !== 'object') return json({ error: 'bad record', i: r && r.i }, 400);
    st.push(env.DB.prepare(
      'INSERT INTO private_data (driver_id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(driver_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at'
    ).bind(String(r.i), JSON.stringify(r.d), now));
  }
  for (const id of del) {
    if (!DRIVER_ID.test(String(id))) return json({ error: 'bad id', i: id }, 400);
    st.push(env.DB.prepare('DELETE FROM private_data WHERE driver_id = ?').bind(String(id)));
    st.push(env.DB.prepare('DELETE FROM links WHERE driver_id = ?').bind(String(id)));
  }
  if (st.length) await env.DB.batch(st);
  return json({ ok: true, upserted: up.length, deleted: del.length, at: now });
}
