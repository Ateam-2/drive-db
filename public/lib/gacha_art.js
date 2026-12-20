// ガチャの飾りの絵（見本画像を作ったときの絵がもと）。しっぽの流れる動きは、このファイルで直接直している
(function () {
'use strict';
const R3 = (() => {
const O = 'stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"'; // ふんわり白フチ
const spark = (x, y, s = 1, c = '#fff') => `<path d="M${x} ${y - 5 * s} Q${x + 1 * s} ${y - 1 * s} ${x + 5 * s} ${y} Q${x + 1 * s} ${y + 1 * s} ${x} ${y + 5 * s} Q${x - 1 * s} ${y + 1 * s} ${x - 5 * s} ${y} Q${x - 1 * s} ${y - 1 * s} ${x} ${y - 5 * s}Z" fill="${c}"/>`;
const mir = (g, w) => `${g}<g transform="translate(${w},0) scale(-1,1)">${g}</g>`;
const flower = (x, y, r, c, cc = '#fff6a8') => `<g transform="translate(${x},${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="${-r * 0.62}" rx="${r * 0.48}" ry="${r * 0.62}" fill="${c}" stroke="#e86a94" stroke-width=".8" transform="rotate(${a})"/>`).join('')}<circle r="${r * 0.28}" fill="${cc}"/></g>`;
const A = {
  ribbon: { n: '紅白の大きなリボン', s: '博麗霊夢', w: 76, h: 50, x: 5, y: 30, svg: (() => {
    const loop = 'M38 22 C 26 4, 6 4, 6 20 C 6 34, 24 36, 38 26 Z';
    const tail = 'M35 27 L25 46 L31 44 L34 49 L39 29 Z';
    return `<g ${O}>${mir(`<path d="${loop}" fill="#ff5c7a"/><path d="${tail}" fill="#ff5c7a"/>`, 76)}</g>
    ${mir(`<path d="${loop}" fill="#ff5c7a" stroke="#c22a4c" stroke-width="1.6"/><path d="${tail}" fill="#ff5c7a" stroke="#c22a4c" stroke-width="1.6"/><path d="${loop}" fill="none" stroke="#fff" stroke-width="2.6" stroke-dasharray=".1 4.6" stroke-linecap="round" transform="translate(38,20) scale(.78) translate(-38,-20)"/><path d="M14 14 Q18 10 24 12" stroke="#ffc2cf" stroke-width="2.4" fill="none" stroke-linecap="round"/>`, 76)}
    <rect x="31" y="15" width="14" height="14" rx="5" fill="#ff7d95" stroke="#c22a4c" stroke-width="1.6"/>${spark(64, 8, .8)}`;
  })() },
  hat: { n: '星とリボンの魔女帽子', s: '霧雨魔理沙', w: 70, h: 60, x: 8, y: 18, svg: `<g ${O}><ellipse cx="35" cy="48" rx="32" ry="9" fill="#3d3354"/><path d="M19 48 L30 16 Q34 4 50 7 Q40 10 41 20 L51 48 Z" fill="#3d3354"/></g>
    <ellipse cx="35" cy="48" rx="32" ry="9" fill="#4a3f66" stroke="#2a2140" stroke-width="1.6"/><path d="M19 48 L30 16 Q34 4 50 7 Q40 10 41 20 L51 48 Z" fill="#584a78" stroke="#2a2140" stroke-width="1.6"/>
    <path d="M20 42 Q35 47 50 42 L51 47 Q35 52 19 47 Z" fill="#fff"/><path d="M48 40 q10 -8 14 0 q-6 6 -14 2 z M48 42 q4 10 12 8 q-4 -8 -12 -8z" fill="#fff" stroke="#d8d0e8" stroke-width="1"/>
    <path d="M27 30 l2.2 4.6 5 .6 -3.7 3.4 1 5 -4.5 -2.5 -4.5 2.5 1 -5 -3.7 -3.4 5 -.6z" fill="#ffe066" stroke="#d9a400" stroke-width="1"/>${spark(56, 10, .8, '#fff6a8')}` },
  ice: { n: '氷の羽', s: 'チルノ', w: 106, h: 62, x: -10, y: 30, svg: (() => {
    const c = (x, y, r, l) => `<path d="M0 0 L${l * 0.3} -6 L${l} 0 L${l * 0.3} 6 Z" transform="translate(${x},${y}) rotate(${r})" fill="#c9f0ff" stroke="#5ab4e0" stroke-width="1.6"/><path d="M${l * 0.25} -2.5 L${l * 0.7} -.8" transform="translate(${x},${y}) rotate(${r})" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
    const side = `<g ${O}>${c(28, 20, 200, 24)}${c(26, 32, 180, 26)}${c(28, 44, 160, 22)}</g>${c(28, 20, 200, 24)}${c(26, 32, 180, 26)}${c(28, 44, 160, 22)}`;
    return mir(side, 106) + spark(8, 8, .9) + spark(98, 54, .7) + spark(96, 12, .6, '#c9f0ff');
  })() },
  bat: { n: 'ちいさなコウモリの羽', s: 'レミリア・スカーレット', w: 100, h: 46, x: -7, y: 36, svg: (() => {
    const wing = 'M40 22 C 32 6, 16 4, 4 10 C 9 14, 9 18, 7 22 C 13 20, 17 24, 17 28 C 22 24, 28 26, 30 32 C 33 27, 37 26, 40 28 Z';
    return `<g ${O}>${mir(`<path d="${wing}" fill="#9a6ad6"/>`, 100)}</g>${mir(`<path d="${wing}" fill="#b98ce8" stroke="#5e3a96" stroke-width="1.6" stroke-linejoin="round"/><path d="M38 23 Q26 14 10 12 M38 24 Q26 20 18 26 M38 25 Q32 24 29 30" stroke="#7a52b8" stroke-width="1.2" fill="none"/>`, 100)}
    <circle cx="50" cy="12" r="5" fill="#ff5c7a" stroke="#fff" stroke-width="2"/>`;
  })() },
  gem: { n: '宝石の羽', s: 'フランドール・スカーレット', w: 106, h: 54, x: -10, y: 36, svg: (() => {
    const cols = ['#ff8fb1', '#ffd36b', '#8fe3a0', '#8fc8ff', '#c9a2ff', '#ff9e7a'];
    const gem = (x, y, c) => `<path d="M${x} ${y} l4 5 -4 9 -4 -9z" fill="${c}" stroke="#fff" stroke-width="1.4"/>`;
    const side = `<path d="M44 12 Q28 6 6 14" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M44 12 Q28 6 6 14" stroke="#5a3b3b" stroke-width="2.6" fill="none" stroke-linecap="round"/>${[[10, 13], [17, 11], [24, 10], [31, 10], [38, 11]].map(([x, y], i) => gem(x, y, cols[i])).join('')}`;
    return `<g>${side}</g><g transform="translate(106,0) scale(-1,1)">${side.replace(/#ff8fb1|#ffd36b|#8fe3a0|#8fc8ff|#c9a2ff/g, (m) => cols[(cols.indexOf(m) + 3) % 6])}</g>${spark(53, 8, .8, '#fff6a8')}`;
  })() },
  ghost: { n: 'ふわふわ半霊', s: '魂魄妖夢', w: 56, h: 50, x: 46, y: 14, svg: `<g ${O}><path d="M22 6 C 36 6, 42 18, 40 28 C 38 38, 30 42, 24 42 C 18 44, 10 46, 4 42 C 12 40, 10 34, 8 30 C 4 18, 10 6, 22 6 Z" fill="#fdfdff"/></g>
    <path d="M22 6 C 36 6, 42 18, 40 28 C 38 38, 30 42, 24 42 C 18 44, 10 46, 4 42 C 12 40, 10 34, 8 30 C 4 18, 10 6, 22 6 Z" fill="#fdfdff" stroke="#9ab8d8" stroke-width="1.6"/>
    <ellipse cx="18" cy="22" rx="2" ry="2.6" fill="#4a5a78"/><ellipse cx="29" cy="22" rx="2" ry="2.6" fill="#4a5a78"/><ellipse cx="14" cy="28" rx="3.4" ry="2" fill="#ffb3c6"/><ellipse cx="33" cy="28" rx="3.4" ry="2" fill="#ffb3c6"/><path d="M21 27 q2.5 2.5 5 0" stroke="#4a5a78" stroke-width="1.4" fill="none" stroke-linecap="round"/>${spark(48, 10, .8, '#cfe6ff')}` },
  cat: { n: '猫耳とピアス', s: '橙', w: 66, h: 40, x: 10, y: 40, svg: (() => {
    const ear = 'M6 36 Q4 12 14 4 Q22 8 30 26 Q18 28 6 36 Z';
    return `<g ${O}>${mir(`<path d="${ear}" fill="#5a3a30"/>`, 66)}</g>${mir(`<path d="${ear}" fill="#6e4636" stroke="#3a2018" stroke-width="1.6"/><path d="M10 30 Q10 16 15 11 Q20 15 24 25 Q16 26 10 30Z" fill="#ffb3c6"/>`, 66)}
    <circle cx="52" cy="20" r="3.6" fill="none" stroke="#ffd23d" stroke-width="2.4"/>${spark(33, 10, .8)}`;
  })() },
  bunny: { n: 'しなっとうさ耳', s: '鈴仙・優曇華院・イナバ', w: 62, h: 64, x: 12, y: 2, svg: `<g ${O}><path d="M20 62 C 10 40, 10 14, 18 4 C 26 10, 28 40, 28 62 Z" fill="#e8dcff"/><path d="M36 62 C 36 46, 40 34, 48 30 C 58 26, 62 34, 56 40 C 50 46, 46 54, 44 62 Z" fill="#e8dcff"/></g>
    <path d="M20 62 C 10 40, 10 14, 18 4 C 26 10, 28 40, 28 62 Z" fill="#efe6ff" stroke="#8a74c0" stroke-width="1.6"/><path d="M20 56 C 15 40, 15 20, 19 11 C 23 18, 24 40, 24 56 Z" fill="#ffc6d6"/>
    <path d="M36 62 C 36 46, 40 34, 48 30 C 58 26, 62 34, 56 40 C 50 46, 46 54, 44 62 Z" fill="#efe6ff" stroke="#8a74c0" stroke-width="1.6"/><path d="M39 58 C 40 47, 43 38, 49 35 C 54 33, 56 37, 52 40 C 47 44, 44 52, 42 58Z" fill="#ffc6d6"/>
    <path d="M14 50 l6 3 M14 54 l6 2" stroke="#8a74c0" stroke-width="1.4"/>` },
  sakura: { n: '桜の花かんむり', s: '西行寺幽々子', w: 70, h: 50, x: 8, y: 40, svg: `<ellipse cx="35" cy="25" rx="28" ry="17" fill="none" stroke="#fff" stroke-width="9"/><ellipse cx="35" cy="25" rx="28" ry="17" fill="none" stroke="#8fc98a" stroke-width="3.5"/>
    ${[[7, 25, 8], [15, 12, 7], [35, 8, 8.5], [55, 12, 7], [63, 25, 8], [55, 38, 7], [35, 42, 8.5], [15, 38, 7]].map(([x, y, r], i) => flower(x, y, r, i % 2 ? '#ffd1dc' : '#ffb3c8')).join('')}${spark(66, 6, .8)}` },
};
return A;
})();
const R4 = (() => {
const O = 'stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"';
const spark = (x, y, s = 1, c = '#fff') => `<path d="M${x} ${y - 5 * s} Q${x + 1 * s} ${y - 1 * s} ${x + 5 * s} ${y} Q${x + 1 * s} ${y + 1 * s} ${x} ${y + 5 * s} Q${x - 1 * s} ${y + 1 * s} ${x - 5 * s} ${y} Q${x - 1 * s} ${y - 1 * s} ${x} ${y - 5 * s}Z" fill="${c}"/>`;
const mir = (g, w) => `${g}<g transform="translate(${w},0) scale(-1,1)">${g}</g>`;
const both = (shape) => `<g ${O}>${shape}</g>${shape}`; // 白フチ版を下に敷いてから本体
const eye = (x, y, r = 2.4) => `<ellipse cx="${x}" cy="${y}" rx="${r * .8}" ry="${r}" fill="#4a3a4a"/><circle cx="${x + r * .3}" cy="${y - r * .4}" r="${r * .3}" fill="#fff"/>`;
const blush = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="1.9" fill="#ffadc2" opacity=".9"/>`;
const qpts = (n, p0, p1, p2) => [...Array(n)].map((_, i) => { const t = (i + .5) / n; return [(1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]; });
const A = {
  maidcap: { n: 'フリルのカチューシャ', s: '十六夜咲夜', w: 74, h: 42, x: 6, y: 40, svg:
    `<path d="M8 36 Q37 2 66 36" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>` +
    qpts(9, [8, 36], [37, 2], [66, 36]).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${(y - 5).toFixed(1)}" r="6.5" fill="#fff" stroke="#c8c0e8" stroke-width="1.4"/>`).join('') +
    `<path d="M8 36 Q37 2 66 36" fill="none" stroke="#6a78b8" stroke-width="4.5" stroke-linecap="round"/>` + spark(66, 8, .8, '#e0e8ff') },
  frog: { n: 'カエルとヘビの髪飾り', s: '東風谷早苗', w: 68, h: 46, x: 9, y: 40, svg:
    both(`<ellipse cx="22" cy="28" rx="15" ry="11" fill="#9ad874" stroke="#4f9a3a" stroke-width="1.5"/><circle cx="13" cy="17" r="6.5" fill="#9ad874" stroke="#4f9a3a" stroke-width="1.5"/><circle cx="31" cy="17" r="6.5" fill="#9ad874" stroke="#4f9a3a" stroke-width="1.5"/>`) +
    `<circle cx="13" cy="17" r="4" fill="#fff"/><circle cx="31" cy="17" r="4" fill="#fff"/>${eye(13, 17.5, 2.3)}${eye(31, 17.5, 2.3)}${blush(12, 29)}${blush(32, 29)}<path d="M18 30 q4 3.5 8 0" stroke="#3d7a2c" stroke-width="1.5" fill="none" stroke-linecap="round"/>` +
    both(`<path d="M44 42 C 38 34, 56 30, 52 22 C 49 16, 56 8, 62 12" fill="none" stroke="#f4f8ff" stroke-width="6" stroke-linecap="round"/>`) +
    `<path d="M44 42 C 38 34, 56 30, 52 22 C 49 16, 56 8, 62 12" fill="none" stroke="#a9c8e8" stroke-width="1.2" stroke-dasharray="3 3"/><circle cx="62" cy="12" r="4.6" fill="#f4f8ff" stroke="#8fb0d8" stroke-width="1.4"/><circle cx="63.5" cy="11" r="1.1" fill="#ff5c7a"/>` },
  suwa: { n: '目玉つきの帽子', s: '洩矢諏訪子', w: 74, h: 56, x: 6, y: 22, svg:
    both(`<ellipse cx="37" cy="44" rx="34" ry="9" fill="#b9a0de" stroke="#7a5aa8" stroke-width="1.5"/><path d="M14 44 C 14 18, 60 18, 60 44 Z" fill="#cbb4ec" stroke="#7a5aa8" stroke-width="1.5"/>`) +
    `<path d="M15 40 Q37 46 59 40 L59 44 Q37 50 15 44Z" fill="#e8607e"/><circle cx="26" cy="22" r="8" fill="#fff" stroke="#7a5aa8" stroke-width="1.5"/><circle cx="48" cy="22" r="8" fill="#fff" stroke="#7a5aa8" stroke-width="1.5"/>${eye(26, 22.5, 3.6)}${eye(48, 22.5, 3.6)}` + spark(66, 14, .8) },
  kasa: { n: 'からかさおばけ', s: '多々良小傘', w: 58, h: 66, x: 46, y: 6, svg:
    `<path d="M29 30 Q31 46 26 60 Q24 64 20 62" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M29 30 Q31 46 26 60 Q24 64 20 62" fill="none" stroke="#8a6a4a" stroke-width="2.6" stroke-linecap="round"/>` +
    both(`<path d="M3 30 Q29 -6 55 30 Q49 25 42 30 Q36 25 29 30 Q22 25 16 30 Q10 25 3 30Z" fill="#a885e6" stroke="#6a4aa8" stroke-width="1.5"/>`) +
    `<path d="M29 2 L29 30 M16 30 Q20 12 29 2 M42 30 Q38 12 29 2" stroke="#8a68cc" stroke-width="1" fill="none"/>` +
    `<path d="M24 29 Q24 46 33 43 Q37 37 34 29Z" fill="#ff7d9a" stroke="#d24a6e" stroke-width="1.2"/><circle cx="36" cy="16" r="6.2" fill="#fff" stroke="#6a4aa8" stroke-width="1.2"/>${eye(36, 16.5, 3.4)}${spark(8, 10, .7)}` },
  flame: { n: '不死鳥の炎の羽', s: '藤原妹紅', w: 104, h: 56, x: -9, y: 30, svg: `<defs><linearGradient id="fl" x1="1" x2="0"><stop offset="0" stop-color="#ffe066"/><stop offset=".5" stop-color="#ffa03c"/><stop offset="1" stop-color="#ff5c5c"/></linearGradient></defs>` +
    mir(both(`<path d="M42 30 C 32 26, 24 10, 8 4 C 14 12, 10 17, 3 20 C 11 24, 9 30, 5 35 C 15 34, 20 40, 18 50 C 26 41, 34 39, 42 35Z" fill="url(#fl)" stroke="#e05a2a" stroke-width="1.4"/>`) + `<path d="M40 31 C 32 28, 26 20, 18 15 C 22 22, 18 26, 14 28 C 22 30, 22 36, 22 40 C 28 36, 34 35, 40 33Z" fill="#fff3a8" opacity=".85"/>`, 104) + spark(52, 10, .8, '#fff3a8') },
  peach: { n: '桃の髪飾り', s: '比那名居天子', w: 52, h: 48, x: 17, y: 40, svg: `<defs><radialGradient id="pc" cx=".4" cy=".35"><stop offset="0" stop-color="#fff0f3"/><stop offset=".6" stop-color="#ffb3c4"/><stop offset="1" stop-color="#ff7f9e"/></radialGradient></defs>` +
    both(`<path d="M8 18 Q4 6 16 8 Q22 2 28 10 Q20 12 8 18Z M44 18 Q48 6 36 8 Q30 2 24 10 Q32 12 44 18Z" fill="#7ccf6a" stroke="#3f8f3a" stroke-width="1.3"/><path d="M26 12 C 10 8, 4 26, 12 36 C 18 44, 26 46, 26 46 C 26 46, 34 44, 40 36 C 48 26, 42 8, 26 12Z" fill="url(#pc)" stroke="#e0607e" stroke-width="1.5"/>`) +
    `<path d="M26 14 Q22 28 26 44" stroke="#f08aa4" stroke-width="1.4" fill="none"/>${eye(19, 28, 2)}${eye(33, 28, 2)}${blush(15, 34)}${blush(37, 34)}` },
  horns: { n: '鬼の角とリボン', s: '伊吹萃香', w: 86, h: 56, x: 0, y: 20, svg:
    mir(both(`<path d="M22 54 C 18 38, 8 22, 5 4 C 16 15, 27 30, 32 52Z" fill="#f6ead2" stroke="#b08a5a" stroke-width="1.5"/>`) + `<path d="M12 22 l6 -1 M15 30 l7 -1 M19 38 l7 -1" stroke="#d8c09a" stroke-width="1.4"/>`, 86) +
    both(`<path d="M15 26 q-12 -8 -10 2 q4 6 10 -2z M15 26 q4 -12 10 -4 q-2 6 -10 4z" fill="#b48cff" stroke="#6a4aa8" stroke-width="1.2"/>`) + `<circle cx="15" cy="26" r="2.6" fill="#ff5c7a"/>` },
  koishi: { n: '閉じた第三の目', s: '古明地こいし', w: 72, h: 54, x: 7, y: 36, svg:
    `<path d="M24 28 C 8 26, 2 10, 12 8 C 20 6, 22 18, 24 28 M48 28 C 64 26, 70 10, 60 8 C 52 6, 50 18, 48 28" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M24 28 C 8 26, 2 10, 12 8 C 20 6, 22 18, 24 28 M48 28 C 64 26, 70 10, 60 8 C 52 6, 50 18, 48 28" fill="none" stroke="#6a8ae0" stroke-width="3" stroke-linecap="round"/>` +
    both(`<circle cx="36" cy="30" r="13" fill="#a8bfff" stroke="#4a68c0" stroke-width="1.6"/>`) +
    `<path d="M28 31 Q36 37 44 31" stroke="#2a3a7a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M30 34 l-1.5 3 M36 36 v3 M42 34 l1.5 3" stroke="#2a3a7a" stroke-width="1.5" stroke-linecap="round"/><circle cx="32" cy="24" r="3" fill="#fff" opacity=".8"/>` +
    `<path d="M62 46 c-3 -4 -8 -1 -5 3 l5 4 5 -4 c3 -4 -2 -7 -5 -3z" fill="#ff8fb1" stroke="#fff" stroke-width="1.5"/>` },
  muff: { n: '和のヘッドホン', s: '豊聡耳神子', w: 80, h: 46, x: 3, y: 40, svg:
    `<path d="M11 36 Q40 0 69 36" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M11 36 Q40 0 69 36" fill="none" stroke="#9a6ad6" stroke-width="5" stroke-linecap="round"/>` +
    [11, 69].map((x) => both(`<circle cx="${x}" cy="35" r="10" fill="#b48cf0" stroke="#6a4aa8" stroke-width="1.5"/>`) + `<circle cx="${x}" cy="35" r="6.4" fill="#ffe27a" stroke="#c9a020" stroke-width="1"/><text x="${x}" y="38.6" text-anchor="middle" font-size="9.5" font-weight="900" fill="#7a5200" font-family="Noto Sans CJK JP">和</text>`).join('') + spark(40, 8, .8) },
  tokin: { n: 'ときん と もみじ', s: '射命丸文', w: 66, h: 48, x: 6, y: 38, svg:
    both(`<path d="M18 30 L14 20 L22 10 L34 10 L42 20 L38 30 Z" fill="#ff6a86" stroke="#c22a4c" stroke-width="1.5"/>`) + `<path d="M22 10 L28 20 L34 10 M14 20 H42" stroke="#c22a4c" stroke-width="1" fill="none"/>` +
    both(`<circle cx="22" cy="36" r="4.5" fill="#fff" stroke="#e89aa8" stroke-width="1.2"/><circle cx="34" cy="36" r="4.5" fill="#fff" stroke="#e89aa8" stroke-width="1.2"/>`) +
    both(`<path d="M54 14 l2.6 6.6 6.2 -2.2 -3 5.8 5 3.2 -6.6 .8 .6 6 -4.8 -4.2 -4.8 4.2 .6 -6 -6.6 -.8 5 -3.2 -3 -5.8 6.2 2.2z" fill="#ff9a4a" stroke="#d2602a" stroke-width="1.2"/>`) + `<path d="M54 30 v10" stroke="#a0603a" stroke-width="1.6" stroke-linecap="round"/>` },
  mystia: { n: '小鳥の羽耳', s: 'ミスティア・ローレライ', w: 82, h: 44, x: 2, y: 38, svg:
    mir(both(`<path d="M24 38 C 14 34, 4 22, 4 8 C 12 14, 18 16, 20 22 C 20 14, 24 8, 28 4 C 30 14, 30 26, 28 38 Z" fill="#ffc2d4" stroke="#e0708e" stroke-width="1.5"/>`) + `<path d="M24 36 C 18 30, 12 22, 9 14 M26 36 C 25 26, 26 16, 28 9" stroke="#f08aa8" stroke-width="1.1" fill="none"/>`, 82) + spark(41, 10, .8) },
  kyuuri: { n: 'きゅうりのお守り', s: '河城にとり', w: 64, h: 42, x: 11, y: 44, svg:
    both(`<ellipse cx="32" cy="22" rx="27" ry="10" fill="#7fcf62" stroke="#3f8f3a" stroke-width="1.5" transform="rotate(-14 32 22)"/>`) +
    `<path d="M10 24 Q30 14 54 14" stroke="#b6eb98" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>` + [[16, 28], [26, 27], [40, 22], [48, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#3f8f3a"/>`).join('') +
    `<g transform="translate(58,12)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-3.4" rx="2.6" ry="3.4" fill="#ffe066" stroke="#d9a400" stroke-width=".6" transform="rotate(${a})"/>`).join('')}<circle r="1.6" fill="#ff9a4a"/></g>${eye(27, 22, 2)}${eye(37, 19.5, 2)}${blush(24, 27)}${blush(42, 23)}` },
  carrot: { n: 'にんじんのペンダント', s: '因幡てゐ', w: 50, h: 58, x: 18, y: 32, svg:
    `<path d="M6 4 Q25 30 44 4" fill="none" stroke="#fff" stroke-width="5"/><path d="M6 4 Q25 30 44 4" fill="none" stroke="#e8a0b0" stroke-width="2"/>` +
    both(`<path d="M21 14 q-6 -12 2 -10 q2 -6 4 2 q6 -8 6 2 q-4 4 -6 6z" fill="#6fcf5a" stroke="#3f8f3a" stroke-width="1.2"/><path d="M16 20 C 16 14, 34 14, 34 20 C 33 32, 27 48, 25 54 C 23 48, 17 32, 16 20Z" fill="#ff9a4a" stroke="#d2602a" stroke-width="1.5"/>`) +
    `<path d="M19 26 h5 M22 34 h5 M21 42 h4" stroke="#d2602a" stroke-width="1.3" stroke-linecap="round"/>${eye(21.5, 21, 1.7)}${eye(28.5, 21, 1.7)}${spark(42, 30, .7)}` },
  moon: { n: '三日月の飾り', s: 'パチュリー・ノーレッジ', w: 54, h: 50, x: 16, y: 38, svg:
    both(`<path d="M30 6 A 20 20 0 1 0 46 36 A 15 15 0 1 1 30 6 Z" fill="#ffe27a" stroke="#d2a420" stroke-width="1.5"/>`) +
    both(`<path d="M38 40 q-10 -8 -11 1 q4 5 11 -1z M38 40 q8 -10 11 -1 q-3 6 -11 1z" fill="#ff9ec0" stroke="#d2507a" stroke-width="1.2"/>`) + `<circle cx="38" cy="40" r="2.4" fill="#e8507e"/>${eye(17, 26, 1.8)}${blush(15, 32)}<path d="M18 33 q2 1.6 4 0" stroke="#7a5200" stroke-width="1.2" fill="none"/>${spark(46, 10, .8, '#fff6a8')}` },
};
return A;
})();
const R5 = (() => {
const O = 'stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"';
const spark = (x, y, s = 1, c = '#fff') => `<path d="M${x} ${y - 5 * s} Q${x + 1 * s} ${y - 1 * s} ${x + 5 * s} ${y} Q${x + 1 * s} ${y + 1 * s} ${x} ${y + 5 * s} Q${x - 1 * s} ${y + 1 * s} ${x - 5 * s} ${y} Q${x - 1 * s} ${y - 1 * s} ${x} ${y - 5 * s}Z" fill="${c}"/>`;
const mir = (g, w) => `${g}<g transform="translate(${w},0) scale(-1,1)">${g}</g>`;
const both = (shape) => `<g ${O}>${shape}</g>${shape}`; // 白フチ版を下に敷いてから本体
const eye = (x, y, r = 2.4) => `<ellipse cx="${x}" cy="${y}" rx="${r * .8}" ry="${r}" fill="#4a3a4a"/><circle cx="${x + r * .3}" cy="${y - r * .4}" r="${r * .3}" fill="#fff"/>`;
const blush = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="1.9" fill="#ffadc2" opacity=".9"/>`;
const qpts = (n, p0, p1, p2) => [...Array(n)].map((_, i) => { const t = (i + .5) / n; return [(1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]]; });
const A = {
  parasol: { n: 'リボンの日傘', s: '八雲紫', w: 64, h: 66, x: 42, y: 4, svg:
    `<path d="M32 30 L30 58 Q29 63 24 62" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M32 30 L30 58 Q29 63 24 62" fill="none" stroke="#9a7a5a" stroke-width="2.4" stroke-linecap="round"/>` +
    both(`<path d="M4 30 Q32 -4 60 30 Q53 26 46 30 Q39 26 32 30 Q25 26 18 30 Q11 26 4 30Z" fill="#fff4fa" stroke="#c88ab0" stroke-width="1.5"/>`) +
    `<path d="M4 30 Q11 26 18 30 Q25 26 32 30 Q39 26 46 30 Q53 26 60 30" fill="none" stroke="#e7a0c8" stroke-width="2.4" stroke-dasharray=".1 4" stroke-linecap="round"/><path d="M32 3 L32 30 M18 30 Q22 12 32 3 M46 30 Q42 12 32 3" stroke="#e0b0cc" stroke-width="1" fill="none"/>` +
    both(`<path d="M32 6 q-9 -7 -9 1 q3 4 9 -1z M32 6 q9 -7 9 1 q-3 4 -9 -1z" fill="#b48cf0" stroke="#6a4aa8" stroke-width="1"/>`) + spark(56, 8, .7) },
  beret: { n: '星のベレー帽', s: '紅美鈴', w: 70, h: 48, x: 8, y: 34, svg:
    both(`<path d="M6 32 C 4 14, 30 6, 46 10 C 62 14, 68 28, 60 34 Q34 42 6 32Z" fill="#6fcf8a" stroke="#2f8a4a" stroke-width="1.5"/>`) +
    `<path d="M10 32 Q34 40 58 33 L58 37 Q34 44 10 36Z" fill="#3fa862"/><circle cx="40" cy="8" r="3.2" fill="#3fa862" stroke="#fff" stroke-width="1.4"/>` +
    both(`<path d="M34 14 l2.6 5.4 5.8 .7 -4.3 4 1.1 5.8 -5.2 -2.9 -5.2 2.9 1.1 -5.8 -4.3 -4 5.8 -.7z" fill="#ffe066" stroke="#d9a400" stroke-width="1.1"/>`) + `<text x="34" y="27" text-anchor="middle" font-size="5.4" font-weight="900" fill="#b07d06" font-family="Noto Sans CJK JP">龍</text>${spark(64, 12, .7)}` },
  dog: { n: 'たれ犬耳', s: '幽谷響子', w: 76, h: 46, x: 5, y: 38, svg:
    mir(both(`<path d="M28 8 C 14 6, 4 16, 6 34 C 8 42, 16 42, 18 34 C 20 26, 24 18, 30 14 Z" fill="#f2dcc0" stroke="#a87a50" stroke-width="1.5"/>`) + `<path d="M24 14 C 14 14, 10 22, 11 32 C 12 37, 15 36, 16 32 C 17 26, 20 20, 26 16Z" fill="#ffc6d6"/>`, 76) + spark(38, 10, .8) },
  hina: { n: 'フリルの大きなリボン', s: '鍵山雛', w: 82, h: 54, x: 2, y: 30, svg: (() => {
    const loop = 'M41 24 C 28 2, 4 2, 5 22 C 6 40, 28 40, 41 28 Z';
    return mir(`<path d="${loop}" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><path d="${loop}" fill="none" stroke="#ffe0ea" stroke-width="7" stroke-dasharray="3 2"/><path d="${loop}" fill="#e8405e" stroke="#a81e3c" stroke-width="1.5"/><path d="M14 14 Q20 9 27 12" stroke="#ff8fa6" stroke-width="2.4" fill="none" stroke-linecap="round"/>`, 82) +
      both(`<path d="M37 28 L30 50 L36 47 L40 52 L42 30Z M45 28 L52 50 L46 47 L42 52 L40 30Z" fill="#e8405e" stroke="#a81e3c" stroke-width="1.3"/>`) + `<circle cx="41" cy="25" r="7" fill="#ff5c7a" stroke="#a81e3c" stroke-width="1.5"/>${spark(72, 6, .8)}`;
  })() },
  bamboo: { n: '竹とお月さま', s: '蓬莱山輝夜', w: 64, h: 62, x: 11, y: 14, svg:
    `<circle cx="44" cy="16" r="13" fill="#fff" /><circle cx="44" cy="16" r="10.5" fill="#fff6c0" stroke="#e6c24a" stroke-width="1.5"/>${eye(40, 15, 1.7)}${eye(48, 15, 1.7)}${blush(38, 20)}${blush(50, 20)}` +
    both(`<path d="M20 60 L22 6" stroke="#7ac86a" stroke-width="7" stroke-linecap="round"/>`) + `<path d="M20.5 44 h4 M21.2 28 h4 M21.8 14 h4" stroke="#3f8f3a" stroke-width="1.6"/>` +
    both(`<path d="M22 28 q14 -4 20 4 q-12 4 -20 -4z M21 44 q-14 -6 -18 2 q10 6 18 -2z" fill="#9ad874" stroke="#3f8f3a" stroke-width="1.2"/>`) + spark(60, 34, .7, '#fff6a8') },
  shield: { n: 'もみじの盾', s: '犬走椛', w: 58, h: 54, x: 14, y: 36, svg:
    both(`<path d="M8 6 Q29 0 50 6 L48 30 Q42 46 29 52 Q16 46 10 30 Z" fill="#fff7ee" stroke="#c2803a" stroke-width="1.6"/>`) + `<path d="M12 10 Q29 5 46 10 L44 29 Q39 42 29 47 Q19 42 14 29Z" fill="none" stroke="#e8b070" stroke-width="1.2"/>` +
    `<path d="M29 12 l2.8 7 6.6 -2.4 -3.2 6.2 5.4 3.4 -7 .9 .6 6.4 -5.2 -4.5 -5.2 4.5 .6 -6.4 -7 -.9 5.4 -3.4 -3.2 -6.2 6.6 2.4z" fill="#ff7a5a" stroke="#c84a2a" stroke-width="1.1"/><path d="M29 30 v9" stroke="#a0603a" stroke-width="1.6" stroke-linecap="round"/>${spark(50, 8, .7)}` },
  sunflower: { n: 'ひまわり', s: '風見幽香', w: 56, h: 56, x: 15, y: 36, svg:
    `<g transform="translate(28,26)">${[...Array(14)].map((_, i) => `<ellipse cy="-14" rx="4.6" ry="9" fill="#ffd23d" stroke="#fff" stroke-width="3" paint-order="stroke" transform="rotate(${i * 360 / 14})"/>`).join('')}${[...Array(14)].map((_, i) => `<ellipse cy="-14" rx="4.2" ry="8.4" fill="#ffd23d" stroke="#e0a000" stroke-width=".9" transform="rotate(${i * 360 / 14})"/>`).join('')}<circle r="9.5" fill="#8a5a2a" stroke="#5a3814" stroke-width="1.2"/></g>${eye(24, 25, 1.8)}${eye(32, 25, 1.8)}${blush(21, 30)}${blush(35, 30)}<path d="M26 30 q2 1.6 4 0" stroke="#ffd9a8" stroke-width="1.2" fill="none"/>` },
  hagoromo: { n: 'ひらひら羽衣', s: '永江衣玖', w: 108, h: 50, x: -11, y: 36, svg:
    `<path d="M6 30 C 20 6, 34 40, 54 16 C 74 40, 88 6, 102 30" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M6 30 C 20 6, 34 40, 54 16 C 74 40, 88 6, 102 30" fill="none" stroke="#ffc6d6" stroke-width="8" stroke-linecap="round"/><path d="M6 30 C 20 6, 34 40, 54 16 C 74 40, 88 6, 102 30" fill="none" stroke="#ff8fb1" stroke-width="1.4" stroke-dasharray="4 3"/>` +
    both(`<path d="M6 30 q-4 10 4 14 M102 30 q4 10 -4 14" fill="none" stroke="#ffc6d6" stroke-width="5" stroke-linecap="round"/>`) + spark(54, 6, .8) + spark(20, 40, .6) },
  lotus: { n: '蓮の花', s: '聖白蓮', w: 62, h: 46, x: 12, y: 40, svg:
    both(`<path d="M31 40 C 18 40, 8 32, 4 22 C 14 22, 22 28, 26 34 Z M31 40 C 44 40, 54 32, 58 22 C 48 22, 40 28, 36 34 Z" fill="#ffc6dc" stroke="#e0709a" stroke-width="1.3"/>` +
      `<path d="M31 40 C 20 34, 16 20, 20 10 C 26 16, 30 26, 31 40 Z M31 40 C 42 34, 46 20, 42 10 C 36 16, 32 26, 31 40 Z" fill="#ffd8e6" stroke="#e0709a" stroke-width="1.3"/><path d="M31 40 C 24 30, 25 14, 31 4 C 37 14, 38 30, 31 40 Z" fill="#fff0f6" stroke="#e0709a" stroke-width="1.3"/>`) +
    `<ellipse cx="31" cy="42" rx="20" ry="3.6" fill="#8fd08a" stroke="#4f9a3a" stroke-width="1"/>${spark(54, 8, .8)}` },
  mouse: { n: 'まるいねずみ耳', s: 'ナズーリン', w: 74, h: 42, x: 6, y: 40, svg:
    mir(both(`<circle cx="15" cy="18" r="13" fill="#b8b0c8" stroke="#6a6080" stroke-width="1.5"/>`) + `<circle cx="16" cy="19" r="8" fill="#ffc2d4"/>`, 74) +
    both(`<path d="M37 34 l5 -8 5 8 -5 8z" fill="#8fc8ff" stroke="#4a78c0" stroke-width="1.2"/>`) + spark(37, 8, .8) },
  crow: { n: '星空のカラスの羽', s: '霊烏路空', w: 104, h: 52, x: -9, y: 32, svg:
    mir(both(`<path d="M42 24 C 32 8, 16 4, 3 8 C 10 12, 8 15, 4 18 C 12 20, 10 24, 6 28 C 14 28, 16 32, 12 38 C 22 36, 30 34, 42 30 Z" fill="#3d3a5c" stroke="#1c1a30" stroke-width="1.4"/>`) +
      `<path d="M40 25 C 30 16, 20 12, 10 12 M40 27 C 30 22, 20 22, 12 24 M40 29 C 32 28, 24 30, 18 34" stroke="#5a5684" stroke-width="1.1" fill="none"/>` + spark(18, 16, .5, '#fff6a8') + spark(28, 28, .45, '#fff') + spark(12, 30, .4, '#cfe6ff'), 104) +
    both(`<circle cx="52" cy="16" r="5" fill="#ff4a5e" stroke="#a81e3c" stroke-width="1.2"/>`) },
  mask: { n: 'きつねのお面', s: '秦こころ', w: 56, h: 52, x: 15, y: 36, svg:
    both(`<path d="M10 4 L20 16 Q28 13 36 16 L46 4 L48 22 Q50 40 28 48 Q6 40 8 22 Z" fill="#fffaf2" stroke="#c0a080" stroke-width="1.5"/>`) +
    `<path d="M13 9 L19 17 L14 19Z M43 9 L37 17 L42 19Z" fill="#ff7a9a"/><path d="M14 26 q6 -4 11 1 M31 27 q5 -5 11 -1" stroke="#e04a6a" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
    `<path d="M22 38 q6 4 12 0" stroke="#e04a6a" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="28" cy="34" r="1.8" fill="#4a3a4a"/><path d="M26 6 q2 -4 4 0 q-2 3 -4 0z" fill="#e04a6a"/>${blush(14, 33)}${blush(42, 33)}` },
  satori: { n: 'ハートの第三の目', s: '古明地さとり', w: 72, h: 54, x: 7, y: 36, svg:
    `<path d="M24 28 C 8 26, 2 10, 12 8 C 20 6, 22 18, 24 28 M48 28 C 64 26, 70 10, 60 8 C 52 6, 50 18, 48 28" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M24 28 C 8 26, 2 10, 12 8 C 20 6, 22 18, 24 28 M48 28 C 64 26, 70 10, 60 8 C 52 6, 50 18, 48 28" fill="none" stroke="#e86a9a" stroke-width="3" stroke-linecap="round"/>` +
    both(`<circle cx="36" cy="30" r="13" fill="#ffb3cc" stroke="#c23a6e" stroke-width="1.6"/>`) +
    `<ellipse cx="36" cy="30" rx="8" ry="5.4" fill="#fff" stroke="#c23a6e" stroke-width="1.2"/><circle cx="36" cy="30" r="3.6" fill="#c23a6e"/><circle cx="37.2" cy="28.6" r="1.2" fill="#fff"/>` +
    `<path d="M10 46 c-3 -4 -8 -1 -5 3 l5 4 5 -4 c3 -4 -2 -7 -5 -3z M62 46 c-3 -4 -8 -1 -5 3 l5 4 5 -4 c3 -4 -2 -7 -5 -3z" fill="#ff8fb1" stroke="#fff" stroke-width="1.5"/>` },
  pagoda: { n: 'きらきら宝塔', s: '寅丸星', w: 50, h: 62, x: 18, y: 24, svg: `<defs><linearGradient id="pg" x1="0" x2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#ffd23d"/><stop offset="1" stop-color="#d9a000"/></linearGradient></defs>` +
    both(`<path d="M25 2 L27 10 L23 10 Z M10 18 Q25 8 40 18 L36 20 L14 20 Z M15 20 h20 v8 h-20z M7 32 Q25 22 43 32 L38 34 L12 34Z M14 34 h22 v9 h-22z M5 47 Q25 37 45 47 L40 49 L10 49Z M12 49 h26 v9 h-26z" fill="url(#pg)" stroke="#a87a10" stroke-width="1.3"/>`) +
    `<circle cx="25" cy="24" r="2.2" fill="#ff5c7a"/><circle cx="25" cy="38.5" r="2.2" fill="#8fc8ff"/><circle cx="25" cy="53.5" r="2.2" fill="#8fe3a0"/>${spark(44, 10, .8, '#fff6a8')}${spark(6, 26, .6)}` },
};
return A;
})();
let UID = 0; const uid = () => 'u' + (++UID);
const rng = (seed) => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
const spark = (x, y, s = 1, c = '#fff', o = 1) => `<path opacity="${o}" d="M${x} ${y - 5 * s} Q${x + s} ${y - s} ${x + 5 * s} ${y} Q${x + s} ${y + s} ${x} ${y + 5 * s} Q${x - s} ${y + s} ${x - 5 * s} ${y} Q${x - s} ${y - s} ${x} ${y - 5 * s}Z" fill="${c}"/>`;
const eye = (x, y, r = 2) => `<ellipse cx="${x}" cy="${y}" rx="${r * .8}" ry="${r}" fill="#4a3a4a"/><circle cx="${x + r * .3}" cy="${y - r * .4}" r="${r * .3}" fill="#fff"/>`;
// ---- しっぽの形 ----
const star5 = (x, y, r, fill, st = '#fff', o = 1, rot = 0) => { let d = ''; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${fill}" stroke="${st}" stroke-width="1.6" stroke-linejoin="round" paint-order="stroke" opacity="${o}" transform="rotate(${rot} ${x} ${y})"/>`; };
const heart = (x, y, s, c, o) => `<path d="M0 3 C -6 -3, -2 -9, 0 -4 C 2 -9, 6 -3, 0 3Z" transform="translate(${x},${y}) scale(${s})" fill="${c}" stroke="#fff" stroke-width="${1.4 / s}" paint-order="stroke" opacity="${o}"/>`;
const SH = {
  petal: (x, y, s, r, o, i) => `<ellipse cx="${x}" cy="${y}" rx="${7 * s}" ry="${4.4 * s}" fill="${['#ffb7c9', '#ff9fb8', '#ffd1dc'][i % 3]}" opacity="${o}" transform="rotate(${r} ${x} ${y})"/>`,
  star: (x, y, s, r, o, i) => star5(x, y, 8 * s, ['#ffe066', '#fff3a8', '#ffcf3d'][i % 3], '#fff', o, r),
  note: (x, y, s, r, o, i) => { const c = ['#ff8fb1', '#b48cf0', '#6fb8ff'][i % 3]; return `<g transform="translate(${x},${y}) scale(${s}) rotate(${r / 8})" opacity="${o}"><g stroke="#fff" stroke-width="3" paint-order="stroke"><ellipse cx="0" cy="6" rx="5" ry="3.8" fill="${c}" transform="rotate(-20)"/><path d="M4 5 V-10 Q10 -7 10 -2" fill="none" stroke="${c}" stroke-width="2.2"/></g><ellipse cx="0" cy="6" rx="5" ry="3.8" fill="${c}" transform="rotate(-20)"/><path d="M4 5 V-10 Q10 -7 10 -2" fill="none" stroke="${c}" stroke-width="2.2"/></g>`; },
  ofuda: (x, y, s, r, o) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})" opacity="${o}"><rect x="-5" y="-10" width="10" height="20" rx="1" fill="#fffaf0" stroke="#fff" stroke-width="2.5" paint-order="stroke"/><rect x="-5" y="-10" width="10" height="20" rx="1" fill="none" stroke="#e05a6a" stroke-width="1"/><rect x="-5" y="-7" width="10" height="2" fill="#e05a6a"/><circle cy="2" r="2.6" fill="none" stroke="#e05a6a" stroke-width="1.2"/></g>`,
  danmaku: (x, y, s, r, o, i) => { const c = ['#ff5c7a', '#5ab4ff', '#7fe08a', '#ffd23d', '#c08aff'][i % 5]; return `<g opacity="${o}"><circle cx="${x}" cy="${y}" r="${7 * s}" fill="${c}" stroke="#fff" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${3.4 * s}" fill="#fff"/></g>`; },
  heart: (x, y, s, r, o, i) => heart(x, y, s * 1.4, ['#ff6a8a', '#ff9fb8', '#ff4a72'][i % 3], o),
  snow: (x, y, s, r, o) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})" opacity="${o}">${[0, 60, 120].map((a) => `<path d="M0 -9 V9 M-3 -6 L0 -3 L3 -6 M-3 6 L0 3 L3 6" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" transform="rotate(${a})"/>`).join('')}${[0, 60, 120].map((a) => `<path d="M0 -9 V9 M-3 -6 L0 -3 L3 -6 M-3 6 L0 3 L3 6" stroke="#6ac0ee" stroke-width="1.8" stroke-linecap="round" fill="none" transform="rotate(${a})"/>`).join('')}</g>`,
  momiji: (x, y, s, r, o, i) => `<path d="M0 -9 l2.4 6 5.8 -2 -2.8 5.4 4.7 3 -6.1 .8 .5 5.6 -4.5 -3.9 -4.5 3.9 .5 -5.6 -6.1 -.8 4.7 -3 -2.8 -5.4 5.8 2z" transform="translate(${x},${y}) rotate(${r}) scale(${s})" fill="${['#ff7a4a', '#ff5c5c', '#ffae3c'][i % 3]}" stroke="#fff" stroke-width="1.5" paint-order="stroke" opacity="${o}"/>`,
  bubble: (x, y, s, r, o) => `<g opacity="${o}"><circle cx="${x}" cy="${y}" r="${8 * s}" fill="rgba(200,235,255,.35)" stroke="#fff" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${8 * s}" fill="none" stroke="#8fd0ff" stroke-width="1"/><ellipse cx="${x - 3 * s}" cy="${y - 3 * s}" rx="${2.4 * s}" ry="${1.4 * s}" fill="#fff" transform="rotate(-40 ${x - 3 * s} ${y - 3 * s})"/></g>`,
  flame: (x, y, s, r, o, i) => `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><path d="M0 -12 C 5 -5, 8 0, 6 5 A 6.4 6.4 0 0 1 -6 5 C -7 1, -4 -2, -3 -5 C -1 -2, 1 -2, 0 -12Z" fill="${['#ff8a3c', '#ff5c4a', '#ffb03c'][i % 3]}" stroke="#fff" stroke-width="1.6" paint-order="stroke"/><path d="M0 -3 C 3 0, 3 4, 0 6 C -3 4, -2 1, 0 -3Z" fill="#fff3a8"/></g>`,
  wisp: (x, y, s, r, o) => `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><path d="M0 -12 C 6 -4, 8 2, 6 6 A 6.5 6.5 0 0 1 -6 6 C -8 2, -6 -4, 0 -12Z" fill="#bfe6ff" stroke="#fff" stroke-width="1.8" paint-order="stroke"/><path d="M0 -4 C 3 0, 4 3, 3 5 A 3.2 3.2 0 0 1 -3 5 C -4 3, -3 0, 0 -4Z" fill="#fff"/>${eye(-2, 4, 1)}${eye(2, 4, 1)}</g>`,
  butterfly: (x, y, s, r, o, i) => { const c = ['#ff9fd0', '#c8a2ff', '#ffb3c8'][i % 3]; return `<g transform="translate(${x},${y}) rotate(${r / 6}) scale(${s})" opacity="${o}" stroke="#fff" stroke-width="1.4" paint-order="stroke"><path d="M0 0 C -9 -10, -12 -2, -8 2 C -10 6, -4 9, 0 2Z M0 0 C 9 -10, 12 -2, 8 2 C 10 6, 4 9, 0 2Z" fill="${c}"/><path d="M0 -3 V5" stroke="#6a4a7a" stroke-width="1.6"/></g>`; },
  shoot: (x, y, s, r, o, i) => `<g opacity="${o}"><path d="M${x + 4} ${y - 10} L${x + 14} ${y - 30}" stroke="#fff6c0" stroke-width="${2.4 * s}" stroke-linecap="round" opacity=".8"/>${star5(x, y, 7 * s, '#fff3a8', '#ffcf3d', 1, r)}</g>`,
  bean: (x, y, s, r, o) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})" opacity="${o}"><ellipse rx="6" ry="4.2" fill="#8a5a34" stroke="#fff" stroke-width="1.6" paint-order="stroke"/><path d="M-5 0 Q0 -2 5 0" stroke="#d8b48a" stroke-width="1.2" fill="none"/></g>`,
};
// 車の後ろ（下）に流れる粒
// しっぽは「1周期（長さ150）」の絵を3つ縦に並べて、ずっと後ろへ流し続ける（つなぎ目が分からないように）
// 流すのは外側の箱（HTML）なので、パソコンの負担が軽い。消えていく感じは箱のマスクで出す
const FLOW_DUR = { petal: 3.6, feather: 3.6, butterfly: 4.2, bubble: 3.8, wisp: 4, snow: 3.4, note: 3.2, heart: 3.2, confetti: 3, danmaku: 2.2, bolt: 2.4, shoot: 2.2, star: 2.8 };
const flowSVG = (inner, dur = 2.8) => `<div class="tflow" style="--fd:${dur}s"><svg width="140" height="450" viewBox="0 -150 140 450">${[-150, 0, 150].map((o) => `<g transform="translate(0,${o})">${inner}</g>`).join('')}</svg></div>`;
const pts = (shape, n, seed = 3, spread = 30, sz = 1) => { const r = rng(seed); let out = ''; for (let i = 0; i < n; i++) { const y = (i + r() * .6) / n * 150, x = 70 + (r() - .5) * (spread + 30), s = sz * (1.2 - r() * .4); out += SH[shape](+x.toFixed(1), +y.toFixed(1), s, Math.round(r() * 360), 1, i); } return out; };
const particles = (shape, n, seed = 3, spread = 30, sz = 1) => flowSVG(pts(shape, n, seed, spread, sz), FLOW_DUR[shape] || 2.8);
const fadeMask = (id) => `<defs><linearGradient id="${id}g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}"><rect x="0" y="0" width="140" height="220" fill="url(#${id}g)"/></mask></defs>`;
const TAIL = {
  rainbow: () => { const cols = ['#ff6a6a', '#ffb347', '#ffe14d', '#7fdc7a', '#5ab4ff', '#b48cff'], w = (x) => `M${x} 0 c 9 25, -9 50, 0 75 c 9 25, -9 50, 0 75`; return flowSVG(`<path d="${w(70)}" stroke="#fff" stroke-width="34" fill="none" opacity=".7"/>${cols.map((c, i) => `<path d="${w(57.5 + i * 5)}" stroke="${c}" stroke-width="5.4" fill="none"/>`).join('')}`, 2.2); },
  petal: () => particles('petal', 34, 5, 34, 1.1),
  star: () => particles('star', 16, 7, 30),
  note: () => particles('note', 13, 11, 34),
  ofuda: () => particles('ofuda', 13, 13, 34),
  danmaku: () => particles('danmaku', 18, 17, 40),
  steam: () => { const w = (x) => `M${x} 0 c -10 25, 10 50, 0 75 c -10 25, 10 50, 0 75`; return flowSVG([56, 70, 84].map((x, i) => `<path d="${w(x)}" stroke="#b08a64" stroke-width="${9 - i}" fill="none" opacity=".55"/><path d="${w(x)}" stroke="#fff" stroke-width="${6 - i}" fill="none"/>`).join(''), 3.4) + particles('bean', 8, 19, 46); },
  heart: () => particles('heart', 14, 23, 30),
  snow: () => particles('snow', 14, 29, 36),
  momiji: () => particles('momiji', 15, 31, 36),
  bubble: () => particles('bubble', 15, 37, 36),
  flame: () => particles('flame', 18, 41, 26),
  wisp: () => particles('wisp', 9, 43, 36, 1.15),
  butterfly: () => particles('butterfly', 10, 47, 44),
  shoot: () => particles('shoot', 8, 53, 40),
};
// ---- オーラ ----
const ring = (shape, n, rad, s = .8, seed = 1) => { const r = rng(seed); let out = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + r() * .3, x = 110 + Math.cos(a) * rad * (1 + (r() - .5) * .2), y = 110 + Math.sin(a) * rad * .95; out += SH[shape] ? SH[shape](+x.toFixed(1), +y.toFixed(1), s, Math.round(r() * 360), .9, i) : shape(x, y, i); } return out; };
const bat = (x, y) => `<path d="M0 0 C -3 -4 -8 -4 -11 -1 C -8 -1 -8 2 -9 3 C -6 1 -3 2 -2 4 C -1 2 1 2 2 4 C 3 2 6 1 9 3 C 8 2 8 -1 11 -1 C 8 -4 3 -4 0 0Z" transform="translate(${x},${y}) scale(.8)" fill="#7a2a4a" stroke="#fff" stroke-width="1.4" paint-order="stroke"/>`;
const moonS = (x, y) => `<path d="M0 -6 A 6 6 0 1 0 5 3 A 4.6 4.6 0 1 1 0 -6Z" transform="translate(${x},${y})" fill="#eef6ff" stroke="#9ac0e8" stroke-width="1"/>`;
const leaf = (x, y, i) => `<path d="M0 -6 Q6 0 0 6 Q-6 0 0 -6Z M0 -6 V6" transform="translate(${x},${y}) rotate(${i * 47})" fill="#8fd874" stroke="#3f8f3a" stroke-width="1"/>`;
const sp = (c) => (x, y, i) => spark(x, y, i % 2 ? .7 : 1, c);
const AURA = {
  red: { n: '紅魔館の紅', s: 'rgba(255,60,90,.6)', p: () => ring(bat, 6, 82, 1, 3) },
  moon: { n: '月夜の青白', s: 'rgba(170,215,255,.75)', p: () => ring(moonS, 5, 84, 1, 5) + ring(sp('#fff'), 5, 70, 1, 9) },
  sakura: { n: '桜色', s: 'rgba(255,160,195,.7)', p: () => ring('petal', 10, 80, 1, 7) },
  green: { n: '森の緑', s: 'rgba(130,220,120,.6)', p: () => ring(leaf, 7, 82, 1, 11) },
  ice: { n: '氷の水色', s: 'rgba(120,220,255,.65)', p: () => ring('snow', 7, 82, .9, 13) },
  fire: { n: '炎の橙', s: 'rgba(255,150,60,.65)', p: () => ring('flame', 8, 80, .9, 17) },
  rainbow: { n: '虹のオーラ', s: 'conic', p: () => ring(sp('#fff'), 8, 78, 1, 19) },
  gold: { n: '金色のオーラ', s: 'rgba(255,205,60,.8)', p: () => ring(sp('#fff3a8'), 10, 80, 1, 23) },
  night: { n: '夜空の紫', s: 'rgba(130,90,220,.7)', p: () => ring((x, y, i) => star5(x, y, i % 2 ? 4 : 6, '#fff6c0', '#fff', 1), 9, 80, 1, 29) },
  yinyang: { n: '陰陽のオーラ', s: 'yy', p: () => '' },
};
const auraDiv = (k) => { const a = AURA[k]; let bg;
  if (a.s === 'conic') bg = `background:radial-gradient(circle, transparent 28%, rgba(255,255,255,.0) 29%, transparent 70%), conic-gradient(from 0deg, rgba(255,110,110,.6), rgba(255,220,80,.6), rgba(120,220,120,.6), rgba(90,180,255,.6), rgba(190,140,255,.6), rgba(255,110,110,.6));-webkit-mask:radial-gradient(circle, #000 35%, transparent 70%);mask:radial-gradient(circle, #000 35%, transparent 70%)`;
  else if (a.s === 'yy') bg = `background:linear-gradient(90deg, rgba(40,30,50,.55) 50%, rgba(255,255,255,.85) 50%);-webkit-mask:radial-gradient(circle, #000 30%, transparent 68%);mask:radial-gradient(circle, #000 30%, transparent 68%)`;
  else bg = `background:radial-gradient(circle, ${a.s} 0%, ${a.s.replace(/[\d.]+\)$/, '.25)')} 42%, transparent 68%)`;
  return `<div class="aura" style="${bg}"></div><svg class="aurap" width="220" height="220" viewBox="0 0 220 220">${a.p()}${k === 'yinyang' ? `<circle cx="110" cy="22" r="9" fill="#fff" stroke="#333" stroke-width="1.4"/><path d="M110 13 A9 9 0 0 1 110 31 A4.5 4.5 0 0 1 110 22 A4.5 4.5 0 0 0 110 13Z" fill="#333"/><circle cx="110" cy="198" r="9" fill="#333" stroke="#fff" stroke-width="1.4"/><path d="M110 189 A9 9 0 0 1 110 207 A4.5 4.5 0 0 1 110 198 A4.5 4.5 0 0 0 110 189Z" fill="#fff"/>` : ''}</svg>`; };
// ---- 名札の枠 ----
const FRAME = {
  wood: { n: '木の札', css: 'background:repeating-linear-gradient(90deg,#c8955a 0 6px,#b98446 6px 9px,#cf9f66 9px 15px);border:3px solid #7a4a1e;color:#fff;text-shadow:0 1px 2px #4a2a0a' },
  copper: { n: '銅の枠', css: 'background:linear-gradient(180deg,#5a3a24,#3a2414);border:3px solid #d88a50;box-shadow:0 0 0 2px #7a3e14;color:#ffe0c8' },
  silver: { n: '銀の枠', css: 'background:linear-gradient(180deg,#4a5260,#2e3440);border:3px solid #dfe5ec;box-shadow:0 0 0 2px #7a8594;color:#fff' },
  lace: { n: 'レース', css: 'background:#fff;border:3px dotted #ff8fb1;outline:3px solid #fff;box-shadow:0 0 0 5px #ffd1dc;color:#c2406a' },
  kouhaku: { n: '紅白', css: 'background:#fff;border:4px solid #e8405e;box-shadow:inset 0 -6px 0 #ffd6de;color:#c22a4c' },
  sakura: { n: '桜の枠', css: 'background:linear-gradient(180deg,#ffe4ec,#ffc6d6);border:3px solid #ff8fb1;color:#b0305a', deco: 'sakura' },
  gold: { n: '金の枠', css: 'background:linear-gradient(180deg,#3d2a12,#2a1d0c);border:3px solid #f6c945;box-shadow:0 0 0 2px #7a5200,0 0 12px rgba(246,201,69,.8);color:#ffe9a0' },
  wagara: { n: '和柄（青海波）', css: 'background:radial-gradient(circle at 50% 100%, transparent 5px, #5a7ac8 5px 7px, transparent 7px 10px, #5a7ac8 10px 12px, #2e4a90 12px) 0 0/22px 11px;border:3px solid #f6c945;color:#fff;text-shadow:0 0 3px #0a1a40,0 0 3px #0a1a40,0 0 4px #0a1a40,0 0 4px #0a1a40' },
  starry: { n: '星空', css: 'background:radial-gradient(#fff 1px, transparent 1.5px) 0 0/13px 11px, radial-gradient(#fff6c0 1px, transparent 1.5px) 6px 5px/17px 13px, linear-gradient(180deg,#2a2060,#4a3a90);border:3px solid #b8a8ff;color:#fff' },
  rainbow: { n: '虹の枠', css: 'background:linear-gradient(#2a1d14,#2a1d14) padding-box, linear-gradient(90deg,#ff6a6a,#ffd34d,#7fe08a,#5ab4ff,#c79bff) border-box;border:4px solid transparent;box-shadow:0 0 12px rgba(255,255,255,.6);color:#fff' },
};
const flower = (x, y, r, c) => `<g transform="translate(${x},${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="${-r * .6}" rx="${r * .46}" ry="${r * .6}" fill="${c}" stroke="#e86a94" stroke-width=".8" transform="rotate(${a})"/>`).join('')}<circle r="${r * .26}" fill="#fff6a8"/></g>`;
const label = (k, text = 'こよみ') => { const f = FRAME[k]; const d = f.deco === 'momiji' ? `<svg class="deco l" width="18" height="18" viewBox="-10 -10 20 20">${SH.momiji(0, 0, 1, -20, 1, 0)}</svg><svg class="deco r" width="18" height="18" viewBox="-10 -10 20 20">${SH.momiji(0, 0, 1, 20, 1, 2)}</svg>` : f.deco === 'sakura' ? `<svg class="deco l" width="18" height="18" viewBox="-9 -9 18 18">${flower(0, 0, 8, '#ff9fb8')}</svg><svg class="deco r" width="18" height="18" viewBox="-9 -9 18 18">${flower(0, 0, 8, '#ffc6d6')}</svg>` : ''; return `<div class="lbl" style="${f.css}">${d}${text}</div>`; };

// ======================= 追加分 =======================
const pal = (i, a) => a[i % a.length];
Object.assign(SH, {
  feather: (x, y, s, r, o, i) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})" opacity="${o}"><path d="M0 -11 C 6 -6, 6 4, 0 11 C -6 4, -6 -6, 0 -11Z" fill="${pal(i, ['#ffd1e0', '#d8c8ff', '#c8e8ff'])}" stroke="#fff" stroke-width="2" paint-order="stroke"/><path d="M0 -11 C 6 -6, 6 4, 0 11 C -6 4, -6 -6, 0 -11Z" fill="none" stroke="#9a78b8" stroke-width="1"/><path d="M0 -9 V12" stroke="#8a68a8" stroke-width="1"/></g>`,
  tealeaf: (x, y, s, r, o, i) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})" opacity="${o}"><path d="M0 -9 Q7 0 0 9 Q-7 0 0 -9Z" fill="${pal(i, ['#7cc46a', '#5aa84a', '#9ad874'])}" stroke="#fff" stroke-width="1.6" paint-order="stroke"/><path d="M0 -8 V8" stroke="#3f8a3a" stroke-width="1"/></g>`,
  konpeito: (x, y, s, r, o, i) => { const c = pal(i, ['#ffb3c8', '#fff3a8', '#bfe6ff', '#c8f0c0', '#e0ccff']); let d = ''; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, rr = k % 2 ? 5 : 7.5; d += (k ? 'L' : 'M') + (rr * Math.cos(a)).toFixed(1) + ' ' + (rr * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" transform="translate(${x},${y}) rotate(${r}) scale(${s})" fill="${c}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" paint-order="stroke" opacity="${o}"/>`; },
  confetti: (x, y, s, r, o, i) => `<rect x="${x - 3 * s}" y="${y - 5 * s}" width="${6 * s}" height="${10 * s}" rx="1" fill="${pal(i, ['#ff6a8a', '#ffd23d', '#5ab4ff', '#7fe08a', '#c08aff'])}" stroke="#fff" stroke-width="1" transform="rotate(${r} ${x} ${y})" opacity="${o}"/>`,
  twinkle: (x, y, s, r, o, i) => spark(x, y, s * 2, '#fff', o) + spark(x, y, s * 1.5, pal(i, ['#ffd23d', '#ff8fb1', '#8fc8ff']), o),
  crescent: (x, y, s, r, o) => `<path d="M0 -8 A 8 8 0 1 0 7 4 A 6 6 0 1 1 0 -8Z" transform="translate(${x},${y}) rotate(${r / 4}) scale(${s})" fill="#ffd23d" stroke="#fff" stroke-width="1.8" paint-order="stroke" opacity="${o}"/>`,
  bolt: (x, y, s, r, o) => `<path d="M2 -11 L-5 1 L0 1 L-3 11 L6 -2 L1 -2 Z" transform="translate(${x},${y}) rotate(${(r % 40) - 20}) scale(${s})" fill="#ffe14d" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" paint-order="stroke" opacity="${o}"/>`,
  sprout: (x, y, s, r, o) => `<g transform="translate(${x},${y}) rotate(${(r % 60) - 30}) scale(${s})" opacity="${o}" stroke="#fff" stroke-width="1.6" paint-order="stroke"><path d="M0 8 V0" stroke="#5aa84a" stroke-width="1.8"/><path d="M0 0 Q-9 -2 -9 -8 Q-2 -8 0 0Z M0 0 Q9 -3 8 -10 Q1 -9 0 0Z" fill="#a8e08a"/></g>`,
  coin: (x, y, s, r, o) => `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><circle r="7.5" fill="#ffd23d" stroke="#fff" stroke-width="2.4" paint-order="stroke"/><circle r="7.5" fill="none" stroke="#c88a00" stroke-width="1"/><rect x="-2.4" y="-2.4" width="4.8" height="4.8" fill="#fff" stroke="#c88a00" stroke-width="1"/></g>`,
  bell: (x, y, s, r, o) => `<g transform="translate(${x},${y}) rotate(${(r % 50) - 25}) scale(${s})" opacity="${o}"><circle r="7" fill="#ffd23d" stroke="#fff" stroke-width="2.4" paint-order="stroke"/><circle r="7" fill="none" stroke="#c88a00" stroke-width="1"/><path d="M-7 0 H7" stroke="#c88a00" stroke-width="1"/><circle cy="3" r="1.4" fill="#8a5a00"/><path d="M-3 -7 q3 -5 6 0" fill="none" stroke="#ff5c7a" stroke-width="2"/></g>`,
  drop: (x, y, s, r, o) => `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><path d="M0 -10 C 5 -3, 7 1, 7 4 A 7 7 0 0 1 -7 4 C -7 1, -5 -3, 0 -10Z" fill="#8fd0ff" stroke="#fff" stroke-width="1.8" paint-order="stroke"/><ellipse cx="-2.5" cy="2" rx="1.6" ry="2.6" fill="#fff" opacity=".9"/></g>`,
  macaron: (x, y, s, r, o, i) => { const c = pal(i, ['#ffb3c8', '#c8f0c0', '#e0ccff', '#fff3a8', '#bfe6ff']); return `<g transform="translate(${x},${y}) rotate(${(r % 40) - 20}) scale(${s})" opacity="${o}" stroke="#fff" stroke-width="1.6" paint-order="stroke"><ellipse cy="-3" rx="8" ry="4" fill="${c}"/><rect x="-7" y="-2" width="14" height="3" rx="1.5" fill="#fffaf0"/><ellipse cy="3" rx="8" ry="4" fill="${c}"/></g>`; },
  paw: (x, y, s, r, o, i) => `<g transform="translate(${x},${y}) rotate(${(r % 40) - 20}) scale(${s})" fill="${pal(i, ['#ff9fb8', '#c89a7a'])}" stroke="#fff" stroke-width="1.6" paint-order="stroke" opacity="${o}"><ellipse cy="3" rx="5" ry="4"/><circle cx="-6" cy="-3" r="2.2"/><circle cx="-2.2" cy="-6.4" r="2.2"/><circle cx="2.2" cy="-6.4" r="2.2"/><circle cx="6" cy="-3" r="2.2"/></g>`,
  gem: (x, y, s, r, o, i) => { const c = pal(i, ['#ff8fb1', '#8fc8ff', '#8fe3a0', '#ffd36b', '#c9a2ff']); return `<g transform="translate(${x},${y}) rotate(${(r % 30) - 15}) scale(${s})" opacity="${o}"><path d="M0 -10 L7 0 L0 10 L-7 0Z" fill="${c}" stroke="#fff" stroke-width="1.8" paint-order="stroke"/><path d="M0 -10 L-2 0 L0 10 M-7 0 H7" stroke="#fff" stroke-width=".8" opacity=".8"/></g>`; },
  hydra: (x, y, s, r, o, i) => { const c = pal(i, ['#8fa8ff', '#b48cf0', '#a0c8ff']); return `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}">${[0, 90, 180, 270].map((a) => `<ellipse cy="-3.4" rx="2.8" ry="3.6" fill="${c}" stroke="#fff" stroke-width="1" transform="rotate(${a + 45})"/>`).join('')}<circle r="1.4" fill="#fff"/></g>`; },
  cloud: (x, y, s, r, o) => `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><path d="M-10 4 a5 5 0 0 1 2 -9 a6 6 0 0 1 11 -1 a5 5 0 0 1 7 6 a4 4 0 0 1 -2 4 Z" fill="#fff" stroke="#c8d8ec" stroke-width="1.2"/></g>`,
  mini_sun: (x, y, s, r, o) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})" opacity="${o}">${[...Array(10)].map((_, k) => `<ellipse cy="-5.5" rx="2" ry="3.6" fill="#ffd23d" stroke="#e0a000" stroke-width=".6" transform="rotate(${k * 36})"/>`).join('')}<circle r="3.4" fill="#8a5a2a"/></g>`,
});
Object.assign(TAIL, {
  feather: () => particles('feather', 13, 101, 34), tealeaf: () => particles('tealeaf', 16, 103, 34), konpeito: () => particles('konpeito', 16, 107, 34, 1.2),
  confetti: () => particles('confetti', 26, 109, 44), twinkle: () => particles('twinkle', 16, 113, 32), crescent: () => particles('crescent', 11, 127, 34, 1.2),
  bolt: () => particles('bolt', 11, 131, 34), sprout: () => particles('sprout', 13, 137, 34), coin: () => particles('coin', 14, 139, 34),
  bell: () => particles('bell', 12, 149, 34), drop: () => particles('drop', 14, 151, 34), macaron: () => particles('macaron', 12, 157, 36),
  paw: () => { let o = ''; for (let i = 0; i < 10; i++) o += SH.paw(70 + (i % 2 ? 9 : -9), 7 + i * 15, 1.1, 0, 1, i); return flowSVG(o, 3.2); },
  gem: () => particles('gem', 14, 163, 36),
  ribbon: () => { const w = (x) => `M${x} 0 c -22 25, 22 50, 0 75 c -22 25, 22 50, 0 75`; return flowSVG([['#ff8fb1', 56], ['#c9a2ff', 84]].map(([c, x]) => `<path d="${w(x)}" stroke="#fff" stroke-width="13" fill="none"/><path d="${w(x)}" stroke="${c}" stroke-width="8" fill="none"/>`).join(''), 3); },
});
const sm = (shape, s = .85) => (x, y, i) => SH[shape](+x.toFixed(1), +y.toFixed(1), s, i * 53, .95, i);
Object.assign(AURA, {
  sunset: { n: '夕焼け', s: 'rgba(255,130,110,.65)', p: () => ring(sp('#fff3c0'), 7, 80, 1, 201) },
  sea: { n: '海の青', s: 'rgba(70,160,255,.6)', p: () => ring(sm('bubble', .9), 8, 82, 1, 203) },
  matcha: { n: '抹茶', s: 'rgba(110,185,80,.6)', p: () => ring(sm('tealeaf'), 8, 82, 1, 207) },
  latte: { n: 'カフェラテ', s: 'rgba(190,135,85,.6)', p: () => ring(sm('bean', .95), 8, 82, 1, 209) },
  ajisai: { n: '紫陽花', s: 'rgba(130,140,255,.6)', p: () => ring(sm('hydra', 1.3), 12, 80, 1, 211) },
  koyo: { n: '紅葉', s: 'rgba(255,110,60,.6)', p: () => ring(sm('momiji'), 8, 82, 1, 213) },
  himawari: { n: 'ひまわり', s: 'rgba(255,210,60,.65)', p: () => ring(sm('mini_sun', 1.2), 7, 82, 1, 217) },
  thunder: { n: '雷雲', s: 'rgba(120,130,200,.7)', p: () => ring(sm('bolt', 1), 7, 82, 1, 219) + ring(sm('cloud', 1.3), 4, 92, 1, 221) },
  cloud: { n: '天界の雲', s: 'rgba(255,255,255,.9)', p: () => ring(sm('cloud', 1.6), 7, 84, 1, 223) },
  silver: { n: '星屑の銀', s: 'rgba(205,215,235,.9)', p: () => ring(sm('twinkle', .8), 10, 80, 1, 227) + ring(sm('gem', .7), 4, 66, 1, 229) },
});
Object.assign(FRAME, {
  bamboo: { n: '竹', css: 'background:repeating-linear-gradient(90deg,#7cc46a 0 26px,#3f8a3a 26px 28px,#6ab858 28px 30px);border:3px solid #3f7a30;color:#fff;text-shadow:0 0 3px #1f4a1a,0 0 3px #1f4a1a' },
  ichimatsu: { n: '市松', css: 'background:conic-gradient(#2f6a50 25%,#5fae80 0 50%,#2f6a50 0 75%,#5fae80 0) 0 0/12px 12px;border:3px solid #1f4a38;color:#fff;text-shadow:0 0 3px #0a2a1a,0 0 3px #0a2a1a,0 0 4px #0a2a1a' },
  polka: { n: '水玉', css: 'background:radial-gradient(#fff 2.4px,transparent 3px) 0 0/12px 12px,#ff8fb1;border:3px solid #fff;box-shadow:0 0 0 2px #ff8fb1;color:#fff;text-shadow:0 0 3px #c2406a,0 0 3px #c2406a' },
  gingham: { n: 'ギンガムチェック', css: 'background:linear-gradient(90deg,rgba(90,160,255,.45) 50%,transparent 0) 0 0/12px 12px,linear-gradient(rgba(90,160,255,.45) 50%,transparent 0) 0 0/12px 12px,#fff;border:3px solid #5a9ae0;color:#2a5aa8' },
  chalk: { n: 'カフェの黒板', css: 'background:#2f4a3a;border:4px solid #a8794a;box-shadow:inset 0 0 6px rgba(0,0,0,.5);color:#fffbe8;font-family:"Noto Sans CJK JP";letter-spacing:.06em' },
  momiji: { n: '紅葉の枠', css: 'background:linear-gradient(180deg,#fff0e0,#ffd0a8);border:3px solid #ff8a4a;color:#c2501a', deco: 'momiji' },
  asanoha: { n: '麻の葉', css: 'background:repeating-conic-gradient(from 30deg,#e8607e 0 60deg,#f48aa2 60deg 120deg) 0 0/14px 14px;border:3px solid #fff;box-shadow:0 0 0 2px #c2406a;color:#fff;text-shadow:0 0 3px #8a1a3a,0 0 3px #8a1a3a,0 0 4px #8a1a3a' },
  yagasuri: { n: '矢絣', css: 'background:conic-gradient(from 135deg at 50% 0,#8a5ac8 90deg,#fff 0) 0 0/16px 12px;border:3px solid #5a3a90;color:#fff;text-shadow:0 0 3px #2a1a50,0 0 3px #2a1a50,0 0 4px #2a1a50' },
  yinyang: { n: '陰陽', css: 'background:linear-gradient(90deg,#2a2a2a 50%,#fff 50%);border:3px solid #9a9a9a;color:#e8405e;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 4px #fff' },
  jewel: { n: '宝石の枠', css: 'background:linear-gradient(135deg,#c9a2ff,#7ad0ff 50%,#ff9ec0);border:3px solid #fff;box-shadow:0 0 0 2px #9a6ad6,0 0 14px rgba(200,160,255,.9);color:#fff;text-shadow:0 0 3px #5a2a90,0 0 3px #5a2a90' },
});

const yy = (x, y, r, gold = true) => `<g transform="translate(${x},${y})"><circle r="${r}" fill="${gold ? '#ffe9a0' : '#fff'}" stroke="#fff" stroke-width="2.4"/><path d="M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${r / 2} ${r / 2} 0 0 1 0 0 A${r / 2} ${r / 2} 0 0 0 0 ${-r}Z" fill="${gold ? '#c88a00' : '#333'}"/><circle cy="${-r / 2}" r="${r / 6}" fill="${gold ? '#ffe9a0' : '#fff'}"/><circle cy="${r / 2}" r="${r / 6}" fill="${gold ? '#c88a00' : '#333'}"/><circle r="${r}" fill="none" stroke="#b07d06" stroke-width="1.2"/></g>`;
const hakkero = `<svg class="roof" width="44" height="44" viewBox="-22 -22 44 44" style="left:21px;top:44px"><path d="M-9 -21 H9 L21 -9 V9 L9 21 H-9 L-21 9 V-9Z" fill="#fff" /><path d="M-8 -19 H8 L19 -8 V8 L8 19 H-8 L-19 8 V-8Z" fill="#6a5a8a" stroke="#3a2a5a" stroke-width="1.4"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M-4 -15 H4 M-4 -12.5 H-.8 M.8 -12.5 H4" stroke="#ffe066" stroke-width="1.6" transform="rotate(${a})"/>`).join('')}<circle r="6.5" fill="#fff6c0" stroke="#ffcf3d" stroke-width="2"/>${spark(0, 0, .9, '#fff')}</svg>`;
const beam = () => { const id = uid(), cols = ['#ff6a6a', '#ffb347', '#ffe14d', '#7fdc7a', '#5ab4ff', '#b48cff']; return `<svg class="trail" width="140" height="180" viewBox="0 0 140 180"><defs><linearGradient id="${id}" x1="0" x2="1">${cols.map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join('')}</linearGradient><linearGradient id="${id}f" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}m"><rect width="140" height="220" fill="url(#${id}f)"/></mask></defs><g mask="url(#${id}m)"><path d="M48 0 L92 0 L120 220 L20 220Z" fill="url(#${id})" opacity=".85"/><path d="M62 0 L78 0 L88 220 L52 220Z" fill="#fff" opacity=".8"/></g></svg>` + particles('star', 8, 61, 70, .8); };
const crown = `<svg class="roof" width="70" height="50" viewBox="0 0 70 50" style="left:8px;top:40px"><ellipse cx="35" cy="25" rx="28" ry="17" fill="none" stroke="#fff" stroke-width="9"/><ellipse cx="35" cy="25" rx="28" ry="17" fill="none" stroke="#8fc98a" stroke-width="3.5"/>${[[7, 25, 8], [15, 12, 7], [35, 8, 8.5], [55, 12, 7], [63, 25, 8], [55, 38, 7], [35, 42, 8.5], [15, 38, 7]].map(([x, y, r], i) => flower(x, y, r, i % 2 ? '#ffd1dc' : '#ffb3c8')).join('')}</svg>`;
const orbit = (n, r, f) => [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2 + (n === 3 ? Math.PI / 3 : 0); return f(110 + Math.cos(a) * r, 110 + Math.sin(a) * r * .95, i); }).join('');

const ROOF = Object.assign({}, R3, R4, R5);
const roofSVG = (k) => { const a = ROOF[k]; return a ? `<svg class="roof" width="${a.w}" height="${a.h}" viewBox="0 0 ${a.w} ${a.h}" style="left:${a.x}px;top:${a.y}px">${a.svg}</svg>` : ''; };
const UR = {
  goldyy: { aura: 'gold', under: () => `<svg class="aurap orb" width="220" height="220" viewBox="0 0 220 220" style="z-index:4">${orbit(3, 72, (x, y) => yy(x, y, 13))}</svg>`, tail: () => particles('star', 12, 71, 30) },
  hakkero: { roof: () => hakkero, tail: beam },
  redmoon: { aura: 'red', under: () => `<svg class="aurap" width="220" height="220" viewBox="0 0 220 220" style="z-index:0"><circle cx="40" cy="178" r="30" fill="#ff5c6a" opacity=".85" stroke="#fff" stroke-width="3"/><circle cx="30" cy="172" r="6" fill="#ff8a94" opacity=".7"/><circle cx="48" cy="188" r="4" fill="#ff8a94" opacity=".7"/></svg>`, tail: () => { const r = rng(83); let o = ''; for (let i = 0; i < 9; i++) o += bat(70 + (r() - .5) * 70, 8 + i * 16.6); return flowSVG(o, 3.4); } },
  sakurafull: { aura: 'sakura', roof: () => crown, tail: () => particles('petal', 60, 89, 50, 1.2) },
  danmakuring: { under: () => `<svg class="aurap orb" width="220" height="220" viewBox="0 0 220 220" style="z-index:4">${orbit(14, 80, (x, y, i) => SH.danmaku(x, y, 1.5, 0, 1, i))}</svg>`, tail: () => particles('danmaku', 16, 97, 40) },
};
const tailSVG = (k) => (TAIL[k] ? TAIL[k]() : '');
window.GACHA_ART = { ROOF, TAIL, AURA, FRAME, UR, roofSVG, tailSVG, auraDiv, label, flower, SH };
})();
