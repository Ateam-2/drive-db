// 配信フォルダの記録から、サイト用の追加データを作る（2026-12-20）
// 配信フォルダは「読むだけ」。何も書き換えない。
//   ・連続日数：r.dayList から、今も続いている連続日数（sk）と、いちばん長かった連続日数（sb）
//   ・町に着いた日時（本人用）：1周目の通過日 r.v1（＋ data/cache/lap1-days.json）と、イベント記録の到着の時刻
//   ・URレアを持っている人と、引いた日（イベント記録のガチャの行）
//   ・宇宙の旅の歴史：日報の「みんなの合計走行距離」（その日の合計）
//   ・好感度の絵の一覧（assets/aff/index.json）
// イベント記録と日報は配信側で30日たつと消えるので、読んだ分は tools/state に残しておく。
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { STATE, readJson, writeJson } = require('./lib_common');

const LAP_BASE = Date.UTC(2026, 10, 1); // 配信の dayNo と同じ（2026-11-01 から数える日の番号）
const dayOfNo = (n) => new Date(LAP_BASE + n * 864e5).toISOString().slice(0, 10);
const addDay = (day, k) => { const d = new Date(day + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); };

// ---------- 連続日数 ----------
function streaks(r, today) {
  const set = new Set(r.dayList || []);
  let d = set.has(today) ? today : addDay(today, -1), sk = 0;
  while (set.has(d)) { sk++; d = addDay(d, -1); }
  const days = [...set].sort();
  let sb = 0, run = 0, prev = null;
  for (const x of days) { run = prev && addDay(prev, 1) === x ? run + 1 : 1; if (run > sb) sb = run; prev = x; }
  return { sk, sb };
}

// ---------- イベント記録を読む ----------
function rx(tpl) {
  const esc = tpl.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  const names = [];
  const src = esc.replace(/\{(\w+)\}/g, (_, k) => { names.push(k); return k === 'n' || k === 'place' || k === 'item' ? '(.+?)' : '.+?'; });
  return { re: new RegExp('^\\[(\\d\\d:\\d\\d):\\d\\d\\] (?:\\S+ )?' + src + '$'), names };
}
function loadTemplates(dir) {
  const box = { window: {}, module: { exports: {} } };
  box.exports = box.module.exports;
  const src = fs.readFileSync(path.join(dir, 'commentary.js'), 'utf8');
  vm.runInNewContext(src, box);
  const all = [];
  const scan = (o, depth) => {
    if (!o || typeof o !== 'object' || depth > 3) return;
    for (const [k, v] of Object.entries(o)) {
      if ((k === 'arrive' || k === 'first') && v && Array.isArray(v.jp)) for (const t of v.jp) all.push(rx(t));
      else if (v && typeof v === 'object' && !Array.isArray(v)) scan(v, depth + 1);
    }
  };
  scan(box.window, 0); scan(box.module.exports, 0);
  for (const k of Object.keys(box)) if (!['window', 'module', 'exports'].includes(k)) scan(box[k], 0);
  return all;
}
const UR_RE = /^\[(\d\d:\d\d):\d\d\] 🎰 (.+?)さん ガチャ：URレア「(.+?)」/;

// 1日分のイベント記録 → { arr: [[時刻, 名前, 町]], ur: [[時刻, 名前, 飾りの名前]] }
function parseDay(file, tpls) {
  const out = { arr: [], ur: [] };
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    if (line.includes('URレア「')) { const m = line.match(UR_RE); if (m) out.ur.push([m[1], m[2], m[3]]); continue; }
    if (!line.includes('📍') && !line.includes('一番乗り') && !line.includes('たどり着いた')) continue;
    for (const { re, names } of tpls) {
      const m = line.match(re);
      if (!m) continue;
      const g = {}; names.filter((k) => k === 'n' || k === 'place' || k === 'item').forEach((k, i) => { g[k] = m[i + 2]; });
      if (g.n && g.place) out.arr.push([m[1], g.n, g.place]);
      break;
    }
  }
  return out;
}
function readLogs(dir, today) {
  const logDir = path.join(dir, 'data', 'logs');
  const cacheDir = path.join(STATE, 'logcache');
  fs.mkdirSync(cacheDir, { recursive: true });
  const days = new Map();
  let tpls = null;
  const files = fs.existsSync(logDir) ? fs.readdirSync(logDir) : [];
  const seen = new Set();
  for (const f of files) {
    const m = f.match(/^イベント_(\d{4}-\d{2}-\d{2})\.txt$/);
    if (!m) continue;
    const day = m[1], cp = path.join(cacheDir, day + '.json');
    seen.add(day);
    // 2日以上前の分は書き終わっているので、読んだ結果を残して次から使う
    const final = day < addDay(today, -1);
    let v = final ? readJson(cp, null) : null;
    if (!v) {
      tpls = tpls || loadTemplates(dir);
      v = parseDay(path.join(logDir, f), tpls);
      if (final) writeJson(cp, v);
    }
    days.set(day, v);
  }
  // 配信側で消えた日の分は、残しておいた結果から
  for (const f of fs.readdirSync(cacheDir)) {
    const m = f.match(/^(\d{4}-\d{2}-\d{2})\.json$/);
    if (m && !seen.has(m[1])) { const v = readJson(path.join(cacheDir, f), null); if (v) days.set(m[1], v); }
  }
  return days;
}

// ---------- 日報（宇宙の旅の歴史） ----------
function readReports(dir) {
  const p = path.join(STATE, 'space-days.json');
  const got = readJson(p, {});
  const logDir = path.join(dir, 'data', 'logs');
  for (const f of fs.existsSync(logDir) ? fs.readdirSync(logDir) : []) {
    const m = f.match(/^日報_(\d{4}-\d{2}-\d{2})\.txt$/);
    if (!m) continue;
    const t = fs.readFileSync(path.join(logDir, f), 'utf8');
    const km = t.match(/みんなの合計走行距離：([\d,.]+)\s*km/), n = t.match(/走った人：([\d,]+)人/);
    if (km) got[m[1]] = { km: +km[1].replace(/,/g, ''), n: n ? +n[1].replace(/,/g, '') : 0 };
  }
  writeJson(p, got);
  return got;
}

// ---------- まとめて作る ----------
// labelOf: 表示名（ニックネーム→名前）を作る関数。idOf: チャンネルID → ドライバーID
function build({ dir, st, labelOf, idOf, today, gachaItems, totalKm, todayKm }) {
  const out = { byId: new Map(), meta: {}, stops: null };
  const riders = (st.riders || []).filter((r) => r && r.id && r.km > 0 && !r.banned);

  // 名前 → 人（記録の行は、その時の表示名で書かれている）
  const byName = new Map();
  const addName = (n, r) => { if (!n) return; const k = String(n); if (!byName.has(k)) byName.set(k, new Set()); byName.get(k).add(r); };
  for (const r of riders) { addName(labelOf(r), r); addName(r.nick, r); addName(r.name, r); }

  const logs = readLogs(dir, today);

  // 連続日数
  for (const r of riders) out.byId.set(idOf(r.id), { ...streaks(r, today) });

  // 町に着いた日時（1周目）
  const route = readJson(path.join(dir, 'data', 'cache', 'japan-route.json'), null);
  const STOPS = route && route.stops;
  if (Array.isArray(STOPS) && STOPS.length) {
    out.stops = STOPS.map((s) => [s.code, s.name, s.pref || '', Math.round(s.lat * 1000) / 1000, Math.round(s.lon * 1000) / 1000]); // 日本地図用に緯度・経度も
    const lap1 = readJson(path.join(dir, 'data', 'cache', 'lap1-days.json'), {});
    // 日ごと・町ごとに、着いた人の名前と時刻
    const idx = new Map();
    for (const [day, v] of logs) {
      const m = new Map();
      for (const [t, n, place] of v.arr) { const k = place + '\n' + n; if (!m.has(k)) m.set(k, t); }
      idx.set(day, m);
    }
    for (const r of riders) {
      let v1 = Array.isArray(r.v1) ? r.v1.map((x) => x.slice()) : [];
      if (!r.v1m) { const old = lap1[r.id]; if (old && old.length) { const first = v1.length ? v1[0][0] : Infinity; v1 = old.filter((x) => x[0] < first).map((x) => x.slice()).concat(v1); } }
      if (!v1.length) continue;
      const names = [labelOf(r), r.nick, r.name, 'ドライバー' + String(r.id).slice(-4)].filter(Boolean);
      const vt = {};
      const lim = Math.min(r.passed || 0, STOPS.length);
      let j = 0, d = null;
      for (let i = v1[0][0]; i < lim; i++) {
        while (j < v1.length && v1[j][0] <= i) { d = v1[j][1]; j++; }
        if (d == null || STOPS[i].landmark) continue;
        const m = idx.get(dayOfNo(d));
        if (!m) continue;
        for (const n of names) { const t = m.get(STOPS[i].name + '\n' + n); if (t) { vt[i] = t; break; } }
      }
      Object.assign(out.byId.get(idOf(r.id)), { v1, vt, pa: lim });
    }
  }

  // URレア：持っている人と、引いた日
  const urPath = path.join(STATE, 'ur.json');
  const urGot = readJson(urPath, {});
  const urByName = new Map((gachaItems || []).filter((it) => it.rar === 'UR').map((it) => [it.n, it.id]));
  const pulls = [];
  // 前は名前が長かった（「七色の弾幕リング」→「弾幕リング」など）ので、名前を含んでいればその飾り
  const OLD_NAME = { 'ミニ八卦炉と虹のビーム': '八卦炉ビーム' };
  const urOf = (item) => urByName.get(OLD_NAME[item] || item) || [...urByName].find(([n]) => item.includes(n))?.[1];
  for (const [day, v] of logs) for (const [t, n, item] of v.ur) pulls.push([day + ' ' + t, n, urOf(item)]);
  pulls.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const urOwners = {};
  for (const r of riders) {
    for (const [k, c] of Object.entries(r.inv || {})) {
      if (!k.startsWith('ur:') || !(c > 0)) continue;
      const key = r.id + '|' + k;
      if (!urGot[key]) {
        const names = new Set([labelOf(r), r.nick, r.name].filter(Boolean));
        // 同じ名前の人が何人かいるときは、そのURレアを持っている人が1人だけなら、その人
        const hit = pulls.find((p) => p[2] === k && names.has(p[1]) && [...byName.get(p[1])].filter((x) => x.inv && x.inv[k] > 0).length === 1);
        if (hit) urGot[key] = hit[0].slice(0, 10);
      }
      (urOwners[k] = urOwners[k] || []).push([idOf(r.id), urGot[key] || '']);
    }
  }
  for (const L of Object.values(urOwners)) L.sort((a, b) => (a[1] || '9') < (b[1] || '9') ? -1 : 1);
  writeJson(urPath, urGot);
  out.meta.urOwners = urOwners;

  // 宇宙の旅の歴史：日報の「その日の合計」から、各日の終わりの累計を逆算する（今の合計がいちばん確か）
  const rep = readReports(dir);
  const ds = Object.keys(rep).filter((d) => d < today).sort();
  if (ds.length) {
    let cum = totalKm - todayKm;
    const rows = [];
    for (let k = ds.length - 1; k >= 0; k--) { rows.push([ds[k], Math.round(rep[ds[k]].km), Math.round(cum), rep[ds[k]].n]); cum -= rep[ds[k]].km; }
    rows.reverse();
    out.meta.spaceHist = { days: rows, before: Math.max(0, Math.round(cum)), today: [today, Math.round(todayKm), Math.round(totalKm)] };
  }

  // 好感度の絵の一覧（本人だけが、開放した段階の絵を見られる。絵そのものは公開リポジトリに入れない）
  const IDX = readJson(path.join(dir, 'assets', 'aff', 'index.json'), {});
  const affImg = {};
  for (const [c, L] of Object.entries(IDX)) {
    affImg[c] = {};
    for (const [lv, a] of Object.entries(L)) if (Array.isArray(a) && a.length) affImg[c][lv] = a.map((x) => String(x[0]));
  }
  out.meta.affImg = affImg;
  // 段階ごとに見せる代表の1枚（となりの段階と似ないように選んだもの。tools/aff_rep.json）
  out.meta.affRep = readJson(path.join(__dirname, 'aff_rep.json'), {});
  return out;
}

module.exports = { build, streaks };
