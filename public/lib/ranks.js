// ランク（東方Projectの幻想郷の場所にちなんだ段位）とランクのエンブレム
// 乗っていた時間の合計で上がる。各ランクは「参 → 弐 → 壱」の3段。最上位の「幻想郷の龍神」だけは段なし。
// 800時間（時速50kmでちょうど日本一周ぶん）で幻想郷の賢者。2026-12-20 に賢者の上を足して、4000時間で幻想郷の龍神（頂点）。
// 全24ランク（23ランク×3段＋龍神）。今までのランクの番号（key）は変えていない。
// エンブレムはカフェ × 東方のコラボ：幻想郷の場所ごとのカフェメニューの絵（キャラクターの絵は使わない）。
(() => {
'use strict';
const TIERS = [
  { name: '人間の里',     en: 'Human Village',        from: 0,   c1: '#7a4a22', c2: '#d79a5e', sym: 'lantern' },     // 茶屋の湯のみ
  { name: '博麗神社',     en: 'Hakurei Shrine',       from: 2,   c1: '#7a1f1f', c2: '#ff8a7a', sym: 'hojilatte' },   // ほうじ茶ラテ
  { name: '魔法の森',     en: 'Forest of Magic',      from: 5,   c1: '#24572a', c2: '#7fd06e', sym: 'mushroom' },    // キノコのマグカップ
  { name: '霧の湖',       en: 'Misty Lake',           from: 10,  c1: '#1d4f7a', c2: '#8fd6ff', sym: 'crystal' },     // 氷たっぷりのアイスドリンク
  { name: '紅魔館',       en: 'Scarlet Devil Mansion', from: 18, c1: '#5a0f24', c2: '#ff6b8a', sym: 'teacup' },      // ロイヤルミルクティー
  { name: '迷いの竹林',   en: 'Bamboo Forest',        from: 30,  c1: '#1f5a3a', c2: '#9be08a', sym: 'matchalatte' }, // 抹茶ラテ
  { name: '妖怪の山',     en: 'Youkai Mountain',      from: 45,  c1: '#7a2d12', c2: '#ff9a3c', sym: 'macchiato' },   // キャラメルマキアート
  { name: '守矢神社',     en: 'Moriya Shrine',        from: 65,  c1: '#1f4a6a', c2: '#7cc8ff', sym: 'maple' },       // 紅葉の急須
  { name: '旧地獄',       en: 'Former Hell',          from: 90,  c1: '#5a0f14', c2: '#ff5a3c', sym: 'flame' },       // 炎のエスプレッソ
  { name: '冥界',         en: 'Netherworld',          from: 130, c1: '#5a2a4a', c2: '#ffb3d9', sym: 'sakura' },      // 桜と抹茶
  { name: '神霊廟',       en: 'Divine Spirit Mausoleum', from: 180, c1: '#4a3a1a', c2: '#e8d29a', sym: 'whitemocha' }, // ホワイトモカ
  { name: '天界',         en: 'Heaven',               from: 260, c1: '#6a5a1a', c2: '#ffe680', sym: 'peach' },       // 桃のパフェ
  { name: '永遠亭',       en: 'Eientei',              from: 380, c1: '#3a2a6a', c2: '#c8b0ff', sym: 'frappe' },      // フラッペ
  { name: '月の都',       en: 'Lunar Capital',        from: 550, c1: '#2c2f6a', c2: '#d9dcff', sym: 'moon' },        // 月見だんご
  { name: '幻想郷の賢者', en: 'Sage of Gensokyo',     from: 800, c1: '#3a1a5a', c2: '#ffd34d', sym: 'orb' },          // 陰陽玉のラテアート
  // ↓ 2026-12-20 追加（賢者の先）
  { name: '魔界',         en: 'Makai',                from: 1000, c1: '#3a0f4a', c2: '#e07cff', sym: 'grimoire' },   // 魔導書のチョコタルト
  { name: '夢の世界',     en: 'Dream World',          from: 1200, c1: '#2a2a5a', c2: '#ffc8f0', sym: 'dream' },      // 羊のマシュマロココア
  { name: '後戸の国',     en: 'Land of the Back Door', from: 1450, c1: '#123a3a', c2: '#7ff0d8', sym: 'door' },      // 扉のガトーショコラ
  { name: '彼岸',         en: 'Higan',                from: 1700, c1: '#4a0a0a', c2: '#ff5a5a', sym: 'lycoris' },    // 彼岸花のハーブティー
  { name: '夢幻館',       en: 'Fantasy Mansion',      from: 2000, c1: '#4a3a0a', c2: '#ffd23c', sym: 'sunflower' },  // 向日葵のレモネード
  { name: '地獄',         en: 'Hell',                 from: 2400, c1: '#3a0a0a', c2: '#ff7a2a', sym: 'lava' },       // 溶岩ショコラ
  { name: '虹龍洞',       en: 'Rainbow Dragon Cave',  from: 2850, c1: '#1a2a4a', c2: '#9ad8ff', sym: 'gemsoda' },    // 宝石のクリームソーダ
  { name: '博麗大結界',   en: 'Great Hakurei Barrier', from: 3350, c1: '#5a0a1a', c2: '#ffffff', sym: 'barrier' },   // お札と結界のラテ
  { name: '幻想郷の龍神', en: 'Dragon God of Gensokyo', from: 4000, c1: '#0a2a4a', c2: '#ffe9a0', sym: 'dragon', top: true }, // 龍と虹のラテアート
];
const DIV = ['参', '弐', '壱'], DIV_EN = ['III', 'II', 'I'];

function of(r) {
  const h = (r && r.rideH) || 0;
  let t = 0; while (t + 1 < TIERS.length && h >= TIERS[t + 1].from) t++;
  const T = TIERS[t];
  if (T.top) return { tier: t, div: 3, key: `v2-${t}`, name: T.name, en: T.en, color: T.c2, full: T.name, fullEn: T.en, next: null };
  const span = TIERS[t + 1].from - T.from, d = Math.min(2, Math.floor((h - T.from) / (span / 3)));
  const nextAt = d < 2 ? T.from + span / 3 * (d + 1) : TIERS[t + 1].from;
  return { tier: t, div: d, key: `v2-${t}-${d}`, name: T.name, en: T.en, color: T.c2, full: `${T.name} ${DIV[d]}`, fullEn: `${T.en} ${DIV_EN[d]}`, next: nextAt - h };
}

// ---------- エンブレム（SVG） ----------
// カフェ × 東方のコラボ：幻想郷の場所ごとに、カフェのメニューで描いたマーク（キャラクターの絵は使わない）
//  （どの場所がどのメニューかは、上の TIERS の右に書いてあります。コーヒーショップ風のメニューも入れています）
const SYM = {
  hojilatte: (c) => `<path d="M26 20c0-3 3-3 3-6M34 20c0-3 3-3 3-6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".75"/><path d="M18 25h26v13a8 8 0 0 1-8 8H26a8 8 0 0 1-8-8z" fill="#f3ead2"/><path d="M44 29h2.5a4.5 4.5 0 0 1 0 9H44" stroke="#f3ead2" stroke-width="2.6" fill="none"/><ellipse cx="31" cy="27" rx="12" ry="2.6" fill="#a8683e"/><path d="M31 33c-2.5-3-7-1-5 2.5L31 40l5-4.5c2-3.5-2.5-5.5-5-2.5z" fill="${c}"/>`,
  teacup: (c) => `<path d="M27 19c0-3 3-3 3-6M34 19c0-3 3-3 3-6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".75"/><path d="M17 26h28c0 10-6 17-14 17s-14-7-14-17z" fill="#fff8ec"/><path d="M45 29h2a4 4 0 0 1 0 8h-3" stroke="#fff8ec" stroke-width="2.4" fill="none"/><ellipse cx="31" cy="26.5" rx="13" ry="2.6" fill="#c98b5a"/><path d="M19 31c4 2 20 2 24 0" stroke="${c}" stroke-width="2.4" fill="none"/><ellipse cx="31" cy="46" rx="17" ry="3" fill="#fff8ec" opacity=".9"/><circle cx="31" cy="36" r="1.6" fill="${c}"/>`,
  matchalatte: (c) => `<path d="M40 11l-5 16" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M21 21h22l-3 26H24z" fill="#fff" opacity=".22"/><path d="M22.6 33h18.8l-1.4 14H24z" fill="#8bd16a"/><path d="M21.6 27h20.8l-.6 6H22.2z" fill="#f3ead2"/><path d="M21 21h22l-3 26H24z" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M47 18v28M47 24l4-3M47 32l-4-3" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`,
  macchiato: (c) => `<path d="M21 20h22l-3 27H24z" fill="#fff" opacity=".2"/><path d="M23.6 37h16.8l-1 10H24.6z" fill="#f3ead2"/><path d="M22.7 29h18.6l-.9 8H23.6z" fill="#8a5432"/><path d="M21.8 22h20.4l-.5 7H22.3z" fill="#fff8ec"/><path d="M23 23l17 5M26 22l14 5M23 27l15-5M28 28l12-6" stroke="${c}" stroke-width="1.4" opacity=".95"/><path d="M21 20h22l-3 27H24z" fill="none" stroke="#fff" stroke-width="1.6"/><rect x="19" y="17.5" width="26" height="3" rx="1.5" fill="#fff"/>`,
  whitemocha: (c) => `<path d="M21 26h22l-2.5 20a3 3 0 0 1-3 2.6h-11a3 3 0 0 1-3-2.6z" fill="#fff8ec"/><rect x="21" y="32" width="22" height="7" fill="${c}" opacity=".8" transform="skewX(-4)"/><path d="M19 26c0-6 6-10 13-10s13 4 13 10z" fill="#fff"/><path d="M22 21c3 2 6-2 9 0s6-2 9 0" stroke="#7a4a2a" stroke-width="1.6" fill="none"/><circle cx="32" cy="14" r="2.4" fill="${c}"/>`,
  frappe: (c) => `<path d="M38 7l-4 16" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/><path d="M20 22c0-7 5-11 12-11s12 4 12 11z" fill="#fff"/><path d="M23 17c2.5 1.6 5-1.6 7.5 0s5-1.6 7.5 0" stroke="${c}" stroke-width="1.6" fill="none"/><rect x="18" y="21.5" width="28" height="3" rx="1.5" fill="#fff"/><path d="M20.5 24.5h23l-3 23h-17z" fill="${c}" opacity=".55"/><path d="M22 30h20M22.8 36h18.4M23.5 42h17" stroke="#fff" stroke-width="1.2" opacity=".55"/><path d="M20.5 24.5h23l-3 23h-17z" fill="none" stroke="#fff" stroke-width="1.6"/>`,
  lantern: (c) => `<path d="M27 21c0-3 3-3 3-6M34 21c0-3 3-3 3-6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".75"/><path d="M19 25h26l-3 18a4 4 0 0 1-4 3H26a4 4 0 0 1-4-3z" fill="${c}"/><path d="M21 31h22" stroke="#2a1a10" stroke-width="1.6"/><path d="M28 36h8" stroke="#2a1a10" stroke-width="1.4" stroke-linecap="round"/>`,
  mushroom: (c) => `<rect x="20" y="31" width="20" height="16" rx="3" fill="#f3ead2"/><path d="M40 34h3a4 4 0 0 1 0 8h-3" stroke="#f3ead2" stroke-width="2.6" fill="none"/><path d="M16 32c0-9 6-14 14-14s14 5 14 14z" fill="${c}"/><circle cx="24" cy="26" r="2.4" fill="#fff"/><circle cx="33" cy="23" r="1.9" fill="#fff"/><circle cx="38" cy="28" r="1.6" fill="#fff"/>`,
  crystal: (c) => `<path d="M38 12l-4 16" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M20 20h24l-3 27H23z" fill="${c}" opacity=".55"/><path d="M20 20h24l-3 27H23z" fill="none" stroke="#fff" stroke-width="1.6"/><rect x="24" y="27" width="7" height="7" rx="1.2" fill="#fff" opacity=".92" transform="rotate(12 27.5 30.5)"/><rect x="32" y="33" width="7" height="7" rx="1.2" fill="#fff" opacity=".92" transform="rotate(-10 35.5 36.5)"/><path d="M26 41l2 0M29 38l1.4 1.4" stroke="#fff" stroke-width="1.2" opacity=".8"/>`,
  maple: (c) => `<ellipse cx="31" cy="36" rx="12" ry="9.5" fill="${c}"/><path d="M42 33l8-6-2 9z" fill="${c}"/><path d="M20 31c-6 0-7 9 0 10" stroke="${c}" stroke-width="2.6" fill="none"/><rect x="25" y="24" width="12" height="4" rx="2" fill="${c}"/><circle cx="31" cy="22.5" r="2.2" fill="${c}"/><path d="M31 30.5l1.7 3.2 3.2-1-1 3.2 2.6 1.6-3.2.9.4 2.9-3.7-1.9-3.7 1.9.4-2.9-3.2-.9 2.6-1.6-1-3.2 3.2 1z" fill="#fff" opacity=".92"/>`,
  flame: (c) => `<path d="M31 12c2 5 7 7 7 13a7 7 0 0 1-14 0c0-3 2-5 3-7 0 3 1 4 3 4-1-4 0-7 1-10z" fill="${c}"/><path d="M21 34h19l-2 9a3 3 0 0 1-3 2.4h-9a3 3 0 0 1-3-2.4z" fill="#f3ead2"/><path d="M40 36h2.4a3 3 0 0 1 0 6H40" stroke="#f3ead2" stroke-width="2.2" fill="none"/><ellipse cx="31" cy="48" rx="14" ry="2.6" fill="#f3ead2" opacity=".85"/><ellipse cx="30.5" cy="34.5" rx="8.5" ry="1.6" fill="#6b3e26"/>`,
  sakura: (c) => `<g fill="${c}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="32" cy="16" rx="3.2" ry="4.4" transform="rotate(${a} 32 21)"/>`).join('')}</g><circle cx="32" cy="21" r="2" fill="#fff6c0"/><path d="M16 32h32a16 14 0 0 1-32 0z" fill="#2e2626"/><path d="M18 32h28" stroke="#86c96c" stroke-width="3.2" stroke-linecap="round"/><path d="M27 47h10" stroke="#2e2626" stroke-width="3" stroke-linecap="round"/>`,
  peach: (c) => `<path d="M32 11c5-3 10 1 9 6-1 5-5 8-9 8s-8-3-9-8c-1-5 4-9 9-6z" fill="${c}"/><path d="M32 11c2-3 5-4 8-3-2 3-5 4-8 3z" fill="#5cb85c"/><path d="M21 24h22l-4 14H25z" fill="#fff" opacity=".9"/><path d="M22.5 28h19M23.6 32h16.8" stroke="${c}" stroke-width="2.4" opacity=".85"/><rect x="30" y="38" width="4" height="7" fill="#fff" opacity=".9"/><rect x="24" y="45" width="16" height="3" rx="1.5" fill="#fff" opacity=".9"/>`,
  moon: (c) => `<path d="M44 11a8 8 0 1 0 5 14 6.5 6.5 0 1 1-5-14z" fill="${c}"/><g fill="#fff"><circle cx="24" cy="40" r="4.6"/><circle cx="33" cy="40" r="4.6"/><circle cx="28.5" cy="32.5" r="4.6"/><circle cx="37.5" cy="32.5" r="4.6" opacity="0"/></g><path d="M16 45h26l-3 4H19z" fill="#c9a26b"/><path d="M14 45h30" stroke="#a37a46" stroke-width="1.4"/>`,
  grimoire: (c) => `<rect x="16" y="17" width="32" height="27" rx="3" fill="#5a3420"/><rect x="18.5" y="19.5" width="27" height="22" rx="2" fill="none" stroke="${c}" stroke-width="1.4"/><path d="M32 22l2.4 5 5.4.6-4 3.7 1.1 5.3L32 34l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z" fill="${c}"/><path d="M14 44h36v3.4H14z" fill="#f3ead2"/><path d="M18 48h28" stroke="#c9a26b" stroke-width="1.4"/>`,
  dream: (c) => `<path d="M45 10a6 6 0 1 0 4.5 10 5 5 0 1 1-4.5-10z" fill="${c}"/><path d="M18 28h24v12a7 7 0 0 1-7 7H25a7 7 0 0 1-7-7z" fill="#f3ead2"/><path d="M42 31h2.5a4 4 0 0 1 0 8H42" stroke="#f3ead2" stroke-width="2.6" fill="none"/><ellipse cx="30" cy="29" rx="11" ry="2.4" fill="#6b3e26"/><g fill="#fff"><circle cx="27" cy="25.5" r="3"/><circle cx="31" cy="24" r="3.2"/><circle cx="35" cy="25.5" r="3"/></g><circle cx="24.2" cy="25" r="2" fill="#3b2216"/><circle cx="34" cy="37" r="2.2" fill="${c}"/>`,
  door: (c) => `<path d="M21 46V25a11 11 0 0 1 22 0v21z" fill="#5a3420"/><path d="M24.5 46V25.5a7.5 7.5 0 0 1 15 0V46" fill="none" stroke="${c}" stroke-width="1.4"/><circle cx="36" cy="36" r="1.8" fill="${c}"/><path d="M15 46h34v3.4H15z" fill="#f3ead2"/><path d="M32 13l1.3 2.7 3 .4-2.2 2 .6 3L32 19.7 29.3 21.1l.6-3-2.2-2 3-.4z" fill="#fff"/>`,
  lycoris: (c) => `<g stroke="${c}" stroke-width="1.3" fill="none" stroke-linecap="round">${[-160, -130, -100, -80, -50, -20].map((a) => { const r = a * Math.PI / 180, x = 32 + Math.cos(r) * 9, y = 19 + Math.sin(r) * 7; return `<path d="M32 19Q${(32 + x) / 2} ${y - 3} ${x.toFixed(1)} ${y.toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r=".9" fill="${c}"/>`; }).join('')}</g><g fill="${c}">${[-150, -110, -70, -30].map((a) => `<ellipse cx="32" cy="15" rx="1.6" ry="4" transform="rotate(${a + 90} 32 19)"/>`).join('')}</g><path d="M32 19v7" stroke="#5cb85c" stroke-width="1.4"/><path d="M17 27h28c0 10-6 16-14 16s-14-6-14-16z" fill="#fff8ec"/><path d="M45 30h2a4 4 0 0 1 0 8h-3" stroke="#fff8ec" stroke-width="2.4" fill="none"/><ellipse cx="31" cy="27.5" rx="13" ry="2.6" fill="#d9a05a"/><ellipse cx="31" cy="46" rx="17" ry="3" fill="#fff8ec" opacity=".9"/>`,
  dragon: (c) => `<path d="M14 26a18 18 0 0 1 36 0" stroke="#ff7a7a" stroke-width="1.6" fill="none"/><path d="M16.5 26a15.5 15.5 0 0 1 31 0" stroke="#ffe066" stroke-width="1.6" fill="none"/><path d="M19 26a13 13 0 0 1 26 0" stroke="#7ac8ff" stroke-width="1.6" fill="none"/><circle cx="32" cy="35" r="14" fill="#f3ead2"/><rect x="45" y="32" width="7" height="6" rx="3" fill="#f3ead2"/><circle cx="32" cy="35" r="11" fill="#6b3e26"/><path d="M23 40c3-7 6 2 9-5s6 1 8-5" stroke="#fff8ec" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="40.5" cy="29.5" r="2" fill="#fff8ec"/><path d="M41 27.5l2-2.5M42.5 29l3-1" stroke="#fff8ec" stroke-width="1.2" stroke-linecap="round"/><circle cx="25" cy="33" r="1.4" fill="${c}"/>`,
  sunflower: (c) => `<g fill="${c}">${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => `<ellipse cx="40" cy="11.5" rx="1.8" ry="3.6" transform="rotate(${a} 40 16)"/>`).join('')}</g><circle cx="40" cy="16" r="2.6" fill="#6b3e26"/><path d="M21 22h22l-3 25H24z" fill="#fff" opacity=".2"/><path d="M22.2 28h19.6l-2.3 19H24.5z" fill="#ffe680"/><circle cx="28" cy="36" r="3.4" fill="#fff8b0" stroke="#fff" stroke-width="1"/><path d="M28 32.6v6.8M24.6 36h6.8" stroke="#e0c040" stroke-width=".8"/><path d="M21 22h22l-3 25H24z" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M33 11l-3 16" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  lava: (c) => `<path d="M20 30h24v12a5 5 0 0 1-5 5H25a5 5 0 0 1-5-5z" fill="#3b2216"/><path d="M20 30c3 3 5-2 8 1s5-3 8 0 5-2 8 0" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M27 33v5M36 32v7M31 34v3" stroke="${c}" stroke-width="2" stroke-linecap="round"/><path d="M15 47h34v3H15z" fill="#f3ead2"/><path d="M28 16c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 2.5 2 2.5-.5-2.5 0-4.5 0-6.5zM37 19c.8 2 3 3 3 5.5a3 3 0 0 1-6 0c0-1.5 1-2.5 1.5-3 0 1.4.6 1.8 1.4 1.8-.4-1.8 0-3 .1-4.3z" fill="${c}"/>`,
  gemsoda: (c) => `<circle cx="32" cy="18" r="6" fill="#fff"/><circle cx="34" cy="13" r="2" fill="#ff4a5a"/><path d="M21 22h22l-3 25H24z" fill="#fff" opacity=".2"/><path d="M22 25h20l-2.6 22H24.6z" fill="${c}" opacity=".7"/><path d="M27 33l3-3 3 3-3 3zM34 39l2.5-2.5 2.5 2.5-2.5 2.5zM25.5 41l2-2 2 2-2 2z" fill="#fff"/><path d="M27 33l3-3 3 3z" fill="#ff8ad0"/><path d="M34 39l2.5-2.5 2.5 2.5z" fill="#ffe066"/><path d="M21 22h22l-3 25H24z" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M40 9l-4 14" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  barrier: (c) => `<circle cx="32" cy="32" r="17" fill="#f3ead2"/><circle cx="32" cy="32" r="13.5" fill="#6b3e26"/><circle cx="32" cy="32" r="10" fill="none" stroke="#fff8ec" stroke-width="1.4"/><path d="M32 22l8.7 15h-17.4zM32 42l-8.7-15h17.4z" fill="none" stroke="#fff8ec" stroke-width="1.2"/><rect x="45" y="29" width="7" height="6" rx="3" fill="#f3ead2"/><rect x="13" y="12" width="7" height="14" rx="1" fill="#fff" transform="rotate(-15 16.5 19)"/><path d="M15.4 15l2.2 8" stroke="#d02a2a" stroke-width="1.4" transform="rotate(-15 16.5 19)"/><rect x="44" y="40" width="7" height="14" rx="1" fill="#fff" transform="rotate(15 47.5 47)"/><path d="M46.4 43l2.2 8" stroke="#d02a2a" stroke-width="1.4" transform="rotate(15 47.5 47)"/>`,
  orb: () => `<circle cx="32" cy="32" r="18" fill="#f3ead2"/><rect x="47" y="29" width="8" height="6" rx="3" fill="#f3ead2"/><circle cx="32" cy="32" r="14" fill="#6b3e26"/><circle cx="32" cy="32" r="10" fill="#fff8ec"/><path d="M32 22a10 10 0 0 1 0 20 5 5 0 0 1 0-10 5 5 0 0 0 0-10z" fill="#3b2216"/><circle cx="32" cy="27" r="1.8" fill="#3b2216"/><circle cx="32" cy="37" r="1.8" fill="#fff8ec"/>`,
};
const cache = new Map();
function svg(rk) {
  const T = TIERS[rk.tier], id = 'g' + rk.key.replace(/[^a-z0-9]/gi, '_');
  // 台はカフェのコースター（ふちに飾りの点線）
  const wings = rk.tier >= 4 ? `<g fill="${T.c2}" opacity=".85"><path d="M5 22l-4 4 5 2-4 5 6 1-2 5 6-2V20z"/><path d="M59 22l4 4-5 2 4 5-6 1 2 5-6-2V20z"/></g>` : '';
  const crown = T.top ? `<circle cx="32" cy="32" r="31.5" fill="none" stroke="${T.c2}" stroke-width="1.6"/><path d="M24 4l4 4 4-6 4 6 4-4-1.5 6h-13z" fill="${T.c2}" stroke="#fff" stroke-width=".8"/>` : '';
  const halo = rk.tier >= 10 ? `<circle cx="32" cy="32" r="31" fill="none" stroke="${T.c2}" stroke-width="1.2" stroke-dasharray="2 3" opacity=".9"/>` : '';
  const pips = T.top ? `<path d="M32 55l3 3-3 3-3-3z" fill="#fff"/><path d="M24 55l2.5 2.5-2.5 2.5-2.5-2.5zM40 55l2.5 2.5-2.5 2.5-2.5-2.5z" fill="${T.c2}"/>`
    : [0, 1, 2].slice(0, rk.div + 1).map((i, _, a) => { const x = 32 + (i - (a.length - 1) / 2) * 8; return `<ellipse cx="${x}" cy="57.5" rx="3.2" ry="2.3" fill="#fff" transform="rotate(-30 ${x} 57.5)"/>`; }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="128" height="128">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.c2}"/><stop offset="1" stop-color="${T.c1}"/></linearGradient></defs>
${halo}${crown}${wings}<circle cx="32" cy="32" r="28" fill="url(#${id})" stroke="#fff" stroke-width="1.6"/>
<circle cx="32" cy="32" r="24.5" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="1.5 2.5" opacity=".7"/>
<circle cx="32" cy="32" r="22" fill="#1c140f" stroke="${T.c2}" stroke-width="1" opacity=".96"/>
<g transform="translate(32 31.5) scale(.8) translate(-32 -32)">${SYM[T.sym](T.c2)}</g>${pips}</svg>`;
}
function icon(rk) {
  if (!cache.has(rk.key)) cache.set(rk.key, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(rk)));
  return cache.get(rk.key);
}
window.RANKS = { TIERS, of, icon, DIV };
})();
