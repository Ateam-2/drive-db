// 書き出しスクリプト（公開用と本人用に分ける版）
//
//   node export_split.js --private   … 本人用データを、前回から変わった人の分だけ Cloudflare（D1）に送る（30分ごと）
//   node export_split.js --public    … 公開用の public.json と meta.json を GitHub に送る（3時間ごと）
//   node export_split.js --private --full   … 全員分を送り直す（最初の1回や、D1を作り直したとき）
//   node export_split.js --public --dry-run … 書き出すだけで、送らない（確かめるとき）
//
// 入力は、今までの書き出しスクリプト（export_site.js）が作る data/drivers.json と data/meta.json。
// config.json の exportCommand でそれを先に動かす。全員分の drivers.json は公開リポジトリに入れない。
'use strict';
const fs = require('fs');
const path = require('path');
const { execSync, execFileSync } = require('child_process');
const { STATE, loadConfig, readJson, writeJson, log, api, hashOf, driverIdOf } = require('./lib_common');

const args = new Set(process.argv.slice(2));
const MODE_PRIVATE = args.has('--private');
const MODE_PUBLIC = args.has('--public');
const FULL = args.has('--full');
const DRY = args.has('--dry-run');
const CHARS = ['reimu', 'marisa', 'sakuya', 'remilia', 'youmu', 'cirno', 'flandre'];
// 2026-12-20：v1（1周目の町ごとの通過日）・vt（着いた時刻）を本人用に足した
const PRIVATE_KEYS = ['it', 'a', 'gv', 'inv', 'eq', 's', 'b', 'bt', 'g', 'n1', 'p', 'v1', 'vt', 'pa'];
// 2026-12-20：一番乗り（f）は公開しない。助手席のキャラ（st）と顔の絵（sf）を足した
// 2026-12-20：つけている飾り（eq。配信の画面に出ているもの）・連続日数（sk 今続いている／sb いちばん長い）も公開
const PUBLIC_KEYS = ['i', 'n', 'c', 'km', 't', 'w', 'm', 'xp', 'rh', 'car', 'd', 'st', 'sf', 'eq', 'sk', 'sb', 'ps', 'rn', 'ac'];
const LIB_FILES = ['gacha.js', 'gacha_art.js', 'gacha_winter.js', 'ranks.js', 'items_japan.js', 'item_icons.js'];
const CHUNK = 200;

function countBits(b64) {
  let n = 0;
  for (const v of Buffer.from(b64 || '', 'base64')) { let x = v; while (x) { n += x & 1; x >>= 1; } }
  return n;
}
const sumAff = (a) => Object.values(a || {}).reduce((s, v) => s + (+v || 0), 0);

// ---------- 分ける ----------
function split(drivers, meta, cfg, ex) {
  const pub = [], priv = new Map();
  const topN = cfg.affTop || 30;
  // キャラごとの好感度の順位（本人用に自分の順位を入れる）
  const affRank = {};
  const affTop = {};
  // 配信から読めたら、配信の全部のキャラ（早苗・諏訪子・天子・神綺も）で数える
  const chars = ex ? Object.keys(ex.names) : CHARS;
  if (ex) for (const x of drivers) { const e = x && ex.byId.get(x.i); if (e) Object.assign(x, e); } // 車・助手席・全キャラの好感度
  for (const c of chars) {
    const L = drivers.filter((x) => x.a && x.a[c] > 0).sort((p, q) => q.a[c] - p.a[c]);
    affRank[c] = new Map();
    L.forEach((x, k) => affRank[c].set(x.i, k + 1));
    affTop[c] = L.slice(0, topN).map((x) => [x.i, x.a[c]]);
  }
  for (const x of drivers) {
    if (!x || !x.i) continue;
    const p = {};
    for (const k of PUBLIC_KEYS) if (x[k] !== undefined) p[k] = x[k];
    p.ic = countBits(x.it);
    p.ga = sumAff(x.a);
    pub.push(p);
    const q = {};
    for (const k of PRIVATE_KEYS) if (x[k] !== undefined) q[k] = x[k];
    const ar = {};
    for (const c of chars) if (affRank[c].has(x.i)) ar[c] = affRank[c].get(x.i);
    q.ar = ar;
    priv.set(x.i, q);
  }
  const m = { ...meta };
  delete m.firsts; // 町ごとの一番乗りは載せない
  m.affTop = affTop;
  m.affTopN = topN;
  if (ex) {
    m.otomo = { ...(meta.otomo || {}), ...ex.otomo };
    Object.assign(m, ex.more || {}); // URレアを持っている人・宇宙の旅の歴史・好感度の絵の一覧
    m.seatNames = Object.fromEntries(Object.entries(ex.names).map(([k, v]) => [k, v.n]));
    // キャラの称号：配信の data/lines/<キャラ>.json から、全部のキャラの分
    const old = new Map((meta.chars || []).map((c) => [c.k, c]));
    m.chars = chars.map((k) => ex.chars.get(k) || old.get(k) || { k, full: ex.names[k].full, titles: [] });
  }
  const mem = readMembers(cfg, new Set(pub.map((x) => x.i)));
  if (mem) m.members = mem;
  return { pub, priv, meta: m };
}

// ---------- メンバー（手で置く） ----------
// YouTube Studio から書き出したメンバー一覧の CSV を C:\drive-db\members に置くと、いちばん新しいものを使う
// 公開するのは名前とドライバーIDだけ（チャンネルURL・料金・期間は出さない）。CSV は .gitignore で公開しない
function readMembers(cfg, have) {
  const dir = path.join(__dirname, '..', 'members');
  let files = [];
  try { files = fs.readdirSync(dir).filter((f) => /\.csv$/i.test(f)).map((f) => ({ f, t: fs.statSync(path.join(dir, f)).mtimeMs })).sort((a, b) => b.t - a.t); } catch { return null; }
  if (!files.length) return null;
  const rows = parseCsv(fs.readFileSync(path.join(dir, files[0].f), 'utf8').replace(/^\uFEFF/, ''));
  const head = rows.shift() || [];
  const cN = head.indexOf('メンバー'), cU = head.indexOf('プロフィールのリンク'), cM = head.indexOf('メンバーとしての合計期間（月）');
  if (cN < 0 || cU < 0) { log('メンバーの CSV の形が違うので読みませんでした: ' + files[0].f); return null; }
  const out = [];
  for (const r of rows) {
    const name = (r[cN] || '').trim(), ch = ((r[cU] || '').match(/channel\/(UC[\w-]+)/) || [])[1];
    if (!name && !ch) continue;
    const id = ch ? idOfCh(cfg, ch) : '';
    out.push([have.has(id) ? id : '', name, +r[cM] || 0]);
  }
  out.sort((a, b) => b[2] - a[2]);
  log(`メンバー: ${out.length} 人（ドライバーとして見つかった人 ${out.filter((x) => x[0]).length} 人）`);
  return out.map(([i, n]) => (i ? [i] : ['', n]));
}
function parseCsv(t) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some((x) => x !== '')) rows.push(row); row = []; }
    else cur += c;
  }
  row.push(cur); if (row.some((x) => x !== '')) rows.push(row);
  return rows;
}

// ---------- 配信プログラムから、車の絵と助手席のキャラを読む（2026-12-20） ----------
// 配信フォルダ（config の exportCwd）の app.js・data/save/state.json・assets/aff を「読むだけ」。何も書き換えない。
//   ・車：配信の画面と同じ車（スパチャの車があればそれ）。絵の部品は app.js から public/lib/car.js に写す
//   ・助手席：r.aff.seat のキャラと、配信の画面と同じ顔の絵（assets/aff/face）
// スパチャの金額と車の対応（SC_CARS の min）はサイトに出さない。
const idOfCh = (cfg, ch) => driverIdOf(cfg, ch);
function sliceBetween(src, start, end) {
  const a = src.indexOf(start);
  if (a < 0) throw new Error('app.js に見つかりません: ' + start);
  const b = src.indexOf(end, a + start.length);
  if (b < 0) throw new Error('app.js に見つかりません: ' + end);
  return src.slice(a, b);
}
// 2027-01-02：曲の一覧。[{ t: 曲名, g: 作品, c: [キャラの名前] }]。作品は「【紅魔郷】…」の【】の中
function songList(cfg) {
  const dir = cfg.exportCwd; if (!dir) return [];
  const vm = require('vm'), box = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(dir, 'music', 'playlist.js'), 'utf8'), box);
  try { vm.runInNewContext(fs.readFileSync(path.join(dir, 'character', 'character.js'), 'utf8'), box); } catch (e) { /* キャラなしでも出す */ }
  const PL = box.window.PLAYLIST || [], CH = box.window.CHARACTER || {}, cast = new Map((CH.cast || []).map((c) => [c.key, c.name]));
  const seen = new Set(), out = [];
  for (const x of PL) {
    const t = String(x.title || x.file || '').replace(/\.(wav|mp3|m4a|ogg|flac|mp4|webm)$/i, '').trim(); if (!t || seen.has(t)) continue; seen.add(t);
    const g = (t.match(/^【([^】]+)】/) || [])[1] || '';
    const k = Object.keys(CH.songs || {}).find((w) => w && t.includes(w));
    const c = k ? [].concat(CH.songs[k]).map((y) => cast.get(y)).filter(Boolean) : [];
    out.push({ t, g, c });
  }
  return out;
}
function streamExtras(cfg) {
  const dir = cfg.exportCwd;
  if (!dir) throw new Error('config.json の exportCwd（配信フォルダ）がありません');
  const app = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');
  // 車の一覧と絵（純粋な関数だけを切り出す）
  const free = sliceBetween(app, 'const FREE_CARS = [', '];') + '];';
  const scFull = sliceBetween(app, 'const SC_CARS = [', '];') + '];';
  const draw = sliceBetween(app, 'function carSVG(car, color, scale) {', '\nconst level =');
  const vm = require('vm');
  const box = {};
  vm.runInNewContext(`${free}\n${scFull}\nthis.FREE_CARS = FREE_CARS; this.SC_CARS = SC_CARS;`, box);
  const FREE = box.FREE_CARS, SC = box.SC_CARS;
  if (!Array.isArray(FREE) || FREE.length < 5 || !Array.isArray(SC)) throw new Error('app.js の車の一覧が読めませんでした');
  // サイト用：min（スパチャの金額）を取り除いた一覧
  const scPub = SC.map(({ min, ...c }) => c);
  const carJs = `// 車の絵（配信の app.js から export_split.js が自動で写したもの。手で直さないでください）
(function () {
'use strict';
const FREE_CARS = ${JSON.stringify(FREE)};
const SC_CARS = ${JSON.stringify(scPub)};
${draw.trim()}
const ALL = new Map([...FREE_CARS, ...SC_CARS].map((c) => [c.kind, c]));
const level = (xp) => Math.floor(Math.sqrt((+xp || 0) / 60)) + 1;
// 公開データの car（車の種類）と xp（レベル＝旅の装備）から、配信と同じ車を作る
function carFor(kind, xp) { const base = ALL.get(kind) || FREE_CARS[0], lv = level(xp); return { ...base, gear: lv >= 20 ? 2 : lv >= 10 ? 1 : 0 }; }
window.CARSIM = { FREE_CARS, SC_CARS, carSVG, carFor, byKind: (k) => ALL.get(k) || null };
})();
`;
  // 写した絵が動くか、ここで1台ずつ描いて確かめる（だめなら今の car.js のまま）
  const test = { window: {} };
  vm.runInNewContext(carJs, test);
  for (const c of [...FREE, ...scPub]) {
    const s = test.window.CARSIM.carSVG(test.window.CARSIM.carFor(c.kind, 60 * 25 * 25), '#5cc8f0', 1);
    if (!/^<svg[\s\S]*<\/svg>$/.test(s)) throw new Error('車の絵を描けませんでした: ' + c.kind);
  }

  // 顔の絵：配信と同じ選び方（app.js の faceSrc：その段階から下がって最初にある絵）
  const affDir = path.join(dir, 'assets', 'aff');
  const IDX = readJson(path.join(affDir, 'index.json'), {});
  const TH = [0, 0, 20, 50, 100, 170, 240, 320, 400, 500, 610, 720, 830, 960, 1090, 1230, 1370, 1520, 1670, 1830, 2000];
  const lvOf = (p) => { let lv = 1; while (lv < 20 && p >= TH[lv + 1]) lv++; return lv; };
  const faceOf = (c, lv) => {
    for (let l = lv; l >= 1; l--) { const a = IDX[c] && IDX[c][String(l)]; if (a && a.length) return `${c}_lv${String(l).padStart(2, '0')}_${a[0][0]}`; }
    return '';
  };
  // キャラの名前（サイトにないキャラも出せるように）
  const names = {};
  for (const m of app.matchAll(/\{ k: '([a-z]+)', n: '([^']+)', full: '([^']+)', en: '([^']+)'/g)) names[m[1]] = { n: m[2], full: m[3] };

  const st = JSON.parse(fs.readFileSync(path.join(dir, 'data', 'save', 'state.json'), 'utf8'));
  const byId = new Map();
  for (const r of st.riders || []) {
    if (!r || !r.id) continue;
    let car = null;
    for (const x of SC) if ((r.sc || 0) >= x.min) car = x.kind; // 配信の scCarOf と同じ
    const o = {};
    if (car) o.car = car;
    const a = r.aff || {}, c = a.seat && names[a.seat] ? a.seat : null;
    if (c) {
      const lv = lvOf((a.p && a.p[c]) || 0), s = a.pic && a.pic[c], pl = s >= 1 && s <= lv ? s : lv; // 配信の picLv と同じ
      o.st = c;
      const f = faceOf(c, pl);
      if (f && fs.existsSync(path.join(affDir, 'face', f + '.jpg'))) o.sf = f;
    }
    // 好感度：export_site.js は7人分だけなので、全部のキャラの分をここで入れ直す（本人用。公開は上位だけ）
    const pa = {};
    for (const k of Object.keys(names)) if (a.p && a.p[k] > 0) pa[k] = Math.round(a.p[k]);
    o.a = pa;
    byId.set(idOfCh(cfg, r.id), o);
  }
  const chars = new Map();
  for (const k of Object.keys(names)) {
    const j = readJson(path.join(dir, 'data', 'lines', k + '.json'), null);
    if (!j) continue;
    const titles = [];
    for (let lv = 1; lv <= 20; lv++) titles.push((j.levelup && j.levelup[String(lv)] && j.levelup[String(lv)].title) || '');
    chars.set(k, { k, full: j.name || names[k].full, titles });
  }
  // 好感度の一覧で使う顔（Lv1・6・18）。サイトの face() と同じ名前で置く
  const listFaces = [];
  for (const k of Object.keys(names)) for (const lv of [1, 6, 18]) { const f = faceOf(k, lv); if (f) listFaces.push([f, `${k}_lv${String(lv).padStart(2, '0')}_1`]); }
  // 今週のお供：全部のキャラの分
  const otomo = Object.fromEntries(Object.entries((st.affOtomo && st.affOtomo.m) || {}).filter(([c]) => names[c]).map(([c, id]) => [c, idOfCh(cfg, id)]));
  // 連続日数・町に着いた日時・URレア・宇宙の旅の歴史など（stream_more.js）
  let more = null, stops = null, feat = null;
  try {
    const gbox = { window: {} };
    vm.runInNewContext(fs.readFileSync(path.join(dir, 'gacha.js'), 'utf8'), gbox);
    const riders = (st.riders || []).filter((r) => r && r.id && r.km > 0 && !r.banned);
    const day = new Date((st.savedAt || Date.now()) + 9 * 3600e3).toISOString().slice(0, 10);
    const totalKm = riders.reduce((a, r) => a + (+r.km || 0), 0);
    const todayKm = riders.reduce((a, r) => a + (r.today && r.today.k === day ? +r.today.km || 0 : 0), 0);
    try {
      // 今週の注目（ガチャ・好感度・コメント・コマンド）。月曜0時（日本時間）から
      const d = new Date(day + 'T00:00:00Z'), wk = new Date(d - ((d.getUTCDay() + 6) % 7) * 86400e3).toISOString().slice(0, 10);
      feat = require('./stream_week').build({ dir, st, idOf: (ch) => idOfCh(cfg, ch), labelOf: (r) => r.nick || r.name, week: wk, today: day, dry: DRY });
    } catch (e) { log('今週の注目を作れませんでした: ' + (e && e.stack || e)); }
    const b = require('./stream_more').build({ dir, st, labelOf: (r) => r.nick || r.name, idOf: (ch) => idOfCh(cfg, ch), today: day, gachaItems: gbox.window.GACHA && gbox.window.GACHA.ITEMS, totalKm, todayKm });
    for (const [i, o] of b.byId) byId.set(i, { ...(byId.get(i) || {}), ...o });
    more = b.meta; stops = b.stops;
    if (feat) more.feat = feat;
    try {
      // 日本地図（現在地）・実績・みんなのできごと
      const rk = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(dir, 'ranks.js'), 'utf8'), rk);
      const route = readJson(path.join(dir, 'data', 'cache', 'japan-route.json'), null);
      const f = require('./stream_fun').build({ dir, st, idOf: (ch) => idOfCh(cfg, ch), labelOf: (r) => r.nick || r.name, stops: route.stops, tiers: rk.window.RANKS.TIERS, chars: Object.keys(names), charNames: Object.fromEntries(Object.entries(names).map(([k, v]) => [k, v.n])), stateDir: STATE, streaksOf: require('./stream_more').streaks, today: day });
      for (const [i, o] of f.byId) byId.set(i, { ...(byId.get(i) || {}), ...o });
      Object.assign(more, f.meta);
    } catch (e) { log('日本地図・実績・できごとを作れませんでした: ' + (e && e.stack || e)); }
  } catch (e) { log('連続日数・到着日時などを作れませんでした: ' + (e && e.stack || e)); }
  return { byId, carJs, names, chars, listFaces, otomo, more, stops, faceDir: path.join(affDir, 'face') };
}

// ---------- 今週の急上昇（先週の距離を取っておく） ----------
function weekly(drivers, meta) {
  const p = path.join(STATE, 'weekly.json');
  const st = readJson(p, { week: null, cur: {}, prevWeek: null, prev: {}, hist: [] });
  const W = meta.week;
  if (W && st.week && W !== st.week) {
    // 週が変わった：前の週の最後の記録（cur）で、その週の急上昇を決める
    if (st.prevWeek) {
      let best = null;
      for (const [i, w] of Object.entries(st.cur)) {
        const lw = st.prev[i];
        if (!(lw > 0)) continue; // 先週も乗った人だけ
        const gain = w - lw;
        if (gain > 0 && (!best || gain > best.gain)) best = { k: st.week, i, gain: Math.round(gain * 10) / 10, w };
      }
      if (best) st.hist.push(best);
      st.hist = st.hist.slice(-104);
    }
    st.prevWeek = st.week;
    st.prev = st.cur;
    st.cur = {};
  }
  if (W) st.week = W;
  st.cur = {};
  for (const x of drivers) if (x.w > 0) st.cur[x.i] = x.w;
  if (!DRY) writeJson(p, st);

  const live = [], newbies = [];
  for (const x of drivers) {
    const lw = st.prev[x.i];
    if (lw > 0) { if (x.w > lw) live.push([x.i, Math.round((x.w - lw) * 10) / 10, x.w, lw]); }
    else if (x.w > 0 && x.km - x.w < 0.5) newbies.push([x.i, x.w]); // 今週はじめて乗った人
  }
  // 注目のドライバー：先週の自分のペース（先週の距離 × 今週の経過割合）より、今週どれだけ多く走っているか
  // 週のはじめでも空にならないように、先週の記録がない人（新人・久しぶりの人）は今週の距離そのままで比べる
  const ws = W ? Date.parse(W + 'T00:00:00+09:00') : NaN, now = meta.savedAt || Date.now();
  const frac = Number.isFinite(ws) ? Math.min(1, Math.max(1 / 28, (now - ws) / (7 * 86400e3))) : 1;
  const hot = [];
  for (const x of drivers) {
    if (!(x.w > 0)) continue;
    const lw = st.prev[x.i] || 0, sc = x.w - lw * frac;
    if (sc > 0) hot.push([x.i, Math.round(sc * 10) / 10, x.w, Math.round(lw * 10) / 10]);
  }
  hot.sort((a, b) => b[1] - a[1]);
  live.sort((a, b) => b[1] - a[1]);
  newbies.sort((a, b) => b[1] - a[1]);
  return { week: W, prevWeek: st.prevWeek, ready: !!st.prevWeek, frac: Math.round(frac * 1000) / 1000, hot: hot.slice(0, 12), live: live.slice(0, 10), newbies: newbies.slice(0, 10), hist: st.hist.slice(-20) };
}

// ---------- 本人用を送る ----------
async function sendPrivate(cfg, priv) {
  const sentPath = path.join(STATE, 'sent.json');
  const sent = FULL ? {} : readJson(sentPath, {});
  const ups = [];
  for (const [i, d] of priv) { const h = hashOf(d); if (sent[i] !== h) ups.push({ i, d, h }); }
  let dels = Object.keys(sent).filter((i) => !priv.has(i));
  // 書き出しが途中で失敗して人数が急に減ったときに、全員の本人用データを消さないための安全装置
  if (dels.length > Math.max(20, priv.size * 0.05)) {
    log(`消える人が ${dels.length} 人と多すぎるので、今回は削除を送りません（書き出しを確かめてください）`);
    dels = [];
  }
  // 配信の !データ削除 で送れなかった分（state/pending-deletes.json）も一緒に送る
  const pendPath = path.join(STATE, 'pending-deletes.json');
  const pend = readJson(pendPath, []);
  const delAll = [...new Set([...dels, ...pend])];
  log(`本人用: 変わった人 ${ups.length} 人、消す人 ${delAll.length} 人（全体 ${priv.size} 人）`);
  if (DRY) return true;
  let ok = true;
  // 1回に送る量：人数（CHUNK）と大きさ（約1.5MB。サイト側は3MBまで）の両方で区切る
  const parts = [];
  for (let k = 0, cur = [], size = 0; k <= ups.length; k++) {
    const r = ups[k];
    const n = r ? JSON.stringify(r.d).length + 40 : 0;
    if (cur.length && (!r || cur.length >= CHUNK || size + n > 1_500_000)) { parts.push(cur); cur = []; size = 0; }
    if (r) { cur.push(r); size += n; }
  }
  if (!parts.length && delAll.length) parts.push([]);
  for (let k = 0; k < parts.length; k++) {
    const part = parts[k];
    const delPart = k === 0 ? delAll : [];
    try {
      await api(cfg, '/api/admin/sync', { upsert: part.map(({ i, d }) => ({ i, d })), delete: delPart });
      for (const r of part) sent[r.i] = r.h;
      for (const i of delPart) delete sent[i];
      if (delPart.length) writeJson(pendPath, []);
      writeJson(sentPath, sent); // 送れた分だけ覚える。送れなかった分は次の回にまとめて送り直す
    } catch (e) {
      log('本人用の送信に失敗しました（次の回に送り直します）: ' + e.message);
      ok = false;
      break;
    }
  }
  return ok;
}

// ---------- 公開用を GitHub に送る ----------
function git(repo, ...a) { return execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }

function sendPublic(cfg, src, out, ex) {
  const repo = cfg.repoDir;
  const site = path.join(repo, 'public');
  if (!fs.existsSync(path.join(site, 'index.html'))) throw new Error(`repoDir に public/index.html が見つかりません: ${repo}`);
  writeJson(path.join(site, 'data', 'public.json'), out.pub);
  // 2027-01-02：配信で流れる曲の一覧（music/playlist.js と character/character.js から。ファイル名は出さない）
  try { out.meta.songs = songList(cfg); } catch (e) { log('曲の一覧を読めませんでした（今回はなしで書き出します）: ' + e.message); }
  writeJson(path.join(site, 'data', 'meta.json'), out.meta);
  // 配信の絵や段位の部品（export_site.js が写したもの）があれば、サイトにも写す
  for (const f of LIB_FILES) {
    const s = path.join(src, 'lib', f);
    if (fs.existsSync(s)) fs.copyFileSync(s, path.join(site, 'lib', f));
  }
  const faces = path.join(src, 'img', 'face');
  if (fs.existsSync(faces)) for (const f of fs.readdirSync(faces)) if (/\.(jpg|png|webp)$/i.test(f)) fs.copyFileSync(path.join(faces, f), path.join(site, 'img', 'face', f));
  // 車の絵（配信の app.js から）と、助手席のキャラの顔（使っている分だけ）
  if (ex) {
    fs.writeFileSync(path.join(site, 'lib', 'car.js'), ex.carJs);
    if (ex.stops) writeJson(path.join(site, 'data', 'stops.json'), ex.stops); // 町の一覧（番号・コード・名前・県）
    const need = new Set(out.pub.map((p) => p.sf).filter(Boolean));
    for (const [from, as] of ex.listFaces) {
      const to = path.join(site, 'img', 'face', as + '.jpg');
      if (!fs.existsSync(to)) fs.copyFileSync(path.join(ex.faceDir, from + '.jpg'), to);
    }
    for (const f of need) {
      const to = path.join(site, 'img', 'face', f + '.jpg');
      if (!fs.existsSync(to)) fs.copyFileSync(path.join(ex.faceDir, f + '.jpg'), to);
    }
  }
  log(`公開用: ${out.pub.length} 人分を書き出しました`);
  if (DRY || cfg.gitPush === false) return;
  // 念のため：全員分の drivers.json がリポジトリに入っていたら送らない
  const tracked = git(repo, 'ls-files');
  if (/(^|\/)drivers\.json$/m.test(tracked)) throw new Error('リポジトリに drivers.json が入っています。本人用データが公開されるので送るのをやめました。');
  // 2026-12-22：データだけでなく、ノートPCで直した画面（public）・道具（tools・docs）・サーバーの処理（functions）も一緒に送る。
  // 本人用データや合言葉は .gitignore で外れているが、念のため、入れる前にもう一度たしかめる
  git(repo, 'add', 'public', 'tools', 'docs', 'functions');
  const staged = git(repo, 'diff', '--cached', '--name-only');
  if (/(^|\/)(drivers\.json|config\.json|\.dev\.vars)$|(^|\/)(state|members|node_modules)\//m.test(staged) || /\.private\.json$/m.test(staged)) {
    git(repo, 'reset', '-q');
    throw new Error('送ってはいけないファイル（本人用データ・設定）が入りそうだったので、送るのをやめました:\n' + staged);
  }
  try { git(repo, 'diff', '--cached', '--quiet'); log('公開用: 変更なし'); return; } catch { /* 変更あり */ }
  const code = staged.split(/\r?\n/).some((f) => f && !/^public\/(data|lib|img)\//.test(f));
  git(repo, 'commit', '-q', '-m', `${code ? 'サイト・データ更新' : 'データ更新'} ${new Date().toISOString().slice(0, 16)}`);
  try { git(repo, 'push', '-q'); } catch {
    git(repo, 'pull', '-q', '--rebase', '--autostash');
    git(repo, 'push', '-q');
  }
  log('公開用: GitHub に送りました');
}

// 30分ごとと3時間ごとが重なっても、書き出しが同時に動かないようにする
async function lock() {
  const p = path.join(STATE, 'lock');
  fs.mkdirSync(STATE, { recursive: true });
  for (let k = 0; k < 40; k++) {
    try { fs.writeFileSync(p, String(process.pid), { flag: 'wx' }); return () => { try { fs.unlinkSync(p); } catch { /* なし */ } }; } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      try { if (Date.now() - fs.statSync(p).mtimeMs > 15 * 60e3) { fs.unlinkSync(p); continue; } } catch { continue; } // 15分以上前の残りは消す
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
  throw new Error('前の書き出しがまだ動いているので、今回はやめました');
}

async function main() {
  if (!MODE_PRIVATE && !MODE_PUBLIC) { console.log('使い方: node export_split.js --private | --public  [--full] [--dry-run]'); process.exit(2); }
  const cfg = loadConfig();
  const unlock = await lock();
  try { await run(cfg); } finally { unlock(); }
}

async function run(cfg) {
  if (cfg.exportCommand && !args.has('--no-export')) {
    execSync(cfg.exportCommand, { cwd: cfg.exportCwd || undefined, stdio: 'inherit', timeout: 5 * 60e3 });
  }
  const src = cfg.sourceDir;
  const drivers = JSON.parse(fs.readFileSync(path.join(src, 'data', 'drivers.json'), 'utf8'));
  const meta = JSON.parse(fs.readFileSync(path.join(src, 'data', 'meta.json'), 'utf8'));
  if (!Array.isArray(drivers) || !drivers.length) throw new Error('drivers.json が空です');
  // 車の絵と助手席のキャラ（読めなくても、ほかの書き出しは続ける）
  let ex = null;
  try { ex = streamExtras(cfg); } catch (e) { log('車と助手席のキャラを読めませんでした（今回はなしで書き出します）: ' + e.message); }
  const out = split(drivers, meta, cfg, ex);
  out.meta.rise = weekly(drivers, meta);
  let ok = true;
  if (MODE_PRIVATE) ok = (await sendPrivate(cfg, out.priv)) && ok;
  if (MODE_PUBLIC) sendPublic(cfg, src, out, ex);
  // 好感度の絵（新しい分だけ。失敗しても次の回にまた送る）
  if (MODE_PUBLIC && !DRY) { try { await require('./upload_aff_images').uploadAffImages(cfg); } catch (e) { log('好感度の絵の送信に失敗（次の回に送ります）: ' + e.message); } }
  process.exitCode = ok ? 0 : 1;
}

if (require.main === module) main().catch((e) => { log('エラー: ' + (e && e.stack || e)); process.exitCode = 1; });
module.exports = { split, countBits };
