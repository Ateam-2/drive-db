// サイトの「日本地図・実績・みんなのできごと」の材料を、配信のデータから作る（配信のファイルは読むだけ）
// ・ps：通った町の数（配信の r.passed。周をまたいで数える）・rn：書き出しのときに乗っていたか
// ・ac：持っている実績の番号
// ・feed：今日と昨日のイベント記録から拾った「できごと」（名前と出来事だけ。コメントの中身は使わない）
'use strict';
const fs = require('fs');
const path = require('path');

// 好感度の段階（サイトの TH と同じ）
const TH = [0, 0, 20, 50, 100, 170, 240, 320, 400, 500, 610, 720, 830, 960, 1090, 1230, 1370, 1520, 1670, 1830, 2000];
const affLv = (p) => { let lv = 1; while (lv < 20 && p >= TH[lv + 1]) lv++; return lv; };

// 実績の一覧：[番号, 絵, 名前, 説明, 分類]
function achDefs(tiers, charNames = {}) {
  // 2026-12-22：37個 → 85個に増やした。番号は前からの物をそのまま使う（持っている人の記録が変わらないように）
  const D = [
    ['k1', '🚗', 'はじめの一歩', '日本一周の旅に出発した', '走る'],
    ['k2', '🛣️', '100km', '合計100km走った', '走る'],
    ['k7', '🛣️', '500km', '合計500km走った', '走る'],
    ['k3', '🛣️', '1,000km', '合計1,000km走った', '走る'],
    ['k8', '🛣️', '3,000km', '合計3,000km走った', '走る'],
    ['k4', '🛣️', '5,000km', '合計5,000km走った', '走る'],
    ['k5', '🛣️', '10,000km', '合計10,000km走った', '走る'],
    ['k9', '🚄', '20,000km', '合計20,000km走った', '走る'],
    ['k6', '🚀', '30,000km', '合計30,000km走った', '走る'],
    ['k10', '🛰️', '50,000km', '合計50,000km走った', '走る'],
    ['k11', '🌕', '100,000km', '合計100,000km走った', '走る'],
    ['p1', '🗾', '10都道府県', '10の都道府県に入った', '旅'],
    ['p2', '🗾', '全国の半分', '24の都道府県に入った', '旅'],
    ['p3', '🎌', '47都道府県', 'すべての都道府県に入った', '旅'],
    ['p4', '🐻', '北海道上陸', '北海道に入った', '旅'],
    ['p5', '🍊', '四国上陸', '四国に入った', '旅'],
    ['p6', '🌋', '九州上陸', '九州に入った', '旅'],
    ['p7', '🌺', '沖縄上陸', '沖縄県に入った', '旅'],
    ['p8', '🏁', '日本一周', '日本一周を走りきった', '旅'],
    ['p9', '🔁', '日本二周', '日本一周を2回走りきった', '旅'],
    ['f1', '🚩', 'はじめての一番乗り', 'だれよりも先に町に着いた', '旅'],
    ['f2', '🚩', '一番乗り10か所', '10の町に一番乗りした', '旅'],
    ['f3', '🏴', '一番乗り100か所', '100の町に一番乗りした', '旅'],
    ['o1', '🎁', 'おみやげ100種', 'おみやげを100種類集めた', 'おみやげ'],
    ['o2', '🎁', 'おみやげ500種', 'おみやげを500種類集めた', 'おみやげ'],
    ['o3', '🧳', 'おみやげ1,000種', 'おみやげを1,000種類集めた', 'おみやげ'],
    ['o4', '🏯', 'おみやげ全国制覇', '全部の町のおみやげを集めた', 'おみやげ'],
    ['d0', '📅', '3日', '3日乗った', '通う'],
    ['d1', '📅', '1週間', '7日乗った', '通う'],
    ['d6', '📅', '2週間', '14日乗った', '通う'],
    ['d2', '📅', '1か月', '30日乗った', '通う'],
    ['d4', '📅', '2か月', '60日乗った', '通う'],
    ['d3', '🏠', '100日', '100日乗った', '通う'],
    ['d5', '🏠', '200日', '200日乗った', '通う'],
    ['d7', '🎂', '1年', '365日乗った', '通う'],
    ['s0', '🔥', '3日連続', '3日続けて乗った', '通う'],
    ['s1', '🔥', '7日連続', '7日続けて乗った', '通う'],
    ['s2', '🔥', '14日連続', '14日続けて乗った', '通う'],
    ['s3', '☄️', '30日連続', '30日続けて乗った', '通う'],
    ['s4', '☄️', '50日連続', '50日続けて乗った', '通う'],
    ['s5', '🌋', '100日連続', '100日続けて乗った', '通う'],
    ['l0', '⭐', 'Lv5', 'レベル5になった', '育つ'],
    ['l1', '⭐', 'Lv10', 'レベル10になった', '育つ'],
    ['l4', '⭐', 'Lv15', 'レベル15になった', '育つ'],
    ['l2', '⭐', 'Lv20', 'レベル20になった', '育つ'],
    ['l5', '🌟', 'Lv25', 'レベル25になった', '育つ'],
    ['l3', '🌟', 'Lv30', 'レベル30になった', '育つ'],
    ['l6', '🌟', 'Lv40', 'レベル40になった', '育つ'],
    ['l7', '💫', 'Lv50', 'レベル50になった', '育つ'],
  ];
  // 段位：3段ごと＋前から使っている段（いちばん上・その手前・真ん中）。段位の数が変わっても自動で合う
  const pick = [...new Set([2, 5, 8, 11, 14, 17, 20, Math.floor(tiers.length / 2), tiers.length - 2, tiers.length - 1])]
    .filter((i) => i > 0 && i < tiers.length && tiers[i]).sort((a, b) => a - b);
  for (const i of pick) D.push(['r' + i, '🏅', tiers[i].name, `段位「${tiers[i].name}」にたどり着いた`, '段位']);
  D.push(
    ['g0', '🎰', 'はじめてのガチャ', 'ガチャを1回引いた', 'ガチャ'],
    ['g1', '🎰', 'ガチャ常連', 'ガチャを10回引いた', 'ガチャ'],
    ['g6', '🎰', 'ガチャ50回', 'ガチャを50回引いた', 'ガチャ'],
    ['g2', '🎰', 'ガチャ100回', 'ガチャを100回引いた', 'ガチャ'],
    ['g3', '🎰', 'ガチャ500回', 'ガチャを500回引いた', 'ガチャ'],
    ['g7', '🎰', 'ガチャ1,000回', 'ガチャを1,000回引いた', 'ガチャ'],
    ['g8', '🎀', '飾り集め', '飾りを10種類集めた', 'ガチャ'],
    ['g4', '🎀', '飾りコレクター', '飾りを30種類集めた', 'ガチャ'],
    ['g9', '💎', '飾りマニア', '飾りを60種類集めた', 'ガチャ'],
    ['g10', '👑', '飾りの博物館', '飾りを100種類集めた', 'ガチャ'],
    ['g5', '🌈', 'URレア', 'URレアの飾りを持っている', 'ガチャ'],
    ['g11', '🌈', 'URレア3種', 'URレアの飾りを3種類持っている', 'ガチャ'],
    ['g12', '✨', 'フルコーデ', '屋根・しっぽ・オーラ・名札を全部つけた', 'ガチャ'],
    ['b1', '☕', '豆長者', 'コーヒー豆を合計10,000粒ためた', 'ガチャ'],
    ['a0', '🎁', 'はじめてのおみやげ', 'キャラにおみやげを渡した', '好感度'],
    ['a1', '💗', '仲よし', 'だれかと好感度Lv5になった', '好感度'],
    ['a2', '💗', '大の仲よし', 'だれかと好感度Lv10になった', '好感度'],
    ['a3', '💞', '特別な人', 'だれかと好感度Lv15になった', '好感度'],
    ['a4', '👑', '最高の相棒', 'だれかと好感度Lv20になった', '好感度'],
    ['a6', '🚙', 'にぎやかな助手席', '3人のキャラにおみやげを渡した', '好感度'],
    ['a5', '🤝', 'みんなと顔なじみ', 'すべてのキャラと好感度Lv2以上になった', '好感度'],
    ['a7', '🫶', 'みんなと仲よし', 'すべてのキャラと好感度Lv5以上になった', '好感度'],
    ['a11', '💺', 'はじめての助手席', 'キャラを助手席に乗せた', '好感度'],
    ['a12', '🖼️', 'お気に入りの一枚', '!絵 で好きな段階の絵を選んだ', '好感度'],
    ['a13', '🚙', '5人と旅した', '5人のキャラにおみやげを渡した', '好感度'],
    ['a14', '🎪', '全員と旅した', 'すべてのキャラにおみやげを渡した', '好感度'],
    ['a17', '🌟', '今週のお供', 'だれかの「今週のお供」になった', '好感度'],
    ['a18', '🌟', 'みんなのお供', '3人のキャラの「今週のお供」になった', '好感度'],
    ['a8', '🎁', 'おみやげ100個', 'おみやげを合計100個渡した', '好感度'],
    ['a15', '🎁', 'おみやげ500個', 'おみやげを合計500個渡した', '好感度'],
    ['a9', '🎁', 'おみやげ1,000個', 'おみやげを合計1,000個渡した', '好感度'],
    ['a16', '🎁', 'おみやげ3,000個', 'おみやげを合計3,000個渡した', '好感度'],
    ['a10', '🎁', 'おみやげ5,000個', 'おみやげを合計5,000個渡した', '好感度'],
  );
  // キャラ別（2026-12-22）：キャラごとに Lv5・Lv10・Lv20。番号は h<キャラ><段階>（例 hreimu5）
  for (const [c, n] of Object.entries(charNames)) D.push(
    ['h' + c + '5', '💗', `${n}と仲よし`, `${n}と好感度Lv5になった`, 'キャラ別'],
    ['h' + c + '10', '💞', `${n}の親友`, `${n}と好感度Lv10になった`, 'キャラ別'],
    ['h' + c + '20', '👑', `${n}と最高の絆`, `${n}と好感度Lv20になった`, 'キャラ別'],
  );
  D.push(
    ['c1', '🏆', '週のチャンピオン', '週のランキングで1位になった', 'その他'],
    ['c2', '👑', '月のチャンピオン', '月のランキングで1位になった', 'その他'],
    ['n1', '📛', '名乗り', '!名前 で自分の名前を決めた', 'その他'],
  );
  return D;
}

const ISLAND = { '北海道': 'p4', '徳島県': 'p5', '香川県': 'p5', '愛媛県': 'p5', '高知県': 'p5', '福岡県': 'p6', '佐賀県': 'p6', '長崎県': 'p6', '熊本県': 'p6', '大分県': 'p6', '宮崎県': 'p6', '鹿児島県': 'p6', '沖縄県': 'p7' };

function build({ dir, st, idOf, labelOf, stops, tiers, chars, streaksOf, today, charNames, stateDir }) {
  const N = stops.length, byId = new Map();
  const names = charNames || Object.fromEntries((chars || []).map((c) => [c, c]));
  const defs = achDefs(tiers, names);
  // 今週のお供になった人の記録（st.affOtomo は今週の分だけなので、毎回ためておく）
  const otoPath = stateDir ? path.join(stateDir, 'otomo-hist.json') : null;
  let oto = {}; try { if (otoPath && fs.existsSync(otoPath)) oto = JSON.parse(fs.readFileSync(otoPath, 'utf8')); } catch { oto = {}; }
  { let ch2 = false; for (const [c, id] of Object.entries((st.affOtomo && st.affOtomo.m) || {})) { if (!id) continue; const a = oto[id] || (oto[id] = []); if (!a.includes(c)) { a.push(c); ch2 = true; } }
    if (ch2 && otoPath) { try { fs.writeFileSync(otoPath, JSON.stringify(oto)); } catch { /* 書けなくても続ける */ } } }
  const tierOf = (h) => { let t = 0; while (t + 1 < tiers.length && h >= tiers[t + 1].from) t++; return t; };
  const rpick = defs.filter((d) => d[0][0] === 'r').map((d) => +d[0].slice(1));
  // 町の番号までに入った都道府県（先に作っておく）
  const prefAt = []; { const seen = new Set(); stops.forEach((s, i) => { if (s.pref) seen.add(s.pref); prefAt[i] = new Set(seen); }); }
  const allPref = prefAt[N - 1] ? prefAt[N - 1].size : 47;
  // 一番乗りした町の数・週と月のチャンピオンになった人
  const itemTotal = new Set(stops.filter((x) => !x.landmark && x.code).map((x) => x.code)).size; // おみやげのある町の数（東京タワーは入れない）
  const firstN = new Map(); for (const id of Object.values(st.firsts || {})) firstN.set(id, (firstN.get(id) || 0) + 1);
  const champW = new Set(), champM = new Set(), ch = st.champ || {};
  for (const h of ch.hist || []) (h.type === 'month' ? champM : champW).add(h.id);

  for (const r of st.riders || []) {
    if (!r || !r.id || !(r.km > 0) || r.banned) continue;
    const ac = [], km = +r.km || 0, ps = +r.passed || 0;
    const add = (k, ok) => { if (ok) ac.push(k); };
    add('k1', km > 0); add('k2', km >= 100); add('k7', km >= 500); add('k3', km >= 1000); add('k8', km >= 3000); add('k4', km >= 5000);
    add('k5', km >= 10000); add('k9', km >= 20000); add('k6', km >= 30000); add('k10', km >= 50000); add('k11', km >= 100000);
    const lap = ps > 0 ? Math.floor((ps - 1) / N) : 0, idx = ps > 0 ? (ps - 1) % N : -1;
    const prefs = lap >= 1 ? prefAt[N - 1] : idx >= 0 ? prefAt[idx] : new Set();
    add('p1', prefs.size >= 10); add('p2', prefs.size >= 24); add('p3', prefs.size >= allPref);
    const isl = new Set(); for (const p of prefs) if (ISLAND[p]) isl.add(ISLAND[p]);
    for (const k of ['p4', 'p5', 'p6', 'p7']) add(k, isl.has(k));
    add('p8', ps >= N); add('p9', ps >= 2 * N);
    const fn = firstN.get(r.id) || 0;
    add('f1', fn >= 1); add('f2', fn >= 10); add('f3', fn >= 100);
    const ni = new Set(r.items || []).size;
    add('o1', ni >= 100); add('o2', ni >= 500); add('o3', ni >= 1000); add('o4', itemTotal > 0 && ni >= itemTotal);
    const days = +r.rideDays || 0;
    add('d0', days >= 3); add('d1', days >= 7); add('d6', days >= 14); add('d2', days >= 30); add('d4', days >= 60); add('d3', days >= 100); add('d5', days >= 200); add('d7', days >= 365);
    const sb = streaksOf ? (streaksOf(r, today).sb || 0) : 0;
    add('s0', sb >= 3); add('s1', sb >= 7); add('s2', sb >= 14); add('s3', sb >= 30); add('s4', sb >= 50); add('s5', sb >= 100);
    const lv = +r.lv || 0;
    add('l0', lv >= 5); add('l1', lv >= 10); add('l4', lv >= 15); add('l2', lv >= 20); add('l5', lv >= 25); add('l3', lv >= 30); add('l6', lv >= 40); add('l7', lv >= 50);
    const t = tierOf(+r.rideH || 0);
    for (const i of rpick) add('r' + i, t >= i);
    const gn = +r.gachaN || 0, inv = r.inv || {};
    add('g0', gn >= 1); add('g1', gn >= 10); add('g6', gn >= 50); add('g2', gn >= 100); add('g3', gn >= 500); add('g7', gn >= 1000);
    const own = Object.keys(inv).filter((k) => inv[k] > 0), urN = own.filter((k) => k.startsWith('ur:')).length;
    add('g8', own.length >= 10); add('g4', own.length >= 30); add('g9', own.length >= 60); add('g10', own.length >= 100);
    add('g5', urN >= 1); add('g11', urN >= 3);
    const eq = r.eq || {};
    add('g12', !!(eq.roof && eq.tail && eq.aura && eq.frame));
    add('b1', (+r.beanTotal || 0) >= 10000);
    const ap = (r.aff && r.aff.p) || {}, best = Math.max(0, ...Object.values(ap).map(Number).filter(Number.isFinite));
    const bl = affLv(best);
    const gave = Object.values(ap).map(Number).filter((v) => Number.isFinite(v) && v > 0), gsum = gave.reduce((x, y) => x + y, 0);
    add('a0', gsum > 0);
    add('a1', bl >= 5); add('a2', bl >= 10); add('a3', bl >= 15); add('a4', bl >= 20);
    add('a6', gave.length >= 3);
    add('a5', chars.length > 0 && chars.every((c) => affLv(+ap[c] || 0) >= 2));
    add('a7', chars.length > 0 && chars.every((c) => affLv(+ap[c] || 0) >= 5));
    add('a8', gsum >= 100); add('a15', gsum >= 500); add('a9', gsum >= 1000); add('a16', gsum >= 3000); add('a10', gsum >= 5000);
    const af = r.aff || {};
    add('a11', !!(af.seat || af.sw || gsum > 0));
    add('a12', !!(af.pic && Object.keys(af.pic).length));
    add('a13', gave.length >= 5);
    add('a14', chars.length > 0 && chars.every((c) => (+ap[c] || 0) > 0));
    const ot = oto[r.id] || [];
    add('a17', ot.length >= 1); add('a18', ot.length >= 3);
    for (const c of Object.keys(names)) { const l = affLv(+ap[c] || 0); add('h' + c + '5', l >= 5); add('h' + c + '10', l >= 10); add('h' + c + '20', l >= 20); }
    add('c1', champW.has(r.id)); add('c2', champM.has(r.id));
    add('n1', !!r.nick);
    const o = { ps, ac };
    if (r.riding) o.rn = 1;
    byId.set(idOf(r.id), o);
  }

  return { byId, meta: { achDefs: defs.map((d) => d.slice(0, 5)), feed: feed({ dir, st, idOf, labelOf, stops, today }) } };
}

// ---------- みんなのできごと ----------
function feed({ dir, st, idOf, labelOf, stops, today }) {
  const riders = (st.riders || []).filter((r) => r && r.id && !r.banned);
  const byName = new Map();
  const addN = (n, r) => { if (!n) return; if (!byName.has(n)) byName.set(n, new Set()); byName.get(n).add(r); };
  for (const r of riders) { addN(r.name, r); addN(r.nick, r); addN(labelOf(r), r); }
  const who = (n) => { const s = byName.get(n); return s && s.size === 1 ? idOf([...s][0].id) : null; };
  // 県に入った町：前の町と県が違う町。名前 → その町の県（同じ名前で県が分かれるときは使わない）
  const entry = new Map(), nameCnt = new Map();
  for (const s of stops) nameCnt.set(s.name, (nameCnt.get(s.name) || 0) + 1);
  stops.forEach((s, i) => {
    if (i === 0 || !s.pref || stops[i - 1].pref === s.pref) return;
    if (nameCnt.get(s.name) === 1) entry.set(s.name, s.pref); // ほかに同じ名前の町がないときだけ
  });
  const MS = new Set([7, 14, 21, 30, 40, 50, 60, 70, 80, 90, 100]);
  const RX = [
    [/🚗 はじめまして、(.+?)さん。日本一周の旅へようこそ/, (m) => [m[1], 'new']],
    [/🚗 (.+?)さん、はじめての乗車です/, (m) => [m[1], 'new']],
    [/🌈 URレア！！ (.+?)さん、「(.+?)」を引き当てました/, (m) => [m[1], 'ur', m[2]]],
    [/^\[[\d:]+\] (.+?)さん、Lv(\d+)になりました/, (m) => (+m[2] % 5 === 0 ? [m[1], 'lv', +m[2]] : null)],
    [/☕ (.+?)さん、今日で通算(\d+)日目の乗車/, (m) => [m[1], 'day', +m[2]]],
    [/🚗 (\d+)日連続の(.+?)さん、おかえり/, (m) => (MS.has(+m[1]) ? [m[2], 'streak', +m[1]] : null)],
    [/🚗 おかえりなさい、(.+?)さん。これで(\d+)日連続/, (m) => (MS.has(+m[2]) ? [m[1], 'streak', +m[2]] : null)],
    [/📍 (.+?)さん、(.+?)(?:に到着|でひと休み)/, (m) => { const p = entry.get(m[2]); return p ? [m[1], 'pref', p] : null; }],
  ];
  const out = [];
  const y = new Date(Date.parse(today + 'T00:00:00Z') - 86400e3).toISOString().slice(0, 10);
  for (const day of [y, today]) {
    let txt = '';
    try { txt = fs.readFileSync(path.join(dir, 'data', 'logs', `イベント_${day}.txt`), 'utf8'); } catch { continue; }
    const seen = new Set();
    for (const ln of txt.split(/\r?\n/)) {
      const tm = ln.match(/^\[(\d\d:\d\d)/); if (!tm) continue;
      for (const [re, f] of RX) {
        const m = ln.match(re); if (!m) continue;
        const v = f(m); if (!v) break;
        const id = who(v[0]); if (!id) break;
        const key = id + v[1] + (v[2] || '');
        if (seen.has(key)) break; // 同じ日の同じできごとは1回だけ（URは2行出るため）
        seen.add(key);
        out.push([`${day.slice(5)} ${tm[1]}`, v[1], id, v[2] === undefined ? '' : v[2]]);
        break;
      }
    }
  }
  return out.reverse().slice(0, 150);
}

module.exports = { build };
