// 日本一周ドライブ データベース：画面を作る
{
const $ = (s) => document.querySelector(s);
const main = $('#main');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v) => Math.round(v).toLocaleString('ja-JP');
const km = (v) => (v < 10 ? v.toFixed(1) : num(v)) + ' km';
const kmH = (v) => `${v < 10 ? v.toFixed(1) : num(v)}<small class="u">km</small>`;
const pct = (v) => Math.max(0, Math.min(100, v)).toFixed(1) + '%';
const color = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : '#b9a598');
const LIVE = 'https://youtube.com/live/LHZGCjiL54E';

const PREFS = ['北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県', '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県', '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県', '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県', '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県'];
const CARS = [[1, 'old', 'おんぼろ軽'], [3, 'kei', '軽自動車'], [5, 'keivan', '軽ワゴン'], [8, 'compact', 'コンパクトカー'], [12, 'wagon', 'ステーションワゴン'], [16, 'minivan', 'ミニバン'], [20, 'classic', 'クラシックカー'], [25, 'rally', 'ラリーカー'], [30, 'camper', 'キャンピングカー'], [40, 'legend', '旅の伝説号']];
// 好感度のキャラ（2026-12-20：早苗・諏訪子・天子・神綺も。meta.json の seatNames があればそちらに合わせる）
let CH = { reimu: '霊夢', marisa: '魔理沙', sakuya: '咲夜', remilia: 'レミリア', youmu: '妖夢', cirno: 'チルノ', flandre: 'フランドール', sanae: '早苗', suwako: '諏訪子', tenshi: '天子', shinki: '神綺' };
const TH = [0, 0, 20, 50, 100, 170, 240, 320, 400, 500, 610, 720, 830, 960, 1090, 1230, 1370, 1520, 1670, 1830, 2000];
const affLv = (p) => { let lv = 1; while (lv < 20 && p >= TH[lv + 1]) lv++; return lv; };
const face = (c, lv) => `img/face/${c}_lv${lv >= 18 ? '18' : lv >= 6 ? '06' : '01'}_1.jpg`;
const level = (xp) => Math.floor(Math.sqrt(xp / 60)) + 1;

let D = [], M = {}, BY = new Map(), RANK = {}, codes = [], codeIdx = new Map();
let ME = null; // 自分のページのデータ（ログインして連携した本人だけ。/api/me から）
const RANK_KEYS = ['km', 't', 'w', 'm', 'ic', 'ga', 'rh', 'xp', 'd', 'sk'];

// ---------- 読み込み ----------
// 公開データ（public.json）には本人用の項目（おみやげの中身・好感度の内訳・飾り・豆など）は入っていない
Promise.all([fetch('data/public.json').then((r) => r.json()), fetch('data/meta.json').then((r) => r.json())]).then(([d, m]) => {
  D = d; M = m; codes = m.codes;
  if (m.seatNames && Object.keys(m.seatNames).length) CH = { ...m.seatNames }; codes.forEach((c, i) => codeIdx.set(c, i));
  for (const x of D) { BY.set(x.i, x); x.ic = x.ic || 0; x.ga = x.ga || 0; }
  for (const k of RANK_KEYS) {
    const s = D.filter((x) => x[k] > 0).sort((a, b) => b[k] - a[k]);
    RANK[k] = { list: s, pos: new Map(s.map((x, i) => [x.i, i + 1])) };
  }
  const t = new Date(m.savedAt);
  $('#stamp').innerHTML = `ドライバー ${num(D.length)}人・${t.toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })} 時点のデータ<span id="visits"></span>`;
  countVisit();
  route();
}).catch(() => { main.innerHTML = '<p class="note">データを読み込めませんでした。少し待ってから読み込み直してください。</p>'; });

function bitsOf(b64) { const s = atob(b64 || ''); const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
function countBits(b64) { let n = 0; for (const v of bitsOf(b64)) { let x = v; while (x) { n += x & 1; x >>= 1; } } return n; }
const has = (bytes, i) => !!(bytes[i >> 3] & (1 << (i & 7)));

// ---------- 指で左右にはらうと、となりのタブへ（スマホ用） ----------
// 横にスクロールできる所（アップデートの列・表など）や、スライダー・入力欄・試着の画面では動かさない
(function () {
  let sx = 0, sy = 0, st = 0, ok = false;
  const scrollsX = (el) => {
    for (; el && el !== document.body; el = el.parentElement) {
      if (el.matches('nav,input,select,textarea,button,iframe,.stage,.sim,canvas')) return true;
      const o = getComputedStyle(el).overflowX;
      if ((o === 'auto' || o === 'scroll') && el.scrollWidth > el.clientWidth + 2) return true;
    }
    return false;
  };
  document.addEventListener('touchstart', (e) => {
    ok = e.touches.length === 1 && !scrollsX(e.target);
    if (!ok) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!ok) return; ok = false;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st > 700 || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
    const tabs = [...document.querySelectorAll('#nav a')], i = tabs.findIndex((a) => a.classList.contains('on'));
    if (i < 0) return;   // ドライバーのページなど、タブに入っていない画面では動かさない
    const j = i + (dx < 0 ? 1 : -1);
    if (j < 0 || j >= tabs.length) return;
    main.classList.remove('swl', 'swr'); void main.offsetWidth; main.classList.add(dx < 0 ? 'swl' : 'swr');
    location.hash = tabs[j].getAttribute('href');
  }, { passive: true });
})();

// スマホのメニュー：2行に収まる幅にする（全部の幅の半分より少し広く）
function navRows() {
  const w = $('#nav'); if (!w) return;
  if (innerWidth > 760) { w.style.removeProperty('--nw'); return; }
  const L = [...w.children].map((a) => a.offsetWidth + 4), total = L.reduce((a, b) => a + b, 0);
  let row = 0, need = total / 2;
  for (const x of L) { row += x; if (row >= need) break; }
  w.style.setProperty('--nw', Math.ceil(row + 40) + 'px');
}
addEventListener('resize', navRows); addEventListener('load', navRows); navRows();

// ---------- 画面の切り替え ----------
window.addEventListener('hashchange', route);
function route() {
  if (!D.length) return;
  clearTimeout(mePoll);
  const h = location.hash.slice(1) || 'top';
  const v = h.startsWith('d-') ? 'driver' : h.startsWith('omiyage') ? 'omiyage' : h.startsWith('deco') ? 'deco' : h.startsWith('sim') ? 'sim' : h.startsWith('map') ? 'map' : h.startsWith('ach') ? 'ach' : h;
  document.querySelectorAll('#nav a').forEach((a) => a.classList.toggle('on', a.dataset.v === v));
  const on = document.querySelector('#nav a.on'); if (on) { const p = innerWidth <= 760 ? $('#nav').parentElement : $('#nav'); const r = on.getBoundingClientRect(), pr = p.getBoundingClientRect(); p.scrollTo({ left: p.scrollLeft + r.left - pr.left - (p.clientWidth - r.width) / 2, behavior: 'smooth' }); }
  if (v === 'driver') showDriver(h.slice(2));
  else if (v === 'me') showMe();
  else if (v === 'chars') showChars();
  else if (v === 'omiyage') showOmiyage(h.split('-')[1]);
  else if (v === 'deco') showDeco(h.split('-')[1]);
  else if (v === 'sim' || h.startsWith('sim-')) showSim(h.startsWith('sim-') ? h.slice(4) : '');
  else if (v === 'commands') showCommands();
  else if (v === 'songs') showSongs();
  else if (v === 'updates') showUpdates();
  else if (v === 'space') showSpace();
  else if (v === 'dan') showDan();
  else if (v === 'top') showTop();
  else if (v === 'feat') { main.innerHTML = featHtml() || '<p class="note">まだありません。</p>'; }
  else if (v === 'feed') { main.innerHTML = feedSection() || '<p class="note">まだありません。</p>'; bindFeed(); }
  else if (v === 'map') showMap(h.startsWith('map-') ? h.slice(4) : '');
  else if (v === 'ach') showAch(h.startsWith('ach-') ? h.slice(4) : '');
  else showHome();
  if (v !== 'home') window.scrollTo(0, 0);
}
const link = (x, extra = '') => `<a class="chip" href="#d-${esc(x.i)}"><i class="dot" style="background:${color(x.c)}"></i>${esc(x.n)}${extra}</a>`;

// ---------- トップ：今週の注目ドライバー ----------
// 先週の自分のペースより、今週どれだけ伸ばしているか（書き出し側で計算した M.rise.hot）で選ぶ
function showTop() {
  const R = M.rise || {}, hot = (R.hot || []).filter((r) => BY.get(r[0]));
  const last = (R.hist || []).length ? R.hist[R.hist.length - 1] : null;
  const champ = last && last.k === R.prevWeek && BY.get(last.i);
  const nb = (R.newbies || []).filter((r) => BY.get(r[0]));
  const rk = (x) => (window.RANKS ? RANKS.of({ rideH: x.rh }).full : '');
  const why = ([i, sc, w, lw]) => {
    if (!R.ready) return `今週 <b>${km(w)}</b>`;
    if (!(lw > 0)) return `先週は走っていなかったのに、今週 <b>${km(w)}</b>`;
    const pace = lw * (R.frac || 1);
    return w >= lw ? `もう先週の <b>${km(lw)}</b> を超えて、今週 <b>${km(w)}</b>` : `先週の同じころより <b>+${km(Math.max(0, w - pace))}</b>（今週 ${km(w)}）`;
  };
  const bar = ([i, sc, w, lw]) => {
    if (!R.ready || !(lw > 0)) return '';
    const max = Math.max(w, lw), pw = Math.round((w / max) * 100), pl = Math.round((lw / max) * 100);
    return `<div class="hbar" title="今週 ${km(w)} ／ 先週 ${km(lw)}"><i class="lw" style="width:${pl}%"></i><i class="w" style="width:${pw}%"></i></div><div class="hleg"><span>今週</span><span>先週 ${km(lw)}</span></div>`;
  };
  const big = hot.slice(0, 3), rest = hot.slice(3, 12);
  const wk = R.week ? `${fmtD(R.week)}〜` : '今週';
  main.innerHTML = `<section class="sec hero">
    <h2>今週の注目ドライバー</h2>
    <p class="note">${R.ready ? `先週の自分のペースより、今週ぐんぐん距離を伸ばしている人たちです（${wk}）。` : `今週（${wk}）よく走っている人たちです。来週からは「先週の自分より伸ばしている人」を紹介します。`}3時間ごとに入れ替わります。</p>
    ${big.length ? `<div class="hot3">${big.map((r, k) => { const x = BY.get(r[0]); return `<a class="hotc" href="#d-${esc(x.i)}">
      <span class="hno">${k === 0 ? 'いちばんの注目' : '注目'}</span>
      ${ride(x, 'big')}
      <span class="hnm">${nameTag(x)}</span>
      <small class="hrk">${esc(rk(x))}・乗った日 ${num(x.d)}日${x.sk > 1 ? `・${num(x.sk)}日連続` : ''}</small>
      <span class="hwhy">${why(r)}</span>${bar(r)}</a>`; }).join('')}</div>`
    : '<p class="note">今週はまだ誰も走っていません。いま乗れば、ここにいちばんに名前が載ります。</p>'}
  </section>
  <section class="sec">${rest.length ? `<h2 style="font-size:22px">${R.ready ? '距離の急上昇' : '今週よく走っている人'}（4位から）</h2><ol class="rows hotl">${rest.map((r, k) => { const x = BY.get(r[0]); return `<li><a href="#d-${esc(x.i)}"><span class="rk">${k + 4}</span>${ride(x)}<span class="nm">${nameTag(x)}</span><span class="v">${R.ready && r[3] > 0 ? '+' + km(r[1]) : km(r[2])}</span></a></li>`; }).join('')}</ol>` : ''}
  </section>
  ${champ ? `<section class="sec"><div class="risechamp"><small>先週（${fmtD(last.k)}〜）の急上昇王</small>${link(champ)}<b>前の週より +${km(last.gain)}</b></div></section>` : ''}
  ${nb.length ? `<section class="sec"><h2 style="font-size:22px">今週はじめて乗った人</h2><p class="note">ようこそ。いっしょに日本一周しましょう。</p><div class="hits">${nb.map(([i, w]) => link(BY.get(i), `<small class="note">&nbsp;${km(w)}</small>`)).join('')}</div></section>` : ''}
  ${memberHtml()}
  <section class="sec hgo"><a href="#home">ランキング・ドライバー検索へ</a><a href="#space">みんなで走った宇宙の旅へ</a><a href="#feat">部門別の注目へ</a><a href="#feed">みんなのできごとへ</a><a href="#map">日本地図へ</a><a href="#ach">実績の一覧へ</a><a href="#chars">キャラの好感度へ</a></section>`;
}

// 部門ごとの注目（今週のガチャ・好感度・コメント・コマンド。書き出し側で数えた M.feat）
// 部門の2位から下の行（n は最初の順位）
const fRows = (L, n, v) => (L.length ? `<ol class="f2">${L.map((r, j) => `<li><a href="#d-${esc(r[0])}"><span>${j + n}</span><b>${esc(BY.get(r[0]).n)}</b><em>${v(r)}</em></a></li>`).join('')}</ol>` : '');
function featHtml() {
  const F = M.feat || {};
  const CATS = [
    ['g', '🎰', 'ガチャをいちばん回した', (r) => num(r[1]) + '回'],
    ['a', '💝', '好感度をいちばん上げた', (r) => (CH[r[2]] ? esc(CH[r[2]]) + 'へ ' : '') + '+' + num(r[1])],
    ['c', '💬', 'いちばんおしゃべりした', (r) => num(r[1]) + 'コメント'],
    ['k', '⌨️', 'コマンドをいちばん打った', (r) => num(r[1]) + '回'],
  ];
  const cards = CATS.map(([k, ic, t, v]) => {
    const L = (F[k] || []).filter((r) => BY.get(r[0]));
    if (!L.length) return '';
    const x = BY.get(L[0][0]), fc = k === 'a' && CH[L[0][2]] ? `<img class="fface" alt="${esc(CH[L[0][2]])}" src="${face(L[0][2], 1)}">` : '';
    return `<div class="fcat"><small class="ft">${ic} ${t}</small>
      <a class="f1" href="#d-${esc(x.i)}">${ride(x)}<span class="fn"><b>${nameTag(x)}</b><em>${v(L[0])}</em></span>${fc}</a>
      ${fRows(L.slice(1, 10), 2, v)}${L.length > 10 ? `<details class="fmore"><summary>${L.length}位まで見る</summary>${fRows(L.slice(10), 11, v)}</details>` : ''}</div>`;
  }).filter(Boolean);
  if (!cards.length) return '';
  return `<section class="sec"><h2>部門ごとの注目</h2><p class="note">今週（月曜0時から）の数です。コメントは中身ではなく、件数だけを数えています。</p><div class="fcats">${cards.join('')}</div></section>`;
}

// メンバーシップの紹介（強く勧めず、旅の「席」として静かに置く）
// M.members（メンバーのドライバー番号）は、配信側でメンバーが分かるようになったら書き出しに入る。ないときは名前の欄を出さない
let MEMS = null;
const isMem = (i) => (MEMS || (MEMS = new Set((M.members || []).map((m) => m[0]).filter(Boolean)))).has(i);
const JOIN = 'https://www.youtube.com/@Ateam-0/join';
function memberHtml() {
  // M.members：[ドライバーID] か、まだ乗ったことのない人は ['', 名前]
  const mem = (M.members || []).map(([i, n]) => (i && BY.get(i) ? link(BY.get(i)) : n ? `<span class="chip">${esc(n)}</span>` : '')).filter(Boolean);
  return `<section class="sec seats"><h2>この旅を、いっしょに支える席</h2>
  <p class="note">日本一周ドライブは、24時間みんなの「!乗る」で走っています。もう少し近くで旅に関わりたい人のために、YouTubeのメンバーシップがあります。</p>
  <div class="seatc">
    <div class="seat1"><b>同乗者</b><small>一緒に旅する応援席・月290円</small><p>メンバー用のバッジと絵文字が使えます。ドライブ配信のメンバー限定の演出も、これから順番に増えていきます。</p></div>
    <div class="seat1"><b>ナビゲーター</b><small>次の方向性を決める席・月490円</small><p>次の曲・キャラ・新機能を決める投票に参加できます。同乗者の特典もついてきます。</p></div>
  </div>
  ${mem.length ? `<p class="note" style="margin-top:14px">いま一緒に旅を支えてくれている人たち</p><div class="hits">${mem.join('')}</div>` : ''}
  <p class="seatgo"><a href="${JOIN}" target="_blank" rel="noopener">メンバーシップを見る（YouTube）</a></p></section>`;
}

// ---------- ランキング・検索 ----------
const rkName = (h) => (window.RANKS ? RANKS.of({ rideH: h }).full : num(h) + '時間');
const BOARDS = [['t', '今日', km], ['w', '今週', km], ['m', '今月', km], ['km', '通算', km], ['ga', '渡したおみやげ', (v) => num(v) + '個'], ['ic', '集めたおみやげ', (v) => num(v) + '種'], ['rh', '段位', rkName], ['xp', 'レベル', (v) => 'Lv' + level(v)], ['d', '乗った日数', (v) => num(v) + '日'], ['sk', '連続日数', (v) => num(v) + '日連続']];
let board = 'w', shown = 30;
function showHome() {
  main.innerHTML = `
  <section class="sec">
    <form class="search" id="sf"><label for="q">ドライバーを探す</label><input id="q" type="search" placeholder="配信で表示されている名前" autocomplete="off"></form>
    <div class="hits" id="hits"></div>
  </section>
  ${(window.UPDATES || []).length ? `<section class="sec"><h2 style="font-size:22px">最新のアップデート</h2><div class="news">${UPDATES.slice(0, 3).map((u, i) => `<a href="#updates"><small>${fmtD(u.d)}・${esc(u.tag)}</small><b>${esc(u.t)}</b></a>`).join('')}</div></section>` : ''}
  <section class="sec"><h2>ランキング</h2>
    <div class="tabs" id="bt">${BOARDS.map(([k, n]) => `<button type="button" data-k="${k}" class="${k === board ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div id="board"></div>
  </section>
  <section class="sec"><h2>歴代の王者</h2><div class="champs" id="champs"></div></section>`;
  const q = $('#q');
  q.addEventListener('input', () => hits(q.value));
  $('#sf').addEventListener('submit', (e) => { e.preventDefault(); const r = find(q.value); if (r.length) location.hash = 'd-' + r[0].i; });
  $('#bt').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; board = b.dataset.k; shown = 30; $('#bt').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); drawBoard(); });
  drawBoard(); drawChamps();
}

// みんなで地球◯周（全員の通算距離の合計。くわしくは宇宙の旅）
function earthCard() {
  const total = D.reduce((a, x) => a + (+x.km || 0), 0), laps = total / 40075;
  const left = 40075 * Math.floor(laps + 1) - total, moon = total / 768800;
  return `<a class="earth" href="#space"><small>みんなの合計 ${num(total)} km</small><b>地球 ${num(Math.floor(laps) + 1)} 周目</b>
    <span>次の1周まであと ${num(left)} km・月まで ${moon < 100 ? moon.toFixed(1) : num(moon)} 往復ぶん</span>
    <div class="bar"><i style="width:${pct((laps % 1) * 100)}"></i></div><em>宇宙の旅を見る →</em></a>`;
}

// 今週の急上昇：先週も乗った人のうち、先週の距離からいちばん伸びた人。先週乗っていない人は「今週の新人」
const nk = (s) => String(s || '').normalize('NFKC').toLowerCase().replace(/^@/, '').replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/\s+/g, '');
function find(q) {
  const k = nk(q); if (!k) return [];
  const a = D.filter((x) => nk(x.n).includes(k));
  return a.sort((x, y) => (nk(y.n) === k) - (nk(x.n) === k) || (nk(y.n).startsWith(k)) - (nk(x.n).startsWith(k)) || y.km - x.km);
}
function hits(q) {
  const r = find(q).slice(0, 24);
  $('#hits').innerHTML = !q.trim() ? '' : r.length ? r.map((x) => link(x)).join('') : '<p class="note">見つかりませんでした。配信の画面に出ている名前で探してください。</p>';
}
function drawBoard() {
  const [k, , f] = BOARDS.find((b) => b[0] === board), L = RANK[k].list;
  if (!L.length) { $('#board').innerHTML = '<p class="note">まだ記録がありません。</p>'; return; }
  const top = L.slice(0, 3), order = [1, 0, 2].filter((i) => top[i]);
  $('#board').innerHTML = `<div class="podium">${order.map((i) => `<a class="pod p${i + 1}" href="#d-${esc(top[i].i)}"><span class="no">${i + 1}位</span>${ride(top[i], 'big')}<b>${esc(top[i].n)}</b><span class="km">${f(top[i][k])}</span></a>`).join('')}</div>
  <ol class="rows">${L.slice(3, shown).map((x, i) => `<li><a href="#d-${esc(x.i)}"><span class="rk">${i + 4}</span>${ride(x)}<span class="nm">${nameTag(x)}</span><span class="v">${f(x[k])}</span></a></li>`).join('')}</ol>
  ${L.length > shown ? `<button class="more" type="button" id="more">もっと見る（全${num(L.length)}人）</button>` : ''}`;
  $('#more')?.addEventListener('click', () => { shown += 50; drawBoard(); });
}
// その人の車（配信と同じ絵・色）と、助手席のキャラの顔。車は右向きに寝かせて描く
const carName = (x) => { const c = window.CARSIM && CARSIM.byKind && CARSIM.byKind(x.car); return c ? c.name : (CARS.find((c) => c[1] === x.car) || CARS[0])[2]; };
// つけている飾り（屋根・しっぽ・オーラ・URレア）も、試着と同じ組み立てで描く。名札の枠は名前のほうに付ける
function ride(x, size) {
  const C = window.CARSIM;
  let car = '';
  if (C && C.carFor) {
    const c = C.carFor(x.car, x.xp), gp = gearParts(x.eq || {}, c);
    // 飾りまで全部が枠に入るよう、絵の広がり（車の向きで前後 y・左右 x）を計算して縮める
    const hl = (c.L + 14) * 0.95, hw = (c.W + 14) * 0.95;
    let yt = -hl, yb = hl, xw = hw;
    if (gp.aura) { yt = Math.min(yt, -131); yb = Math.max(yb, 131); xw = Math.max(xw, 131); }
    if (gp.tail) { const ty = 98 + (c.L || 38) * 1.19 - 38 * 1.19; yb = Math.max(yb, (ty - 62 + 108) * 1.19); xw = Math.max(xw, 90); }
    if (gp.roof) { yt = Math.min(yt, -hl - 10); xw = Math.max(xw, hw + 8); }
    const W = size ? 200 : 132, H = size ? 118 : 76;   // 枠の大きさ（CSS の .ride と合わせる）
    const s = Math.min(size ? 1.1 : 0.7, (W - 6) / (yb - yt), (H - 6) / (2 * xw)), dx = ((yt + yb) / 2) * s;
    car = `<span class="cvbox"><span class="mini" style="--s:${s.toFixed(3)};--dx:${dx.toFixed(1)}"><span class="car"><span class="gbox gaura">${gp.aura}</span><span class="body">${gp.tail}${C.carSVG(c, color(x.c), 1)}</span><span class="gbox groof">${gp.roof}</span></span></span></span>`;
  }
  const n = x.st && CH[x.st];
  const seat = n ? `<img class="seat" alt="助手席：${esc(n)}" title="助手席：${esc(n)}" loading="lazy" src="img/face/${esc(x.sf || x.st + '_lv01_1')}.jpg">` : '';
  return `<span class="ride${size ? ' ' + size : ''}" title="${esc(carName(x))}${n ? '・助手席：' + esc(n) : ''}">${car}${seat}</span>`;
}

// 名前の幅（全角1・半角0.6として数える）。長い名前は文字を小さくして1行に収める
function nameEm(n) { let w = 0; for (const ch of String(n || '')) w += ch.charCodeAt(0) > 255 ? 1 : 0.62; return Math.max(1, w).toFixed(1); }

function nameTag(x) {
  const fk = x.eq && x.eq.frame && String(x.eq.frame).split(':')[1], A = window.GACHA_ART;
  if (!fk || !A || !A.FRAME[fk]) return `<span>${esc(x.n)}</span>`;
  const gp = gearParts({ frame: x.eq.frame }, {});
  return `<span class="ntag" style="${esc(gp.frame)}">${gp.deco}${esc(x.n)}</span>`;
}

// 訪問者数（1日1回だけ数える。数えられなくてもページはそのまま）
function countVisit() {
  fetch('/api/visit', { method: 'POST', credentials: 'same-origin' }).then((r) => r.json()).then((v) => {
    if (!v || !v.ok) return;
    const el = $('#visits'); if (el) el.textContent = `・訪問者 のべ${num(v.total)}人（今日 ${num(v.today)}人）`;
  }).catch(() => {});
}

function drawChamps() {
  const c = M.champ || {}, row = (h, t) => { const x = BY.get(h.i); return x ? `<div class="card"><small>${t}</small>${link(x)}<small>${km(h.km)}</small></div>` : ''; };
  const H = (c.hist || []).slice().reverse().map((h) => row(h, h.type === 'week' ? `${h.k.slice(5).replace('-', '/')} からの週` : `${h.k.replace('-', '年')}月`));
  $('#champs').innerHTML = H.join('') || '<p class="note">まだいません。</p>';
}

// ---------- ドライバーのページ（公開） ----------
// 公開のページには公開の数字だけを出す。好感度の内訳・おみやげの中身・飾り・豆は本人の「自分のページ」だけ
function showDriver(id) {
  const x = BY.get(id);
  if (!x) { main.innerHTML = '<p class="note">このドライバーは見つかりませんでした。<a href="#home">ランキング・検索へ</a></p>'; return; }
  const mine = ME && ME.linked && ME.driverId === x.i;
  main.innerHTML = `${headHtml(x, false)}
  <section class="sec goals">${goals(x, false)}</section>
  ${rivals(x)}
  <div id="nearbox"></div>
  ${achBadges(x, mine)}
  ${affPublic(x)}
  <section class="sec mecta"><b>${mine ? 'これはあなたのページです' : 'このドライバーは あなた？'}</b>
    <p>好感度の内訳、集めたおみやげと日本地図の塗り絵、持っている飾り、豆は、本人だけが「自分のページ」で見られます。</p>
    <a class="go" href="#me">${mine ? '自分のページを開く' : 'Googleでログインして自分のページを見る'}</a></section>`;
  loadStops().then(() => { const b = $('#nearbox'); if (b) b.innerHTML = nearHtml(x, mine); }).catch(() => {});
}
function headHtml(x, full) {
  const R = window.RANKS, rk = R ? R.of({ rideH: x.rh }) : null, lv = level(x.xp);
  const car = carName(x);
  const pos = (k) => (RANK[k] && RANK[k].pos.get(x.i) ? `<em>${num(RANK[k].pos.get(x.i))}位</em>` : '');
  const stat = (l, v, k) => `<div class="stat"><small>${l}</small><b>${v}</b>${k ? pos(k) : ''}</div>`;
  return `<section class="sec">
    <div class="dhead">${rk ? `<img alt="${esc(rk.full)}" src="${R.icon(rk)}">` : ''}<div><h2>${esc(x.n)}</h2><div class="sub">${esc(rk ? rk.full : '')}・Lv${lv}・${esc(car)}・乗った日 ${num(x.d)}日${x.st && CH[x.st] ? `・助手席：${esc(CH[x.st])}` : ''}${isMem(x.i) ? '<span class="memk" title="YouTubeのメンバーとして旅を支えてくれています">旅を支えるメンバー</span>' : ''}</div></div>${ride(x, 'big')}</div>
    <div class="stats">${stat('通算', kmH(x.km), 'km')}${stat('今月', kmH(x.m), 'm')}${stat('今週', kmH(x.w), 'w')}${stat('今日', kmH(x.t), 't')}${stat('集めたおみやげ', `${num(x.ic)}<small class="u">/${num(codes.length)}</small>`, 'ic')}${stat('渡したおみやげ', num(x.ga) + '<small class="u">個</small>', 'ga')}${stat('連続で乗った日', num(x.sk || 0) + `<small class="u">日${x.sb > (x.sk || 0) ? `・最長${num(x.sb)}日` : ''}</small>`, 'sk')}${full ? stat('豆', num(x.b) + '<small class="u">粒</small>') + stat('ガチャ', num(x.g) + '<small class="u">回</small>') : ''}</div>
  </section>`;
}
function goals(x, full) {
  const R = window.RANKS, rk = R ? R.of({ rideH: x.rh }) : null, lv = level(x.xp);
  const out = [];
  const nc = CARS.find((c) => c[0] > lv);
  if (nc) {
    const need = 60 * (nc[0] - 1) ** 2, from = 60 * (lv - 1) ** 2, to = 60 * lv ** 2;
    out.push([`次の車「${nc[2]}」まで`, `あと ${Math.ceil((need - x.xp) / 60)} 時間`, ((x.xp - from) / (to - from)) * 100, `Lv${nc[0]}で乗り換え（今 Lv${lv}）`]);
  }
  if (rk && rk.next != null) {
    const T = RANKS.TIERS, nt = rk.div < 2 ? `${rk.name} ${RANKS.DIV[rk.div + 1]}` : (T[rk.tier + 1] ? `${T[rk.tier + 1].name}` : '');
    const span = (T[rk.tier + 1].from - T[rk.tier].from) / 3;
    out.push([`次の段位「${nt}」まで`, `あと ${rk.next < 1 ? Math.ceil(rk.next * 60) + ' 分' : rk.next.toFixed(1) + ' 時間'}`, (1 - rk.next / span) * 100, '乗っていた時間で上がります']);
  }
  if (full) {
    const best = Object.entries(x.a || {}).sort((a, b) => b[1] - a[1])[0];
    if (best && affLv(best[1]) < 20) {
      const [c, p] = best, l = affLv(p);
      out.push([`${CH[c]}の好感度 Lv${l + 1} まで`, `あと ${num(TH[l + 1] - p)} 個`, ((p - TH[l]) / (TH[l + 1] - TH[l])) * 100, x.gv > 0 ? `今すぐ渡せるおみやげが ${num(x.gv)} 個あります` : '町に着くと渡せる分が増えます']);
    } else if (!best && x.gv > 0) {
      out.push(['好感度をはじめよう', `渡せるおみやげ ${num(x.gv)} 個`, 0, 'キャラを助手席に乗せて、おみやげを渡すと好感度が上がります']);
    }
    const g = Math.floor((x.b || 0) / 150);
    out.push(g ? ['ガチャ', `${g} 回引けます`, 100, `豆 ${num(x.b)}粒（150粒で1回）`] : ['次のガチャまで', `あと ${num(150 - (x.b || 0))} km`, ((x.b || 0) / 150) * 100, '走った1kmごとに豆が1粒']);
  }
  return `<h2>次の目標</h2>${out.map(([a, b, p, s]) => `<div class="goal"><b>${a}</b><b>${b}</b><div class="bar"><i style="width:${pct(p)}"></i></div><small class="note">${s}</small></div>`).join('')}
  <a class="go" href="${LIVE}" target="_blank" rel="noopener">配信で <code style="background:none;color:#fff">!乗る</code> して進める</a>`;
}

// ライバル表示：すぐ上の人まであと何km、すぐ下の人に何km差で追われているか（名前と距離はもともと公開）
function rivals(x) {
  const gap = (d) => (d < 0.05 ? '同じ距離' : `${km(d)}（約${Math.max(1, Math.ceil((d / 50) * 60))}分）`);
  const one = (k, label) => {
    const L = RANK[k].list, p = RANK[k].pos.get(x.i);
    if (!p) return `<div class="rv"><small>${label}</small><p>まだ記録がありません。配信で <code>!乗る</code> するとここに出ます。</p></div>`;
    const up = L[p - 2], dn = L[p];
    return `<div class="rv"><small>${label}のランキング</small><b>${num(p)}位</b>
      ${up ? `<p>▲ <a href="#d-${esc(up.i)}">${esc(up.n)}</a> まで <strong>あと ${gap(up[k] - x[k])}</strong></p>` : '<p><strong>1位です！</strong> 追いかけられる立場です。</p>'}
      ${dn ? `<p>▼ <a href="#d-${esc(dn.i)}">${esc(dn.n)}</a> が <strong>${gap(x[k] - dn[k])}</strong> 差で追っています</p>` : ''}</div>`;
  };
  return `<section class="sec"><h2>ライバル</h2><div class="rivals">${one('w', '今週')}${one('km', '通算')}</div>
    <p class="note">（約◯分）は、時速50kmで走ったときに追いつくまでの時間です。</p></section>`;
}

// 公開の好感度：各キャラの上位（M.affTopN 人、ふつうは30人）に入っているときだけ出す
function affPublic(x) {
  const N = M.affTopN || 30, cards = [];
  for (const c of Object.keys(CH)) {
    const L = (M.affTop || {})[c] || [], k = L.findIndex((r) => r[0] === x.i);
    if (k >= 0) cards.push(affCard({ ...x, a: { [c]: L[k][1] } }, c, k + 1));
  }
  return `<section class="sec"><h2>好感度</h2>
    ${cards.length ? `<div class="chars">${cards.join('')}</div>` : `<p class="note">キャラごとの好感度は、各キャラの上位${N}人に入ると公開されます。</p>`}
    <p class="note">渡したおみやげは合計 ${num(x.ga)} 個${RANK.ga.pos.get(x.i) ? `（${num(RANK.ga.pos.get(x.i))}位）` : ''}。キャラごとの全部の好感度は、本人だけが自分のページで見られます。</p></section>`;
}
function affCard(x, c, rank) {
  const p = (x.a || {})[c] || 0, l = affLv(p), ot = (M.otomo || {})[c] === x.i;
  const meta = (M.chars || []).find((m) => m.k === c), title = p ? (meta && meta.titles[l - 1]) || '' : 'まだ渡していません';
  const nx = l < 20 ? ((p - TH[l]) / (TH[l + 1] - TH[l])) * 100 : 100;
  return `<div class="ch${ot ? ' ot' : ''}"><img alt="" loading="lazy" src="${face(c, p ? l : 1)}"><b>${CH[c]}${ot ? '<span class="badge">今週のお供</span>' : ''}${rank ? `<span class="badge rk">${num(rank)}位</span>` : ''}</b><span><span class="lv">${p ? 'Lv' + l : '—'}</span> <small>${esc(title)}</small></span><span><div class="bar"><i style="width:${pct(p ? nx : 0)}"></i></div><small>${num(p)}個${l < 20 && p ? `・次まで ${num(TH[l + 1] - p)}` : ''}</small></span></div>`;
}

// 2026-12-20：おみやげのレア度は出さない

// ---------- 日本地図の塗り絵（本人だけ） ----------
// 都道府県をタイルで並べた地図。おみやげを1つでも持った県を塗り、集めた割合で色を濃くする
const TILES = [[12.2, 0, 1.8, 1.5], [11.5, 2], [12, 3], [12, 4], [11, 3], [11, 4], [12, 5], [11, 6], [11, 5], [10, 5], [10, 6], [11, 7], [10, 7], [9, 7], [10, 4], [9, 4], [8, 4], [7, 5], [9, 6], [9, 5], [8, 5], [8, 7], [8, 6], [7, 7], [7, 6], [6, 6], [5, 7], [5, 6], [6, 7], [6, 8], [4, 6], [3, 6], [4, 7], [3, 7], [2, 6], [5, 8], [4, 8], [3, 8], [4, 9], [2, 7], [1, 7], [0, 8], [1, 8], [2, 8], [2, 9], [1, 9], [0, 10.6]];
function prefStats(x) {
  const bytes = bitsOf(x.it), tot = Array(47).fill(0), got = Array(47).fill(0);
  codes.forEach((c, i) => { const p = +c.slice(0, 2) - 1; tot[p]++; if (has(bytes, i)) got[p]++; });
  return { bytes, tot, got };
}
function mapSVG(S) {
  const T = 46, G = 4;
  const cells = TILES.map(([gx, gy, w = 1, h = 1], p) => {
    const f = S.tot[p] ? S.got[p] / S.tot[p] : 0, on = S.got[p] > 0, done = on && S.got[p] === S.tot[p];
    const short = PREFS[p] === '北海道' ? '北海道' : PREFS[p].replace(/[都府県]$/, '');
    const x = gx * T, y = gy * T, ww = w * T - G, hh = h * T - G;
    return `<g class="tile${on ? ' on' : ''}${done ? ' done' : ''}" data-p="${p}" tabindex="0" role="button" aria-label="${PREFS[p]} ${S.got[p]}/${S.tot[p]}">
      <title>${PREFS[p]} ${S.got[p]}/${S.tot[p]}</title>
      <rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="7" style="${on ? `fill-opacity:${(0.3 + 0.7 * f).toFixed(2)}` : ''}"/>
      <text x="${x + ww / 2}" y="${y + hh / 2 + 1}">${short}</text></g>`;
  }).join('');
  return `<svg class="jmap" viewBox="-4 -4 ${15 * T + 8} ${11.7 * T + 8}" role="img" aria-label="おみやげで塗った日本地図">${cells}</svg>`;
}
function drawMap(x) {
  const S = prefStats(x), n = S.got.filter((v) => v > 0).length;
  $('#jmapbox').innerHTML = `<div class="mapsum">${n === 47 ? '<b>全国制覇！</b> 47都道府県すべてのおみやげを持っています。' : `<b>${n} / 47</b> 都道府県を塗りました。全国制覇まで <b>あと ${47 - n} 県</b>`}</div>${mapSVG(S)}
    <p class="note">色が濃いほど、その県のおみやげを多く集めています。県を押すと中身が見られます。</p>`;
  const open = (p) => {
    const L = codes.map((c, i) => [c, i]).filter(([c]) => +c.slice(0, 2) - 1 === p);
    $('#plist').innerHTML = `<h3 style="margin-top:16px">${PREFS[p]} <small class="note">${S.got[p]} / ${S.tot[p]}</small></h3><div class="items">${L.map(([c, i]) => itemRow(c, has(S.bytes, i), arrivedAt(S, c))).join('')}</div>`;
    $('#plist').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const svg = $('#jmapbox svg');
  svg.addEventListener('click', (e) => { const g = e.target.closest('.tile'); if (g) open(+g.dataset.p); });
  svg.addEventListener('keydown', (e) => { const g = e.target.closest('.tile'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(+g.dataset.p); } });
}
function itemRow(c, own, extra = '') {
  const n = (window.ITEMS_JAPAN || {})[c] || c;
  return `<div class="item${own ? '' : ' no'}"><img alt="" src="${itemIcon(n)}"><span>${esc(n)}</span>${extra}</div>`;
}
const iconCache = new Map();
function itemIcon(name) {
  if (iconCache.has(name)) return iconCache.get(name);
  const I = window.ITEM_ICONS; if (!I) return '';
  let spec = I.OVERRIDES[name] || (I.pick && I.pick(name));
  if (!spec) spec = ['gift', { b: '#e0423a', c: '#f2c230' }];
  const rows = I.SPRITES[spec[0]] || I.SPRITES.gift, pal = { ...I.C, ...spec[1] };
  const cv = document.createElement('canvas'); cv.width = 12; cv.height = 12;
  const cx = cv.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') { cx.fillStyle = pal[ch] || '#ff00ff'; cx.fillRect(x, y, 1, 1); } }));
  const url = cv.toDataURL(); iconCache.set(name, url); return url;
}

// ---------- 飾り ----------
const ORD = { UR: 0, SR: 1, R: 2, N: 3 }, KINDS = [['roof', '屋根'], ['tail', 'しっぽ'], ['aura', 'オーラ'], ['frame', '名札の枠'], ['ur', 'URレア']];
function decoPic(it) {
  const A = window.GACHA_ART; if (!A) return '';
  try {
    if (it.kind === 'roof') return A.roofSVG(it.key);
    if (it.kind === 'tail') return `<div class="tpic">${A.tailSVG(it.key)}</div>`;
    if (it.kind === 'aura') return `<div class="apic">${A.auraDiv(it.key)}</div>`;
    if (it.kind === 'frame') return `<div class="fpic">${A.label(it.key, 'なまえ')}</div>`;
    if (it.kind === 'ur') { const u = A.UR[it.key] || {}; return `<div class="upic">${u.aura ? A.auraDiv(u.aura) : ''}${typeof u.roof === 'function' ? u.roof() : ''}</div>`; }
  } catch (e) { /* 絵がなければ空 */ }
  return '';
}
function decoCell(it, own, cnt) {
  const n = cnt != null ? cnt : (M.decoOwners || {})[it.id];
  const tag = n == null ? '' : n === 0 ? '<span class="rare r0">まだ誰も</span>' : n <= 3 ? `<span class="rare r1">超レア</span>` : '';
  return `<div class="dc ${own === false ? 'no' : 'own'}">${own ? '<b class="ck">✓</b>' : ''}<div class="dp">${decoPic(it)}</div><div class="dn">${esc(it.n)}${it.season ? ' ❄' : ''}</div><span class="rar ${it.rar}">${it.rar === 'SR' ? 'Sレア' : it.rar === 'UR' ? 'URレア' : it.rar === 'R' ? 'レア' : 'ノーマル'}</span>${n != null ? `<span class="cnt">${cnt != null ? esc(it.src) + '・' : ''}${num(n)}人${tag}</span>` : ''}</div>`;
}
// URレアを持っている人（ドライバー名と、引いた年月）。日付はイベント記録から（2026年11月20日より前の分と、名前を変えた人は分からないことがある）
const ym = (d) => { const [y, m] = d.split('-'); return `${y}年${+m}月`; };
function urOwnersHtml(L) {
  const U = M.urOwners || {};
  return `<h3 style="margin:22px 0 8px">URレアを持っている人</h3>${L.map((it) => {
    const own = (U[it.id] || []).filter(([i]) => BY.get(i));
    return `<div class="card urcard"><div class="urhead"><div class="dp">${decoPic(it)}</div><b>${esc(it.n)}</b><small class="note">${num(own.length)}人</small></div>
      ${own.length ? `<ol class="urlist">${own.map(([i, d]) => `<li><a href="#d-${esc(i)}">${esc(BY.get(i).n)}</a><small>${d ? ym(d) : '時期不明'}</small></li>`).join('')}</ol>` : '<p class="note">まだ誰も持っていません。</p>'}</div>`;
  }).join('')}<p class="note">年月は、ガチャで引いた月です。</p>`;
}
function decoOwned(x) {
  const G = window.GACHA; if (!G) return '';
  const eq = Object.values(x.eq || {}).map((id) => G.BY_ID.get(id)).filter(Boolean);
  const own = (x.inv || []).map((id) => G.BY_ID.get(id)).filter(Boolean).sort((a, b) => ORD[a.rar] - ORD[b.rar]);
  return `${eq.length ? `<h3>つけている飾り</h3><div class="deco" style="margin:10px 0 18px">${eq.map((it) => decoCell(it, true)).join('')}</div>` : ''}
  <h3>持っている飾り</h3><div class="deco" style="margin-top:10px">${own.map((it) => decoCell(it, true)).join('') || '<p class="note">まだありません。配信で <code>!ガチャ</code>（豆150粒）。</p>'}</div>`;
}
let decoKind = 'roof';
function showDeco(k) {
  const G = window.GACHA;
  if (k && KINDS.some(([x]) => x === k)) decoKind = k;
  main.innerHTML = `<section class="sec"><h2>飾り図鑑</h2><p class="note">ガチャ（豆150粒で1回）で出る車の飾り、全${G ? G.ITEMS.length : ''}種。数字は持っている人の数です。ダブるとかけらになり、かけら10個で好きな飾り（URレア以外）と交換できます。❄は冬限定。</p>
  <div class="tabs" id="dk">${KINDS.map(([k, n]) => `<button type="button" data-k="${k}" class="${k === decoKind ? 'on' : ''}">${n}</button>`).join('')}</div><div class="deco" id="dl"></div><div id="urown"></div></section>`;
  const draw = () => {
    const L = G.ITEMS.filter((x) => x.kind === decoKind).sort((a, b) => ORD[a.rar] - ORD[b.rar] || (a.season ? 1 : 0) - (b.season ? 1 : 0));
    $('#dl').innerHTML = L.map((it) => decoCell(it, null, (M.decoOwners || {})[it.id] || 0)).join('');
    $('#dl').classList.toggle('urmode', decoKind === 'ur');
    $('#urown').innerHTML = decoKind === 'ur' ? urOwnersHtml(L) : '';
  };
  $('#dk').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; decoKind = b.dataset.k; $('#dk').querySelectorAll('button').forEach((y) => y.classList.toggle('on', y === b)); draw(); });
  draw();
}

// ---------- 飾りの試着 ----------
const COLORS = [['赤', '#e0423a'], ['青', '#2f6fe0'], ['黄', '#f2c230'], ['緑', '#3aa865'], ['白', '#f4f4f4'], ['黒', '#2a2d33'], ['ピンク', '#f27bb0'], ['紫', '#8a5cf0'], ['オレンジ', '#f28a30'], ['銀', '#c3ccd8'], ['水色', '#5cc8f0'], ['灰色', '#8a929c'], ['茶', '#8b5a3c'], ['金', '#d4a62a'], ['紺', '#1f3a75'], ['黄緑', '#9bd43a'], ['シアン', '#3cd0d6'], ['ベージュ', '#e3d3b0']];
const SIM = { ci: 3, color: '#e0423a', eq: {}, name: 'なまえ', who: null, inv: null, only: false, kind: 'roof' };
function gearParts(eq, car) {
  const out = { aura: '', roof: '', tail: '', frame: '', deco: '' };
  const A = window.GACHA_ART; if (!A) return out;
  const key = (id) => (id ? String(id).split(':')[1] : '');
  const U = eq.ur ? A.UR[key(eq.ur)] : null;
  const auraK = (U && U.aura) || key(eq.aura);
  out.aura = (auraK && A.AURA[auraK] ? A.auraDiv(auraK) : '') + (U && U.under ? U.under() : '');
  const tailHtml = U && U.tail ? U.tail() : eq.tail ? A.tailSVG(key(eq.tail)) : '';
  const ty = 98 + (car.L || 38) * 1.19 - 38 * 1.19;
  if (tailHtml) out.tail = `<div class="gbox gtail"><div class="tz" style="top:${ty.toFixed(1)}px">${tailHtml}</div></div>`;
  out.roof = U && U.roof ? U.roof() : eq.roof ? A.roofSVG(key(eq.roof)) : '';
  const fk = key(eq.frame);
  if (fk && A.FRAME[fk]) { out.frame = A.FRAME[fk].css; const m = A.label(fk, '').match(/<svg class="deco[\s\S]*<\/svg>/); out.deco = m ? m[0] : ''; }
  return out;
}
function showSim(id) {
  const meX = id === 'me' && ME && ME.linked && ME.data ? { ...(BY.get(ME.driverId) || {}), ...ME.data, i: ME.driverId } : null;
  const x = meX || (id && BY.get(id));
  if (id === 'me' && !meX) { location.hash = 'me'; return; }
  // 同じ人でも「名前で開いた」と「自分のページから開いた」では読み込む中身が違うので、開き方も見る
  const src = meX ? 'me' : 'name';
  if (x && (SIM.who !== x.i || SIM.src !== src)) {
    SIM.who = x.i; SIM.src = src; SIM.name = x.n || 'なまえ'; SIM.color = color(x.c);
    SIM.ci = CARS.findIndex((c) => c[1] === x.car);
    if (SIM.ci < 0) { const lv = level(x.xp || 0); SIM.ci = 0; CARS.forEach((c, i) => { if (lv >= c[0]) SIM.ci = i; }); }
    // 持っている飾り・つけている飾りは本人だけ（自分のページから開いたときだけ読み込む）
    SIM.inv = meX ? meX.inv || [] : null; SIM.only = !!meX; SIM.eq = meX ? { ...(meX.eq || {}) } : {};
  }
  const G = window.GACHA, C = window.CARSIM;
  if (!G || !C) { main.innerHTML = '<p class="note">試着の部品を読み込めませんでした。</p>'; return; }
  main.innerHTML = `<section class="sec"><h2>飾りの試着</h2><p class="note">車・色・飾りを選ぶと、配信の画面と同じ絵で見られます。気に入ったら、下のコマンドを配信のチャットに打てばその姿になります。</p></section>
  <section class="sim">
    <div class="stage" id="stage"><div class="zoom" id="zoom"><div class="road"></div><div id="carv"></div></div></div>
    <div class="ctl">
      <div><h3>自分の車を読み込む</h3><form class="row2" id="wf"><input id="wq" type="search" placeholder="配信で表示されている名前" value="${SIM.who ? esc(BY.get(SIM.who)?.n || '') : ''}"><button class="copy" style="margin:0" type="submit">読み込む</button></form>
        <div class="hits" id="wh"></div>
        <label class="row2" style="margin-top:6px"><input type="checkbox" id="only" style="flex:none;width:22px;min-height:22px"${SIM.only ? ' checked' : ''}${SIM.inv ? '' : ' disabled'}> 持っている飾りだけ選ぶ</label>
        <p class="note" style="margin:4px 0 0">${SIM.inv ? '自分の飾りを読み込んでいます。' : '名前で読み込めるのは車と色だけです。自分の飾りは<a href="#me">自分のページ</a>から開くと読み込めます。'}</p></div>
      <div><h3>車</h3><div class="opts" id="cars">${C.FREE_CARS.map((c, i) => `<button type="button" data-i="${i}">${esc(c.name)}<small class="note">&nbsp;Lv${c.lv}</small></button>`).join('')}</div></div>
      <div><h3>色</h3><div class="opts" id="cols">${COLORS.map(([n, c]) => `<button type="button" class="sw" data-c="${c}" title="${n}" aria-label="${n}" style="background:${c}"></button>`).join('')}</div></div>
      <div><h3>飾り</h3><div class="tabs" id="sk">${KINDS.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('')}</div><div class="pick" id="pk"></div></div>
      <div class="row2"><label for="nm" style="font-weight:800">名札の名前</label><input id="nm" maxlength="12" value="${esc(SIM.name)}"><button type="button" class="copy" style="margin:0" id="rnd">おまかせ</button><button type="button" class="more" style="margin:0" id="clr">全部はずす</button></div>
      <div class="cmds" id="cmds"></div>
    </div>
  </section>`;
  const draw = () => {
    const base = C.FREE_CARS[SIM.ci], lv = base.lv, car = { ...base, gear: lv >= 20 ? 2 : lv >= 10 ? 1 : 0 }, gp = gearParts(SIM.eq, car);
    $('#carv').innerHTML = `<div class="car"><div class="gbox gaura">${gp.aura}</div><div class="body">${gp.tail}${C.carSVG(car, SIM.color, 1.5)}</div><div class="gbox groof">${gp.roof}</div><div class="lbl${gp.frame ? ' gfr' : ''}" style="${gp.frame}">${gp.deco}${esc(SIM.name)}</div></div>`;
    $('#cars').querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.i === SIM.ci));
    $('#cols').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.c.toLowerCase() === SIM.color.toLowerCase()));
    $('#sk').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.k === SIM.kind));
    const own = SIM.inv ? new Set(SIM.inv) : null;
    // 「持っている飾りだけ選ぶ」のときは、持っていない飾りは出さない
    const L = G.ITEMS.filter((it) => it.kind === SIM.kind && (!own || !SIM.only || own.has(it.id))).sort((a, b) => ORD[a.rar] - ORD[b.rar]);
    $('#pk').innerHTML = `<button type="button" data-id="" class="${SIM.eq[SIM.kind] ? '' : 'on'}"><div class="dp" style="font-weight:800">なし</div><div class="dn">はずす</div></button>` + L.map((it) => {
      const lock = own && !own.has(it.id);
      return `<button type="button" data-id="${esc(it.id)}" class="${SIM.eq[SIM.kind] === it.id ? 'on' : ''}${lock ? ' lock' : ''}"${lock && SIM.only ? ' disabled' : ''} title="${esc(it.n)}"><div class="dp">${decoPic(it)}</div><div class="dn">${esc(it.n)}</div><span class="rar ${it.rar}">${it.rar}</span></button>`;
    }).join('') + (own && SIM.only && !L.length ? '<p class="note" style="grid-column:1/-1;margin:6px 0">この場所の飾りはまだ持っていません。<code>!ガチャ</code> で集められます。</p>' : '');
    const sel = KINDS.map(([k]) => SIM.eq[k] && G.BY_ID.get(SIM.eq[k])).filter(Boolean);
    const cn = (COLORS.find((c) => c[1].toLowerCase() === SIM.color.toLowerCase()) || [])[0];
    const lines = [cn ? `!色 ${cn}` : '', ...sel.map((it) => `!つける ${it.n}`)].filter(Boolean);
    const miss = own ? sel.filter((it) => !own.has(it.id)) : [];
    $('#cmds').innerHTML = `<b>この姿にするコマンド</b><p class="note" style="margin:2px 0 6px">チャットには1回に1つずつ送ってください。続けて送るときは8秒あけます。</p>
      ${lines.map((l, i) => `<div class="cl"><code>${esc(l)}</code><button type="button" class="cbtn" data-i="${i}">コピー</button></div>`).join('') || '<span class="note">飾りを選ぶとここに出ます</span>'}
      ${SIM.eq.ur ? '<p class="note" style="margin:4px 0 0">URレアをつけると、屋根・しっぽ・オーラの見た目はURレアのものになります。</p>' : ''}
      ${miss.length ? `<p class="note" style="margin:4px 0 0">まだ持っていない飾り：${miss.map((it) => esc(it.n)).join('、')}（<code>!ガチャ</code> か、かけら10個で <code>!こうかん 名前</code>。URレアはURかけら3個）</p>` : ''}
      ${SIM.who ? `<p class="note" style="margin:4px 0 0">車は乗った時間（レベル）で育ちます。今の車：${esc(carName(BY.get(SIM.who)))}</p>` : ''}`;
    $('#cmds').querySelectorAll('.cbtn').forEach((b) => b.addEventListener('click', () => {
      const done = (t) => { $('#cmds').querySelectorAll('.cbtn').forEach((y) => { y.textContent = 'コピー'; y.classList.remove('ok'); }); b.textContent = t; b.classList.add('ok'); };
      (navigator.clipboard ? navigator.clipboard.writeText(lines[+b.dataset.i]) : Promise.reject()).then(() => done('コピーしました'), () => done('コピーできませんでした'));
    }));
  };
  const fit = () => { const st = $('#stage'); if (st) $('#zoom').style.setProperty('--z', Math.min(st.clientWidth / 230, st.clientHeight / 210, 2.4).toFixed(2)); };
  $('#cars').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { SIM.ci = +b.dataset.i; draw(); } });
  $('#cols').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { SIM.color = b.dataset.c; draw(); } });
  $('#sk').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { SIM.kind = b.dataset.k; draw(); } });
  $('#pk').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.id) SIM.eq[SIM.kind] = b.dataset.id; else delete SIM.eq[SIM.kind]; draw(); });
  $('#nm').addEventListener('input', (e) => { SIM.name = e.target.value || 'なまえ'; draw(); });
  $('#only').addEventListener('change', (e) => { SIM.only = e.target.checked; draw(); });
  $('#clr').addEventListener('click', () => { SIM.eq = {}; draw(); });
  $('#rnd').addEventListener('click', () => {
    const own = SIM.inv && SIM.only ? new Set(SIM.inv) : null, eq = {};
    for (const [k] of KINDS) {
      if (k === 'ur' && Math.random() > 0.15) continue;
      const L = G.ITEMS.filter((it) => it.kind === k && (!own || own.has(it.id)));
      if (L.length) eq[k] = L[Math.floor(Math.random() * L.length)].id;
    }
    SIM.eq = eq; if (!SIM.who) SIM.color = COLORS[Math.floor(Math.random() * COLORS.length)][1]; draw();
  });
  $('#wq').addEventListener('input', (e) => { const r = find(e.target.value).slice(0, 12); $('#wh').innerHTML = e.target.value.trim() ? r.map((y) => `<a class="chip" href="#sim-${esc(y.i)}"><i class="dot" style="background:${color(y.c)}"></i>${esc(y.n)}</a>`).join('') : ''; });
  $('#wf').addEventListener('submit', (e) => { e.preventDefault(); const r = find($('#wq').value); if (r.length) location.hash = 'sim-' + r[0].i; });
  window.removeEventListener('resize', window.__simFit || (() => {})); window.__simFit = fit; window.addEventListener('resize', fit);
  draw(); fit();
}

// ---------- 好感度 ----------
let stageChar = 'reimu';
function showChars() {
  const N = M.affTopN || 30;
  const top = (c) => ((M.affTop || {})[c] || []).filter((r) => BY.get(r[0]));
  main.innerHTML = `<section class="sec"><h2>好感度</h2><p class="note">キャラは${Object.keys(CH).length}人。好感度は視聴者ごと・キャラごとで、おみやげを1個渡すと1上がります。月曜0時に、先週いちばん多く渡した人がそのキャラの「今週のお供」になります。ここには各キャラの上位${N}人を載せています。自分の好感度と順位は「<a href="#me">自分のページ</a>」で見られます。</p>
  <div class="grid g3" style="margin-top:12px">${Object.keys(CH).map((c) => { const o = BY.get((M.otomo || {})[c]); const meta = (M.chars || []).find((m) => m.k === c); const L = top(c);
    return `<div class="card"><div class="ch" style="border:0;padding:0;margin-bottom:10px"><img alt="" src="${face(c, 6)}"><b>${esc(meta ? meta.full : CH[c])}</b><small>今週のお供</small><span>${o ? link(o) : '<small>まだいません</small>'}</span></div>
    <ol class="rows full">${L.map(([i, v], k) => { const x = BY.get(i); return `<li class="${k >= 5 ? 'more5' : ''}"><a href="#d-${esc(i)}"><span class="rk">${k + 1}</span><span class="nm"><i class="dot" style="background:${color(x.c)}"></i><span style="--n:${nameEm(x.n)}">${esc(x.n)}</span></span><span class="v">Lv${affLv(v)}<small class="note"> ${num(v)}個</small></span></a></li>`; }).join('') || '<li class="note" style="padding:10px">まだ誰も渡していません</li>'}</ol>
    ${L.length > 5 ? `<button class="more" type="button" data-open="1">${N}位まで見る</button>` : ''}</div>`; }).join('')}</div></section>
  <section class="sec"><h2>段階と呼び名</h2><div class="tabs" id="sc">${Object.entries(CH).map(([k, n]) => `<button type="button" data-k="${k}" class="${k === stageChar ? 'on' : ''}">${n}</button>`).join('')}</div><div id="st"></div>
  <p class="note">Lv5で名前を覚えてくれます。Lv6から私服、Lv18からカフェ店員の姿になります。<code>!絵 霊夢 6</code> で、今の段階までの好きな絵に変えられます。</p></section>`;
  main.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => { b.closest('.card').classList.add('open'); b.remove(); }));
  const draw = () => { const meta = (M.chars || []).find((m) => m.k === stageChar) || { titles: [] };
    $('#st').innerHTML = `<div class="scroll"><table><thead><tr><th>段階</th><th>渡した合計</th><th>呼び名</th></tr></thead><tbody>${meta.titles.map((t, i) => `<tr><td>Lv${i + 1}</td><td>${num(TH[i + 1])}個</td><td>${esc(t)}</td></tr>`).join('')}</tbody></table></div>`; };
  $('#sc').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; stageChar = b.dataset.k; $('#sc').querySelectorAll('button').forEach((y) => y.classList.toggle('on', y === b)); draw(); });
  draw();
}

// ---------- おみやげ図鑑 ----------
function showOmiyage(p) {
  const pi = Math.max(0, Math.min(46, (parseInt(p, 10) || 13) - 1));
  main.innerHTML = `<section class="sec"><h2>おみやげ図鑑</h2><p class="note">日本一周の全${num(codes.length)}市区町村に、それぞれのおみやげがあります。町に着くと手に入ります。</p>
  <p><label for="ps" style="font-weight:800;margin-right:8px">都道府県</label><select id="ps">${PREFS.map((n, i) => `<option value="${i + 1}"${i === pi ? ' selected' : ''}>${n}</option>`).join('')}</select></p>
  <div class="items" id="ol"></div></section>`;
  $('#ps').addEventListener('change', (e) => { location.hash = 'omiyage-' + e.target.value; });
  const L = codes.map((c, i) => [c, i]).filter(([c]) => +c.slice(0, 2) - 1 === pi);
  $('#ol').innerHTML = L.map(([c]) => itemRow(c, true)).join('') || '<p class="note">この県にはおみやげがありません。</p>';
}

// ---------- アップデート履歴 ----------
const fmtD = (d) => { const [y, m, dd] = d.split('-'); return `${y}/${+m}/${+dd}`; };
function showUpdates() {
  const U = window.UPDATES || [];
  main.innerHTML = `<section class="sec"><h2>アップデート履歴</h2><p class="note">配信に入った新しい機能とサイトの更新です。新しい順に並んでいます。</p>
  ${U.map((u) => `<article class="upd"><div><time datetime="${esc(u.d)}">${fmtD(u.d)}</time><br><span class="utag ${esc(u.tag)}">${esc(u.tag)}</span></div><div><h3>${esc(u.t)}</h3><ul>${u.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div></article>`).join('')}</section>`;
}

// ---------- コマンド ----------
function showCommands() {
  const C = [
    ['走る', [['!乗る 作業名', '!ride', '車に乗って日本一周に参加（作業名はなくてもOK）'], ['!作業 作業名', '!task', '作業名を変える'], ['!降りる', '!leave', '車を降りる']]],
    ['見る', [['!現在地', '!where', '今どの町にいるか'], ['!ステータス', '!status', 'レベル・順位・おみやげの数'], ['!順位', '!rank', '今日・今週・今月・通算の順位と距離']]],
    ['ガチャ', [['!豆', '!beans', '豆の数（走った1kmで1粒）'], ['!ガチャ', '!gacha', '豆150粒で1回'], ['!10連', '!gacha10', '豆1500粒で10回まとめて（確率は1回ずつと同じ）'], ['!もちもの', '!items', '持っている飾りの一覧'], ['!つける 名前', '!equip', '飾りをつける'], ['!はずす しっぽ', '!unequip', '屋根／しっぽ／オーラ／名札／全部 をはずす'], ['!こうかん 名前', '!trade', 'かけら10個で好きな飾りと交換。URレアはURかけら3個で交換']]],
    ['図鑑', [['!屋根 !しっぽ !オーラ !名札 !UR', '!roof !tail !aura !frame !ur', 'その場所の飾りを全部見る（持っている物はくっきり）']]],
    ['好感度', [['!乗せる 霊夢', '!invite reimu', 'キャラを助手席に乗せる（乗せ換えは5分に1回）'], ['!渡す 10', '!give 10', 'おみやげを渡す（数なしで1個、「全部」で全部）'], ['!降ろす', '!dropoff', '助手席のキャラを降ろす'], ['!好感度', '!affection', '全キャラの好感度の一覧'], ['!絵 霊夢 6', '!art reimu 6', '今の段階までの好きな絵にする']]],
    ['その他', [['!名前 ○○', '!name', '表示する名前を変える'], ['!色 赤', '!color red', '車の色を変える'], ['!データ削除', '!deletedata', '自分の記録を消す（サイトの本人用データと連携も消えます）'], ['!連携 123456', '!link 123456', 'サイトの「自分のページ」とつなぐ（6桁はサイトで出す）']]],
  ];
  main.innerHTML = `<section class="sec"><h2>コマンド</h2><p class="note">配信のチャットに打つだけ。「!」の代わりに「/」でも使えます。英語のコマンドだと英語で答えます。</p>
  ${C.map(([g, rows]) => `<h3 style="margin:18px 0 6px">${g}</h3><div class="scroll"><table><thead><tr><th>コマンド</th><th>英語</th><th>できること</th></tr></thead><tbody>${rows.map((r) => `<tr><td><code>${esc(r[0])}</code></td><td><code>${esc(r[1])}</code></td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>`).join('')}
  <p class="note" style="margin-top:18px">乗っている時間で距離・レベル・豆がたまります。乗車1分で経験値1、Lv10はおよそ81時間です。</p></section>`;
}

// ---------- 曲リスト（2027-01-02）：配信で流れている曲。書き出しのたびに配信の曲目リストから作る（M.songs） ----------
const SONG_ORDER = ['紅魔郷', '妖々夢', '萃夢想', '永夜抄', '花映塚', '文花帖', '風神録', '緋想天', '地霊殿', '星蓮船', '非想天則', 'ダブルスポイラー', '妖精大戦争', '神霊廟', '心綺楼', '輝針城', '深秘録', '紺珠伝', '憑依華', '天空璋', '鬼形獣', '虹龍洞', '獣王園', '錦上京', '靈異伝', '封魔録', '夢時空', '幻想郷', '怪綺談', '蓬莱人形', '蓮台野夜行', '夢違科学世紀', '卯酉東海道', '大空魔術', '鳥船遺跡'];
function showSongs() {
  const S = (M.songs || []).slice();
  if (!S.length) { main.innerHTML = '<section class="sec"><h2>曲リスト</h2><p class="note">まだありません。次の更新で出ます。</p></section>'; return; }
  const rank = (g) => { const i = SONG_ORDER.indexOf(g); return i < 0 ? 999 : i; };
  const groups = new Map();
  for (const x of S) { const g = x.g || 'そのほか'; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(x); }
  const gs = [...groups.entries()].sort((a, b) => rank(a[0]) - rank(b[0]) || a[0].localeCompare(b[0], 'ja'));
  const nm = (t) => t.replace(/^【[^】]+】/, '');
  main.innerHTML = `<section class="sec"><h2>曲リスト <small class="note">全${S.length}曲</small></h2>
  <p class="note">24時間ドライブ配信で流れている、Ateam のカフェアレンジです（シャッフルで流れます）。キャラの名前がある曲は、流れると配信の右下にそのキャラが出てきます。曲が増えると、ここにも自動で増えます。</p>
  ${gs.map(([g, xs]) => `<h3 style="margin:18px 0 6px">${esc(g)} <small class="note">${xs.length}曲</small></h3><div class="scroll"><table style="table-layout:fixed;width:100%"><colgroup><col style="width:58%"><col></colgroup><tbody>${xs.map((x) => `<tr><td>${esc(nm(x.t))}</td><td class="note">${esc((x.c || []).join('・'))}</td></tr>`).join('')}</tbody></table></div>`).join('')}</section>`;
}

// ---------- 段位図鑑（2026-12-20） ----------
// 段位は乗っていた時間の合計で上がる。各段位のエンブレム・必要な時間・いまその段位にいる人数
function showDan() {
  const R = window.RANKS;
  if (!R) { main.innerHTML = '<p class="note">段位の部品を読み込めませんでした。</p>'; return; }
  // 段位の一覧は配信の ranks.js（書き出しのたびに写す）。新しい段位が増えれば自動で出る
  // まだ誰もたどり着いていない段位は隠す（いちばん上の人がいる段まで出す）
  const T = R.TIERS, cnt = {};
  let maxT = 0, maxD = 0;
  for (const x of D) {
    const k = R.of({ rideH: x.rh });
    cnt[k.tier + '-' + k.div] = (cnt[k.tier + '-' + k.div] || 0) + 1;
    if (k.tier > maxT || (k.tier === maxT && k.div > maxD)) { maxT = k.tier; maxD = k.div; }
  }
  const hrs = (h) => (h < 1 ? Math.round(h * 60) + '分' : (Math.round(h * 10) / 10) + '時間');
  const ico = (i, d) => R.icon({ tier: i, div: d, key: 'v2-' + i + '-' + d });
  const lead = D.filter((x) => { const k = R.of({ rideH: x.rh }); return k.tier === maxT && k.div === maxD; }).sort((a, b) => b.rh - a.rh);
  const cards = T.slice(0, maxT + 1).map((t, i) => {
    if (t.top) {
      return '<div class="card dant top"><img alt="" src="' + R.icon({ tier: i, div: 3, key: 'v2-' + i }) + '"><div><b>' + esc(t.name) + '</b><small>' + esc(t.en) + '</small><p>' + num(t.from) + '時間から</p><p class="note">' + num(cnt[i + '-3'] || 0) + '人</p></div></div>';
    }
    const span = T[i + 1].from - t.from;
    const rows = [0, 1, 2].map((d) => (i === maxT && d > maxD)
      ? '<tr class="lock"><td>🔒 ' + R.DIV[d] + '</td><td>？？？</td><td>—</td></tr>'
      : '<tr><td><img alt="" src="' + ico(i, d) + '"> ' + R.DIV[d] + '</td><td>' + hrs(t.from + (span / 3) * d) + 'から</td><td>' + num(cnt[i + '-' + d] || 0) + '人</td></tr>').join('');
    return '<div class="card dant"><img alt="" src="' + ico(i, i === maxT ? maxD : 2) + '"><div><b>' + esc(t.name) + '</b><small>' + esc(t.en) + '</small><table class="dtab"><tbody>' + rows + '</tbody></table></div></div>';
  }).join('');
  const more = maxT < T.length - 1
    ? '<div class="card dant hid"><div class="q">？</div><div><b>この先の段位</b><small>？？？</small><p class="note">まだ誰もたどり着いていません。最初にたどり着く人が出ると、ここに現れます。</p></div></div>'
    : '';
  main.innerHTML = '<section class="sec"><h2>段位図鑑</h2><p class="note">段位は、配信で車に乗っていた時間の合計で上がります。幻想郷の場所にちなんだ段位で、各段位は「参 → 弐 → 壱」の3段。人数は、いまその段にいるドライバーの数です。まだ誰もたどり着いていない段位は隠してあります。</p><div class="dan">' + cards + more + '</div>' + (lead.length ? '<h3 style="margin:20px 0 8px">いちばん先を走っている人（' + esc(T[maxT].name) + (T[maxT].top ? '' : ' ' + R.DIV[maxD]) + '）</h3><div class="hits">' + lead.slice(0, 20).map((x) => link(x)).join('') + '</div>' : '') + '</section>';
}

// ---------- 町に着いた日時（本人だけ。1周目） ----------
// v1：[[町の番号, 日の番号], …]（日が変わったところだけ）・vt：{町の番号: "時:分"}・pa：1周目に通った町の数
let STOPS = null, STOP_IDX = null;
async function loadStops() {
  if (!STOPS) { STOPS = await fetch('data/stops.json').then((r) => r.json()); STOP_IDX = new Map(); STOPS.forEach((s, i) => { if (!STOP_IDX.has(s[0])) STOP_IDX.set(s[0], i); }); }
  return STOPS;
}
const LAP_BASE = Date.UTC(2026, 10, 1);
const dayNoText = (n) => { const d = new Date(LAP_BASE + n * 864e5); return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日`; };
function arrivalOf(S, i) {
  const v1 = S.v1 || [];
  if (!v1.length || i >= (S.pa || 0) || i < v1[0][0]) return null;
  let d = null; for (const x of v1) { if (x[0] <= i) d = x[1]; else break; }
  return d == null ? null : { day: d, t: (S.vt || {})[i] || '' };
}
const arrText = (a) => (a ? `${dayNoText(a.day)}${a.t ? ' ' + a.t : ''}` : '');
function arrivedAt(S, code) {
  if (!STOP_IDX) return '';
  const a = arrivalOf(S, STOP_IDX.get(code));
  return a ? `<small class="arr">${arrText(a)}着</small>` : '';
}
function arrivalsHtml(S) {
  if (!STOPS || !(S.v1 || []).length) return '<p class="note">着いた日時の記録はまだありません。</p>';
  const L = [];
  for (let i = (S.pa || 0) - 1; i >= 0; i--) { const a = arrivalOf(S, i); if (a && /^\d{5}$/.test(STOPS[i][0])) L.push([i, a]); }
  return `<form class="search" id="af" style="padding:12px"><label for="aq" style="font-size:16px">町を探す</label><input id="aq" type="search" placeholder="市区町村の名前" autocomplete="off"></form>
    <ol class="arrl" id="al">${L.slice(0, 30).map(([i, a]) => arrRow(i, a)).join('')}</ol>
    <p class="note">新しい順に30件を出しています。1周目に着いた日時です（2026年11月18日より前の分は記録がありません。時刻は配信の記録から分かった分だけ）。</p>`;
}
const arrRow = (i, a) => `<li><span>${esc(STOPS[i][2])} <b>${esc(STOPS[i][1])}</b></span><time>${arrText(a)}</time></li>`;
function bindArrivals(S) {
  const q = $('#aq'); if (!q) return;
  $('#af').addEventListener('submit', (e) => e.preventDefault());
  q.addEventListener('input', () => {
    const k = nk(q.value), out = [];
    for (let i = (S.pa || 0) - 1; i >= 0 && out.length < 60; i--) { const s = STOPS[i]; if (!/^\d{5}$/.test(s[0]) || (k && !nk(s[1]).includes(k) && !nk(s[2]).includes(k))) continue; const a = arrivalOf(S, i); if (a) out.push(arrRow(i, a)); else if (k) out.push(`<li><span>${esc(s[2])} <b>${esc(s[1])}</b></span><time class="note">記録なし</time></li>`); }
    $('#al').innerHTML = out.join('') || '<li class="note">見つかりませんでした。</li>';
  });
}

// ---------- 好感度の絵（本人だけ。開放した段階まで。1段階に代表の1枚） ----------
// 2026-12-22：差分を全部見せるのをやめて、段階ごとに1枚（meta.affRep：となりの段階と似ない絵を選んだもの。なければ番号のいちばん小さい絵）。残りの差分は配信でのお楽しみ
let galChar = null, galLv = 1;
const GAL_COL = { reimu: ['#d7263d', '#ffd1d8'], marisa: ['#d9a400', '#fff0b8'], sakuya: ['#5f83c4', '#dfe8fb'], remilia: ['#a01d48', '#e9c8ff'], youmu: ['#3a9a6a', '#dcf5e8'], cirno: ['#2aa3dc', '#d6f2ff'], flandre: ['#e0393e', '#ffe27a'], sanae: ['#2e9a73', '#cfe9ff'], suwako: ['#c99a1a', '#e2d2ff'], tenshi: ['#3b86dc', '#ffd2c6'], shinki: ['#b8336a', '#d9ccff'] };
const galRep = (a) => (a || []).slice().sort((x, y) => (+x || 0) - (+y || 0) || String(x).localeCompare(String(y)))[0];
const galSrc = (c, l, imgs) => { const p = ((M.affRep || {})[c] || {})[l], n = p != null && (imgs[l] || []).includes(String(p)) ? String(p) : galRep(imgs[l]); return n == null ? '' : `/api/aff-img?c=${encodeURIComponent(c)}&lv=${l}&n=${encodeURIComponent(n)}`; };
function galleryHtml(S) {
  return `<div class="tabs" id="gc">${Object.keys(CH).map((c) => `<button type="button" data-c="${c}" class="${c === galChar ? 'on' : ''}">${esc(CH[c])}</button>`).join('')}</div><div id="gv"></div>`;
}
function drawGallery(S, dir = 0) {
  const el = $('#gv'); if (!el) return;
  if (!galChar) { el.innerHTML = '<p class="note">キャラを選ぶと、開放した段階の絵が見られます。</p>'; return; }
  const p = (S.a || {})[galChar] || 0, lv = affLv(p), imgs = (M.affImg || {})[galChar] || {};
  if (galLv > lv) galLv = lv; if (galLv < 1) galLv = 1;
  const meta = (M.chars || []).find((m) => m.k === galChar), tt = (l) => (meta && meta.titles[l - 1]) || '';
  const [c1, c2] = GAL_COL[galChar] || ['#8a5a44', '#f4e2d6'], src = galSrc(galChar, galLv, imgs);
  const nx = lv < 20 ? TH[lv + 1] - p : 0, pr = lv < 20 ? ((p - TH[lv]) / (TH[lv + 1] - TH[lv])) * 100 : 100;
  el.innerHTML = `<div class="gx" style="--c1:${c1};--c2:${c2}">
    <div class="gx-stage" id="gxs" tabindex="0" aria-label="${esc(CH[galChar])}の絵。左右のキーで段階を変えられます">
      <div class="gx-fig">${src ? `<img class="gx-img${dir ? (dir > 0 ? ' in-r' : ' in-l') : ' in'}" alt="${esc(CH[galChar])} Lv${galLv}${tt(galLv) ? '「' + esc(tt(galLv)) + '」' : ''}" src="${src}">` : '<p class="note">この段階の絵はありません。</p>'}</div>
      <div class="gx-info">
        <div class="gx-name">${esc((meta && meta.full) || CH[galChar])}</div>
        <div class="gx-lv"><small>Lv</small>${galLv}<span>/ 20</span></div>
        ${tt(galLv) ? `<div class="gx-title">「${esc(tt(galLv))}」</div>` : ''}
        <div class="gx-prog"><div><b>好感度 Lv${lv}</b><span>${num(p)}個</span></div><div class="gx-bar"><i style="width:${pct(pr)}"></i></div>
          <small>${lv < 20 ? `次の絵（Lv${lv + 1}）まで、おみやげあと ${num(nx)} 個` : 'すべての絵を開放しました'}</small></div>
        <div class="gx-nav"><button type="button" data-d="-1" aria-label="前の段階"${galLv <= 1 ? ' disabled' : ''}>‹</button><button type="button" data-d="1" aria-label="次の段階"${galLv >= lv ? ' disabled' : ''}>›</button></div>
      </div>
    </div>
    <ol class="gx-strip" id="gxl">${Array.from({ length: 20 }, (_, i) => i + 1).map((l) => {
      if (l > lv) return `<li class="lock"><span class="gx-q" aria-hidden="true"></span><b>Lv${l}</b><small>${l === lv + 1 ? `あと${num(TH[l] - p)}個` : `${num(TH[l])}個`}</small></li>`;
      const s = galSrc(galChar, l, imgs);
      return `<li><button type="button" data-l="${l}" class="${l === galLv ? 'on' : ''}" aria-label="Lv${l}${tt(l) ? '「' + esc(tt(l)) + '」' : ''}">${s ? `<img alt="" loading="lazy" src="${s}">` : ''}<b>Lv${l}</b></button></li>`;
    }).join('')}</ol>
    <p class="note">段階ごとに代表の1枚を見られます。ほかの表情や姿は、配信の助手席でのお楽しみです。</p>
  </div>`;
  const go = (l, d) => { if (l < 1 || l > lv || l === galLv) return; galLv = l; drawGallery(S, d); const z = $('#gxs'); if (z) z.focus({ preventScroll: true }); };
  $('#gxl').addEventListener('click', (e) => { const b = e.target.closest('button[data-l]'); if (b) go(+b.dataset.l, +b.dataset.l > galLv ? 1 : -1); });
  el.querySelector('.gx-nav').addEventListener('click', (e) => { const b = e.target.closest('button[data-d]'); if (b) go(galLv + +b.dataset.d, +b.dataset.d); });
  $('#gxs').addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(galLv + 1, 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(galLv - 1, -1); } });
  const on = $('#gxl .on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
}
function bindGallery(S) {
  const t = $('#gc'); if (!t) return;
  // はじめは、いちばん仲良しのキャラ（助手席のキャラがいればそのキャラ）。段階は今のレベル
  if (!galChar) { const best = Object.entries(S.a || {}).sort((x, y) => y[1] - x[1])[0]; galChar = (S.st && CH[S.st] ? S.st : best ? best[0] : Object.keys(CH)[0]); galLv = affLv(((S.a || {})[galChar]) || 0); t.querySelectorAll('button').forEach((y) => y.classList.toggle('on', y.dataset.c === galChar)); }
  t.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; galChar = b.dataset.c; galLv = affLv(((S.a || {})[galChar]) || 0); t.querySelectorAll('button').forEach((y) => y.classList.toggle('on', y === b)); drawGallery(S); });
  drawGallery(S);
}

// ---------- 宇宙の旅（lib/space.js で描く） ----------
let spRO = null, spRaf = 0;
function showSpace() {
  const S = window.SpaceTrip;
  if (!S) { main.innerHTML = '<p class="note">宇宙の旅を読み込めませんでした。読み込み直してください。</p>'; return; }
  const total = D.reduce((a, x) => a + (+x.km || 0), 0), month = D.reduce((a, x) => a + (+x.m || 0), 0);
  const [yy, mm, dd] = String(M.day || '').split('-').map(Number), base = yy ? new Date(yy, mm - 1, dd) : new Date();
  const pace = dd ? month / dd : 0, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  main.innerHTML = `<section class="sec"><div class="sp-hero">
    <canvas id="spmap" role="img" aria-label="地球から恒星までの距離を対数で並べた宇宙の航路と、みんなの車が今いる場所"></canvas>
    <div class="sp-over"><h2>みんなの車は、いま宇宙のここ</h2><div class="sp-big" id="sptotal"></div><div class="sp-facts" id="spfacts"></div></div>
    <button class="sp-play" id="spplay" type="button">出発から再生</button></div></section>
  ${M.spaceHist ? `<section class="sec"><h2>旅の歴史</h2>
    <p class="note">日付を動かすと、その日の終わりにみんなの車がどこまで来ていたかを見られます。</p>
    <div class="sp-hist"><input type="range" id="sphr" aria-label="日付"><output id="spho"></output></div>
    <h3 style="margin:16px 0 8px">できごと</h3><ol class="sp-tl" id="sptl"></ol>
    <details class="sp-days"><summary>毎日の記録</summary><div class="scroll"><table><thead><tr><th>日付</th><th>その日に走った距離</th><th>走った人</th><th>合計</th><th>地球</th></tr></thead><tbody id="spdt"></tbody></table></div></details>
    <p class="note">配信の日報（みんなの合計走行距離）から作っています。記録は2026年11月20日からです。</p></section>` : ''}
  <section class="sec"><h2 id="spnh"></h2><div class="sp-lead" id="splead"></div><div class="sp-bar" aria-hidden="true"><i id="sppb"></i></div>
    <canvas id="spleg" role="img" aria-label="ひとつ前の天体から次の天体までを実際の比率で描いた区間図"></canvas>
    <p class="note">ドライバー全員の通算距離の合計です。ペースは今月の合計を${dd || 0}日で割った1日約${num(pace / 1e4)}万kmで計算しています。</p></section>
  <section class="sec"><h2>目的地リスト</h2><ol class="sp-list" id="splist"></ol>
    <p class="note" style="margin-top:14px">惑星は位置がいつも動くので「いちばん近づいたときの距離」で並べています。上の絵は10倍ごとに同じ幅の目盛り（対数）で、区間図だけ実際の比率です。出典：<a href="https://www.ncsm.city.nagoya.jp/study/astro/solarsystem_data_2016.pdf" target="_blank" rel="noopener">名古屋市科学館「太陽系のデータ」</a>、<a href="https://earthsky.org/space/voyager-1-1-light-day-from-earth-november-17-18-2026/" target="_blank" rel="noopener">EarthSky</a>（1光日）。ほかは一般的な値で「約」です。</p></section>`;
  let km = total;
  const lightT = (s) => s < 60 ? s.toFixed(1) + '秒' : s < 3600 ? (s / 60).toFixed(1) + '分' : s < 172800 ? (s / 3600).toFixed(1) + '時間' : num(s / 86400) + '日';
  function text() {
    const st = S.state(km), nb = st.nb, a = st.pb ? st.pb.km : 0, moon = km / 768800;
    $('#sptotal').innerHTML = `${num(km)}<small>km</small>`;
    $('#spfacts').innerHTML = [`地球<b>${num(Math.floor(km / 40075) + 1)}</b>周目`, `月まで<b>${moon < 100 ? moon.toFixed(1) : num(moon)}</b>往復`, `光なら<b>${lightT(km / S.C)}</b>の距離`].map((t) => `<span>${t}</span>`).join('');
    $('#spnh').textContent = nb ? `次の目的地は${nb.n}` : 'いちばん近い恒星に着きました';
    const pct = nb ? (km - a) / (nb.km - a) * 100 : 100;
    $('#sppb').style.width = Math.max(0.5, Math.min(100, pct)).toFixed(1) + '%';
    const cell = (s, v, t) => `<div><small>${esc(s)}</small><strong>${esc(v)}</strong><span>${esc(t)}</span></div>`;
    $('#splead').innerHTML = (nb ? cell(`${nb.n}まで`, `あと${S.jp(nb.km - km)}`, `${st.pb ? st.pb.n : '地球'}から${pct.toFixed(1)}%・${S.eta(nb.km - km, pace, base)}`) : '')
      + (st.next && st.next !== nb ? cell(`次の区切り：${st.next.n}`, `あと${S.jp(st.next.km - km)}`, S.eta(st.next.km - km, pace, base)) : '')
      + cell('通った目印', `${S.MILES.filter((m) => m.km <= km).length} / ${S.MILES.length}`, st.prev ? `最後に通ったのは${st.prev.n}` : 'これから出発');
    $('#splist').innerHTML = S.MILES.map((m) => { const ok = m.km <= km; return `<li class="${ok ? 'ok' : ''}${m === st.next ? ' now' : ''}"><b>${esc(m.n)}</b><em>${esc(ok ? '通過' : S.jp(m.km))}</em><p>${esc(ok ? (m.s || S.jp(m.km)) : `あと${S.jp(m.km - km)}・${S.eta(m.km - km, pace, base)}`)}</p></li>`; }).join('');
  }
  function draw() { const c = $('#spmap'); if (!c) { spRO && spRO.disconnect(); return; } S.drawMap(c, km, $('.sp-over').offsetHeight); S.drawLeg($('#spleg'), km); }
  function set(v) { km = v; text(); draw(); }
  function play() {
    cancelAnimationFrame(spRaf);
    if (still) { set(total); return; }
    const t0 = performance.now(), l1 = Math.log10(Math.max(total, 1e4));
    const step = (t) => { if (!$('#spmap')) return; const p = Math.min(1, (t - t0) / 2600), e = 1 - (1 - p) ** 3; set(p < 1 ? 10 ** (4 + (l1 - 4) * e) : total); if (p < 1) spRaf = requestAnimationFrame(step); };
    spRaf = requestAnimationFrame(step);
  }
  $('#spplay').addEventListener('click', play);
  spRO && spRO.disconnect(); spRO = new ResizeObserver(draw); spRO.observe($('#spmap'));
  if (document.fonts) document.fonts.ready.then(draw);
  // 旅の歴史：各日の終わりの合計（M.spaceHist）
  const H = M.spaceHist;
  if (H && $('#sphr')) {
    const fmt = (d) => { const [, m, dd] = d.split('-'); return `${+m}月${+dd}日`; };
    const pts = [...H.days.map(([d, dk, cum, n]) => ({ d, dk, cum, n })), { d: H.today[0], dk: H.today[1], cum: total, n: 0, now: true }];
    const r = $('#sphr'); r.min = 0; r.max = pts.length - 1; r.value = pts.length - 1;
    const show = (k) => { const q = pts[k]; r.value = k; cancelAnimationFrame(spRaf); $('#spho').innerHTML = `<b>${fmt(q.d)}${q.now ? '（今）' : 'の終わり'}</b>　合計 ${num(q.cum)} km（その日 +${num(q.dk)} km）`; set(q.cum); };
    r.addEventListener('input', () => show(+r.value));
    // 目印を通った日
    const ev = S.MILES.filter((m) => m.km <= total).map((m) => { const k = pts.findIndex((q) => q.cum >= m.km); return { m, k, early: m.km <= H.before }; });
    $('#sptl').innerHTML = ev.slice().reverse().map(({ m, k, early }) => `<li><button type="button" data-k="${early ? 0 : k}"><time>${early ? '11月19日まで' : fmt(pts[k].d)}</time><b>${esc(m.n)}</b><span>${esc(S.jp(m.km))}</span></button></li>`).join('');
    $('#sptl').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { show(+b.dataset.k); $('#spmap').scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
    $('#spdt').innerHTML = pts.slice().reverse().map((q, j) => `<tr><td><button type="button" class="lnk" data-k="${pts.length - 1 - j}">${fmt(q.d)}${q.now ? '（今日・途中）' : ''}</button></td><td>${num(q.dk)} km</td><td>${q.n ? num(q.n) + '人' : '—'}</td><td>${num(q.cum)} km</td><td>${num(Math.floor(q.cum / 40075) + 1)}周目</td></tr>`).join('');
    $('#spdt').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { show(+b.dataset.k); $('#spmap').scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
    $('#spho').innerHTML = `<b>${fmt(pts[pts.length - 1].d)}（今）</b>　合計 ${num(total)} km`;
  }
  set(total);
  play();
}

// ---------- 自分のページ（Googleでログイン → 配信チャットで !連携 → 本人用データ） ----------
let mePoll = 0, CFG = null;
async function getJSON(u) { const r = await fetch(u, { credentials: 'same-origin', cache: 'no-store' }); if (!r.ok) throw new Error(r.status); return r.json(); }
async function post(u, body) { return fetch(u, { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) }); }
async function loadMe() { ME = await getJSON('/api/me'); return ME; }
function meBox(h) { const b = $('#mebox'); if (b) b.innerHTML = h; }
function loadGIS() {
  return new Promise((res, rej) => {
    if (window.google && google.accounts && google.accounts.id) return res();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = res; s.onerror = rej; document.head.appendChild(s);
  });
}
async function showMe() {
  main.innerHTML = '<section class="sec"><h2>自分のページ</h2><div id="mebox"><p class="note">読み込み中…</p></div></section>';
  try { CFG = CFG || await getJSON('/api/config'); } catch { CFG = null; }
  if (!CFG || !CFG.ready) { meBox('<p class="note">自分のページは準備中です。もうしばらくお待ちください。</p>'); return; }
  let st;
  try { st = await loadMe(); } catch { meBox('<p class="note">読み込めませんでした。少し待ってから読み込み直してください。</p>'); return; }
  if (location.hash !== '#me') return;
  if (!st.login) return meLogin();
  if (!st.linked) return meLink(st);
  meFull(st);
}
async function meLogin() {
  meBox(`<div class="mecard"><p>Googleでログインすると、自分の好感度・集めたおみやげ・日本地図の塗り絵・持っている飾り・豆が見られます。</p>
    <ol class="steps"><li>Googleでログインする</li><li>画面に出た6桁のコードを、配信のチャットに <code>!連携 123456</code> と打つ（最初の1回だけ）</li><li>自分のページが開きます</li></ol>
    <div id="gbtn" style="min-height:44px"></div>
    <p class="note">受け取るのはGoogleのアカウントを見分けるための番号だけで、名前やメールアドレスは保存しません。${CFG.privacyUrl ? `<a href="${esc(CFG.privacyUrl)}" target="_blank" rel="noopener">プライバシーポリシー</a>` : ''}</p></div>`);
  try { await loadGIS(); } catch { meBox('<p class="note">Googleのログインを読み込めませんでした。広告ブロックなどを止めて、読み込み直してください。</p>'); return; }
  google.accounts.id.initialize({
    client_id: CFG.googleClientId, ux_mode: 'popup', auto_select: false,
    callback: async (r) => {
      const res = await post('/api/login', { credential: r.credential });
      if (res.ok) showMe(); else meBox('<p class="note">ログインできませんでした。もう一度お試しください。</p>');
    },
  });
  const el = $('#gbtn'); if (el) google.accounts.id.renderButton(el, { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', locale: 'ja' });
}
function meLink(st) {
  const c = st.code;
  meBox(`<div class="mecard">${c ? `<p>配信のチャットに、次のとおり打ってください。<b>10分</b>で切れます。</p>
      <div class="codebox"><code>!連携 ${esc(c.code)}</code><button type="button" class="copy" id="cpy">コピー</button></div>
      <p class="note">連携できると、このページが自動で切り替わります（${new Date(c.expiresAt).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })} まで有効）。配信はこちら：<a href="${LIVE}" target="_blank" rel="noopener">ライブを見る</a></p>`
    : `<p>ログインできました。次に、配信のチャットであなたのドライバーとつなぎます（最初の1回だけ）。</p><button type="button" class="go" id="mkcode">連携コードを出す</button>`}
    <p style="margin-top:18px"><button type="button" class="more" id="lo">ログアウト</button></p></div>`);
  $('#mkcode')?.addEventListener('click', async () => {
    const r = await post('/api/link-code');
    if (r.ok) { const j = await r.json(); meLink({ code: j }); } else meBox('<p class="note">コードを出せませんでした。読み込み直してください。</p>');
  });
  $('#cpy')?.addEventListener('click', (e) => { const b = e.target; (navigator.clipboard ? navigator.clipboard.writeText(`!連携 ${c.code}`) : Promise.reject()).then(() => { b.textContent = 'コピーしました'; }, () => { b.textContent = 'コピーできませんでした'; }); });
  $('#lo').addEventListener('click', logout);
  if (c) {
    clearTimeout(mePoll);
    const tick = async () => {
      if (location.hash !== '#me') return;
      try { const s = await loadMe(); if (s.linked) return meFull(s); if (!s.code) return meLink(s); } catch { /* 次でもう一度 */ }
      mePoll = setTimeout(tick, 4000);
    };
    mePoll = setTimeout(tick, 4000);
  }
}
async function logout() { try { window.google?.accounts?.id?.disableAutoSelect(); } catch { /* なし */ } await post('/api/logout'); ME = null; showMe(); }
function meFull(st) {
  const pub = BY.get(st.driverId) || { i: st.driverId, n: 'あなた', c: '', km: 0, t: 0, w: 0, m: 0, xp: 0, rh: 0, car: 'old', d: 0, f: 0, ic: 0, ga: 0 };
  const x = { ...pub, ...(st.data || {}) };
  if (!st.data) { meBox(`<p class="note">連携できています。本人用のデータはまだ届いていません。配信で乗ったあと、30分ほどで見られるようになります。</p><p><button type="button" class="more" id="ul">連携を解除</button> <button type="button" class="more" id="lo">ログアウト</button></p>`); }
  else {
    const S = { ...x, ic: x.it ? prefStats(x).got.reduce((a, b) => a + b, 0) : x.ic };
    main.innerHTML = `${headHtml(S, true)}
    <section class="sec goals">${goals(S, true)}</section>
    <section class="sec"><h2>旅の日記</h2><div id="diarybox"><p class="note">読み込み中…</p></div></section>
    <div id="nearbox"></div>
    ${rivals(S)}
    ${achBadges(S, true)}
    <section class="sec"><h2>好感度</h2><div class="chars">${Object.keys(CH).map((c) => affCard(S, c, (S.ar || {})[c])).join('')}</div>
      <p class="note">順位は、そのキャラにおみやげを渡した人の中での順位です。おみやげは町に着くたびに渡せるようになります。配信で <code>!乗せる 霊夢</code> してから <code>!渡す 10</code>。</p></section>
    <section class="sec"><h2>好感度の絵</h2>${galleryHtml(S)}</section>
    <section class="sec"><h2>日本地図の塗り絵 <small class="note">おみやげ ${num(S.ic)}種</small></h2><div id="jmapbox"></div><div id="plist"></div></section>
    <section class="sec"><h2>着いた町の記録</h2><div id="arrbox"><p class="note">読み込み中…</p></div></section>
    <section class="sec"><h2>飾り <small class="note">${(S.inv || []).length} / ${window.GACHA ? GACHA.ITEMS.length : ''}種・かけら ${num(S.s || 0)}個</small></h2><p><a class="chip" href="#sim-me">この車で飾りを試着する</a></p>${decoOwned(S)}</section>
    <section class="sec"><p class="note">この情報はあなたにだけ見えています。${st.updatedAt ? `本人用データは ${new Date(st.updatedAt).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })} 時点（30分ごとに更新）。` : ''}</p>
      <p><a class="chip" href="#d-${esc(x.i)}">みんなに見えている自分のページ</a> <button type="button" class="more" id="ul">連携を解除</button> <button type="button" class="more" id="lo">ログアウト</button></p>
      <p class="note">記録そのものを消したいときは、配信のチャットで <code>!データ削除</code> と打ってください。</p></section>`;
    bindGallery(S);
    loadStops().then(() => { if (S.it) drawMap(S); $('#arrbox').innerHTML = arrivalsHtml(S); bindArrivals(S); $('#diarybox').innerHTML = diaryHtml(S); bindDiary(S); $('#nearbox').innerHTML = nearHtml(S, true); })
      .catch(() => { if (S.it) drawMap(S); $('#arrbox').innerHTML = '<p class="note">町の一覧を読み込めませんでした。</p>'; });
  }
  $('#ul')?.addEventListener('click', async () => { if (!confirm('連携を解除しますか？ もう一度見るには、また !連携 が必要です。')) return; await post('/api/unlink'); ME = null; showMe(); });
  $('#lo')?.addEventListener('click', logout);
}

// 日本地図・近くの仲間・実績・旅の日記・みんなのできごと（site.js の部品を使う。site.js のあとに読む）

// ---------- 共通 ----------
// ps：通った町の数（周をまたいで数える）→ いまいる町の番号と周
const posOf = (x, N) => { const p = +x.ps || 0; return p > 0 ? { i: (p - 1) % N, lap: Math.floor((p - 1) / N) } : null; };
const stopName = (i) => (STOPS && STOPS[i] ? `${STOPS[i][2]} ${STOPS[i][1]}` : '');
const meId = () => (ME && ME.linked ? ME.driverId : null);

// ---------- 近くの仲間 ----------
// 通った町の数が近い人（前後15町）を、近い順に
function nearList(x, n = 12) {
  const p = +x.ps || 0; if (!p) return [];
  return D.filter((y) => y.i !== x.i && y.ps && Math.abs(y.ps - p) <= 15).sort((a, b) => Math.abs(a.ps - p) - Math.abs(b.ps - p) || (b.rn || 0) - (a.rn || 0)).slice(0, n);
}
function nearHtml(x, mine) {
  const L = nearList(x);
  const where = STOPS && posOf(x, STOPS.length) ? `いま <b>${esc(stopName(posOf(x, STOPS.length).i))}</b> あたり。` : '';
  if (!L.length) return `<section class="sec"><h2 style="font-size:22px">近くを走っている仲間</h2><p class="note">${where}近く（前後15町）を走っている人はいません。ひとり旅の区間です。</p></section>`;
  const rel = (y) => { const d = y.ps - x.ps; return d === 0 ? '同じ町' : d > 0 ? `${d}町先` : `${-d}町うしろ`; };
  return `<section class="sec"><h2 style="font-size:22px">近くを走っている仲間</h2>
    <p class="note">${where}${mine ? 'あなた' : 'この人'}の前後15町を走っている人たちです。${L.some((y) => y.rn) ? '🟢 は、さっき乗っていた人。' : ''}配信で声をかけてみては？</p>
    <div class="hits">${L.map((y) => link(y, `<small class="note">&nbsp;${y.rn ? '🟢 ' : ''}${rel(y)}</small>`)).join('')}</div>
    <p style="margin:10px 0 0"><a class="chip" href="#map-${esc(x.i)}">🗾 日本地図で見る</a></p></section>`;
}

// ---------- 日本地図 ----------
let MAPV = null; // { scale, cx, cy } 表示の倍率と中心（地図の座標）
function showMap(focusId) {
  main.innerHTML = `<section class="sec"><h2>日本地図</h2>
    <p class="note">ドライバー全員が、それぞれ今いる町にいます（点の色は車の色）。光っている点は、書き出しのときに乗っていた人です。点を押すと、その人が分かります。指2本・ホイールで拡大、ドラッグで移動できます。</p>
    <form class="search" id="mf"><label for="mq">地図で探す</label><input id="mq" type="search" placeholder="ドライバーの名前" autocomplete="off"></form>
    <div class="hits" id="mhits"></div>
    <div class="wmap" id="wmap"><canvas id="wcv" aria-label="ドライバー全員の現在地の日本地図"></canvas>
      <div class="wbtn"><button type="button" data-z="in" aria-label="拡大">＋</button><button type="button" data-z="out" aria-label="縮小">－</button><button type="button" data-z="all" aria-label="全体">全体</button>${meId() ? '<button type="button" data-z="me">自分</button>' : ''}</div>
      <div class="wpop" id="wpop" hidden></div></div>
    <div class="wleg"><span><i class="lg rn"></i>乗っていた人</span><span><i class="lg"></i>ほかのドライバー</span>${meId() ? '<span><i class="lg me"></i>あなた</span>' : ''}<span>👑 先頭</span></div>
  </section>
  <div class="wside"><section class="sec card" id="wstat"></section><section class="sec card"><h3>みんなのできごと</h3><div id="wfeed"></div><p style="margin:8px 0 0"><a href="#feed">もっと見る</a></p></section></div>`;
  loadStops().then(() => initMap(focusId)).catch(() => { $('#wmap').innerHTML = '<p class="note">町の一覧を読み込めませんでした。</p>'; });
  $('#wfeed').innerHTML = feedHtml(8);
}

function initMap(focusId) {
  const N = STOPS.length, cv = $('#wcv'); if (!cv) return;
  const box = $('#wmap'), ctx = cv.getContext('2d');
  // 地図の座標（経度をその緯度の縮みで補正した平らな地図）
  const K = Math.cos(36 * Math.PI / 180);
  const P = STOPS.map((s) => [s[4] * K, -s[3]]);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of P) { if (!Number.isFinite(x)) continue; minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  // 人の点：同じ町にいる人は、らせん状に少しずつずらす
  // 同じ町にいる人：少ないときは、らせん状に少しずつずらして描く。多い町（CROWD人より多い）は人数入りの丸にまとめる
  const CROWD = 12, per = new Map(), dots = [];
  let lead = null;
  for (const x of D) {
    const po = posOf(x, N); if (!po || !P[po.i]) continue;
    if (!per.has(po.i)) per.set(po.i, []);
    const d = { x, i: po.i, lap: po.lap, k: per.get(po.i).length, mx: P[po.i][0], my: P[po.i][1] };
    per.get(po.i).push(d); dots.push(d);
    if (!lead || x.ps > lead.x.ps) lead = d;
  }
  const groups = [...per].filter(([, L]) => L.length > CROWD).map(([i, L]) => ({ i, L, rn: L.filter((d) => d.x.rn).length }));
  for (const g of groups) for (const d of g.L) d.g = g;
  dots.sort((a, b) => (a.x.rn || 0) - (b.x.rn || 0)); // 乗っている人を上に描く
  const me = meId() ? dots.find((d) => d.x.i === meId()) : null;
  const dark = matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme !== 'light' || document.documentElement.dataset.theme === 'dark';
  let W = 0, H = 0, dpr = 1, sel = null, t0 = performance.now();
  const fitAll = () => { MAPV = { scale: Math.min(W / (maxX - minX), H / (maxY - minY)) * 0.94, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 }; };
  const toS = (mx, my) => [(mx - MAPV.cx) * MAPV.scale + W / 2, (my - MAPV.cy) * MAPV.scale + H / 2];
  const toM = (sx, sy) => [(sx - W / 2) / MAPV.scale + MAPV.cx, (sy - H / 2) / MAPV.scale + MAPV.cy];
  function resize() {
    dpr = window.devicePixelRatio || 1; W = box.clientWidth; H = Math.round(Math.min(Math.max(W * 0.95, 360), window.innerHeight * 0.82));
    cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
    if (!MAPV) fitAll();
    draw();
  }
  function draw() {
    if (!cv.isConnected) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = dark ? '#132029' : '#e8f3f8'; ctx.fillRect(0, 0, W, H);
    // 道（町を順につないだ線）と町の点で、日本の形を描く
    ctx.lineWidth = 1; ctx.strokeStyle = dark ? 'rgba(200,180,160,.18)' : 'rgba(120,90,60,.16)';
    ctx.beginPath(); let pen = false;
    for (let i = 0; i < N; i++) {
      const p = P[i]; if (!Number.isFinite(p[0])) { pen = false; continue; }
      const [x, y] = toS(p[0], p[1]);
      if (pen && i > 0 && Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) < 1.2) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      pen = true;
    }
    ctx.stroke();
    const land = dark ? 'rgba(235,215,190,.45)' : 'rgba(150,120,90,.5)', rs = Math.max(1.2, Math.min(3, MAPV.scale * 0.012));
    ctx.fillStyle = land;
    for (const p of P) { if (!Number.isFinite(p[0])) continue; const [x, y] = toS(p[0], p[1]); if (x < -5 || y < -5 || x > W + 5 || y > H + 5) continue; ctx.fillRect(x - rs / 2, y - rs / 2, rs, rs); }
    // 自分の通った道
    if (me) {
      ctx.strokeStyle = 'rgba(230,70,120,.75)'; ctx.lineWidth = 2.5; ctx.beginPath();
      const end = me.lap >= 1 ? N - 1 : me.i;
      for (let i = 0; i <= end; i++) { const [x, y] = toS(P[i][0], P[i][1]); if (i && Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) < 1.2) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
    }
    // 人
    const z = Math.max(2.2, Math.min(6, MAPV.scale * 0.022)), ph = (performance.now() - t0) / 1000;
    for (const g of groups) {
      const [x, y] = toS(P[g.i][0], P[g.i][1]); g.sx = x; g.sy = y; g.r = 8 + 3 * Math.log2(g.L.length / CROWD + 1);
      for (const d of g.L) { d.sx = x; d.sy = y; }
      if (g.rn) { ctx.fillStyle = 'rgba(255,210,80,.35)'; ctx.beginPath(); ctx.arc(x, y, g.r + 6, 0, 7); ctx.fill(); }
      ctx.fillStyle = dark ? 'rgba(240,120,150,.9)' : 'rgba(214,70,110,.88)'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, g.r, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(Math.max(11, g.r * 0.75))}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(num(g.L.length), x, y + 1);
    }
    ctx.textBaseline = 'alphabetic';
    for (const d of dots) {
      if (d.g) continue;
      const [x0, y0] = toS(d.mx, d.my), a = d.k * 2.39996, rr = d.k ? z * 1.7 * Math.sqrt(d.k) : 0;
      const x = x0 + Math.cos(a) * rr, y = y0 + Math.sin(a) * rr; d.sx = x; d.sy = y;
      if (x < -10 || y < -10 || x > W + 10 || y > H + 10) continue;
      const c = color(d.x.c);
      if (d.x.rn) {
        const g = 0.5 + 0.5 * Math.sin(ph * 2.4 + (d.mx * 50));
        ctx.fillStyle = 'rgba(255,210,80,' + (0.25 + 0.3 * g).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(x, y, z * (2.1 + 0.5 * g), 0, 7); ctx.fill();
      }
      ctx.fillStyle = c; ctx.strokeStyle = d.x.rn ? '#fff' : 'rgba(0,0,0,.35)'; ctx.lineWidth = d.x.rn ? 1.4 : 0.6;
      ctx.beginPath(); ctx.arc(x, y, d.x.rn ? z * 1.15 : z * 0.8, 0, 7); ctx.fill(); ctx.stroke();
    }
    if (lead) { ctx.font = `${Math.round(z * 4)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('👑', lead.sx, lead.sy - z * 2.2); }
    for (const d of [me, sel]) {
      if (!d) continue;
      ctx.strokeStyle = d === me ? '#e6467a' : (dark ? '#fff' : '#222'); ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(d.sx, d.sy, d.g ? d.g.r + 5 : z * 2.6, 0, 7); ctx.stroke();
    }
  }
  // 乗っている人がゆっくり光る（画面にあるあいだだけ。動きを減らす設定なら止める）
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = 0;
  (function loop(t) { if (!cv.isConnected) return; if (!calm && document.visibilityState === 'visible' && t - last > 60) { last = t; draw(); } requestAnimationFrame(loop); })(0);

  // 拡大・移動
  const zoomAt = (f, sx, sy) => {
    const [mx, my] = toM(sx, sy);
    MAPV.scale = Math.max(Math.min(W / (maxX - minX), H / (maxY - minY)) * 0.6, Math.min(MAPV.scale * f, 6000));
    const [nx, ny] = toM(sx, sy); MAPV.cx += mx - nx; MAPV.cy += my - ny; draw();
  };
  const focus = (d, sc) => { if (!d) return; MAPV.scale = Math.max(MAPV.scale, sc || 220); MAPV.cx = d.mx; MAPV.cy = d.my; sel = d; draw(); pop(d); };
  cv.addEventListener('wheel', (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  const pts = new Map(); let moved = 0, pinch = 0;
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  cv.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const p = pts.get(e.pointerId), dx = e.clientX - p[0], dy = e.clientY - p[1];
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) { moved += Math.abs(dx) + Math.abs(dy); MAPV.cx -= dx / MAPV.scale; MAPV.cy -= dy / MAPV.scale; draw(); }
    else if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = cv.getBoundingClientRect();
      if (pinch) zoomAt(d / pinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
      pinch = d; moved = 99;
    }
  });
  const up = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId); if (pts.size < 2) pinch = 0;
    if (moved < 6 && pts.size === 0) {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const g = groups.find((q) => Math.hypot(q.sx - x, q.sy - y) <= q.r + 4);
      if (g) { sel = null; draw(); popGroup(g); return; }
      let best = null, bd = 18;
      for (const d of dots) { if (d.g) continue; const k = Math.hypot(d.sx - x, d.sy - y); if (k < bd) { bd = k; best = d; } }
      sel = best; draw(); pop(best);
    }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  box.querySelector('.wbtn').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.z === 'in') zoomAt(1.5, W / 2, H / 2); else if (b.dataset.z === 'out') zoomAt(1 / 1.5, W / 2, H / 2);
    else if (b.dataset.z === 'all') { fitAll(); sel = null; pop(null); draw(); } else if (b.dataset.z === 'me') focus(me);
  });
  // 押した人の小さなカード
  function pop(d) {
    const el = $('#wpop');
    if (!d) { el.hidden = true; return; }
    const x = d.x, near = nearList(x, 6);
    el.innerHTML = `<button type="button" class="wx" aria-label="閉じる">×</button>
      <div class="wph">${ride(x)}<div><b>${nameTag(x)}</b><small>${esc(stopName(d.i))}${d.lap ? `・${d.lap + 1}周目` : ''}${x.rn ? '・🟢 乗っていた' : ''}</small></div></div>
      ${near.length ? `<small class="note">近くの仲間</small><div class="hits" style="margin-top:4px">${near.map((y) => `<a class="chip" href="#map-${esc(y.i)}"><i class="dot" style="background:${color(y.c)}"></i>${esc(y.n)}</a>`).join('')}</div>` : ''}
      <a class="go" href="#d-${esc(x.i)}">この人のページへ</a>`;
    el.hidden = false;
    el.querySelector('.wx').addEventListener('click', () => { sel = null; el.hidden = true; draw(); });
  }
  function popGroup(g) {
    const el = $('#wpop'), L = g.L.map((d) => d.x).sort((a, b) => (b.rn || 0) - (a.rn || 0) || b.km - a.km);
    el.innerHTML = `<button type="button" class="wx" aria-label="閉じる">×</button>
      <b>${esc(stopName(g.i))}</b> <small class="note">${num(L.length)}人${g.rn ? `・🟢 ${num(g.rn)}人が乗っていた` : ''}</small>
      <div class="hits wgl">${L.slice(0, 40).map((y) => `<a class="chip" href="#d-${esc(y.i)}"><i class="dot" style="background:${color(y.c)}"></i>${y.rn ? '🟢 ' : ''}${esc(y.n)}</a>`).join('')}</div>${L.length > 40 ? `<small class="note">ほか ${num(L.length - 40)}人</small>` : ''}`;
    el.hidden = false;
    el.querySelector('.wx').addEventListener('click', () => { el.hidden = true; });
  }
  // 名前で探す
  const q = $('#mq');
  q.addEventListener('input', () => { const r = find(q.value).slice(0, 8); $('#mhits').innerHTML = r.map((x) => `<a class="chip" href="#map-${esc(x.i)}"><i class="dot" style="background:${color(x.c)}"></i>${esc(x.n)}</a>`).join(''); });
  $('#mf').addEventListener('submit', (e) => { e.preventDefault(); const r = find(q.value); if (r.length) location.hash = 'map-' + r[0].i; });

  // 横の数字
  const prefN = new Map(); let riding = 0;
  for (const d of dots) { const p = STOPS[d.i][2]; prefN.set(p, (prefN.get(p) || 0) + 1); if (d.x.rn) riding++; }
  const topP = [...prefN].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const front = dots.slice().sort((a, b) => b.x.ps - a.x.ps).slice(0, 3);
  $('#wstat').innerHTML = `<h3>いまの日本</h3>
    <p class="wbig"><b>${num(dots.length)}</b>人が旅の途中・<b>${num(riding)}</b>人が乗っていた</p>
    <small class="note">人が多い都道府県</small><ol class="wtop">${topP.map(([p, n]) => `<li><span>${esc(p)}</span><b>${num(n)}人</b></li>`).join('')}</ol>
    <small class="note">先頭を走っている人</small><ol class="wtop">${front.map((d) => `<li><a href="#map-${esc(d.x.i)}">${esc(d.x.n)}</a><b>${esc(STOPS[d.i][2])}</b></li>`).join('')}</ol>`;

  new ResizeObserver(() => { if (!cv.isConnected) return; const w = box.clientWidth; if (w && w !== W) resize(); }).observe(box);
  resize();
  const f = focusId ? dots.find((d) => d.x.i === focusId) : null;
  if (f) focus(f, 260);
}

// ---------- 実績 ----------
const ACH = () => M.achDefs || [];
let achN = null;
function achCount() {
  if (achN) return achN;
  achN = new Map();
  for (const x of D) for (const a of x.ac || []) achN.set(a, (achN.get(a) || 0) + 1);
  return achN;
}
function rareOf(n) {
  const p = D.length ? n / D.length : 0;
  return p === 0 ? '' : p < 0.01 ? '伝説級' : p < 0.05 ? 'とても珍しい' : p < 0.2 ? '珍しい' : '';
}
const achPct = (n) => (D.length ? (n / D.length * 100 < 1 ? (n / D.length * 100).toFixed(1) : Math.round(n / D.length * 100)) : 0) + '%';
function achBadges(x, mine) {
  const have = new Set(x.ac || []), C = achCount();
  const got = ACH().filter((d) => have.has(d[0])).sort((a, b) => (C.get(a[0]) || 0) - (C.get(b[0]) || 0));
  if (!ACH().length) return '';
  return `<section class="sec"><h2 style="font-size:22px">実績 <small class="note">${got.length} / ${ACH().length}</small></h2>
    ${got.length ? `<div class="achs">${got.map((d) => `<span class="ach${rareOf(C.get(d[0]) || 0) ? ' rare' : ''}" title="${esc(d[3])}（${achPct(C.get(d[0]) || 0)}の人が持っています）"><i>${d[1]}</i>${esc(d[2])}</span>`).join('')}</div>` : '<p class="note">まだありません。</p>'}
    <p style="margin:10px 0 0"><a class="chip" href="#ach">🏆 実績の一覧${mine ? '（まだ取っていないもの）' : ''}</a></p></section>`;
}
let achTab = '';
function showAch(open) {
  const C = achCount(), mine = meId() ? new Set((BY.get(meId()) || {}).ac || []) : null;
  const groups = [...new Set(ACH().map((d) => d[4]))];
  // 2026-12-22：分類ごとのタブ。はじめは「すべて」。開く実績が決まっていれば、その分類
  if (open) { const d0 = ACH().find((z) => z[0] === open); if (d0) achTab = d0[4]; }
  if (achTab && !groups.includes(achTab)) achTab = '';
  const cnt = (g) => { const L = ACH().filter((d) => !g || d[4] === g); return mine ? `${L.filter((d) => mine.has(d[0])).length}/${L.length}` : `${L.length}`; };
  main.innerHTML = `<section class="sec"><h2>実績</h2>
    <p class="note">走った距離・通った都道府県・乗った日・ガチャ・好感度などで、自動でもらえます。数字は持っている人の数と、ドライバー全体（${num(D.length)}人）に対する割合です。まだ誰も持っていない実績は「？？？」になっています。${mine ? '<br>色が付いているのが、あなたが持っている実績です。' : ''}</p>
    <div class="tabs achtabs" id="acht" role="tablist">${['', ...groups].map((g) => `<button type="button" role="tab" data-g="${esc(g)}" class="${g === achTab ? 'on' : ''}" aria-selected="${g === achTab}">${esc(g || 'すべて')}<small>${cnt(g)}</small></button>`).join('')}</div>
    <div id="achbox"></div>
    <div id="achw"></div></section>`;
  const card = (d) => {
    const n = C.get(d[0]) || 0, r = rareOf(n), own = mine ? mine.has(d[0]) : true;
    if (!n) return `<div class="achc none"><i>？</i><div><b>？？？</b><small>まだ誰も持っていません</small></div></div>`;
    return `<button type="button" class="achc${own ? '' : ' off'}${open === d[0] ? ' on' : ''}" data-a="${d[0]}"><i>${d[1]}</i><div><b>${esc(d[2])}</b><small>${esc(d[3])}</small><em>${num(n)}人・${achPct(n)}${r ? `・<span class="rr">${r}</span>` : ''}</em></div></button>`;
  };
  const draw = () => {
    const gs = achTab ? [achTab] : groups;
    $('#achbox').innerHTML = gs.map((g) => `${achTab ? '' : `<h3 class="achg">${esc(g)} <small class="note">${cnt(g)}</small></h3>`}<div class="achl">${ACH().filter((d) => d[4] === g).map(card).join('')}</div>`).join('');
    $('#achw').innerHTML = '';
    $('#acht').querySelectorAll('button').forEach((b) => { const on = b.dataset.g === achTab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  };
  const show = (a) => {
    const d = ACH().find((z) => z[0] === a); if (!d) return;
    const L = D.filter((x) => (x.ac || []).includes(a)).sort((p, q) => (q.km || 0) - (p.km || 0));
    $('#achw').innerHTML = `<div class="card" style="margin-top:16px"><h3>${d[1]} ${esc(d[2])} を持っている人 <small class="note">${num(L.length)}人</small></h3><div class="hits">${L.slice(0, 80).map((x) => link(x)).join('')}</div>${L.length > 80 ? `<p class="note">ほか ${num(L.length - 80)}人</p>` : ''}</div>`;
    main.querySelectorAll('.achc').forEach((b) => b.classList.toggle('on', b.dataset.a === a));
    $('#achw').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  $('#acht').addEventListener('click', (e) => { const b = e.target.closest('button[data-g]'); if (!b) return; achTab = b.dataset.g; draw(); });
  $('#achbox').addEventListener('click', (e) => { const b = e.target.closest('.achc[data-a]'); if (b) show(b.dataset.a); });
  draw();
  if (open) show(open);
}

// ---------- 旅の日記（本人だけ） ----------
function diaryHtml(S, all) {
  if (!STOPS) return '<p class="note">読み込み中…</p>';
  const L = [], pa = S.pa || 0;
  let first = null, prev = '';
  for (let i = 0; i < pa && i < STOPS.length; i++) {
    const a = arrivalOf(S, i), pref = STOPS[i][2];
    if (a && !first) first = [i, a];
    if (pref !== prev && a && i > 0) L.push([a.day, a.t, `🗾 <b>${esc(pref)}</b>に入りました（${esc(STOPS[i][1])}）`]);
    prev = pref;
  }
  if (first) L.push([first[1].day, first[1].t, `🚗 旅の記録がはじまりました（${esc(STOPS[first[0]][1])}）`]);
  if ((S.ps || 0) >= STOPS.length) L.push([9e9, '', '🏁 日本一周を走りきりました！']);
  // URレア
  const G = window.GACHA, U = M.urOwners || {};
  for (const [id, own] of Object.entries(U)) for (const [i, d] of own) {
    if (i !== S.i || !d) continue;
    const it = G && G.ITEMS.find((z) => z.id === id);
    const day = Math.round((Date.parse(d + 'T00:00:00Z') - LAP_BASE) / 864e5);
    L.push([day, '', `🌈 URレア「${esc(it ? it.n : id)}」を引き当てました`]);
  }
  L.sort((a, b) => b[0] - a[0] || String(b[1]).localeCompare(String(a[1])));
  const po = posOf(S, STOPS.length);
  const now = po ? `<li class="now"><time>いま</time><span>📍 <b>${esc(stopName(po.i))}</b> を走っています${po.lap ? `（${po.lap + 1}周目）` : ''}</span></li>` : '';
  if (!L.length) return `<ol class="diary">${now}</ol><p class="note">日記はまだありません。乗って、県をまたぐと書かれていきます。</p>`;
  const row = (e) => `<li><time>${e[0] > 1e8 ? '' : dayNoText(e[0])}${e[1] ? ' ' + e[1] : ''}</time><span>${e[2]}</span></li>`;
  return `<ol class="diary" id="dl">${now}${L.slice(0, all ? L.length : 10).map(row).join('')}</ol>${!all && L.length > 10 ? `<button type="button" class="more" id="dmore">ぜんぶ見る（${num(L.length)}件）</button>` : ''}
    <p class="note">県に入った日時は、配信の到着の記録から作っています（2026年11月18日より前の分は日付だけ、または記録がありません）。</p>`;
}
function bindDiary(S) {
  const b = $('#dmore'); if (!b) return;
  b.addEventListener('click', () => { $('#diarybox').innerHTML = diaryHtml(S, true); });
}

// ---------- みんなのできごと ----------
const FEED_T = {
  new: (n) => `<b>${n}</b>さんが、はじめて乗りました。ようこそ！`,
  ur: (n, v) => `<b>${n}</b>さんが、URレア「${esc(v)}」を引き当てた！`,
  lv: (n, v) => `<b>${n}</b>さんが、Lv${esc(v)}になりました`,
  day: (n, v) => `<b>${n}</b>さんが、通算${esc(v)}日目の乗車`,
  streak: (n, v) => `<b>${n}</b>さんが、${esc(v)}日連続で乗っています`,
  pref: (n, v) => `<b>${n}</b>さんが、${esc(v)}に入りました`,
};
const FEED_I = { new: '🎉', ur: '🌈', lv: '⭐', day: '☕', streak: '🔥', pref: '🗾' };
function feedHtml(n, kind) {
  const today = (M.day || '').slice(5);
  const L = (M.feed || []).filter((f) => BY.get(f[2]) && FEED_T[f[1]] && (!kind || f[1] === kind)).slice(0, n);
  if (!L.length) return '<p class="note">まだありません。</p>';
  return `<ol class="feed">${L.map((f) => { const x = BY.get(f[2]); return `<li><time>${f[0].slice(0, 5) === today ? f[0].slice(6) : (f[0].slice(0, 5).replace('-', '/') + ' ' + f[0].slice(6))}</time><i>${FEED_I[f[1]]}</i><a href="#d-${esc(x.i)}">${FEED_T[f[1]](esc(x.n), f[3])}</a></li>`; }).join('')}</ol>`;
}
function feedSection() {
  if (!(M.feed || []).length) return '';
  return `<section class="sec"><h2>みんなのできごと</h2>
    <p class="note">今日と昨日、配信で起きたことです。3時間ごとに新しくなります。</p>
    <div class="tabs" id="fk"><button type="button" class="on" data-k="">ぜんぶ</button>${Object.keys(FEED_T).filter((k) => M.feed.some((f) => f[1] === k)).map((k) => `<button type="button" data-k="${k}">${FEED_I[k]} ${{ new: 'はじめて', ur: 'URレア', lv: 'レベル', day: '通算', streak: '連続', pref: '県に入った' }[k]}</button>`).join('')}</div>
    <div id="feedb">${feedHtml(15)}</div><button type="button" class="more" id="fmore">もっと見る</button></section>`;
}
function bindFeed() {
  const t = $('#fk'); if (!t) return;
  let k = '', n = 15;
  const draw = () => { $('#feedb').innerHTML = feedHtml(n, k); };
  t.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; k = b.dataset.k; n = 15; t.querySelectorAll('button').forEach((z) => z.classList.toggle('on', z === b)); draw(); });
  $('#fmore').addEventListener('click', () => { n += 30; draw(); });
}

}
