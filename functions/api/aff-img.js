// GET /api/aff-img?c=reimu&lv=6&n=1：好感度の絵（2026-12-20。12/22から段階ごとに代表の1枚だけ）
// ログインして連携した本人が、そのキャラの好感度でその段階まで開放しているときだけ返す。
import { json, readSession } from '../_lib/util.js';
import { ensureImgTable } from './admin/img.js';
import { AFF_REP } from '../_lib/aff_rep.js';

const TH = [0, 0, 20, 50, 100, 170, 240, 320, 400, 500, 610, 720, 830, 960, 1090, 1230, 1370, 1520, 1670, 1830, 2000];
const lvOf = (p) => { let lv = 1; while (lv < 20 && p >= TH[lv + 1]) lv++; return lv; };

export async function onRequestGet({ request, env }) {
  const u = new URL(request.url);
  const c = u.searchParams.get('c') || '', lv = +u.searchParams.get('lv'), n = u.searchParams.get('n') || '';
  if (!/^[a-z]{2,20}$/.test(c) || !(lv >= 1 && lv <= 20) || !/^[0-9a-z]{1,8}$/.test(n)) return json({ error: 'bad request' }, 400);
  const sub = await readSession(request, env);
  if (!sub) return json({ error: 'login' }, 401);
  const link = await env.DB.prepare('SELECT driver_id FROM links WHERE google_sub = ?').bind(sub).first();
  if (!link) return json({ error: 'not linked' }, 403);
  const row = await env.DB.prepare('SELECT data FROM private_data WHERE driver_id = ?').bind(link.driver_id).first();
  let pts = 0;
  try { pts = (JSON.parse(row.data).a || {})[c] || 0; } catch { pts = 0; }
  // 好感度 Lv1 は誰でも（まだ渡していないキャラも、最初の絵は見られる）
  if (lv > 1 && (!(pts > 0) || lvOf(pts) < lv)) return json({ error: 'locked' }, 403);
  await ensureImgTable(env.DB);
  // 2026-12-22：見せるのは段階ごとに代表の1枚（_lib/aff_rep.js。となりの段階と似ない絵）だけ。ほかの差分は配信でのお楽しみ
  const ns = await env.DB.prepare('SELECT n FROM aff_img WHERE c = ?1 AND lv = ?2').bind(c, lv).all();
  const have = (ns.results || []).map((x) => String(x.n)).sort((x, y) => (+x || 0) - (+y || 0) || x.localeCompare(y));
  const pick = AFF_REP[c] && AFF_REP[c][lv];
  const rep = pick && have.includes(String(pick)) ? String(pick) : have[0];
  if (rep !== n) return json({ error: 'not found' }, 404);
  const img = await env.DB.prepare('SELECT data FROM aff_img WHERE c = ?1 AND lv = ?2 AND n = ?3').bind(c, lv, n).first();
  if (!img) return json({ error: 'not found' }, 404);
  const d = img.data;
  const body = d instanceof ArrayBuffer ? d : ArrayBuffer.isView(d) ? d : Uint8Array.from(d);
  return new Response(body, { headers: { 'content-type': 'image/webp', 'cache-control': 'private, max-age=86400', 'x-content-type-options': 'nosniff' } });
}
