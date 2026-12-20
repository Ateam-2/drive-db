// POST /api/admin/delete（配信用ノートPCだけ）：!データ削除 の人の本人用データと連携を消す
// 送るもの: { "driverId": "9d0c89f7de" }
import { DRIVER_ID, isAdmin, json, readJson } from '../../_lib/util.js';

export async function onRequestPost({ request, env }) {
  if (!(await isAdmin(request, env))) return json({ error: 'forbidden' }, 403);
  let b;
  try { b = await readJson(request, 10_000); } catch { return json({ error: 'bad request' }, 400); }
  const id = String(b.driverId || '');
  if (!DRIVER_ID.test(id)) return json({ ok: false, reason: 'format' });
  const [d, l] = await env.DB.batch([
    env.DB.prepare('DELETE FROM private_data WHERE driver_id = ?').bind(id),
    env.DB.prepare('DELETE FROM links WHERE driver_id = ?').bind(id),
  ]);
  return json({ ok: true, data: d.meta.changes, links: l.meta.changes });
}
