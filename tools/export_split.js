// 書き出しスクリプト（公開用と本人用に分ける版）
//
//   node export_split.js --private   … 本人用データを、前回から変わった人の分だけ Cloudflare（D1）に送る（30分ごと）
//   node export_split.js --public    … 公開用の public.json と meta.json を GitHub に送る（2時間ごと）
//   node export_split.js --private --full   … 全員分を送り直す（最初の1回や、D1を作り直したとき）
//   node export_split.js --public --dry-run … 書き出すだけで、送らない（確かめるとき）
//
// 入力は、今までの書き出しスクリプト（export_site.js）が作る data/drivers.json と data/meta.json。
// config.json の exportCommand でそれを先に動かす。全員分の drivers.json は公開リポジトリに入れない。
'use strict';
const fs = require('fs');
const path = require('path');
const { execSync, execFileSync } = require('child_process');
const { STATE, loadConfig, readJson, writeJson, log, api, hashOf } = require('./lib_common');

const args = new Set(process.argv.slice(2));
const MODE_PRIVATE = args.has('--private');
const MODE_PUBLIC = args.has('--public');
const FULL = args.has('--full');
const DRY = args.has('--dry-run');
const CHARS = ['reimu', 'marisa', 'sakuya', 'remilia', 'youmu', 'cirno', 'flandre'];
const PRIVATE_KEYS = ['it', 'a', 'gv', 'inv', 'eq', 's', 'b', 'bt', 'g', 'n1', 'p'];
const PUBLIC_KEYS = ['i', 'n', 'c', 'km', 't', 'w', 'm', 'xp', 'rh', 'car', 'd', 'f'];
const LIB_FILES = ['gacha.js', 'gacha_art.js', 'gacha_winter.js', 'ranks.js', 'items_japan.js', 'item_icons.js'];
const CHUNK = 200;

function countBits(b64) {
  let n = 0;
  for (const v of Buffer.from(b64 || '', 'base64')) { let x = v; while (x) { n += x & 1; x >>= 1; } }
  return n;
}
const sumAff = (a) => Object.values(a || {}).reduce((s, v) => s + (+v || 0), 0);

// ---------- 分ける ----------
function split(drivers, meta, cfg) {
  const pub = [], priv = new Map();
  const topN = cfg.affTop || 30;
  // キャラごとの好感度の順位（本人用に自分の順位を入れる）
  const affRank = {};
  const affTop = {};
  for (const c of CHARS) {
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
    for (const c of CHARS) if (affRank[c].has(x.i)) ar[c] = affRank[c].get(x.i);
    q.ar = ar;
    priv.set(x.i, q);
  }
  const m = { ...meta };
  delete m.firsts; // 町ごとの一番乗りは載せない
  m.affTop = affTop;
  m.affTopN = topN;
  return { pub, priv, meta: m };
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
  live.sort((a, b) => b[1] - a[1]);
  newbies.sort((a, b) => b[1] - a[1]);
  return { week: W, prevWeek: st.prevWeek, ready: !!st.prevWeek, live: live.slice(0, 10), newbies: newbies.slice(0, 10), hist: st.hist.slice(-20) };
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
  for (let k = 0; k < ups.length || (k === 0 && delAll.length); k += CHUNK) {
    const part = ups.slice(k, k + CHUNK);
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

function sendPublic(cfg, src, out) {
  const repo = cfg.repoDir;
  const site = path.join(repo, 'public');
  if (!fs.existsSync(path.join(site, 'index.html'))) throw new Error(`repoDir に public/index.html が見つかりません: ${repo}`);
  writeJson(path.join(site, 'data', 'public.json'), out.pub);
  writeJson(path.join(site, 'data', 'meta.json'), out.meta);
  // 配信の絵や段位の部品（export_site.js が写したもの）があれば、サイトにも写す
  for (const f of LIB_FILES) {
    const s = path.join(src, 'lib', f);
    if (fs.existsSync(s)) fs.copyFileSync(s, path.join(site, 'lib', f));
  }
  const faces = path.join(src, 'img', 'face');
  if (fs.existsSync(faces)) for (const f of fs.readdirSync(faces)) if (/\.(jpg|png|webp)$/i.test(f)) fs.copyFileSync(path.join(faces, f), path.join(site, 'img', 'face', f));
  log(`公開用: ${out.pub.length} 人分を書き出しました`);
  if (DRY || cfg.gitPush === false) return;
  // 念のため：全員分の drivers.json がリポジトリに入っていたら送らない
  const tracked = git(repo, 'ls-files');
  if (/(^|\/)drivers\.json$/m.test(tracked)) throw new Error('リポジトリに drivers.json が入っています。本人用データが公開されるので送るのをやめました。');
  git(repo, 'add', 'public/data', 'public/lib', 'public/img');
  try { git(repo, 'diff', '--cached', '--quiet'); log('公開用: 変更なし'); return; } catch { /* 変更あり */ }
  git(repo, 'commit', '-q', '-m', `データ更新 ${new Date().toISOString().slice(0, 16)}`);
  try { git(repo, 'push', '-q'); } catch {
    git(repo, 'pull', '-q', '--rebase', '--autostash');
    git(repo, 'push', '-q');
  }
  log('公開用: GitHub に送りました');
}

// 30分ごとと2時間ごとが重なっても、書き出しが同時に動かないようにする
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
  const out = split(drivers, meta, cfg);
  out.meta.rise = weekly(drivers, meta);
  let ok = true;
  if (MODE_PRIVATE) ok = (await sendPrivate(cfg, out.priv)) && ok;
  if (MODE_PUBLIC) sendPublic(cfg, src, out);
  process.exitCode = ok ? 0 : 1;
}

if (require.main === module) main().catch((e) => { log('エラー: ' + (e && e.stack || e)); process.exitCode = 1; });
module.exports = { split, countBits };
