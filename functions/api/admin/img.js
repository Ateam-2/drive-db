// 好感度の絵を D1 に入れる（配信用ノートPCだけ。2026-12-20）
// 絵は公開リポジトリに入れない。本人が開放した段階の絵だけ /api/aff-img で見せる。
//   GET  /api/admin/img            … 入っている絵の一覧 { "reimu/6/2": "ハッシュ", … }
//   POST /api/admin/img?c=reimu&lv=6&n=2&h=ハッシュ  （本文：webp の中身）
import { isAdmin, json } from '../../_lib/util.js';

const MAX = 1_500_000;
let ready = false;
export async function ensureImgTable(db) {
  if (ready) return;
  await db.prepare('CREATE TABLE IF NOT EXISTS aff_img (c TEXT NOT NULL, lv INTEGER NOT NULL, n TEXT NOT NULL, h TEXT NOT NULL, data BLOB NOT NULL, PRIMARY KEY (c, lv, n)) WITHOUT ROWID').run();
  ready = true;
}

export async function onRequestGet({ request, env }) {
  if (!(await isAdmin(request, env))) return json({ error: 'forbidden' }, 403);
  await ensureImgTable(env.DB);
  const { results } = await env.DB.prepare('SELECT c, lv, n, h FROM aff_img').all();
  return json(Object.fromEntries((results || []).map((r) => [`${r.c}/${r.lv}/${r.n}`, r.h])));
}

export async function onRequestPost({ request, env }) {
  if (!(await isAdmin(request, env))) return json({ error: 'forbidden' }, 403);
  const u = new URL(request.url);
  const c = u.searchParams.get('c') || '', lv = +u.searchParams.get('lv'), n = u.searchParams.get('n') || '', h = u.searchParams.get('h') || '';
  if (!/^[a-z]{2,20}$/.test(c) || !(lv >= 1 && lv <= 20) || !/^[0-9a-z]{1,8}$/.test(n) || !/^[A-Za-z0-9_-]{6,64}$/.test(h)) return json({ error: 'bad request' }, 400);
  const buf = await request.arrayBuffer();
  if (!buf.byteLength || buf.byteLength > MAX) return json({ error: 'bad size' }, 413);
  await ensureImgTable(env.DB);
  await env.DB.prepare('INSERT INTO aff_img (c, lv, n, h, data) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(c, lv, n) DO UPDATE SET h = excluded.h, data = excluded.data')
    .bind(c, lv, n, h, buf).run();
  return json({ ok: true });
}
