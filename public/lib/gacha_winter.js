// 冬の限定飾りの絵（2026-12）。gacha_art.js のあとに読み込み、window.GACHA_ART に足す
(function () {
'use strict';
const GA = window.GACHA_ART; if (!GA) return;
const SH = GA.SH;
const O = 'stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"'; // ふんわり白フチ
const both = (s) => `<g ${O}>${s}</g>${s}`;
const spark = (x, y, s = 1, c = '#fff', o = 1) => `<path opacity="${o}" d="M${x} ${y - 5 * s} Q${x + s} ${y - s} ${x + 5 * s} ${y} Q${x + s} ${y + s} ${x} ${y + 5 * s} Q${x - s} ${y + s} ${x - 5 * s} ${y} Q${x - s} ${y - s} ${x} ${y - 5 * s}Z" fill="${c}"/>`;
const eye = (x, y, r = 2) => `<ellipse cx="${x}" cy="${y}" rx="${r * .8}" ry="${r}" fill="#4a3a4a"/><circle cx="${x + r * .3}" cy="${y - r * .4}" r="${r * .3}" fill="#fff"/>`;
const blush = (x, y, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${3.2 * s}" ry="${1.9 * s}" fill="#ffadc2" opacity=".9"/>`;
const rng = (seed) => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
const flowSVG = (inner, dur = 2.8) => `<div class="tflow" style="--fd:${dur}s"><svg width="140" height="450" viewBox="0 -150 140 450">${[-150, 0, 150].map((o) => `<g transform="translate(0,${o})">${inner}</g>`).join('')}</svg></div>`;
const pts = (shape, n, seed = 3, spread = 30, sz = 1) => { const r = rng(seed); let out = ''; for (let i = 0; i < n; i++) { const y = (i + r() * .6) / n * 150, x = 70 + (r() - .5) * (spread + 30), s = sz * (1.2 - r() * .4); out += SH[shape](+x.toFixed(1), +y.toFixed(1), s, Math.round(r() * 360), 1, i); } return out; };
const particles = (shape, n, seed, spread, sz, dur) => flowSVG(pts(shape, n, seed, spread, sz), dur || 3.2);
const ring = (f, n, rad, seed = 1) => { const r = rng(seed); let out = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + r() * .3, x = 110 + Math.cos(a) * rad * (1 + (r() - .5) * .2), y = 110 + Math.sin(a) * rad * .95; out += f(+x.toFixed(1), +y.toFixed(1), i); } return out; };
const sm = (shape, s = .9) => (x, y, i) => SH[shape](x, y, s, i * 53, .95, i);
const orbit = (n, r, f) => [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return f(110 + Math.cos(a) * r, 110 + Math.sin(a) * r * .95, i); }).join('');
const pal = (i, a) => a[i % a.length];
const crystal = (x, y, s, c = '#8fd0ff', w = 2) => `<g transform="translate(${x},${y}) scale(${s})">${[0, 60, 120].map((a) => `<path d="M0 -10 V10 M-3.4 -6.6 L0 -3.4 L3.4 -6.6 M-3.4 6.6 L0 3.4 L3.4 6.6" stroke="#fff" stroke-width="${w + 3}" stroke-linecap="round" fill="none" transform="rotate(${a})"/>`).join('')}${[0, 60, 120].map((a) => `<path d="M0 -10 V10 M-3.4 -6.6 L0 -3.4 L3.4 -6.6 M-3.4 6.6 L0 3.4 L3.4 6.6" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" transform="rotate(${a})"/>`).join('')}<circle r="2" fill="#fff"/></g>`;

// ---- 粒の形 ----
Object.assign(SH, {
  phantom: (x, y, s, r, o) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})" opacity="${o}"><path d="M0 -7 C 6 -7, 8 -1, 6 3 C 4 7, -1 7, -4 5 C -7 8, -12 9, -14 6 C -10 6, -9 3, -7 0 C -7 -4, -4 -7, 0 -7Z" fill="#fff" stroke="#a8c0dc" stroke-width="1"/></g>`,
  sun: (x, y, s, r, o) => `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><circle r="9" fill="#ffb060" opacity=".4"/>${[...Array(8)].map((_, k) => `<path d="M0 -9.5 L1.6 -6 L-1.6 -6Z" fill="#ff8a3a" transform="rotate(${k * 45})"/>`).join('')}<circle r="5.4" fill="#ff6a2a" stroke="#fff" stroke-width="1.6" paint-order="stroke"/><circle cx="-1.6" cy="-1.6" r="1.6" fill="#ffd08a"/></g>`,
  frog: (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><ellipse rx="6" ry="4.6" fill="#8fd474" stroke="#fff" stroke-width="1.6" paint-order="stroke"/><circle cx="-3" cy="-4" r="2" fill="#8fd474" stroke="#fff" stroke-width="1"/><circle cx="3" cy="-4" r="2" fill="#8fd474" stroke="#fff" stroke-width="1"/><circle cx="-3" cy="-4.2" r=".8" fill="#2a3a2a"/><circle cx="3" cy="-4.2" r=".8" fill="#2a3a2a"/></g>`,
  snake: (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-8 3 C -4 -5, 0 7, 4 -1 C 6 -5, 9 -3, 8 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-8 3 C -4 -5, 0 7, 4 -1 C 6 -5, 9 -3, 8 0" stroke="#d8e8f8" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="8" cy="-.4" r=".7" fill="#2a3a5a"/></g>`,
  snowball: (x, y, s, r, o) => `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><circle r="7.5" fill="#fff" stroke="#fff" stroke-width="2.4" paint-order="stroke"/><circle r="7.5" fill="#fbfdff" stroke="#7aa8d4" stroke-width="1.4"/><path d="M-5 3 A6 6 0 0 0 4 5.5" stroke="#d2e4f4" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="-2.6" cy="-2.6" r="1.6" fill="#fff"/></g>`,
  mikan: (x, y, s, r, o, i) => `<g transform="translate(${x},${y}) rotate(${(r % 60) - 30}) scale(${s})" opacity="${o}"><circle r="7.5" fill="#ffa53a" stroke="#fff" stroke-width="2.4" paint-order="stroke"/><circle r="7.5" fill="none" stroke="#e07a10" stroke-width="1"/><circle cx="-2.6" cy="-2.4" r="1.8" fill="#ffd08a"/><path d="M0 -7.5 q4 -4 7 -2 q-3 3 -7 2z" fill="#6ab84a" stroke="#3f8a3a" stroke-width=".8"/><circle cy="-7.2" r="1.1" fill="#3f8a3a"/>${i % 3 === 0 ? `<path d="M0 3 l-6 -4 0 8z M0 3 l6 -4 0 8z" fill="#9a6ad6" stroke="#fff" stroke-width="1" paint-order="stroke"/><circle cy="3" r="1.6" fill="#c8a2ff"/>` : ""}</g>`,
  botan: (x, y, s, r, o, i) => { const c = i % 3 === 1 ? '#ffd6e4' : '#fff'; return `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><circle r="8" fill="${c}" opacity=".55"/><circle cx="-2.4" cy="-1" r="4.6" fill="${c}"/><circle cx="2.6" cy="-1.6" r="4" fill="${c}"/><circle cx=".4" cy="2.6" r="4.2" fill="${c}"/><circle r="8.4" fill="none" stroke="${i % 3 === 1 ? '#e89ab4' : '#8ab8e0'}" stroke-width="1.1"/></g>`; },
  usagi: (x, y, s, r, o, i) => `<g transform="translate(${x},${y}) rotate(${(i % 2 ? 1 : -1) * 8}) scale(${s})" opacity="${o}">${both(`<path d="M-3 -6 q-5 -9 -1 -11 q3 4 3 10z M3 -6 q5 -9 1 -11 q-3 4 -3 10z" fill="#7cc46a" stroke="#3f8a3a" stroke-width="1"/>`)}${both(`<path d="M-10 4 Q-10 -7 0 -7 Q10 -7 10 4 Q10 7 0 7 Q-10 7 -10 4Z" fill="#fff" stroke="#a8c8e6" stroke-width="1.1"/>`)}<circle cx="-3.6" cy="-1.4" r="1.5" fill="#e8304a"/><circle cx="3.6" cy="-1.4" r="1.5" fill="#e8304a"/>${blush(-6, 2.4, .6)}${blush(6, 2.4, .6)}<path d="M-1.6 5 L1.6 5 L0 10Z" fill="#ff8a3a" stroke="#fff" stroke-width="1" paint-order="stroke"/><path d="M-1 4.6 l1 -2 1 2" stroke="#5aa84a" stroke-width="1" fill="none"/></g>`,
  tsurara: (x, y, s, r, o) => `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><path d="M-4 -10 L4 -10 L0.6 12 L-0.6 12Z" fill="#a8dcff" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M-4 -10 L4 -10 L0.6 12 L-0.6 12Z" fill="none" stroke="#3a8ad0" stroke-width="1"/>${crystal(0, -12, .32, '#3a8ad0', 2)}<path d="M-1.6 -8 L-.4 6" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>${spark(3, 9, .35)}</g>`,
  yakiimo: (x, y, s, r, o) => `<g transform="translate(${x},${y}) rotate(${(r % 50) - 25}) scale(${s})" opacity="${o}">${both(`<path d="M-11 2 Q-12 -6 -4 -7 L6 -6 Q12 -4 11 2 Q10 7 2 7 L-6 7 Q-11 7 -11 2Z" fill="#a8345a" stroke="#6a1a3a" stroke-width="1"/>`)}<path d="M-3 -5.6 L4 -5 Q8 -2 6 3 L-2 4 Q-6 0 -3 -5.6Z" fill="#ffd34a" stroke="#e0a010" stroke-width=".8"/><path d="M8 -12 C 11 -8, 12 -5, 11 -3 A3.4 3.4 0 0 1 5 -3 C 4 -5, 6 -8, 8 -12Z" fill="#ff7a3a" stroke="#fff" stroke-width="1.4" paint-order="stroke"/><path d="M8 -7 C 9.6 -5.4, 9.6 -4, 8 -3.4 C 6.6 -4, 6.8 -5.4, 8 -7Z" fill="#fff3a8"/><path d="M-3 -10 q-2 -3 0 -6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/></g>`,
  yarn: (x, y, s, r, o, i) => { const c = pal(i, ['#e8505a', '#5a9ae0', '#f2d08a']), d = pal(i, ['#a82a34', '#2a5aa8', '#b08a3a']); return `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})" opacity="${o}"><circle r="7.5" fill="${c}" stroke="#fff" stroke-width="2.4" paint-order="stroke"/><circle r="7.5" fill="none" stroke="${d}" stroke-width="1"/><path d="M-6 -3 Q0 -7 6 -3 M-7 1 Q0 -3 7 1 M-5 5 Q0 1 5 5" stroke="${d}" stroke-width="1" fill="none" opacity=".8"/></g>`; },
  tsubaki: (x, y, s, r, o, i) => i % 4 === 0
    ? `<g transform="translate(${x},${y}) rotate(${r}) scale(${s * .9})" opacity="${o}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-5.6" rx="4.6" ry="5.6" fill="#e8304a" stroke="#fff" stroke-width="1.6" paint-order="stroke" transform="rotate(${a})"/>`).join('')}<circle r="3.2" fill="#ffd34a" stroke="#e0a010" stroke-width=".8"/></g>`
    : `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})" opacity="${o}"><path d="M0 -7 C 6 -7, 8 0, 0 7 C -8 0, -6 -7, 0 -7Z" fill="${pal(i, ['#e8304a', '#ff5c6a', '#c8202e'])}" stroke="#fff" stroke-width="1.6" paint-order="stroke"/></g>`,
  tako: (x, y, s, r, o, i) => `<g transform="translate(${x},${y}) rotate(${(r % 40) - 20}) scale(${s})" opacity="${o}"><path d="M0 9 q-3 6 0 10 q3 4 0 8" stroke="#fff" stroke-width="3" fill="none"/><path d="M0 9 q-3 6 0 10 q3 4 0 8" stroke="#e8304a" stroke-width="1.4" fill="none"/>${both(`<path d="M0 -11 L8 0 L0 9 L-8 0Z" fill="${pal(i, ['#fff8ec', '#ffe9a0'])}" stroke="#c8202e" stroke-width="1.2"/>`)}<path d="M0 5 C -5 2, -6 -3, -3 -6 L-1 -2 L0 -7 L1 -2 L3 -6 C 6 -3, 5 2, 0 5Z" fill="#3f9a4a" stroke="#2a6a30" stroke-width=".7"/><path d="M0 5 V8" stroke="#8a5a34" stroke-width="1.2"/></g>`,
  breath: (x, y, s, r, o) => `<g transform="translate(${x},${y}) scale(${s})" opacity="${o * .9}"><path d="M-10 3 a5 5 0 0 1 3 -8 a6 6 0 0 1 10 -1 a5 5 0 0 1 6 7 a3.6 3.6 0 0 1 -3 3 Z" fill="#fff" stroke="#a8c8e6" stroke-width="1"/></g>`,
  warm: (x, y, s, r, o, i) => `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><circle r="6" fill="#ffb060" opacity=".35"/><path d="M0 -6 C 3 -2, 5 1, 4 3.4 A4.2 4.2 0 0 1 -4 3.4 C -5 1, -3 -2, 0 -6Z" fill="${pal(i, ['#ffa53a', '#ffcf5a'])}" stroke="#fff" stroke-width="1.4" paint-order="stroke"/></g>`,
  silverflake: (x, y, s) => crystal(x, y, s * .8, '#c8d4e6', 1.6) + spark(x + 9 * s, y - 7 * s, .5 * s),
  glow: (x, y, s, r, o, i) => `<g opacity="${o}"><circle cx="${x}" cy="${y}" r="${6 * s}" fill="#fff6d8" opacity=".5"/><circle cx="${x}" cy="${y}" r="${2.6 * s}" fill="#fff"/></g>`,
});

// 小さな人形（アリスの人形のシルエット。顔は描かない）
const doll = (x, y) => `<g transform="translate(${x},${y})">${both(`<circle cy="-7" r="5" fill="#ffe08a" stroke="#c8a040" stroke-width="1"/><path d="M-6 6 L-3 -3 L3 -3 L6 6Z" fill="#5a8ad8" stroke="#2a5aa8" stroke-width="1"/>`)}<path d="M-4 -10 q4 -4 8 0" stroke="#e8304a" stroke-width="2.2" fill="none" stroke-linecap="round"/><rect x="-3" y="-3" width="6" height="3" fill="#fff"/></g>`;
// ---- 屋根の飾り ----
Object.assign(GA.ROOF, {
  snowman: { n: '氷精の雪だるま', s: 'チルノ', w: 52, h: 66, x: 17, y: 14, svg:
    [[8, 40, 210], [8, 50, 175], [44, 40, -30], [44, 50, 5]].map(([x, y, a]) => `<path d="M0 0 L4 -3 L13 0 L4 3Z" transform="translate(${x},${y}) rotate(${a})" fill="#c9f0ff" stroke="#5ab4e0" stroke-width="1.2"/>`).join('') +
    both(`<circle cx="26" cy="47" r="15" fill="#fbfdff" stroke="#a8c8e6" stroke-width="1.4"/><circle cx="26" cy="24" r="11" fill="#fbfdff" stroke="#a8c8e6" stroke-width="1.4"/>`) +
    `<path d="M14 40 L2 32 M38 40 L50 31" stroke="#8a5a34" stroke-width="2" stroke-linecap="round"/><path d="M4 33 l-2 -4 M48 32 l2 -4" stroke="#8a5a34" stroke-width="1.6" stroke-linecap="round"/>` +
    both(`<path d="M15 32 Q26 38 37 32 L38 36 Q26 42 14 36Z" fill="#e8304a" stroke="#a81e2c" stroke-width="1"/><path d="M33 35 l3 10 4 -1 -3 -9z" fill="#e8304a" stroke="#a81e2c" stroke-width="1"/>`) +
    both(`<path d="M26 13 C 18 2, 9 6, 13 14 C 16 18, 22 16, 26 13Z M26 13 C 34 2, 43 6, 39 14 C 36 18, 30 16, 26 13Z" fill="#4a8ae8" stroke="#2a5ab0" stroke-width="1.2"/>`) + `<circle cx="26" cy="13" r="2.6" fill="#6aa8ff" stroke="#2a5ab0" stroke-width="1"/>` +
    `${eye(22, 23, 1.8)}${eye(30, 23, 1.8)}<path d="M26 26 l7 2 -7 1.4z" fill="#ff8a3a"/>${blush(19, 28, .7)}${blush(33, 28, .7)}<circle cx="26" cy="46" r="1.6" fill="#4a3a4a"/><circle cx="26" cy="53" r="1.6" fill="#4a3a4a"/>${spark(46, 12, .8)}${spark(6, 50, .6, '#cfe6ff')}` },
  winterhat: { n: '冬の妖怪のふわふわ帽子', s: 'レティ・ホワイトロック', w: 74, h: 52, x: 6, y: 30, svg:
    both(`<path d="M8 36 C 4 18, 22 4, 37 4 C 52 4, 70 18, 66 36 Z" fill="#f4f8ff" stroke="#9ab8d8" stroke-width="1.5"/>`) +
    `<path d="M14 26 q8 -6 14 0 M30 18 q8 -6 14 0 M46 26 q8 -6 14 0" stroke="#d2e2f2" stroke-width="2" fill="none" stroke-linecap="round"/>` +
    both(`<path d="M5 36 Q37 46 69 36 L69 42 Q37 52 5 42Z" fill="#6a9ae0" stroke="#3a6ab0" stroke-width="1.3"/>`) +
    both(`<path d="M37 40 q-12 -10 -16 0 q6 6 16 0z M37 40 q12 -10 16 0 q-6 6 -16 0z" fill="#8fbaf0" stroke="#3a6ab0" stroke-width="1.2"/>`) + `<circle cx="37" cy="40" r="3.2" fill="#c8def8" stroke="#3a6ab0" stroke-width="1"/>` +
    crystal(20, 14, .55) + crystal(56, 16, .45, '#a8d4ff') + spark(66, 6, .8) },
  teacup: { n: '紅魔館のホットティー', s: '十六夜咲夜', w: 62, h: 60, x: 12, y: 18, svg:
    `<path d="M24 24 c -6 -6, 6 -10, 0 -18 M32 24 c -6 -6, 6 -10, 0 -18 M40 24 c -6 -6, 6 -10, 0 -18" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M24 24 c -6 -6, 6 -10, 0 -18 M32 24 c -6 -6, 6 -10, 0 -18 M40 24 c -6 -6, 6 -10, 0 -18" stroke="#c8a888" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".7"/>` +
    both(`<ellipse cx="31" cy="50" rx="29" ry="8" fill="#e6ebf2" stroke="#8a96a8" stroke-width="1.4"/>`) + `<ellipse cx="31" cy="49" rx="24" ry="5.4" fill="none" stroke="#fff" stroke-width="1.4"/>` +
    both(`<ellipse cx="31" cy="46" rx="17" ry="4.6" fill="#fff" stroke="#c8b0b8" stroke-width="1.2"/><path d="M46 31 q9 0 8 7 q-1 6 -9 5" fill="none" stroke="#fff" stroke-width="3.4"/><path d="M14 28 L48 28 Q47 44 31 45 Q15 44 14 28Z" fill="#fff" stroke="#c8b0b8" stroke-width="1.3"/>`) +
    `<path d="M46 31 q9 0 8 7 q-1 6 -9 5" fill="none" stroke="#c8b0b8" stroke-width="1.2"/><ellipse cx="31" cy="28.5" rx="16.6" ry="3.6" fill="#b8402a"/><ellipse cx="27" cy="27.8" rx="5" ry="1.2" fill="#e8806a" opacity=".8"/>` +
    `<path d="M14.6 31 Q31 34 47.4 31" stroke="#c8202e" stroke-width="2" fill="none"/><path d="M27 38 l2 2 2 -2 2 2 2 -2" stroke="#c8202e" stroke-width="1.2" fill="none"/>${spark(56, 16, .8)}${spark(6, 40, .6, '#fff6a8')}` },
  onbashira: { n: '御柱の門松', s: '八坂神奈子', w: 58, h: 66, x: 14, y: 14, svg:
    both(`<path d="M15 62 L15 16 Q19 12 23 16 L23 62Z" fill="#c8915a" stroke="#7a4a1e" stroke-width="1.3"/><path d="M25 62 L25 6 Q29 2 33 6 L33 62Z" fill="#d8a46a" stroke="#7a4a1e" stroke-width="1.3"/><path d="M35 62 L35 20 Q39 16 43 20 L43 62Z" fill="#c8915a" stroke="#7a4a1e" stroke-width="1.3"/>`) +
    `<ellipse cx="19" cy="16" rx="4" ry="1.4" fill="#f2d8b0"/><ellipse cx="29" cy="6" rx="4" ry="1.4" fill="#f2d8b0"/><ellipse cx="39" cy="20" rx="4" ry="1.4" fill="#f2d8b0"/><path d="M15 26 h8 M25 18 h8 M35 30 h8 M15 50 h8 M25 46 h8 M35 52 h8" stroke="#9a6a3a" stroke-width="1"/>` +
    both(`<path d="M10 36 Q29 44 48 36" fill="none" stroke="#e8c878" stroke-width="4.6"/>`) + `<path d="M10 36 Q29 44 48 36" fill="none" stroke="#a8823a" stroke-width="1.2" stroke-dasharray="3 2"/>` +
    [18, 29, 40].map((x) => `<path d="M${x} 39.5 l3 4 -3 3 3 4" stroke="#fff" stroke-width="2.6" fill="none" stroke-linejoin="round"/><path d="M${x} 39.5 l3 4 -3 3 3 4" stroke="#c8d4e6" stroke-width="1" fill="none"/>`).join('') +
    both(`<path d="M6 60 Q4 50 12 48 Q12 54 16 58 M52 60 Q54 50 46 48 Q46 54 42 58" fill="#3f8a3a" stroke="#2a5a24" stroke-width="1"/>`) +
    both(`<path d="M8 56 L50 56 L48 66 L10 66Z" fill="#e8c878" stroke="#a8823a" stroke-width="1.3"/>`) + `<path d="M10 61 H48" stroke="#a8823a" stroke-width="1.1"/><path d="M22 56 v10 M36 56 v10" stroke="#c8202e" stroke-width="2.2"/>` +
    `<circle cx="29" cy="40" r="4.4" fill="#e8304a" stroke="#fff" stroke-width="1.4"/><circle cx="29" cy="40" r="1.6" fill="#fff6a8"/>${spark(52, 10, .8, '#fff6a8')}` },
});

// ---- しっぽ ----
Object.assign(GA.TAIL, {
  snowball: () => { let o = ''; for (let i = 0; i < 7; i++) o += SH.snowball(70 + (i % 2 ? 8 : -8), 10 + i * 21, 1.15 - i * .05, 0, 1, i); for (let i = 0; i < 4; i++) o += SH.momiji(70 + (i % 2 ? -20 : 22), 30 + i * 36, .75, i * 70, 1, i); return flowSVG(o, 3.4); },
  mikan: () => particles('mikan', 11, 301, 34, 1.15),
  botan: () => particles('botan', 14, 303, 44, 1.2, 4.2),
  usagi: () => { let o = ''; for (let i = 0; i < 5; i++) o += SH.usagi(70 + (i % 2 ? 12 : -12), 14 + i * 30, 1.1, 0, 1, i); return flowSVG(o, 3.6); },
  tsurara: () => particles('tsurara', 12, 307, 36, 1.1),
  yakiimo: () => particles('yakiimo', 9, 311, 34, 1.15),
  yarn: () => { const w = (x) => `M${x} 0 c -16 25, 16 50, 0 75 c -16 25, 16 50, 0 75`; return flowSVG(`<path d="${w(70)}" stroke="#fff" stroke-width="6" fill="none"/><path d="${w(70)}" stroke="#e8505a" stroke-width="2.4" fill="none"/>` + SH.yarn(58, 40, 1.2, 20, 1, 0) + SH.yarn(84, 110, 1.1, 80, 1, 1) + doll(70, 75), 3.2); },
  muffler: () => { const w = (x) => `M${x} 0 c -20 25, 20 50, 0 75 c -20 25, 20 50, 0 75`; return flowSVG([60, 80].map((x) => `<path d="${w(x)}" stroke="#fff" stroke-width="15" fill="none"/><path d="${w(x)}" stroke="#2a2a34" stroke-width="10" fill="none"/><path d="${w(x)}" stroke="#fff" stroke-width="10" fill="none" stroke-dasharray="6 10"/>`).join(''), 3); },
  tsubaki: () => particles('tsubaki', 24, 313, 38, 1.1, 3.6),
  tako: () => particles('tako', 6, 317, 40, 1.2, 4),
});

// ---- オーラ ----
Object.assign(GA.AURA, {
  breath: { n: '半霊の白いもや', s: 'rgba(235,244,255,.75)', p: () => ring(sm('phantom', 1.25), 6, 84, 401) + ring(sm('breath', 1), 4, 70, 402) },
  pokapoka: { n: '地獄の太陽のぬくもり', s: 'rgba(255,150,80,.62)', p: () => ring(sm('sun', 1.2), 5, 84, 403) + ring(sm('warm', 1), 5, 70, 404) },
  yukiakari: { n: '守矢神社の雪明かり', s: 'rgba(255,248,225,.8)', p: () => ring(sm('glow', 1.2), 8, 80, 405) + ring((x, y, i) => (i % 2 ? SH.frog(x, y, 1.1) : SH.snake(x, y, 1.1)), 4, 70, 407) },
  ginsekai: { n: '冬の妖怪の銀世界', s: 'rgba(215,225,240,.9)', p: () => ring(sm('silverflake', 1.1), 7, 82, 409) },
  aurora: { n: '緋想の空のオーロラ', s: 'aurora', p: () => `<path d="M30 120 C 60 60, 100 160, 130 90 S 180 120, 196 80" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".85"/><path d="M30 120 C 60 60, 100 160, 130 90 S 180 120, 196 80" fill="none" stroke="#ffc6d6" stroke-width="5" stroke-linecap="round"/>` + ring((x, y, i) => spark(x, y, i % 2 ? .7 : 1, pal(i, ['#c8fff0', '#e8d8ff'])), 8, 80, 411) },
});
const auraDiv0 = GA.auraDiv;
GA.auraDiv = (k) => {
  const a = GA.AURA[k];
  if (!a || a.s !== 'aurora') return auraDiv0(k);
  const bg = 'background:conic-gradient(from 200deg, rgba(88,240,200,.7), rgba(90,200,255,.6), rgba(170,120,255,.65), rgba(255,120,200,.5), rgba(88,240,200,.7));-webkit-mask:radial-gradient(circle, #000 32%, transparent 70%);mask:radial-gradient(circle, #000 32%, transparent 70%)';
  return `<div class="aura" style="${bg}"></div><svg class="aurap" width="220" height="220" viewBox="0 0 220 220">${a.p()}</svg>`;
};

// ---- 名札の枠 ----
Object.assign(GA.FRAME, {
  knit: { n: 'メイドの手編みニット', css: 'background:conic-gradient(from 135deg at 50% 0,#2a3a6a 90deg,#3e528a 0) 0 0/10px 8px;border:3px solid #fff;box-shadow:0 0 0 2px #2a3a6a,inset 0 -5px 0 rgba(255,255,255,.85);color:#fff;text-shadow:0 0 3px #0a1a40,0 0 3px #0a1a40,0 0 4px #0a1a40' },
  kotatsu: { n: '博麗神社のこたつ布団', css: 'background:linear-gradient(90deg,rgba(255,255,255,.7) 4px,transparent 0) 0 0/14px 14px,linear-gradient(rgba(255,255,255,.7) 4px,transparent 0) 0 0/14px 14px,linear-gradient(90deg,rgba(120,10,20,.35) 2px,transparent 0) 7px 0/14px 14px,#d8283a;border:3px solid #8a1020;color:#fff;text-shadow:0 0 3px #4a1a0a,0 0 3px #4a1a0a,0 0 4px #4a1a0a' },
  hanten: { n: '河童のはんてん', css: 'background:radial-gradient(ellipse 4px 2px,#7cc46a 90%,transparent) 0 0/14px 10px,radial-gradient(ellipse 4px 2px,#7cc46a 90%,transparent) 7px 5px/14px 10px,#3a8ac8;border:3px solid #1f5a8a;box-shadow:inset 0 -5px 0 #2f7a3a;color:#fff;text-shadow:0 0 3px #0a2a4a,0 0 3px #0a2a4a,0 0 4px #0a2a4a' },
  yukilace: { n: '人形の雪のレース', css: 'background:radial-gradient(#cfe6ff 1.4px,transparent 1.9px) 0 0/10px 10px,#fff;border:3px dotted #6ab4e0;outline:3px solid #fff;box-shadow:0 0 0 5px #cfe6ff;color:#2a6aa8', deco: 'snow' },
  mizuhiki: { n: '紅白の水引', css: 'background:linear-gradient(180deg,#fff 0 46%,#e8304a 46% 54%,#fff 54%);border:3px solid #c8202e;box-shadow:0 0 0 2px #f2c230,0 0 0 4px #c8202e;color:#a81e2c;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 4px #fff', deco: 'mizuhiki' },
});
const label0 = GA.label;
GA.label = (k, text = 'こよみ') => {
  const f = GA.FRAME[k];
  if (!f || (f.deco !== 'snow' && f.deco !== 'mizuhiki')) return label0(k, text);
  const one = f.deco === 'snow' ? crystal(0, 0, .8, '#6ab4e0', 1.8) : `<path d="M-7 0 C -7 -6, 0 -6, 0 0 C 0 6, 7 6, 7 0 C 7 -6, 0 -6, 0 0 C 0 6, -7 6, -7 0Z" fill="none" stroke="#f2c230" stroke-width="2.4"/><path d="M-7 0 C -7 -6, 0 -6, 0 0 C 0 6, 7 6, 7 0" fill="none" stroke="#c8202e" stroke-width="1.2"/>`;
  return `<div class="lbl" style="${f.css}"><svg class="deco l" width="18" height="18" viewBox="-10 -10 20 20">${one}</svg><svg class="deco r" width="18" height="18" viewBox="-10 -10 20 20">${one}</svg>${text}</div>`;
};

// ---- URレア：冬の妖怪のブリザード（レティ・ホワイトロック）（屋根・しっぽ・オーラをまとめて吹雪に） ----
const bigHat = () => { const a = GA.ROOF.winterhat; return `<svg class="roof" width="${a.w * 1.15}" height="${a.h * 1.15}" viewBox="0 0 ${a.w} ${a.h}" style="left:${a.x - 5}px;top:${a.y - 8}px">${a.svg}${crystal(37, 24, .8, '#5ab4ff', 2)}</svg>`; };
GA.UR.blizzard = {
  aura: 'ginsekai',
  roof: bigHat,
  under: () => `<svg class="aurap orb" width="220" height="220" viewBox="0 0 220 220" style="z-index:4">${orbit(6, 80, (x, y, i) => crystal(x, y, i % 2 ? .9 : 1.15, i % 2 ? '#8fd0ff' : '#5ab4ff', 2))}</svg>`,
  tail: () => flowSVG(pts('botan', 12, 501, 54, 1.1) + pts('snowball', 6, 503, 40, .8) + [40, 70, 100].map((x, i) => `<path d="M${x} 0 c -14 25, 14 50, 0 75 c -14 25, 14 50, 0 75" stroke="#fff" stroke-width="${4 - i}" fill="none" opacity=".7"/>`).join(''), 2.2),
};
})();

// 日本一周を完走した人だけの飾りの絵（2026-12-21）。gacha_winter.js のあとに読み込み、window.GACHA_ART に足す
// 飾りの一覧は gacha.js（期間 'goal'）。ガチャでは出ない・かけらでも交換できない。ゴールしたときに自動でもらえる
(function () {
'use strict';
const GA = window.GACHA_ART; if (!GA) return;
const SH = GA.SH;
const O = 'stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"';
const both = (s) => `<g ${O}>${s}</g>${s}`;
const spark = (x, y, s = 1, c = '#fff', o = 1) => `<path opacity="${o}" d="M${x} ${y - 5 * s} Q${x + s} ${y - s} ${x + 5 * s} ${y} Q${x + s} ${y + s} ${x} ${y + 5 * s} Q${x - s} ${y + s} ${x - 5 * s} ${y} Q${x - s} ${y - s} ${x} ${y - 5 * s}Z" fill="${c}"/>`;
const rng = (seed) => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
const ring = (f, n, rad, seed = 1) => { const r = rng(seed); let out = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + r() * .3, x = 110 + Math.cos(a) * rad * (1 + (r() - .5) * .2), y = 110 + Math.sin(a) * rad * .95; out += f(+x.toFixed(1), +y.toFixed(1), i); } return out; };
const RED = '#e8462e', DRED = '#a8281a';

// 東京タワー（赤白の鉄塔。展望台2つ）。cx を中心に、高さ h、上の先 y0
const tower = (cx, y0, h, lw = 1) => {
  const w = h * .62, yb = y0 + h, k = (t) => [cx - (w / 2) * (1 - t) - 1.2 * t, cx + (w / 2) * (1 - t) + 1.2 * t, y0 + h * (1 - t)]; // t=0 足元, t=1 先
  const leg = (t0, t1, c) => { const [a0, b0, y0_] = k(t0), [a1, b1, y1] = k(t1); return `<path d="M${a0} ${y0_} L${a1} ${y1} L${b1} ${y1} L${b0} ${y0_}Z" fill="${c}"/>`; };
  const bands = [[0, .14, RED], [.14, .28, '#fff'], [.28, .42, RED], [.42, .56, '#fff'], [.56, .7, RED], [.7, .8, '#fff'], [.8, .9, RED]];
  const [ax, bx] = k(.0), [mx0, mx1, my] = k(.36), [tx0, tx1, ty] = k(.72);
  const lattice = [.07, .21, .35, .49, .63].map((t) => { const [a, b, y] = k(t), [a2, b2, y2] = k(t + .07); return `<path d="M${a} ${y} L${b2} ${y2} M${b} ${y} L${a2} ${y2}" stroke="${DRED}" stroke-width="${.7 * lw}" opacity=".7"/>`; }).join('');
  const arch = `<path d="M${cx - w * .3} ${yb} Q${cx} ${yb - h * .2} ${cx + w * .3} ${yb}Z" fill="#fff"/>`;
  const deck = (y, ww, hh) => `<rect x="${cx - ww / 2}" y="${y}" width="${ww}" height="${hh}" rx="1.4" fill="#fff" stroke="${DRED}" stroke-width="${.9 * lw}"/><rect x="${cx - ww / 2 + 1.5}" y="${y + hh * .3}" width="${ww - 3}" height="${hh * .35}" fill="#8fd0ff"/>`;
  const ant = `<path d="M${cx} ${y0 - h * .12} V${y0 + h * .12}" stroke="${RED}" stroke-width="${1.6 * lw}"/><circle cx="${cx}" cy="${y0 - h * .12}" r="${1.2 * lw}" fill="#ffd23d"/>`;
  return ant + bands.map(([a, b, c]) => leg(a, b, c)).join('') + lattice + arch + deck(my - h * .05, (mx1 - mx0) + w * .16, h * .085) + deck(ty - h * .03, (tx1 - tx0) + w * .1, h * .06);
};
// ゴールの旗（白黒の市松）
const flag = (x, y, s = 1, flip = 1) => { let c = ''; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) c += `<rect x="${1.5 + i * 3}" y="${-10 + j * 3}" width="3" height="3" fill="#2a2a34"/>`; return `<g transform="translate(${x},${y}) scale(${s * flip},${s})"><path d="M0 9 V-11" stroke="#fff" stroke-width="3.4"/><path d="M0 9 V-11" stroke="#6a5a4a" stroke-width="1.4"/><rect x="1.5" y="-10" width="12" height="9" fill="#fff" stroke="#fff" stroke-width="2" paint-order="stroke"/>${c}<rect x="1.5" y="-10" width="12" height="9" fill="none" stroke="#2a2a34" stroke-width=".8"/></g>`; };

// ---- 屋根：東京タワー ----
Object.assign(GA.ROOF, {
  tower: { n: '東京タワー', s: '', w: 66, h: 82, x: 10, y: 4, svg:
    `<g ${O}>${tower(33, 11, 66)}</g>` + tower(33, 11, 66) + flag(7, 70, 1, 1) + flag(59, 70, 1, -1) + spark(12, 26, 1, '#ffd23d') + spark(60, 20, .8, '#fff') + spark(56, 48, .6, '#ffd23d') },
});

// ---- オーラ：完走の紙吹雪（金色の光＋紙吹雪＋ゴールの旗） ----
Object.assign(GA.AURA, {
  goalfete: { n: '完走の紙吹雪', s: 'rgba(255,206,60,.88)', p: () =>
    ring((x, y, i) => SH.confetti(x, y, 1.6, i * 47, 1, i), 12, 86, 611) +
    ring((x, y, i) => SH.twinkle(x, y, i % 2 ? .9 : 1.3, 0, 1, i), 6, 66, 613) +
    flag(110 - 6, 30, 1.2, 1) + flag(110 + 6, 196, 1.2, -1) },
});

// ---- 名札の枠：殿堂入りの札（紺に金のフチ、両側に小さな東京タワー） ----
Object.assign(GA.FRAME, {
  hall: { n: '殿堂入りの札', css: 'background:linear-gradient(180deg,#24357a,#121c44);border:3px solid #f6c945;box-shadow:0 0 0 2px #fff,0 0 0 4px #e8462e,0 0 14px rgba(246,201,69,.85);color:#ffe9a0;text-shadow:0 0 3px #0a1030,0 0 3px #0a1030', deco: 'tower' },
});
const label0 = GA.label;
GA.label = (k, text = 'こよみ') => {
  const f = GA.FRAME[k];
  if (!f || f.deco !== 'tower') return label0(k, text);
  const one = `<g ${O.replace('stroke-width="5"', 'stroke-width="3"')}>${tower(0, -8, 17, .6)}</g>${tower(0, -8, 17, .6)}`;
  return `<div class="lbl" style="${f.css}"><svg class="deco l" width="18" height="18" viewBox="-10 -10 20 20">${one}</svg><svg class="deco r" width="18" height="18" viewBox="-10 -10 20 20">${one}</svg>${text}</div>`;
};
})();
