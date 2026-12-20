// 好感度の絵（配信フォルダの assets/aff/<キャラ>/*.webp）を、サイトの D1 に送る（2026-12-20）
//   node upload_aff_images.js            … 新しい絵・変わった絵だけ送る
//   node upload_aff_images.js --dry-run  … 送る枚数だけ表示
// 絵は公開リポジトリには入れない。サイトは本人が開放した段階の絵だけを見せる（functions/api/aff-img.js）。
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { loadConfig, readJson, log } = require('./lib_common');

async function req(cfg, method, p, body) {
  const r = await fetch(cfg.siteUrl + p, { method, headers: { authorization: 'Bearer ' + cfg.adminSecret, ...(body ? { 'content-type': 'image/webp' } : {}) }, body });
  const t = await r.text();
  if (!r.ok) throw new Error(`${p} が ${r.status} を返しました: ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}

async function uploadAffImages(cfg, dry) {
  const aff = path.join(cfg.exportCwd, 'assets', 'aff');
  const IDX = readJson(path.join(aff, 'index.json'), {});
  const want = [];
  for (const [c, L] of Object.entries(IDX)) for (const [lv, a] of Object.entries(L)) for (const [n] of a || []) {
    const f = path.join(aff, c, `${c}_lv${String(lv).padStart(2, '0')}_${n}.webp`);
    if (fs.existsSync(f)) want.push({ c, lv: +lv, n: String(n), f });
  }
  const have = await req(cfg, 'GET', '/api/admin/img');
  let sent = 0;
  for (const w of want) {
    const buf = fs.readFileSync(w.f);
    const h = crypto.createHash('sha1').update(buf).digest('base64url');
    if (have[`${w.c}/${w.lv}/${w.n}`] === h) continue;
    if (!dry) await req(cfg, 'POST', `/api/admin/img?c=${w.c}&lv=${w.lv}&n=${encodeURIComponent(w.n)}&h=${h}`, buf);
    sent++;
  }
  log(`好感度の絵: ${dry ? '送る予定' : '送った'} ${sent} 枚（全部で ${want.length} 枚）`);
  return sent;
}

if (require.main === module) uploadAffImages(loadConfig(), process.argv.includes('--dry-run')).catch((e) => { log('好感度の絵の送信に失敗: ' + e.message); process.exitCode = 1; });
module.exports = { uploadAffImages };
