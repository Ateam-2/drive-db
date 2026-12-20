// 今週の「注目」の材料を、配信のデータから作る（配信のファイルは読むだけ）
// ・ガチャを引いた回数／好感度を上げた量：週のはじめ（月曜0時）の自動バックアップとの差
// ・コメント／コマンドの数：data/logs/コメント_YYYY-MM-DD.txt を名前で数える
// 出すのは「数」だけ。コメントの中身は出さない
'use strict';
const fs = require('fs');
const path = require('path');
const { STATE, readJson, writeJson } = require('./lib_common');

// 好感度は r.aff.p に { キャラ: 点 } で入っている
const affBy = (r) => Object.fromEntries(Object.entries((r && r.aff && r.aff.p) || {}).map(([c, p]) => [c, +p || 0]));

// 週のはじめの値（なくなる前に tools/state に写しておく）
function baseOf(dir, week, dry) {
  const cache = path.join(STATE, `weekbase-${week}.json`);
  const got = readJson(cache, null);
  if (got) return got;
  const f = path.join(dir, 'data', 'backups', 'daily', `state-${week.replace(/-/g, '')}.json`);
  let st;
  try { st = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; }
  const base = {};
  for (const r of st.riders || []) base[r.id] = [r.gachaN || 0, affBy(r)];
  if (!dry) {
    writeJson(cache, base);
    // 古い週の写しは 3 週分だけ残す
    try {
      const old = fs.readdirSync(STATE).filter((x) => /^weekbase-.*\.json$/.test(x)).sort().slice(0, -3);
      for (const x of old) fs.unlinkSync(path.join(STATE, x));
    } catch { /* そのまま */ }
  }
  return base;
}

// 1日分のコメントを名前ごとに数える（終わった日は tools/state/cmtcount に取っておく）
const LINE = /^\[\d\d:\d\d:\d\d\] (?:★|💴\S* )?(.+?)：(.*)$/;
function countDay(dir, day, today, dry) {
  const cdir = path.join(STATE, 'cmtcount'), cf = path.join(cdir, day + '.json');
  if (day < today) { const c = readJson(cf, null); if (c) return c; }
  let txt = '';
  try { txt = fs.readFileSync(path.join(dir, 'data', 'logs', `コメント_${day}.txt`), 'utf8'); } catch { return {}; }
  const out = {};
  for (const ln of txt.split(/\r?\n/)) {
    const m = ln.match(LINE); if (!m) continue;
    const cmd = /^\s*[!！]/.test(m[2]);
    const o = out[m[1]] || (out[m[1]] = [0, 0]);
    o[cmd ? 1 : 0]++;
  }
  if (day < today && !dry) { fs.mkdirSync(cdir, { recursive: true }); writeJson(cf, out); }
  return out;
}

function build({ dir, st, idOf, labelOf, week, today, dry }) {
  const riders = st.riders || [];
  // 部門ごとの上位30人（サイトでは10位まで出し、残りは「30位まで見る」で開く）
  const top = (arr, n = 30) => arr.filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, n);
  const out = { week };

  // ガチャ・好感度
  const base = week ? baseOf(dir, week, dry) : null;
  if (base) {
    const g = [], a = [];
    for (const r of riders) {
      const b = base[r.id] || [0, {}];   // 週の途中から来た人は 0 から
      g.push([idOf(r.id), (r.gachaN || 0) - b[0]]);
      let best = '', bestN = 0, sum = 0;
      for (const [c, p] of Object.entries(affBy(r))) { const d = p - (b[1][c] || 0); sum += Math.max(0, d); if (d > bestN) { bestN = d; best = c; } }
      a.push([idOf(r.id), sum, best]);
    }
    out.g = top(g); out.a = top(a);
  }

  // コメント・コマンド（同じ名前の人が2人以上いるときは数えない）
  if (week && today) {
    const byName = new Map();
    const add = (n, r) => { if (!n) return; if (!byName.has(n)) byName.set(n, new Set()); byName.get(n).add(r); };
    for (const r of riders) { add(r.name, r); add(r.nick, r); add(labelOf(r), r); }
    const cnt = new Map();
    for (let t = Date.parse(week + 'T00:00:00Z'); ; t += 86400e3) {
      const day = new Date(t).toISOString().slice(0, 10);
      if (day > today) break;
      for (const [n, [c, k]] of Object.entries(countDay(dir, day, today, dry))) {
        const s = byName.get(n); if (!s || s.size !== 1) continue;
        const r = [...s][0], o = cnt.get(r) || [0, 0];
        o[0] += c; o[1] += k; cnt.set(r, o);
      }
    }
    out.c = top([...cnt].map(([r, o]) => [idOf(r.id), o[0]]));
    out.k = top([...cnt].map(([r, o]) => [idOf(r.id), o[1]]));
  }
  return out;
}

module.exports = { build };
