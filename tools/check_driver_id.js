// ドライバーID（サイトのアドレス #d- の後ろの10文字）の作り方を確かめる。
//   node check_driver_id.js <自分のチャンネルID（UCで始まる）> [drivers.json か public.json の場所]
// 自分のチャンネルIDから、よくある作り方で10文字を作り、データの中にあるものを探す。
// 見つかったら config.json の "driverId" に書く設定を表示する。
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const [ch, file] = process.argv.slice(2);
if (!ch) { console.log('使い方: node check_driver_id.js UCxxxxxxxx [drivers.jsonの場所]'); process.exit(2); }
let dataPath = file;
if (!dataPath) {
  try { const c = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8')); dataPath = path.join(c.sourceDir, 'data', 'drivers.json'); } catch { /* なし */ }
}
const ids = new Set(JSON.parse(fs.readFileSync(dataPath, 'utf8')).map((x) => x.i));
const found = [];
for (const algo of ['sha256', 'sha1', 'md5', 'sha512']) {
  for (const encoding of ['hex', 'base64url']) {
    for (const pre of ['', 'drive:', 'drive-db:', 'yt:']) {
      for (const len of [10]) {
        const h = crypto.createHash(algo).update(pre + ch).digest(encoding).slice(0, len);
        if (ids.has(h)) found.push({ algo, encoding, prefix: pre, length: len, id: h });
      }
    }
  }
}
if (found.length) {
  const f = found[0];
  console.log(`見つかりました。あなたのドライバーIDは ${f.id} です。config.json の driverId をこうしてください:`);
  console.log(JSON.stringify({ driverId: { algo: f.algo, encoding: f.encoding, prefix: f.prefix, length: f.length } }, null, 2));
} else {
  console.log('よくある作り方では一致しませんでした。export_site.js の中で createHash を探し、その行の作り方を config.json の driverId に書いてください。');
  const ex = ['export_site.js', path.join('..', 'export_site.js')].map((f) => path.join(__dirname, f)).find((f) => fs.existsSync(f));
  if (ex) for (const line of fs.readFileSync(ex, 'utf8').split(/\r?\n/)) if (/createHash|digest|slice\(0,\s*10\)/.test(line)) console.log('  ' + line.trim());
}
