// /api/visit：訪問者数（2026-12-20）
//   POST … その日はじめての訪問なら1人数えて、合計と今日の人数を返す（このサイトのページからだけ）
//   GET  … 数えずに、合計と今日の人数を返す
// Cookie（dd_v）には日付だけを入れる。個人を見分ける情報は保存しない。D1 には日ごとの人数だけ。
import { json, sameOrigin } from '../_lib/util.js';

const COOKIE = 'dd_v';
let ready = false;
const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // 日本の日付

async function ensure(db) {
  if (ready) return;
  await db.prepare('CREATE TABLE IF NOT EXISTS visits (day TEXT PRIMARY KEY, n INTEGER NOT NULL) WITHOUT ROWID').run();
  ready = true;
}
async function counts(db, day) {
  const r = await db.prepare('SELECT COALESCE(SUM(n), 0) AS total, COALESCE(SUM(CASE WHEN day = ?1 THEN n END), 0) AS today FROM visits').bind(day).first();
  return { total: r ? r.total : 0, today: r ? r.today : 0 };
}

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ ok: false });
  await ensure(env.DB);
  return json({ ok: true, ...(await counts(env.DB, today())) });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false });
  if (!sameOrigin(request)) return json({ ok: false }, 403);
  await ensure(env.DB);
  const day = today();
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)dd_v=(\d{4}-\d{2}-\d{2})/);
  const headers = {};
  if (!m || m[1] !== day) {
    await env.DB.prepare('INSERT INTO visits (day, n) VALUES (?1, 1) ON CONFLICT(day) DO UPDATE SET n = n + 1').bind(day).run();
    headers['set-cookie'] = `${COOKIE}=${day}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${2 * 86400}`;
  }
  return json({ ok: true, ...(await counts(env.DB, day)) }, 200, headers);
}
