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

// お正月限定の飾りの絵（2026-12-26 追加、120種類）。飾りの一覧は gacha.js（期間 'newyear'）
(function () {
'use strict';
const GA = window.GACHA_ART; if (!GA) return;
const SH = GA.SH;
const rng0 = (seed) => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
const flowSVG = (inner, dur = 2.8) => `<div class="tflow" style="--fd:${dur}s"><svg width="140" height="450" viewBox="0 -150 140 450">${[-150, 0, 150].map((o) => `<g transform="translate(0,${o})">${inner}</g>`).join('')}</svg></div>`;
// ---- 屋根の飾り（30）----
{
// お正月限定 第1弾 屋根の飾り（下書き）。gacha_winter.js と同じ書き方
const O = 'stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"';
const both = (s) => `<g ${O}>${s}</g>${s}`;
const spark = (x, y, s = 1, c = '#fff') => `<path d="M${x} ${y - 5 * s} Q${x + s} ${y - s} ${x + 5 * s} ${y} Q${x + s} ${y + s} ${x} ${y + 5 * s} Q${x - s} ${y + s} ${x - 5 * s} ${y} Q${x - s} ${y - s} ${x} ${y - 5 * s}Z" fill="${c}"/>`;
const eye = (x, y, r = 1.8) => `<ellipse cx="${x}" cy="${y}" rx="${r * .8}" ry="${r}" fill="#4a3a4a"/><circle cx="${x + r * .3}" cy="${y - r * .4}" r="${r * .3}" fill="#fff"/>`;
const blush = (x, y, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${3 * s}" ry="${1.8 * s}" fill="#ffadc2" opacity=".9"/>`;
const R = {
 kagami: { n: '鏡餅', s: '博麗霊夢', w: 62, h: 60, svg:
  both(`<path d="M8 50 L54 50 L50 59 L12 59Z" fill="#fff" stroke="#c8b8a0" stroke-width="1.3"/>`) +
  both(`<path d="M6 50 L31 42 L56 50 L31 54Z" fill="#e8304a" stroke="#a8182a" stroke-width="1.2"/>`) +
  both(`<ellipse cx="31" cy="44" rx="21" ry="9" fill="#fffaf0" stroke="#d8c8b0" stroke-width="1.3"/>`) +
  both(`<ellipse cx="31" cy="32" rx="15" ry="7.5" fill="#fffaf0" stroke="#d8c8b0" stroke-width="1.3"/>`) +
  `<ellipse cx="25" cy="41" rx="7" ry="2" fill="#fff" opacity=".9"/><ellipse cx="27" cy="30" rx="5" ry="1.6" fill="#fff"/>` +
  both(`<circle cx="31" cy="20" r="6.5" fill="#ffa53a" stroke="#d8741a" stroke-width="1.2"/>`) + `<path d="M31 14 q3 -5 8 -4 q-3 4 -8 4z" fill="#3f8a3a" stroke="#2a5a24" stroke-width=".8"/><circle cx="29" cy="18" r="1.6" fill="#ffd8a0"/>` + spark(52, 14, .8, '#fff6a8') },
 takarabune: { n: '宝船', s: '寅丸星', w: 66, h: 60, svg:
  both(`<path d="M31 8 L31 40" stroke="#8a5a2a" stroke-width="2.4"/><path d="M33 10 Q52 18 33 36Z" fill="#fff" stroke="#c8202e" stroke-width="1.4"/>`) +
  `<text x="39" y="27" font-size="9" font-weight="700" fill="#c8202e" text-anchor="middle" font-family="serif">宝</text>` +
  both(`<ellipse cx="22" cy="38" rx="6" ry="4" fill="#e8c878" stroke="#a8823a" stroke-width="1"/><circle cx="44" cy="37" r="3.6" fill="#ffe066" stroke="#d9a400" stroke-width="1"/>`) +
  both(`<path d="M4 40 Q33 46 62 38 L56 52 Q33 58 10 52Z" fill="#e8b64a" stroke="#a8782a" stroke-width="1.4"/>`) +
  `<path d="M10 46 Q33 51 58 44" stroke="#c8202e" stroke-width="2" fill="none"/><path d="M4 40 q-2 -6 3 -8 q0 5 3 8" fill="#e8b64a" stroke="#a8782a" stroke-width="1.2"/>` +
  `<path d="M6 56 q5 -3 10 0 t10 0 t10 0 t10 0 t10 0" stroke="#7ab8e8" stroke-width="2.4" fill="none" stroke-linecap="round"/>` + spark(56, 12, .8, '#fff6a8') + spark(12, 24, .6) },
 joya: { n: '除夜の鐘', s: '聖白蓮', w: 62, h: 60, svg:
  both(`<path d="M10 8 H52 M14 8 V14 M48 8 V14" stroke="#6a4a2a" stroke-width="3.4" fill="none"/>`) +
  both(`<path d="M31 12 v4"stroke="#6a4a2a" stroke-width="2.4"/><path d="M20 18 Q31 12 42 18 L46 46 Q31 50 16 46Z" fill="#5a8a7a" stroke="#2a4a40" stroke-width="1.4"/>`) +
  `<path d="M18 30 H44 M17 38 H45" stroke="#2a4a40" stroke-width="1.1"/>${[22, 27, 32, 37].map((x) => `<circle cx="${x + 2}" cy="24" r="1.3" fill="#8ab8a8"/>`).join('')}<circle cx="31" cy="42" r="3" fill="#e8b64a" stroke="#a8782a" stroke-width="1"/>` +
  both(`<path d="M50 40 H60" stroke="#c8915a" stroke-width="4"/>`) +
  `<path d="M6 52 q4 -4 8 0 M48 54 q4 -4 8 0 M27 56 q4 -4 8 0" stroke="#e8b64a" stroke-width="1.6" fill="none" stroke-linecap="round"/>` + spark(8, 24, .7, '#fff6a8') },
 soba: { n: '年越しそばのどんぶり', s: '西行寺幽々子', w: 62, h: 60, svg:
  `<path d="M22 22 c -5 -5, 5 -9, 0 -16 M31 22 c -5 -5, 5 -9, 0 -16 M40 22 c -5 -5, 5 -9, 0 -16" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round"/>` +
  both(`<path d="M6 30 H56 Q55 50 31 52 Q7 50 6 30Z" fill="#c8202e" stroke="#7a1018" stroke-width="1.4"/><path d="M22 52 H40 L38 57 H24Z" fill="#7a1018"/>`) +
  `<ellipse cx="31" cy="30" rx="25" ry="5" fill="#8a5a2a"/><path d="M12 30 q6 -3 12 0 t12 0 t12 0" stroke="#d8b888" stroke-width="2" fill="none"/>` +
  both(`<path d="M18 28 Q26 14 30 26Z M33 27 Q42 13 46 26Z" fill="#f0a848" stroke="#b86a1a" stroke-width="1"/>`) + `<path d="M28 23 l3 -3 M44 22 l3 -3" stroke="#e8304a" stroke-width="2.4" stroke-linecap="round"/>` +
  `<circle cx="38" cy="30" r="2" fill="#7ac84a"/><circle cx="24" cy="31" r="1.8" fill="#7ac84a"/><path d="M12 38 Q31 46 50 38" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/>` + spark(54, 14, .8) },
 osechi: { n: 'おせちの重箱', s: '十六夜咲夜', w: 62, h: 60, svg:
  both(`<rect x="8" y="34" width="46" height="20" rx="3" fill="#2a1a1a" stroke="#000" stroke-width="1"/><rect x="8" y="18" width="46" height="18" rx="3" fill="#2a1a1a"/>`) +
  `<rect x="10" y="36" width="42" height="16" rx="2" fill="#c8202e"/><path d="M14 44 h34" stroke="#e8b64a" stroke-width="1.2"/>` +
  both(`<path d="M6 18 L56 18 L52 10 L10 10Z" fill="#2a1a1a"/>`) + `<path d="M10 20 H52 V30 H10Z" fill="#c8202e"/>` +
  `<path d="M14 26 q4 -6 9 -2 q-2 5 -9 2z" fill="#ff7a4a" stroke="#c84a2a" stroke-width=".8"/>${[30, 34, 38].map((x) => `<circle cx="${x}" cy="25" r="2" fill="#1a1a1a"/><circle cx="${x - .6}" cy="24.4" r=".6" fill="#fff"/>`).join('')}<rect x="42" y="22" width="7" height="6" rx="1" fill="#ffd84a"/>` +
  `<path d="M14 12 q17 -5 34 0" stroke="#e8b64a" stroke-width="1.6" fill="none"/><path d="M28 40 l3 3 3 -3" stroke="#e8b64a" stroke-width="1.2" fill="none"/>` + spark(56, 6, .8, '#fff6a8') },
 kumade: { n: '熊手', s: '天弓千亦', w: 62, h: 62, svg:
  both(`<path d="M31 60 L31 30" stroke="#c8a060" stroke-width="3"/>${[-26, -14, 0, 14, 26].map((a) => `<path d="M31 30 Q${31 + a * .6} 18 ${31 + a} 8" stroke="#c8a060" stroke-width="2.2" fill="none"/>`).join('')}`) +
  both(`<ellipse cx="22" cy="24" rx="5" ry="4" fill="#ffe066" stroke="#d9a400" stroke-width="1"/><path d="M34 18 q6 -6 11 0 q-5 6 -11 0z" fill="#e8304a" stroke="#a8182a" stroke-width="1"/><circle cx="40" cy="30" r="5.5" fill="#fffaf0" stroke="#d8c8b0" stroke-width="1"/>`) +
  `<path d="M22 22 v4" stroke="#d9a400" stroke-width=".8"/>${eye(38.5, 29.5, 1)}${eye(41.5, 29.5, 1)}${blush(37, 32, .5)}${blush(43, 32, .5)}<circle cx="45" cy="18" r="1" fill="#fff"/>` +
  both(`<path d="M20 34 l8 4 -8 4z M42 34 l-8 4 8 4z" fill="#7ac8e8" stroke="#3a7aa8" stroke-width="1"/>`) + `<rect x="28" y="36" width="6" height="6" rx="1" fill="#e8304a"/>` + spark(8, 12, .7, '#fff6a8') + spark(56, 40, .6) },
 ema: { n: '絵馬', s: '八坂神奈子', w: 60, h: 60, svg:
  both(`<path d="M30 4 Q22 8 18 16 M30 4 Q38 8 42 16" stroke="#e8304a" stroke-width="2" fill="none"/>`) +
  both(`<path d="M8 22 L30 12 L52 22 V54 H8Z" fill="#e8c890" stroke="#a8784a" stroke-width="1.4"/>`) +
  `<path d="M8 22 L30 12 L52 22" stroke="#8a5a2a" stroke-width="3" fill="none"/>` +
  `<path d="M14 34 Q30 42 46 34" stroke="#c8a060" stroke-width="3.4" fill="none"/><path d="M14 34 Q30 42 46 34" stroke="#8a6a3a" stroke-width="1" stroke-dasharray="2 1.6" fill="none"/>` +
  `<rect x="20" y="40" width="5" height="12" fill="#c8915a"/><rect x="28" y="38" width="5" height="14" fill="#d8a46a"/><rect x="36" y="40" width="5" height="12" fill="#c8915a"/>` +
  `<circle cx="30" cy="27" r="3.4" fill="#e8304a"/>` + spark(50, 8, .8, '#fff6a8') },
 shimekazari: { n: 'しめ飾り', s: '洩矢諏訪子', w: 62, h: 62, svg:
  both(`<circle cx="31" cy="26" r="16" fill="none" stroke="#e8c878" stroke-width="6"/>`) + `<circle cx="31" cy="26" r="16" fill="none" stroke="#a8823a" stroke-width="1.2" stroke-dasharray="3 2.4"/>` +
  [22, 31, 40].map((x) => `<path d="M${x} 42 l3 4 -3 3 3 4" stroke="#fff" stroke-width="3" fill="none"/><path d="M${x} 42 l3 4 -3 3 3 4" stroke="#c8d4e6" stroke-width="1" fill="none"/>`).join('') +
  both(`<path d="M14 40 Q10 50 16 58 M48 40 Q52 50 46 58" stroke="#3f8a3a" stroke-width="3" fill="none"/>`) +
  both(`<circle cx="31" cy="12" r="6" fill="#ffa53a" stroke="#d8741a" stroke-width="1.1"/>`) + `<path d="M31 6 q3 -4 7 -3 q-2 3 -7 3z" fill="#3f8a3a"/>` +
  both(`<ellipse cx="31" cy="27" rx="7" ry="5.6" fill="#8fd474" stroke="#4a8a3a" stroke-width="1"/>`) + `${eye(28, 25.5, 1.3)}${eye(34, 25.5, 1.3)}<path d="M29 29 q2 1.4 4 0" stroke="#4a3a4a" stroke-width=".9" fill="none"/>` + spark(52, 8, .8, '#fff6a8') },
 shochikubai: { n: '松竹梅の髪飾り', s: '鍵山雛', w: 64, h: 56, svg:
  both(`<path d="M14 46 L24 10 L28 10 L20 46Z" fill="#8fc84a" stroke="#4a8a2a" stroke-width="1"/><path d="M16 36 h7 M19 24 h7" stroke="#4a8a2a" stroke-width="1"/><path d="M26 14 q8 -8 14 -2 q-8 2 -14 2z" fill="#7ab84a" stroke="#4a8a2a" stroke-width=".8"/>`) +
  both(`<path d="M36 26 L44 14 M40 26 L50 18 M44 28 L56 24" stroke="#2a6a3a" stroke-width="2.4"/>`) + `${[[44, 14], [50, 18], [56, 24]].map(([x, y]) => `<path d="M${x} ${y} l-4 -5 M${x} ${y} l0 -6 M${x} ${y} l4 -5" stroke="#3f8a5a" stroke-width="1.4"/>`).join('')}` +
  [[30, 30, '#ff7a9a'], [42, 36, '#fff'], [34, 40, '#ff9ab4']].map(([x, y, c]) => `<g transform="translate(${x},${y})">${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-3.6" r="3" fill="${c}" stroke="#d84a6a" stroke-width=".8" transform="rotate(${a})"/>`).join('')}<circle r="1.6" fill="#ffe066"/></g>`).join('') +
  both(`<path d="M20 48 q12 -8 24 0 q-6 6 -12 3 q-6 3 -12 -3z" fill="#e8304a" stroke="#a8182a" stroke-width="1"/>`) + spark(56, 8, .8) },
 amazake: { n: '甘酒の升', s: '伊吹萃香', w: 60, h: 60, svg:
  `<path d="M22 22 c -5 -5, 5 -9, 0 -15 M32 22 c -5 -5, 5 -9, 0 -15" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round"/>` +
  both(`<path d="M8 26 L44 26 L41 56 L11 56Z" fill="#e8c890" stroke="#a8784a" stroke-width="1.4"/>`) + `<path d="M8 26 L44 26 L41 32 L11 32Z" fill="#fffaf0"/><path d="M10 40 H42 M11 48 H41" stroke="#c8a070" stroke-width="1"/><path d="M26 26 L26 56" stroke="#c8a070" stroke-width="1"/>` +
  both(`<path d="M48 22 q-6 4 -2 12 q-6 4 -2 14 q3 8 8 0 q4 -10 -2 -14 q4 -8 -2 -12z" fill="#b878d8" stroke="#6a3a8a" stroke-width="1.2"/>`) + `<path d="M46 34 h8" stroke="#e8304a" stroke-width="2"/>` + spark(54, 10, .8, '#fff6a8') },
 daikoku: { n: '大黒頭巾', s: 'ナズーリン', w: 64, h: 54, svg:
  both(`<circle cx="14" cy="22" r="9" fill="#a8a8b8" stroke="#5a5a6a" stroke-width="1.2"/><circle cx="50" cy="22" r="9" fill="#a8a8b8" stroke="#5a5a6a" stroke-width="1.2"/>`) + `<circle cx="14" cy="22" r="5" fill="#ffb8c8"/><circle cx="50" cy="22" r="5" fill="#ffb8c8"/>` +
  both(`<path d="M10 44 Q8 18 32 14 Q56 18 54 44 Q32 50 10 44Z" fill="#2a2a3a" stroke="#000" stroke-width="1.2"/>`) +
  `<path d="M12 42 Q32 48 52 42" stroke="#e8b64a" stroke-width="2.4" fill="none"/><path d="M22 22 Q32 18 42 22" stroke="#4a4a6a" stroke-width="1.6" fill="none"/>` +
  both(`<circle cx="32" cy="32" r="5" fill="#e8b64a" stroke="#a8782a" stroke-width="1"/>`) + `<path d="M29.5 32 h5 M32 29.5 v5" stroke="#a8782a" stroke-width="1"/>` + spark(56, 8, .8, '#fff6a8') },
 tai: { n: '恵比寿の鯛', s: 'わかさぎ姫', w: 66, h: 54, svg:
  both(`<path d="M10 34 Q22 12 44 20 Q52 24 54 30 L64 18 L62 36 L64 50 L54 40 Q48 48 34 48 Q16 48 10 34Z" fill="#e8304a" stroke="#a8182a" stroke-width="1.4"/>`) +
  `<path d="M24 18 Q30 10 38 16" fill="#e8304a" stroke="#a8182a" stroke-width="1.2"/>${[[26, 30], [32, 28], [38, 30], [30, 36], [36, 38], [42, 34]].map(([x, y]) => `<path d="M${x - 2} ${y} q2 -2 4 0" stroke="#ff9aa8" stroke-width="1" fill="none"/>`).join('')}` +
  `<path d="M22 24 Q26 34 22 44" stroke="#c8202e" stroke-width="1.2" fill="none"/>${eye(16, 30, 2.2)}${blush(18, 37, .8)}<path d="M10 36 q2 2 5 1" stroke="#a8182a" stroke-width="1" fill="none"/>` +
  `<path d="M34 48 l-2 5 6 -2z" fill="#e8304a" stroke="#a8182a" stroke-width="1"/>` + spark(56, 10, .8) + spark(6, 18, .6, '#fff6a8') },
 kozuchi: { n: '打ち出の小槌', s: '少名針妙丸', w: 62, h: 60, svg:
  both(`<path d="M26 56 L36 30" stroke="#a8782a" stroke-width="5" stroke-linecap="round"/>`) + `<path d="M26 56 L36 30" stroke="#e8b64a" stroke-width="2.4" stroke-linecap="round"/>` +
  both(`<path d="M18 22 Q20 8 36 8 Q52 10 52 24 Q50 34 36 34 Q20 34 18 22Z" fill="#e8b64a" stroke="#a8782a" stroke-width="1.4"/>`) +
  `<path d="M24 14 Q34 12 46 16" stroke="#fff6c0" stroke-width="2" fill="none"/><path d="M20 26 Q36 30 50 26" stroke="#e8304a" stroke-width="2.2" fill="none"/>` +
  `<path d="M32 20 l2 4 4.4 .6 -3.2 3 .8 4.4 -4 -2.2 -4 2.2 .8 -4.4 -3.2 -3 4.4 -.6z" fill="#e8304a" stroke="#fff" stroke-width=".8"/>` +
  spark(10, 12, .9, '#fff6a8') + spark(56, 40, .7, '#fff6a8') + spark(8, 40, .6) + spark(54, 6, .6) },
 hamaya: { n: '破魔矢', s: '東風谷早苗', w: 62, h: 62, svg:
  both(`<path d="M10 54 L52 10" stroke="#fffaf0" stroke-width="3.4" stroke-linecap="round"/>`) + `<path d="M10 54 L52 10" stroke="#d8c8b0" stroke-width="1" />` +
  both(`<path d="M52 10 l-8 2 2 2z M52 10 l-2 8 -2 -2z" fill="#c8c8d8" stroke="#6a6a7a" stroke-width=".8"/>`) +
  both(`<path d="M8 56 l-2 -10 6 6z M8 56 l10 2 -6 -6z M12 52 l-3 -9 5 5z M12 52 l9 3 -5 -5z" fill="#fff" stroke="#c8202e" stroke-width="1"/>`) +
  both(`<path d="M30 34 l-6 10 M30 34 l2 12" stroke="#e8304a" stroke-width="1.8"/>`) + `<circle cx="24" cy="46" r="3" fill="#e8b64a" stroke="#a8782a" stroke-width=".8"/>` +
  both(`<rect x="34" y="34" width="12" height="10" rx="1" fill="#e8c890" stroke="#a8784a" stroke-width="1"/>`) + `<path d="M36 38 h8" stroke="#3f8a3a" stroke-width="1.6"/>` + spark(54, 26, .7, '#fff6a8') },
 daruma: { n: '紅白だるま', s: '', w: 56, h: 60, svg:
  both(`<path d="M28 6 Q6 8 6 34 Q6 56 28 56 Q50 56 50 34 Q50 8 28 6Z" fill="#e8304a" stroke="#a8182a" stroke-width="1.4"/>`) +
  `<ellipse cx="28" cy="28" rx="13" ry="11" fill="#fffaf0" stroke="#d8c8b0" stroke-width="1"/>` +
  `<circle cx="22" cy="27" r="3.6" fill="#fff" stroke="#4a3a4a" stroke-width="1"/><circle cx="22" cy="27" r="2" fill="#1a1a1a"/><circle cx="34" cy="27" r="3.6" fill="#fff" stroke="#4a3a4a" stroke-width="1"/>` +
  `<path d="M18 21 q4 -3 8 0 M30 21 q4 -3 8 0" stroke="#1a1a1a" stroke-width="1.6" fill="none"/><path d="M24 34 q4 2 8 0" stroke="#1a1a1a" stroke-width="1.2" fill="none"/>` +
  `<path d="M14 44 Q28 50 42 44" stroke="#e8b64a" stroke-width="2" fill="none"/><text x="28" y="52" font-size="7" font-weight="700" fill="#e8b64a" text-anchor="middle" font-family="serif">福</text>` + spark(48, 8, .8, '#fff6a8') },
};


for (const [k, a] of Object.entries(R)) GA.ROOF[k] = Object.assign({ x: 43 - a.w / 2, y: 80 - a.h }, a);
}
{
const O = 'stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"';
const both = (s) => `<g ${O}>${s}</g>${s}`;
const spark = (x, y, s = 1, c = '#fff') => `<path d="M${x} ${y - 5 * s} Q${x + s} ${y - s} ${x + 5 * s} ${y} Q${x + s} ${y + s} ${x} ${y + 5 * s} Q${x - s} ${y + s} ${x - 5 * s} ${y} Q${x - s} ${y - s} ${x} ${y - 5 * s}Z" fill="${c}"/>`;
const eye = (x, y, r = 1.8) => `<ellipse cx="${x}" cy="${y}" rx="${r * .8}" ry="${r}" fill="#4a3a4a"/><circle cx="${x + r * .3}" cy="${y - r * .4}" r="${r * .3}" fill="#fff"/>`;
const blush = (x, y, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${3 * s}" ry="${1.8 * s}" fill="#ffadc2" opacity=".9"/>`;
const R = {
 shishi: { n: '獅子舞の頭', s: '高麗野あうん', w: 64, h: 58, svg:
  both(`<path d="M6 22 Q4 6 20 8 Q32 2 44 8 Q60 6 58 22 Z" fill="#3f8a5a" stroke="#1f5a3a" stroke-width="1.2"/>`) + `${[14, 24, 34, 44, 52].map((x) => `<circle cx="${x}" cy="14" r="2.6" fill="none" stroke="#fff" stroke-width="1.2"/>`).join('')}` +
  both(`<path d="M8 22 Q8 40 20 44 L44 44 Q56 40 56 22 Z" fill="#d6334a" stroke="#8a1a2a" stroke-width="1.4"/>`) +
  `<circle cx="22" cy="28" r="5" fill="#ffe066" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="42" cy="28" r="5" fill="#ffe066" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="22" cy="28" r="2" fill="#1a1a1a"/><circle cx="42" cy="28" r="2" fill="#1a1a1a"/>` +
  `<path d="M16 20 q6 -4 12 0 M36 20 q6 -4 12 0" stroke="#1a1a1a" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="34" rx="5" ry="3.4" fill="#8a1a2a"/>` +
  both(`<path d="M14 44 L50 44 L46 54 L18 54Z" fill="#8a1a2a" stroke="#5a0a1a" stroke-width="1"/>`) + `${[20, 26, 32, 38, 44].map((x) => `<path d="M${x} 44 l2 5 2 -5" fill="#fff"/>`).join('')}` + spark(58, 4, .8, '#fff6a8') },
 hagoita: { n: '星の羽子板', s: '霧雨魔理沙', w: 58, h: 62, svg:
  both(`<path d="M16 8 Q16 4 22 4 L38 4 Q44 4 44 10 L42 40 Q40 46 30 46 Q20 46 18 40 Z" fill="#2a2a3a" stroke="#000" stroke-width="1.2"/><rect x="26" y="45" width="8" height="15" rx="3" fill="#c8915a" stroke="#7a4a1e" stroke-width="1"/>`) +
  `<path d="M30 14 l3 6.4 7 .8 -5.2 4.8 1.4 7 -6.2 -3.4 -6.2 3.4 1.4 -7 -5.2 -4.8 7 -.8z" fill="#ffe066" stroke="#d9a400" stroke-width="1"/><path d="M19 38 Q30 42 41 38" stroke="#e8b64a" stroke-width="1.4" fill="none"/>` +
  both(`<circle cx="48" cy="44" r="4" fill="#1a1a1a"/>`) + `<path d="M48 40 l-4 -10 4 2z" fill="#e8304a"/><path d="M48 40 l0 -11 2 4z" fill="#ffe066"/><path d="M48 40 l4 -10 -3 3z" fill="#3fa85a"/>` + spark(10, 14, .8, '#fff6a8') },
 hitsuji: { n: 'ふわもこ羊の耳', s: '', w: 66, h: 50, svg:
  both(`${[10, 20, 30, 40, 50].map((x, i) => `<circle cx="${x + 3}" cy="${32 - (i % 2) * 4}" r="9" fill="#fffaf0" stroke="#d8c8b0" stroke-width="1.1"/>`).join('')}`) +
  both(`<path d="M10 22 Q2 18 4 10 Q10 4 16 10 Q18 16 12 18" stroke="#c8a070" stroke-width="5" fill="none"/><path d="M56 22 Q64 18 62 10 Q56 4 50 10 Q48 16 54 18" stroke="#c8a070" stroke-width="5" fill="none"/>`) +
  `<path d="M10 22 Q2 18 4 10 Q10 4 16 10 Q18 16 12 18" stroke="#8a6a3a" stroke-width="1" fill="none"/><path d="M56 22 Q64 18 62 10 Q56 4 50 10 Q48 16 54 18" stroke="#8a6a3a" stroke-width="1" fill="none"/>` +
  both(`<path d="M18 30 q-8 4 -10 10 q8 0 12 -5z M48 30 q8 4 10 10 q-8 0 -12 -5z" fill="#ffd8c8" stroke="#d8a898" stroke-width="1"/>`) + `<text x="33" y="44" font-size="8" font-weight="700" fill="#c8202e" text-anchor="middle">2027</text>` + spark(60, 40, .7) },
 hinode: { n: '初日の出の冠', s: '霊烏路空', w: 66, h: 50, svg:
  `${[-70, -50, -30, -10, 10, 30, 50, 70].map((a) => `<path d="M33 40 L${33 + Math.sin(a * Math.PI / 180) * 34} ${40 - Math.cos(a * Math.PI / 180) * 34}" stroke="#ffcf3d" stroke-width="4" stroke-linecap="round"/>`).join('')}` +
  both(`<path d="M13 42 A20 20 0 0 1 53 42 Z" fill="#ff7a2a" stroke="#c84a1a" stroke-width="1.4"/>`) + `<path d="M19 42 A14 14 0 0 1 47 42 Z" fill="#ffa84a"/>` +
  both(`<circle cx="33" cy="32" r="5.4" fill="#d6334a" stroke="#8a1a2a" stroke-width="1"/>`) + `<circle cx="31.6" cy="30.6" r="1.6" fill="#fff"/>` +
  both(`<rect x="8" y="42" width="50" height="6" rx="3" fill="#2a2a4a"/>`) + `${[16, 26, 36, 46].map((x) => `<circle cx="${x}" cy="45" r="1" fill="#fff"/>`).join('')}` },
 tsuru: { n: '鶴の髪飾り', s: '豊聡耳神子', w: 68, h: 50, svg:
  both(`<path d="M34 30 Q20 6 2 10 Q14 18 18 28 Q8 26 4 30 Q20 36 34 34 Q48 36 64 30 Q60 26 50 28 Q54 18 66 10 Q48 6 34 30Z" fill="#fff" stroke="#b8c0d0" stroke-width="1.2"/>`) +
  `<path d="M2 10 Q8 12 10 16 M66 10 Q60 12 58 16" stroke="#1a1a1a" stroke-width="2.4" fill="none"/>` +
  both(`<ellipse cx="34" cy="34" rx="7" ry="5" fill="#fff" stroke="#b8c0d0" stroke-width="1"/><path d="M34 30 Q36 20 34 14" stroke="#fff" stroke-width="3.4" fill="none"/>`) +
  `<path d="M34 30 Q36 20 34 14" stroke="#b8c0d0" stroke-width="1" fill="none"/><circle cx="34" cy="12" r="3.4" fill="#fff" stroke="#b8c0d0" stroke-width="1"/><circle cx="34" cy="10.6" r="1.6" fill="#d6334a"/><path d="M36.6 12 l5 1 -5 1" fill="#e8b64a"/>` +
  `<path d="M30 39 l-3 8 M38 39 l3 8" stroke="#1a1a1a" stroke-width="1.4"/>` + spark(60, 44, .7, '#fff6a8') },
 genjii: { n: '玄爺の甲羅', s: '玄爺', w: 66, h: 50, svg:
  both(`<ellipse cx="50" cy="30" rx="10" ry="8" fill="#8fc87a" stroke="#4a8a3a" stroke-width="1.2"/>`) + `${eye(52, 27, 1.6)}<path d="M48 36 Q50 46 44 48 M54 36 Q58 46 62 44" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M48 36 Q50 46 44 48 M54 36 Q58 46 62 44" stroke="#c8c8c8" stroke-width="1" fill="none"/>` +
  both(`<path d="M6 40 Q6 12 30 10 Q48 12 48 40 Z" fill="#3f8a5a" stroke="#1f5a3a" stroke-width="1.4"/>`) +
  `<path d="M27 16 l6 0 3 6 -3 6 -6 0 -3 -6z M16 26 l6 0 3 6 -3 6 -6 0 -3 -6z M36 26 l6 0 3 6 -3 6 -6 0 -3 -6z" fill="none" stroke="#e8b64a" stroke-width="1.4"/>` +
  both(`<path d="M4 40 H50" stroke="#c8a070" stroke-width="3"/>`) + spark(10, 8, .8, '#fff6a8') },
 omikuji: { n: 'おみくじの結び', s: '博麗霊夢', w: 60, h: 58, svg:
  both(`<path d="M30 56 L30 20 M30 30 L14 14 M30 26 L48 10 M30 40 L46 30" stroke="#8a5a2a" stroke-width="3" fill="none"/>`) +
  [[18, 18], [44, 14], [42, 33], [24, 34]].map(([x, y], i) => both(`<rect x="${x - 3}" y="${y - 7}" width="6" height="14" rx="1" fill="#fff" stroke="#c8b8a0" stroke-width="1" transform="rotate(${i % 2 ? 20 : -15} ${x} ${y})"/>`) + `<path d="M${x - 3} ${y} h6" stroke="#c8202e" stroke-width="1.4" transform="rotate(${i % 2 ? 20 : -15} ${x} ${y})"/>`).join('') +
  both(`<rect x="8" y="42" width="12" height="15" rx="1" fill="#fff" stroke="#c8b8a0" stroke-width="1"/>`) + `<text x="14" y="52" font-size="6.4" font-weight="700" fill="#c8202e" text-anchor="middle" font-family="serif">大吉</text>` + spark(52, 46, .8, '#fff6a8') },
 okame: { n: 'おかめとひょっとこの面', s: '秦こころ', w: 68, h: 54, svg:
  both(`<ellipse cx="46" cy="28" rx="16" ry="20" fill="#f8e8d0" stroke="#c8a070" stroke-width="1.2"/>`) + `<path d="M38 22 q3 -2 6 0 M48 22 q3 -2 6 0" stroke="#1a1a1a" stroke-width="1.4" fill="none"/><circle cx="58" cy="34" r="4" fill="none" stroke="#c84a2a" stroke-width="1.6"/><path d="M50 34 q8 -2 8 0" stroke="#c84a2a" stroke-width="1.4" fill="none"/><path d="M36 10 q10 -6 20 0" stroke="#1a1a1a" stroke-width="2" fill="none"/>` +
  both(`<ellipse cx="22" cy="28" rx="17" ry="20" fill="#fffaf4" stroke="#d8c0a8" stroke-width="1.2"/>`) + `<path d="M12 6 Q22 0 32 6 Q22 10 12 6Z" fill="#1a1a1a"/><path d="M13 25 q3 2 6 0 M25 25 q3 2 6 0" stroke="#1a1a1a" stroke-width="1.4" fill="none"/>${blush(13, 33, 1)}${blush(31, 33, 1)}<path d="M19 38 q3 2 6 0" stroke="#c8202e" stroke-width="1.6" fill="none"/><circle cx="18" cy="15" r="1.4" fill="#1a1a1a"/><circle cx="26" cy="15" r="1.4" fill="#1a1a1a"/>` + spark(62, 6, .7) },
 fude: { n: '書き初めの筆', s: '稗田阿求', w: 62, h: 62, svg:
  both(`<rect x="10" y="8" width="22" height="50" rx="1" fill="#fffaf0" stroke="#c8b8a0" stroke-width="1.2"/>`) +
  `<text x="21" y="38" font-size="20" font-weight="700" fill="#1a1a1a" text-anchor="middle" font-family="serif">福</text><circle cx="21" cy="52" r="2.4" fill="#d6334a"/>` +
  both(`<path d="M54 6 L40 40" stroke="#8a5a2a" stroke-width="5" stroke-linecap="round"/>`) + `<path d="M54 6 L40 40" stroke="#c8915a" stroke-width="2.6" stroke-linecap="round"/><path d="M52 10 l-2 -1" stroke="#d6334a" stroke-width="3"/>` +
  both(`<path d="M41 38 Q34 46 34 54 Q40 50 44 42Z" fill="#2a2a2a" stroke="#000" stroke-width="1"/>`) + spark(56, 50, .7, '#fff6a8') },
 koma: { n: 'からくり独楽', s: '河城にとり', w: 60, h: 58, svg:
  both(`<path d="M30 4 V14" stroke="#8a5a2a" stroke-width="3.4" stroke-linecap="round"/>`) +
  both(`<path d="M6 26 Q30 8 54 26 Q30 52 30 56 Q30 52 6 26Z" fill="#3a8ad8" stroke="#1a4a8a" stroke-width="1.4"/>`) +
  `<path d="M8 26 Q30 14 52 26 Q30 30 8 26Z" fill="#e8304a"/><path d="M12 32 Q30 38 48 32" stroke="#ffe066" stroke-width="3" fill="none"/><path d="M18 40 Q30 44 42 40" stroke="#fff" stroke-width="2" fill="none"/>` +
  both(`<circle cx="30" cy="20" r="4" fill="#c8c8d8" stroke="#6a6a7a" stroke-width="1"/>`) + `${[0, 60, 120, 180, 240, 300].map((a) => `<rect x="29.2" y="15" width="1.6" height="2" fill="#6a6a7a" transform="rotate(${a} 30 20)"/>`).join('')}` +
  `<path d="M4 50 q4 -3 8 0 M48 50 q4 -3 8 0" stroke="#fff" stroke-width="1.6" fill="none"/>` + spark(52, 8, .8, '#fff6a8') },
 fuji: { n: '一富士の髪飾り', s: '藤原妹紅', w: 66, h: 50, svg:
  both(`<path d="M44 20 q6 -16 10 -4 q4 -10 8 2 q-6 6 -18 2z" fill="#ff7a2a" stroke="#c84a1a" stroke-width="1"/>`) + `<path d="M46 18 q4 -8 8 -2 q2 -4 4 2z" fill="#ffd84a"/>` +
  both(`<path d="M4 46 L24 14 Q33 10 42 14 L62 46Z" fill="#4a7ac8" stroke="#2a4a8a" stroke-width="1.4"/>`) +
  `<path d="M24 14 Q33 10 42 14 L46 22 L40 20 L36 24 L31 19 L26 24 L22 20 L18 23Z" fill="#fff" stroke="#c8d4e6" stroke-width="1"/>` +
  both(`<path d="M2 46 q10 -6 20 0 t20 0 t22 0" fill="#fff" stroke="#c8d4e6" stroke-width="1.2"/>`) + spark(10, 10, .8, '#fff6a8') },
 nasu: { n: 'なすびの髪飾り', s: '秋穣子', w: 58, h: 60, svg:
  both(`<path d="M28 18 Q8 24 10 44 Q14 58 30 56 Q48 52 44 34 Q42 22 28 18Z" fill="#6a3a9a" stroke="#3a1a5a" stroke-width="1.4"/>`) +
  `<path d="M18 30 Q16 42 22 50" stroke="#9a6ad0" stroke-width="3" fill="none" stroke-linecap="round"/>` +
  both(`<path d="M20 20 Q28 10 38 20 Q34 26 28 22 Q24 26 20 20Z" fill="#3f8a3a" stroke="#1f5a24" stroke-width="1"/><path d="M30 14 Q32 6 38 4" stroke="#3f8a3a" stroke-width="3" fill="none"/>`) +
  both(`<path d="M42 10 q8 -4 12 4 q-8 4 -12 -4z" fill="#e8a83a" stroke="#a8682a" stroke-width="1"/>`) + `<circle cx="47" cy="44" r="3" fill="#8a3ad0" stroke="#3a1a5a" stroke-width=".8"/><circle cx="52" cy="40" r="2.6" fill="#8a3ad0" stroke="#3a1a5a" stroke-width=".8"/>` + spark(8, 10, .8) },
 pochi: { n: 'ぽち袋', s: '依神女苑', w: 56, h: 62, svg:
  both(`<path d="M12 10 H44 V56 H12Z" fill="#d6334a" stroke="#8a1a2a" stroke-width="1.4"/><path d="M12 10 L28 20 L44 10" fill="#e8495e" stroke="#8a1a2a" stroke-width="1.2"/>`) +
  both(`<ellipse cx="28" cy="10" rx="6" ry="4.6" fill="#ffe066" stroke="#d9a400" stroke-width="1"/>`) + `<path d="M28 7 v6" stroke="#d9a400" stroke-width="1"/>` +
  `<path d="M12 34 H44" stroke="#e8b64a" stroke-width="2"/><path d="M28 34 q-6 -6 -10 0 q4 4 10 0 q6 -6 10 0 q-4 4 -10 0z" fill="none" stroke="#e8b64a" stroke-width="1.6"/><path d="M24 34 l-4 8 M32 34 l4 8" stroke="#e8b64a" stroke-width="1.4"/>` +
  `<text x="28" y="52" font-size="7" font-weight="700" fill="#ffe066" text-anchor="middle" font-family="serif">お年玉</text>` + spark(50, 6, .8, '#fff6a8') + spark(6, 26, .6) },
 fukubukuro: { n: '空っぽの福袋', s: '依神紫苑', w: 60, h: 60, svg:
  `<path d="M30 16 c -6 -6, 6 -8, 0 -14 c 6 -2 10 2 6 6" stroke="#9ab8e8" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>` +
  both(`<path d="M14 24 Q10 52 30 56 Q50 52 46 24 Q40 20 30 22 Q20 20 14 24Z" fill="#e8d8b8" stroke="#a8946a" stroke-width="1.4"/>`) +
  `<path d="M18 30 Q22 44 20 52 M42 30 Q38 44 40 52" stroke="#c8b48a" stroke-width="1.2" fill="none"/>` +
  both(`<path d="M16 24 Q30 30 44 24" stroke="#6a5aa8" stroke-width="3" fill="none"/>`) + `<text x="30" y="44" font-size="11" font-weight="700" fill="#a8946a" text-anchor="middle" font-family="serif">福</text>` +
  `<path d="M24 47 q2 -2 4 0 M32 47 q2 -2 4 0" stroke="#6a5a4a" stroke-width="1" fill="none"/><path d="M27 51 q3 -2 6 0" stroke="#6a5a4a" stroke-width="1" fill="none"/>` },
 nengajo: { n: '年賀状の束', s: '姫海棠はたて', w: 66, h: 56, svg:
  [-24, -12, 0, 12].map((a, i) => both(`<rect x="22" y="10" width="22" height="34" rx="2" fill="#fffaf0" stroke="#c8b8a0" stroke-width="1" transform="rotate(${a} 33 50)"/>`) + `<rect x="25" y="13" width="6" height="7" fill="none" stroke="#d6334a" stroke-width="1" transform="rotate(${a} 33 50)"/>${i === 3 ? `<text x="38" y="30" font-size="5.4" fill="#d6334a" font-family="serif" transform="rotate(${a} 33 50)">謹賀</text><text x="38" y="37" font-size="5.4" fill="#d6334a" font-family="serif" transform="rotate(${a} 33 50)">新年</text>` : ''}`).join('') +
  both(`<rect x="22" y="46" width="22" height="8" rx="2" fill="#6a3ab8" stroke="#3a1a7a" stroke-width="1"/>`) + spark(60, 12, .8, '#fff6a8') },
};


for (const [k, a] of Object.entries(R)) GA.ROOF[k] = Object.assign({ x: 43 - a.w / 2, y: 80 - a.h }, a);
}
// ---- しっぽ（30）：粒の形を SH.ny_〇〇 に足して、車の後ろに流す ----
{
// しっぽの粒。sh(x,y,s,i) 1粒の絵
const W='stroke="#fff" stroke-width="2.4" paint-order="stroke" stroke-linejoin="round"';
const g=(x,y,s,r,inner)=>`<g transform="translate(${x},${y}) rotate(${r||0}) scale(${s})">${inner}</g>`;
const star4=(c)=>`<path d="M0 -5 Q1 -1 5 0 Q1 1 0 5 Q-1 1 -5 0 Q-1 -1 0 -5Z" fill="${c}"/>`;
const T = {
 mochi:{n:'紅白の餅',r:'N',sh:(x,y,s,i)=>g(x,y,s,0,`<ellipse rx="7" ry="5.4" fill="${i%2?'#ffb8c4':'#fffaf0'}" stroke="#fff" stroke-width="2.4" paint-order="stroke"/><ellipse rx="7" ry="5.4" fill="none" stroke="${i%2?'#e87a90':'#d8c8b0'}" stroke-width=".9"/><ellipse cx="-2" cy="-2" rx="2.4" ry="1" fill="#fff"/>`)},
 koban:{n:'小判',r:'N',sh:(x,y,s,i)=>g(x,y,s,i*15-20,`<ellipse rx="5" ry="7.4" fill="#ffd84a" ${W}/><ellipse rx="5" ry="7.4" fill="none" stroke="#c8941a" stroke-width="1"/><path d="M0 -5 V5 M-2.4 -3 V3 M2.4 -3 V3" stroke="#c8941a" stroke-width=".8"/>${i%3==0?star4('#fff'):''}`)},
 suzu:{n:'鈴',r:'N',sh:(x,y,s,i)=>g(x,y,s,(i%2?10:-10),`<circle cy="1" r="6" fill="#ffcf3d" ${W}/><circle cy="1" r="6" fill="none" stroke="#c8941a" stroke-width="1"/><path d="M-4 2 H4" stroke="#8a5a1a" stroke-width="1.2"/><circle cy="4" r="1.2" fill="#8a5a1a"/><path d="M0 -5 q-3 -4 -5 -2 M0 -5 q3 -4 5 -2" stroke="#e8304a" stroke-width="1.6" fill="none"/>`)},
 matsuba:{n:'松葉',r:'N',sh:(x,y,s,i)=>g(x,y,s,i*40,`<path d="M0 6 L-3 -7 M0 6 L3 -7" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M0 6 L-3 -7 M0 6 L3 -7" stroke="#3f8f5a" stroke-width="1.8" stroke-linecap="round"/><circle cy="6" r="1.4" fill="#8a5a2a"/>`)},
 ume:{n:'梅の花',r:'N',sh:(x,y,s,i)=>g(x,y,s,i*20,`${[0,72,144,216,288].map(a=>`<circle cy="-3.6" r="3.2" fill="${i%3?'#ff8aa8':'#fff'}" stroke="#fff" stroke-width="2" paint-order="stroke" transform="rotate(${a})"/>`).join('')}${[0,72,144,216,288].map(a=>`<circle cy="-3.6" r="3.2" fill="${i%3?'#ff8aa8':'#fff'}" stroke="#e86a8a" stroke-width=".7" transform="rotate(${a})"/>`).join('')}<circle r="1.6" fill="#ffe066"/>`)},
 sasa:{n:'竹の葉',r:'N',sh:(x,y,s,i)=>g(x,y,s,i*35-30,`<path d="M-8 0 Q0 -4 8 0 Q0 4 -8 0Z" fill="#9ad84a" ${W}/><path d="M-7 0 H7" stroke="#5a9a2a" stroke-width=".8"/>`)},
 youmou:{n:'ふわふわ羊毛',r:'N',sh:(x,y,s,i)=>g(x,y,s,0,`${[[-4,0],[0,-3],[4,0],[-2,3],[2,3]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="3.6" fill="#fffaf0" stroke="#fff" stroke-width="2" paint-order="stroke"/>`).join('')}${[[-4,0],[0,-3],[4,0],[-2,3],[2,3]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="3.6" fill="#fffaf0" stroke="#e0d4c0" stroke-width=".6"/>`).join('')}`)},
 hagaki:{n:'年賀はがき',r:'N',sh:(x,y,s,i)=>g(x,y,s,i*25-20,`<rect x="-4.6" y="-7" width="9.2" height="14" rx="1" fill="#fffaf0" ${W}/><rect x="-3" y="-5.4" width="3" height="3.4" fill="none" stroke="#d6334a" stroke-width=".9"/><path d="M-2 1 h5 M-2 3.4 h4" stroke="#d6334a" stroke-width=".7"/>`)},
 hane:{n:'羽根つきの羽根',r:'N',sh:(x,y,s,i)=>g(x,y,s,i*50,`<path d="M0 0 L-4 -9 L-1 -8Z" fill="#e8304a" ${W}/><path d="M0 0 L0 -10 L2 -8Z" fill="#ffe066" ${W}/><path d="M0 0 L4 -9 L1 -8Z" fill="#3fa85a" ${W}/><circle r="2.6" fill="#1a1a1a" ${W}/>`)},
 otoshidama:{n:'お年玉',r:'N',sh:(x,y,s,i)=>g(x,y,s,i*30-15,`<rect x="-4.4" y="-6.4" width="8.8" height="12.8" rx="1" fill="#d6334a" ${W}/><path d="M-4.4 -6.4 L0 -3 L4.4 -6.4" fill="none" stroke="#8a1a2a" stroke-width=".8"/><path d="M-4.4 1 H4.4" stroke="#ffcf3d" stroke-width="1.2"/>`)},
 chibikoma:{n:'ちび独楽',r:'N',sh:(x,y,s,i)=>g(x,y,s,i*45,`<path d="M-7 -1 Q0 -7 7 -1 Q0 7 0 8 Q0 7 -7 -1Z" fill="#3a8ad8" ${W}/><path d="M-6.4 -1 Q0 -4 6.4 -1 Q0 1 -6.4 -1Z" fill="#e8304a"/><path d="M0 -6 V-9" stroke="#8a5a2a" stroke-width="1.6"/>`)},
 omikuji:{n:'おみくじ',r:'N',sh:(x,y,s,i)=>g(x,y,s,i*30-40,`<rect x="-2.6" y="-7" width="5.2" height="14" rx=".8" fill="#fff" ${W}/><path d="M-2.6 0 h5.2" stroke="#d6334a" stroke-width="1.2"/>`)},
 amazake:{n:'甘酒の湯気',r:'N',sh:(x,y,s,i)=>g(x,y,s,0,`<path d="M0 6 c -4 -4, 4 -6, 0 -12" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="${.5+.5*((i%3)/2)}"/><circle cx="2" cy="-7" r="1.4" fill="#fff" opacity=".8"/>`)},
 chibikado:{n:'ちび門松',r:'N',sh:(x,y,s,i)=>g(x,y,s,0,`<g ${W}><path d="M-4 6 V-6 L-2 -8 V6Z M-1 6 V-9 L1 -11 V6Z M2 6 V-5 L4 -7 V6Z" fill="#9ad84a"/></g><path d="M-6 3 H6 V7 H-6Z" fill="#e8c878" stroke="#a8823a" stroke-width=".7"/><path d="M-6 3 q-2 -4 1 -5 M6 3 q2 -4 -1 -5" stroke="#3f8f5a" stroke-width="1.4" fill="none"/>`)},
 kuromame:{n:'黒豆',r:'N',sh:(x,y,s,i)=>g(x,y,s,i*20,`<ellipse rx="4.4" ry="3.6" fill="#1a1420" ${W}/><ellipse cx="-1.4" cy="-1.2" rx="1.4" ry=".8" fill="#fff"/>`)},
 tsuru:{n:'鶴',r:'R',sh:(x,y,s,i)=>g(x,y,s,i%2?-8:8,`<path d="M0 2 Q-6 -8 -13 -6 Q-6 -2 -6 2 Q-10 3 -11 5 Q-4 6 0 5 Q4 6 11 5 Q10 3 6 2 Q6 -2 13 -6 Q6 -8 0 2Z" fill="#fff" stroke="#fff" stroke-width="2.6" paint-order="stroke"/><path d="M0 2 Q-6 -8 -13 -6 Q-6 -2 -6 2 Q-10 3 -11 5 Q-4 6 0 5 Q4 6 11 5 Q10 3 6 2 Q6 -2 13 -6 Q6 -8 0 2Z" fill="#fff" stroke="#b8c0d0" stroke-width=".7"/><path d="M-13 -6 l2 1.6 M13 -6 l-2 1.6" stroke="#1a1a1a" stroke-width="1.6"/><circle cx="0" cy="-1" r="1.4" fill="#d6334a"/>`)},
 kame:{n:'亀',r:'R',sh:(x,y,s,i)=>g(x,y,s,0,`<ellipse cx="7" cy="1" rx="3" ry="2.4" fill="#8fc87a" ${W}/><circle cx="8" cy="0" r=".7" fill="#1a1a1a"/><path d="M-7 3 Q-7 -6 0 -6 Q7 -6 7 3Z" fill="#3f8a5a" ${W}/><path d="M-2 -4 l4 0 2 3 -2 3 -4 0 -2 -3z" fill="none" stroke="#e8b64a" stroke-width=".8"/><path d="M-5 3 v2 M4 3 v2" stroke="#8fc87a" stroke-width="2" stroke-linecap="round"/>`)},
 hanabi:{n:'年越し花火',r:'R',sh:(x,y,s,i)=>{const c=['#ffcf3d','#ff5c7a','#6ac0ff'][i%3];return g(x,y,s,i*20,`${[...Array(10)].map((_,k)=>`<path d="M0 0 L0 -9" stroke="${c}" stroke-width="1.6" stroke-linecap="round" transform="rotate(${k*36})"/><circle cy="-10" r="1.1" fill="#fff" transform="rotate(${k*36})"/>`).join('')}<circle r="1.6" fill="#fff"/>`)}},
 kinpaku:{n:'金箔',r:'R',sh:(x,y,s,i)=>g(x,y,s,i*37,`<path d="M-4 -3 L3 -5 L5 2 L-1 5 L-5 1Z" fill="#ffd84a" stroke="#fff" stroke-width="1.6" paint-order="stroke"/><path d="M-2 -2 L2 -3" stroke="#fff6c0" stroke-width="1"/>`)},
 sensu:{n:'扇',r:'R',sh:(x,y,s,i)=>g(x,y,s,i*30-30,`<path d="M0 6 L-8 -4 A12 12 0 0 1 8 -4Z" fill="#d6334a" ${W}/><path d="M-6.4 -2.4 A10 10 0 0 1 6.4 -2.4" stroke="#ffcf3d" stroke-width="1.4" fill="none"/>${[-6,-3,0,3,6].map(a=>`<path d="M0 6 L${a} -5" stroke="#8a1a2a" stroke-width=".5"/>`).join('')}<circle cy="5.4" r="1" fill="#ffcf3d"/>`)},
 shide:{n:'紙垂（しで）',r:'R',sh:(x,y,s,i)=>g(x,y,s,i%2?8:-8,`<path d="M-2 -8 h4 l-2 4 l4 4 l-2 4 l4 4" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/><path d="M-2 -8 h4 l-2 4 l4 4 l-2 4 l4 4" stroke="#c8d4e6" stroke-width="1" fill="none"/>`)},
 tai:{n:'鯛',r:'R',sh:(x,y,s,i)=>g(x,y,s,(i%2?10:-10),`<path d="M-8 0 Q-2 -7 5 -3 L10 -7 L9 0 L10 7 L5 3 Q-2 7 -8 0Z" fill="#e8304a" ${W}/><circle cx="-4.4" cy="-1" r="1.1" fill="#1a1a1a"/><path d="M-1 -3 q1 3 0 6" stroke="#ff9aa8" stroke-width=".8" fill="none"/>`)},
 maneki:{n:'まねき猫',r:'R',sh:(x,y,s,i)=>g(x,y,s,0,`<g ${W}><ellipse cy="3" rx="6" ry="5.4" fill="#fffaf0"/><circle cy="-4" r="5" fill="#fffaf0"/><path d="M-4.4 -7 l1 -4 3 2.6z M4.4 -7 l-1 -4 -3 2.6z" fill="#fffaf0"/></g><path d="M-4.4 -7 l1 -4 3 2.6z" fill="#ffb8c4"/><ellipse cx="5" cy="${i%2?-9:-6}" rx="2" ry="3" fill="#fffaf0" stroke="#d8c8b0" stroke-width=".7"/><circle cx="-2" cy="-4" r=".8" fill="#1a1a1a"/><circle cx="2" cy="-4" r=".8" fill="#1a1a1a"/><path d="M-5 0 H5" stroke="#d6334a" stroke-width="1.4"/><circle cy="1.6" r="1.4" fill="#ffcf3d"/><path d="M2 3 q2 -3 4 0" fill="#e8a83a"/>`)},
 takara:{n:'小槌の宝',r:'R',sh:(x,y,s,i)=>{const k=i%3;return g(x,y,s,i*20,k==0?`<ellipse rx="4" ry="5.6" fill="#ffd84a" ${W}/><path d="M0 -4 V4" stroke="#c8941a" stroke-width=".8"/>`:k==1?`<path d="M0 -6 L5 -1 L0 6 L-5 -1Z" fill="#6ac0ff" ${W}/><path d="M-5 -1 H5 M0 -6 L-2 -1 L0 6 L2 -1Z" stroke="#fff" stroke-width=".6" fill="none"/>`:`<ellipse rx="6" ry="4.6" fill="#e8c878" ${W}/><path d="M-6 0 H6" stroke="#a8823a" stroke-width=".8"/>`)}},
 kumade:{n:'熊手の福',r:'R',sh:(x,y,s,i)=>{const k=i%3;return g(x,y,s,i*15,k==0?`<circle r="4.6" fill="#fffaf0" ${W}/><circle cx="-1.4" cy="-.6" r=".6" fill="#1a1a1a"/><circle cx="1.4" cy="-.6" r=".6" fill="#1a1a1a"/><ellipse cx="-2.6" cy="1.4" rx="1.2" ry=".7" fill="#ffadc2"/><ellipse cx="2.6" cy="1.4" rx="1.2" ry=".7" fill="#ffadc2"/>`:k==1?`<ellipse rx="3.6" ry="5" fill="#ffd84a" ${W}/>`:`<path d="M-6 0 Q-2 -4 3 -2 L6 -4 L5.4 0 L6 4 L3 2 Q-2 4 -6 0Z" fill="#e8304a" ${W}/>`)}},
 fujiyuki:{n:'富士の雪',r:'R',sh:(x,y,s,i)=>i%3==0?g(x,y,s*1.1,0,`<path d="M-8 4 L-3 -4 Q0 -5.4 3 -4 L8 4Z" fill="#4a7ac8" ${W}/><path d="M-3 -4 Q0 -5.4 3 -4 L4.4 -1.4 L2 -2 L0 -.6 L-2 -2 L-4.4 -1.4Z" fill="#fff"/>`):g(x,y,s,i*30,`${[0,60,120].map(a=>`<path d="M0 -6 V6 M-2 -4 L0 -2 L2 -4 M-2 4 L0 2 L2 4" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" transform="rotate(${a})"/><path d="M0 -6 V6" stroke="#a8d4ff" stroke-width="1.1" transform="rotate(${a})"/>`).join('')}`)},
 kane:{n:'除夜の鐘の音',r:'R',sh:(x,y,s,i)=>g(x,y,s,0,`<circle r="${3+(i%4)*2}" fill="none" stroke="#ffcf3d" stroke-width="1.8" opacity="${1-(i%4)*.2}"/><circle r="${5+(i%4)*2}" fill="none" stroke="#fff" stroke-width="1" opacity="${.8-(i%4)*.15}"/>`)},
 senryo:{n:'千両の実',r:'R',sh:(x,y,s,i)=>g(x,y,s,i*30,`<path d="M0 0 Q-6 -2 -8 -7 Q-2 -6 0 0" fill="#3f8f5a" ${W}/>${[[2,0],[5,2],[3,4]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="2.4" fill="#e8304a" ${W}/><circle cx="${a-.7}" cy="${b-.7}" r=".7" fill="#fff"/>`).join('')}`)},
 hatsuhi:{n:'初日の光',r:'R',sh:(x,y,s,i)=>g(x,y,s,-30,`<path d="M-11 0 H11" stroke="#fff" stroke-width="4.4" stroke-linecap="round" opacity=".8"/><path d="M-11 0 H11" stroke="${i%2?'#ffcf3d':'#ff9a3a'}" stroke-width="2" stroke-linecap="round"/>`)},
 nami:{n:'宝船の波',r:'R',sh:(x,y,s,i)=>g(x,y,s,0,`${[7,4.6,2.2].map((r,k)=>`<path d="M${-r} 3 A${r} ${r} 0 0 1 ${r} 3" fill="${k%2?'#fff':'#2a4a8a'}" stroke="${k==0?'#fff':'none'}" stroke-width="2.4" paint-order="stroke"/>`).join('')}<path d="M-7 3 A7 7 0 0 1 7 3" fill="none" stroke="#ffcf3d" stroke-width=".9"/>`)},
};


let seed = 701;
for (const [k, t] of Object.entries(T)) {
  SH['ny_' + k] = (x, y, s, r, o, i) => `<g opacity="${o}">${t.sh(x, y, s, i)}</g>`;
  const sd = seed += 2, big = t.r === 'R';
  GA.TAIL[k] = () => { const r = rng0(sd); let out = ''; const n = big ? 10 : 11; for (let i = 0; i < n; i++) { const y = (i + r() * .6) / n * 150, x = 70 + (r() - .5) * 64, s = 1.15 * (1.2 - r() * .4); out += SH['ny_' + k](+x.toFixed(1), +y.toFixed(1), s, 0, 1, i); } return flowSVG(out, big ? 3.4 : 3.2); };
}
}
// ---- オーラ（30）：真上から見た形。s が 'conic:…' のときは色の帯が回る ----
{
// オーラ（真上から見た版）。本番と同じ形：220x220、中心(110,110)、光＋まわりを回る飾り
const rng=(s)=>()=>((s=Math.imul(s^s>>>15,2246822507)+0x6d2b79f5|0)>>>0)/4294967296;
const ring=(f,n,rad,seed=1)=>{const r=rng(seed);let o='';for(let i=0;i<n;i++){const a=i/n*Math.PI*2+r()*.3,x=110+Math.cos(a)*rad*(1+(r()-.5)*.2),y=110+Math.sin(a)*rad*.95;o+=f(+x.toFixed(1),+y.toFixed(1),i,a);}return o;};
const ringE=(f,n,rad,off=0)=>{let o='';for(let i=0;i<n;i++){const a=i/n*Math.PI*2+off;o+=f(110+Math.cos(a)*rad,110+Math.sin(a)*rad,i,a);}return o;};
const W='stroke="#fff" stroke-width="1.6" paint-order="stroke"';
const spark=(x,y,s=1,c='#fff')=>`<path d="M${x} ${y-5*s} Q${x+s} ${y-s} ${x+5*s} ${y} Q${x+s} ${y+s} ${x} ${y+5*s} Q${x-s} ${y+s} ${x-5*s} ${y} Q${x-s} ${y-s} ${x} ${y-5*s}Z" fill="${c}"/>`;
const star5=(x,y,r,c)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;d+=(i?'L':'M')+(x+Math.cos(a)*rr).toFixed(1)+' '+(y+Math.sin(a)*rr).toFixed(1);}return `<path d="${d}Z" fill="${c}" ${W}/>`;};
const ume=(x,y,r,c,ce='#ffe066')=>`<g transform="translate(${x},${y})" ${W}>${[0,72,144,216,288].map(a=>`<circle cy="${-r*.6}" r="${r*.52}" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="${r*.28}" fill="${ce}" stroke="none"/></g>`;
const flake=(x,y,s,c='#fff')=>`<g transform="translate(${x},${y}) scale(${s})" stroke="${c}" stroke-width="1.8" stroke-linecap="round">${[0,60,120].map(a=>`<path d="M0 -7 V7 M-2.5 -5 L0 -3 L2.5 -5 M-2.5 5 L0 3 L2.5 5" transform="rotate(${a})" fill="none"/>`).join('')}</g>`;
const needle=(x,y,a,c='#2f7f4a')=>`<g transform="translate(${x},${y}) rotate(${a})" stroke="${c}" stroke-width="2" stroke-linecap="round"><path d="M0 5 L-3 -6 M0 5 L0 -7 M0 5 L3 -6"/></g>`;
const bamboo=(x,y,a)=>`<path transform="translate(${x},${y}) rotate(${a})" d="M0 -9 Q4 0 0 9 Q-4 0 0 -9Z M0 -9 V9" fill="#9ad850" stroke="#4a8a2a" stroke-width="1"/>`;
const cloud=(x,y,s=1,c='#fff',st='#e8b64a')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-14 4 Q-14 -6 -4 -6 Q0 -12 8 -8 Q16 -8 14 2 Q8 6 -14 4Z" fill="${c}" stroke="${st}" stroke-width="1.4"/><path d="M-4 -2 q4 -4 8 0 q-2 3 -5 1" fill="none" stroke="${st}" stroke-width="1.2"/></g>`;
const mini_sun=(x,y,s,c='#ff7a2a')=>`<g transform="translate(${x},${y}) scale(${s})"><circle r="6" fill="${c}" ${W}/>${[...Array(8)].map((_,k)=>`<path d="M0 -8 V-11" stroke="#ffcf3d" stroke-width="2" stroke-linecap="round" transform="rotate(${k*45})"/>`).join('')}</g>`;
const fan=(x,y,a,c)=>`<g transform="translate(${x},${y}) rotate(${a})"><path d="M0 6 L-9 -5 A12 12 0 0 1 9 -5Z" fill="${c}" ${W}/><path d="M0 6 L-4.5 -7 M0 6 L0 -8 M0 6 L4.5 -7" stroke="#fff" stroke-width=".8"/></g>`;
const lantern=(x,y)=>`<g transform="translate(${x},${y})"><circle r="13" fill="#ffd84a" opacity=".35"/><rect x="-6" y="-6" width="12" height="12" rx="1.5" fill="#6a6a6a" stroke="#fff" stroke-width="1.6"/><rect x="-3.4" y="-3.4" width="6.8" height="6.8" fill="#fff6a8"/><path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke="#4a4a4a" stroke-width=".8"/></g>`;
const fuji=(x,y,s)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-11 6 L-3 -5 Q0 -7 3 -5 L11 6Z" fill="#3a6ac8" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M-3 -5 Q0 -7 3 -5 L5 -2 L2 -3 L0 -1 L-2 -3 L-5 -2Z" fill="#fff"/></g>`;
const boat=(x,y,a)=>`<g transform="translate(${x},${y}) rotate(${a}) scale(.75)"><path d="M-14 4 Q0 10 14 3 L11 10 Q0 13 -11 10Z" fill="#e8b64a" stroke="#fff" stroke-width="2"/><path d="M0 -10 V6" stroke="#8a5a2a" stroke-width="2"/><path d="M1.5 -9 Q11 -3 1.5 5Z" fill="#fff" stroke="#c8202e" stroke-width="1.2"/></g>`;
const burst=(x,y,r,c)=>`<g transform="translate(${x},${y})">${[...Array(14)].map((_,k)=>`<g transform="rotate(${k*25.7})"><path d="M0 -${r*.3} V-${r}" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><circle cy="-${r+2}" r="1.4" fill="#fff"/></g>`).join('')}<circle r="2.4" fill="#fff"/></g>`;
const mochi=(x,y)=>`<g transform="translate(${x},${y})"><circle r="5.5" fill="#fff" stroke="#ffb8c8" stroke-width="1.6"/><circle cx="-1.6" cy="-1.6" r="1.6" fill="#ffd8e0"/></g>`;
const inkdrop=(x,y,i)=>`<g transform="translate(${x},${y}) rotate(${i*41})"><circle r="${3+i%3*1.6}" fill="#1a1a24" opacity=".85"/><circle cx="${6+i%2*2}" cy="2" r="1.4" fill="#1a1a24" opacity=".7"/></g>`;
const conf=(x,y,i,cs)=>`<rect x="${x-2.5}" y="${y-3.5}" width="5" height="7" rx="1" fill="${cs[i%cs.length]}" transform="rotate(${i*47} ${x} ${y})"/>`;
const daidai=(x,y)=>`<g transform="translate(${x},${y})"><circle r="5" fill="#ffa53a" ${W}/><path d="M0 -5 l2 -3" stroke="#3f8f3a" stroke-width="2"/></g>`;
const moon=(x,y)=>`<path transform="translate(${x},${y})" d="M0 -7 A7 7 0 1 0 6 3.5 A5.4 5.4 0 1 1 0 -7Z" fill="#ffd84a" ${W}/>`;
const orb=(x,y,c)=>`<g transform="translate(${x},${y})"><circle r="13" fill="${c}" opacity=".3"/><circle r="8" fill="${c}" stroke="#fff" stroke-width="2"/><circle cx="-2.6" cy="-2.6" r="2.4" fill="#fff" opacity=".85"/></g>`;
const R7=['#ff5c7a','#ff9a3a','#ffd84a','#6ad86a','#5ab4ff','#5a6ad8','#a85ad8'];
// s：光の色（本番 auraDiv と同じ。'conic:…' は回る色の帯）
const A={
 kohaku:{n:'紅白',r:'N',s:'rgba(255,80,100,.6)',p:()=>ring((x,y,i)=>`<circle cx="${x}" cy="${y}" r="5" fill="${i%2?'#fff':'#e8304a'}" stroke="${i%2?'#e8304a':'#fff'}" stroke-width="1.6"/>`,10,80,1)},
 kinaka:{n:'金と赤',r:'N',s:'rgba(255,190,60,.65)',p:()=>ring((x,y,i)=>spark(x,y,i%2?.8:1.1,i%2?'#e8304a':'#fff3a8'),10,80,3)},
 matsu:{n:'松の緑',r:'N',s:'rgba(90,190,110,.6)',p:()=>ring((x,y,i)=>needle(x,y,i*53),8,80,5)},
 umebeni:{n:'梅の紅',r:'N',s:'rgba(255,120,160,.6)',p:()=>ring((x,y,i)=>ume(x,y,8,'#ff6a96'),7,80,7)},
 hatsuzora:{n:'初空の青',r:'N',s:'rgba(110,190,255,.6)',p:()=>ring((x,y,i)=>spark(x,y,i%2?.7:1),9,80,9)},
 yukigesho:{n:'雪化粧',r:'N',s:'rgba(225,240,255,.85)',p:()=>ring((x,y,i)=>flake(x,y,i%2?.8:1.05,'#8ac8ff'),8,80,11)},
 sumi:{n:'墨の黒',r:'N',s:'rgba(40,40,55,.55)',p:()=>ring(inkdrop,8,80,13)},
 shu:{n:'朱色',r:'N',s:'rgba(240,90,40,.6)',p:()=>ring((x,y,i)=>spark(x,y,i%2?.7:1,'#ffe0b0'),9,80,15)},
 wakatake:{n:'若竹',r:'N',s:'rgba(160,220,80,.6)',p:()=>ring((x,y,i)=>bamboo(x,y,i*47),8,80,17)},
 momoiro:{n:'餅の桃色',r:'N',s:'rgba(255,190,205,.75)',p:()=>ring(mochi,8,80,19)},
 hinodezora:{n:'初日の出の空',r:'R',s:'conic:rgba(255,130,60,.65),rgba(255,200,120,.6),rgba(110,150,230,.6),rgba(60,80,170,.6),rgba(255,130,60,.65)',p:()=>ring((x,y,i)=>i%3?spark(x,y,.8,'#fff3c0'):mini_sun(x,y,.9),9,80,21)},
 yozora:{n:'年越しの夜空',r:'R',s:'rgba(40,50,140,.7)',p:()=>ring((x,y,i)=>i%3?spark(x,y,.6+i%2*.4):star5(x,y,6,'#ffd84a'),14,80,23)},
 hamon:{n:'鐘の音の波紋',r:'R',s:'rgba(255,215,90,.45)',p:()=>[62,76,90].map((r,i)=>`<circle cx="110" cy="110" r="${r}" fill="none" stroke="#ffcf3d" stroke-width="${3-i*.7}" opacity="${.95-i*.25}"/><circle cx="110" cy="110" r="${r}" fill="none" stroke="#fff" stroke-width="1" opacity="${.8-i*.2}" stroke-dasharray="2 9"/>`).join('')},
 kinbyobu:{n:'金屏風',r:'R',s:'rgba(240,195,80,.7)',p:()=>ringE((x,y,i,a)=>`<rect x="${x-9}" y="${y-4}" width="18" height="8" fill="${i%2?'#f2c860':'#e8b64a'}" stroke="#fff" stroke-width="1.4" transform="rotate(${a*180/Math.PI+90} ${x} ${y})"/>`,12,82)},
 toro:{n:'神社の灯籠',r:'R',s:'rgba(255,175,90,.5)',p:()=>ringE(lantern,6,82,Math.PI/6)},
 zuiun:{n:'瑞雲',r:'R',s:'rgba(255,240,200,.7)',p:()=>ring((x,y)=>cloud(x,y,.9),6,82,27)},
 kinfubuki:{n:'金の紙吹雪',r:'R',s:'rgba(255,215,90,.5)',p:()=>ring((x,y,i)=>conf(x,y,i,['#ffd84a','#fff3a8','#e8304a','#ffd84a']),20,78,29)},
 nanairo:{n:'七色の扇',r:'R',s:'conic:rgba(255,110,110,.55),rgba(255,220,80,.55),rgba(120,220,120,.55),rgba(90,180,255,.55),rgba(190,140,255,.55),rgba(255,110,110,.55)',p:()=>ringE((x,y,i,a)=>fan(x,y,a*180/Math.PI+90,R7[i]),7,82)},
 bairin:{n:'梅林',r:'R',s:'rgba(255,170,200,.6)',p:()=>ring((x,y,i)=>ume(x,y,i%2?6:9,i%3?'#ff6a96':'#fff'),12,80,31)+`<circle cx="110" cy="110" r="94" fill="none" stroke="#7a4a2a" stroke-width="2" stroke-dasharray="18 22" opacity=".6"/>`},
 matsukaze:{n:'松風',r:'R',s:'rgba(140,215,170,.5)',p:()=>[0,120,240].map(r=>`<path d="M110 30 A80 80 0 0 1 180 70" transform="rotate(${r} 110 110)" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')+ring((x,y,i,a)=>needle(x,y,a*180/Math.PI+90+i*20),10,84,33)},
 setsugekka:{n:'雪月花',r:'R',s:'rgba(220,230,255,.7)',p:()=>ringE((x,y,i)=>[flake(x,y,1,'#8ac8ff'),moon(x,y),ume(x,y,8,'#ffb0cc')][i%3],9,82)},
 kagamihikari:{n:'鏡餅の白い光',r:'R',s:'rgba(255,255,255,.95)',p:()=>`<circle cx="110" cy="110" r="70" fill="none" stroke="#fff" stroke-width="4"/>`+ringE((x,y,i)=>i%2?daidai(x,y):spark(x,y,1,'#fff3c0'),8,86)},
 ohinode:{n:'大きな初日の出',r:'SR',s:'rgba(255,150,60,.7)',p:()=>[...Array(16)].map((_,k)=>`<path d="M110 ${110-52} L${110-6} ${110-102} L${110+6} ${110-102}Z" fill="${k%2?'#ffcf3d':'#ff7a2a'}" stroke="#fff" stroke-width="1.4" transform="rotate(${k*22.5} 110 110)"/>`).join('')},
 kinnami:{n:'宝船の金の波',r:'SR',s:'rgba(255,205,90,.6)',p:()=>ringE((x,y,i,a)=>`<g transform="translate(${x},${y}) rotate(${a*180/Math.PI+90})">${[9,6,3].map((r,k)=>`<path d="M${-r} 3 A${r} ${r} 0 0 1 ${r} 3" fill="${k%2?'#2a4a8a':'#ffd84a'}" stroke="#fff" stroke-width="1"/>`).join('')}</g>`,18,92)+ringE((x,y,i,a)=>boat(x,y,a*180/Math.PI+90),3,72,.4)},
 ryujin:{n:'龍神の雲',r:'SR',s:'rgba(120,160,230,.5)',p:()=>{const d='M110 24 A86 86 0 1 1 30 140';return `<path d="${d}" stroke="#fff" stroke-width="15" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#4a7ad0" stroke-width="10" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#ffd84a" stroke-width="2" fill="none" stroke-dasharray="4 5"/><g transform="translate(110,24) rotate(-90)"><ellipse rx="10" ry="8" fill="#4a7ad0" stroke="#fff" stroke-width="2"/><circle cx="4" cy="-3" r="1.8" fill="#ffd84a"/><circle cx="4" cy="3" r="1.8" fill="#ffd84a"/><path d="M-4 -7 l-7 -6 M-4 7 l-7 6" stroke="#ffd84a" stroke-width="2" stroke-linecap="round"/><circle cx="16" r="5" fill="#fff6c0" stroke="#ffcf3d" stroke-width="1.6"/></g>`+ring((x,y)=>cloud(x,y,.7,'#fff','#8ab0e8'),5,66,41)}},
 shichifuku:{n:'七福神の光の輪',r:'SR',s:'rgba(255,225,120,.5)',p:()=>`<circle cx="110" cy="110" r="82" fill="none" stroke="#ffd84a" stroke-width="2.4" opacity=".8"/>`+ringE((x,y,i)=>orb(x,y,R7[i]),7,82)},
 fujihinode:{n:'富士と初日',r:'SR',s:'conic:rgba(255,150,70,.6),rgba(255,210,140,.55),rgba(140,180,240,.55),rgba(255,150,70,.6)',p:()=>ringE((x,y,i,a)=>i%2?mini_sun(x,y,1.1):fuji(x,y,1.3),8,84)},
 iwato:{n:'天岩戸の光',r:'SR',s:'rgba(255,245,190,.95)',p:()=>[...Array(20)].map((_,k)=>`<path d="M110 110 L${110-3} ${110-104} L${110+3} ${110-104}Z" fill="#fff6c0" opacity="${k%2?.6:.95}" transform="rotate(${k*18} 110 110)"/>`).join('')+ringE((x,y)=>spark(x,y,1.4,'#fff'),6,70)},
 ohanabi:{n:'年越しの大花火',r:'SR',s:'rgba(40,40,120,.55)',p:()=>ringE((x,y,i)=>burst(x,y,i%2?12:16,['#ffcf3d','#ff5c7a','#6ac0ff','#6ad86a','#ff9a3a'][i%5]),7,84)},
 houou:{n:'鳳凰',r:'SR',s:'rgba(255,140,70,.55)',p:()=>`<g transform="translate(110,110)"><path d="M0 -40 C -30 -60, -80 -60, -102 -30 C -80 -30, -66 -20, -52 -10 C -76 -6, -90 6, -96 20 C -66 10, -40 4, -22 0 Z" fill="#ff5a2a" stroke="#fff" stroke-width="2.4"/><path d="M0 -40 C 30 -60, 80 -60, 102 -30 C 80 -30, 66 -20, 52 -10 C 76 -6, 90 6, 96 20 C 66 10, 40 4, 22 0 Z" fill="#ff5a2a" stroke="#fff" stroke-width="2.4"/><path d="M-6 -42 C -36 -56,-70 -54,-90 -34 M6 -42 C 36 -56,70 -54,90 -34" stroke="#ffd84a" stroke-width="2.4" fill="none"/>${[-24,-10,0,10,24].map(a=>`<path d="M0 30 Q${a*1.4} 64 ${a*2.2} 98" stroke="${a?'#ff9a3a':'#ffd84a'}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${a*2.2}" cy="98" r="4" fill="#ffd84a" stroke="#fff" stroke-width="1.4"/>`).join('')}<path d="M0 -40 L-6 -60 L0 -54 L6 -60Z" fill="#ffd84a" stroke="#fff" stroke-width="1.6"/></g>`},
};


const conic = {};
for (const [k, a] of Object.entries(A)) { if (a.s.startsWith('conic:')) conic[k] = a.s.slice(6); GA.AURA[k] = { n: a.n, s: a.s.startsWith('conic:') ? 'rgba(255,255,255,.5)' : a.s, p: a.p }; }
const auraDiv0 = GA.auraDiv;
GA.auraDiv = (k) => {
  if (!conic[k]) return auraDiv0(k);
  const bg = `background:conic-gradient(from 0deg,${conic[k]});-webkit-mask:radial-gradient(circle, #000 35%, transparent 70%);mask:radial-gradient(circle, #000 35%, transparent 70%)`;
  return `<div class="aura" style="${bg}"></div><svg class="aurap" width="220" height="220" viewBox="0 0 220 220">${GA.AURA[k].p()}</svg>`;
};
}
// ---- 名札の枠（30）：CSS の札＋左右の角の小さな飾り（l / r） ----
{
// 名札の枠（本番と同じ CSS の札＋左右の角に小さな飾り。飾りは viewBox -10 -10 20 20）
const W='stroke="#fff" stroke-width="2" paint-order="stroke" stroke-linejoin="round"';
const TS=(c)=>`text-shadow:0 0 3px ${c},0 0 3px ${c},0 0 4px ${c}`;
const D={
 pine:`<g ${W}><path d="M0 7 L-6 -4 M0 7 L0 -7 M0 7 L6 -4" stroke="#2f7f4a" stroke-width="2.4" stroke-linecap="round" fill="none"/></g><path d="M0 7 L-6 -4 M0 7 L0 -7 M0 7 L6 -4" stroke="#3f8f5a" stroke-width="2" stroke-linecap="round" fill="none"/>`,
 ume:(c='#ff6a96')=>`<g ${W}>${[0,72,144,216,288].map(a=>`<circle cy="-4" r="3.6" fill="${c}" transform="rotate(${a})"/>`).join('')}</g>${[0,72,144,216,288].map(a=>`<circle cy="-4" r="3.6" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="2" fill="#ffe066"/>`,
 umebachi:`<g fill="#e85a8a" stroke="#fff" stroke-width="1.4" paint-order="stroke">${[0,72,144,216,288].map(a=>`<circle cy="-4.6" r="2.6" transform="rotate(${a})"/>`).join('')}<circle r="2"/></g>`,
 tsuru:`<circle r="8.6" fill="#fff" stroke="#d6334a" stroke-width="1.6"/><path d="M0 3 Q-6 -6 -7.6 0 Q-4 -.6 -3 3 Q3 4.6 7.6 0 Q6 -6 0 3Z" fill="#fff" stroke="#1a1a1a" stroke-width="1"/><circle cy="-4.6" r="1.8" fill="#d6334a"/>`,
 stamp:`<rect x="-6" y="-7" width="12" height="14" rx="1" fill="#fff" stroke="#d6334a" stroke-width="1.6"/><path d="M-3 -3 h6 M-3 0 h6 M-3 3 h6" stroke="#d6334a" stroke-width="1.2"/>`,
 seal:`<circle r="7.6" fill="#fff" stroke="#e8304a" stroke-width="2"/><circle r="5" fill="none" stroke="#e8304a" stroke-width=".9"/><rect x="-2.2" y="-2.2" width="4.4" height="4.4" fill="#e8304a"/>`,
 mizuhiki:`<path d="M-7 0 C -7 -6, 0 -6, 0 0 C 0 6, 7 6, 7 0 C 7 -6, 0 -6, 0 0 C 0 6, -7 6, -7 0Z" fill="none" stroke="#fff" stroke-width="4"/><path d="M-7 0 C -7 -6, 0 -6, 0 0 C 0 6, 7 6, 7 0 C 7 -6, 0 -6, 0 0 C 0 6, -7 6, -7 0Z" fill="none" stroke="#f2c230" stroke-width="2.2"/>`,
 awaji:`<path d="M-7 0 C -7 -6, 0 -6, 0 0 C 0 6, 7 6, 7 0 C 7 -6, 0 -6, 0 0 C 0 6, -7 6, -7 0Z" fill="none" stroke="#fff" stroke-width="5"/><path d="M-7 0 C -7 -6, 0 -6, 0 0 C 0 6, 7 6, 7 0 C 7 -6, 0 -6, 0 0 C 0 6, -7 6, -7 0Z" fill="none" stroke="#e8b64a" stroke-width="2.4"/><path d="M-7 0 C -7 -6, 0 -6, 0 0 C 0 6, 7 6, 7 0" fill="none" stroke="#b8bcc8" stroke-width="1.2"/>`,
 kotobuki:`<circle r="8.6" fill="#e8b64a" stroke="#fff" stroke-width="1.8"/><text y="4.4" font-size="12" font-weight="900" fill="#c8202e" text-anchor="middle" font-family="serif">寿</text>`,
 daikichi:`<rect x="-6.4" y="-9" width="12.8" height="18" rx="1.4" fill="#d6334a" stroke="#fff" stroke-width="1.6"/><text y="-1" font-size="7" font-weight="900" fill="#fff" text-anchor="middle" font-family="serif">大</text><text y="6.6" font-size="7" font-weight="900" fill="#fff" text-anchor="middle" font-family="serif">吉</text>`,
 hane:`<g ${W}><path d="M0 2 L-5 -8 L-1 -7Z" fill="#e8304a"/><path d="M0 2 L0 -9 L2 -7Z" fill="#ffd84a"/><path d="M0 2 L5 -8 L1 -6Z" fill="#3fa85a"/></g><circle cy="4" r="3.6" fill="#1a1a1a" stroke="#fff" stroke-width="1.6"/>`,
 fuji:`<path d="M-9 6 L-3 -4 Q0 -6 3 -4 L9 6Z" fill="#3a6ac8" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M-3 -4 Q0 -6 3 -4 L4.6 -1 L2 -2 L0 0 L-2 -2 L-4.6 -1Z" fill="#fff"/>`,
 cloud:`<path d="M-9 3 Q-9 -4 -3 -4 Q0 -8 5 -5 Q10 -5 9 2 Q5 5 -9 3Z" fill="#fff" stroke="#8ab0e8" stroke-width="1.4"/>`,
 boat:`<g transform="scale(.6)"><path d="M-14 4 Q0 10 14 3 L11 10 Q0 13 -11 10Z" fill="#e8b64a" stroke="#fff" stroke-width="2.4"/><path d="M0 -12 V6" stroke="#fff" stroke-width="2.6"/><path d="M1.5 -11 Q12 -3 1.5 5Z" fill="#fff" stroke="#c8202e" stroke-width="1.4"/></g>`,
 shishi:`<circle r="8.4" fill="#d6334a" stroke="#fff" stroke-width="1.8"/><circle cx="-3" cy="-1.6" r="2" fill="#ffe066"/><circle cx="3" cy="-1.6" r="2" fill="#ffe066"/><path d="M-4 3.6 q4 2.6 8 0" stroke="#fff" stroke-width="1.6" fill="none"/>`,
 noshi:`<g transform="rotate(20)"><path d="M-5 -8 L5 -8 L6 6 L0 9 L-6 6Z" fill="#d6334a" stroke="#fff" stroke-width="1.6"/><path d="M-2.6 -6 L2.6 -6 L3.2 4 L0 6 L-3.2 4Z" fill="#fff"/><path d="M-.8 -4 h1.6 v8 h-1.6z" fill="#ffd84a"/></g>`,
 masu:`<path d="M-8 -4 L0 -8 L8 -4 L8 4 L0 8 L-8 4Z" fill="#e8c890" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M-8 -4 L0 0 L8 -4 M0 0 V8" stroke="#a8784a" stroke-width="1.2" fill="none"/>`,
 kagami:`<path d="M-8 5 L8 5 L6.6 8 L-6.6 8Z" fill="#e8304a" stroke="#fff" stroke-width="1.2"/><ellipse cy="2" rx="8" ry="3.6" fill="#fffaf0" stroke="#d8c8b0" stroke-width="1.2"/><ellipse cy="-2.4" rx="5.6" ry="2.8" fill="#fffaf0" stroke="#d8c8b0" stroke-width="1.2"/><circle cy="-6.6" r="2.6" fill="#ffa53a" stroke="#fff" stroke-width="1"/>`,
 shide:`<path d="M-2 -9 h4 l-2 4 l4 4 l-2 4 l4 4" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/><path d="M-2 -9 h4 l-2 4 l4 4 l-2 4 l4 4" stroke="#b8c4d6" stroke-width="1.4" fill="none" stroke-linejoin="round"/>`,
 orbs:`${[[-5,-3,'#ff5c7a'],[0,-6,'#ffd84a'],[5,-3,'#5ab4ff'],[-3,3,'#6ad86a'],[3,3,'#a85ad8']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="2.8" fill="${c}" stroke="#fff" stroke-width="1.2"/>`).join('')}`,
 hitsuji:`${[[-4,0],[0,-3],[4,0],[-2.6,3.6],[2.6,3.6]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="3.6" fill="#fff" stroke="#d8c8b0" stroke-width="1"/>`).join('')}<path d="M-6 -3 q-4 -2 -3 -6 q3 -1 4 2 M6 -3 q4 -2 3 -6 q-3 -1 -4 2" stroke="#c8a070" stroke-width="1.8" fill="none"/><circle cx="-1.6" cy="0" r=".8" fill="#1a1a1a"/><circle cx="1.6" cy="0" r=".8" fill="#1a1a1a"/>`,
 sun:`<circle r="8.4" fill="#ffcf3d" opacity=".5"/><circle r="6" fill="#ff5a2a" stroke="#fff" stroke-width="1.6"/>`,
 brush:`<circle r="6.4" fill="#d6334a" stroke="#fff" stroke-width="1.6"/><text y="3" font-size="8" font-weight="900" fill="#fff" text-anchor="middle" font-family="serif">福</text>`,
 pochiknot:`<path d="M-6 0 q-5 -5 -3 -7 q4 2 3 7z M6 0 q5 -5 3 -7 q-4 2 -3 7z" fill="#ffcf3d" stroke="#fff" stroke-width="1.4"/><circle r="2.4" fill="#ffcf3d" stroke="#fff" stroke-width="1.2"/>`,
 temari:`<circle r="7.6" fill="#e8304a" stroke="#fff" stroke-width="1.8"/><path d="M-7 0 H7 M0 -7 V7 M-5 -5 L5 5 M5 -5 L-5 5" stroke="#ffd84a" stroke-width="1.2"/>`,
};
const F={
 shochikubai:{n:'松竹梅',r:'N',css:'background:linear-gradient(180deg,#4f9f6a,#2f7a4a);border:3px solid #e8b64a;color:#fff;'+TS('#1a4a2a'),dl:D.pine,dr:D.ume()},
 kohakumaku:{n:'紅白幕',r:'N',css:'background:linear-gradient(#fff,#fff) 50% 50%/calc(100% - 12px) calc(100% - 10px) no-repeat,repeating-linear-gradient(90deg,#d6334a 0 12px,#fff 12px 24px);border:3px solid #8a1a2a;color:#a8282e;'+TS('#fff')},
 akaichimatsu:{n:'赤の市松',r:'N',css:'background:linear-gradient(#fff,#fff) 50% 50%/calc(100% - 12px) calc(100% - 10px) no-repeat,repeating-conic-gradient(#d6334a 0 25%,#fff 0 50%) 0 0/14px 14px;border:3px solid #8a1a2a;color:#a8282e;'+TS('#fff')},
 seigaiha:{n:'青海波',r:'N',css:'background:linear-gradient(#1f3a75,#1f3a75) 50% 50%/calc(100% - 12px) calc(100% - 10px) no-repeat,radial-gradient(circle at 50% 100%,#2a4a8a 0 2.5px,#9ac8f0 2.5px 4.5px,#2a4a8a 4.5px 6.5px,#9ac8f0 6.5px 8.5px,#2a4a8a 8.5px 10px,transparent 10px) 0 0/20px 10px,radial-gradient(circle at 50% 100%,#2a4a8a 0 2.5px,#9ac8f0 2.5px 4.5px,#2a4a8a 4.5px 6.5px,#9ac8f0 6.5px 8.5px,#2a4a8a 8.5px 10px,transparent 10px) 10px 5px/20px 10px,#2a4a8a;border:3px solid #fff;box-shadow:0 0 0 2px #1a2a5a;color:#fff;'+TS('#0a1a40')},
 shippo:{n:'七宝',r:'N',css:'background:linear-gradient(#fff6e0,#fff6e0) 50% 50%/calc(100% - 12px) calc(100% - 10px) no-repeat,radial-gradient(circle,transparent 5.4px,#e8b64a 5.4px 7px,transparent 7px) 0 0/14px 14px,radial-gradient(circle,transparent 5.4px,#e8607a 5.4px 7px,transparent 7px) 7px 7px/14px 14px,#fff6e0;border:3px solid #a8782a;color:#8a1a2a;'+TS('#fff')},
 kikko:{n:'亀甲',r:'N',css:'background:linear-gradient(#2f7a4a,#2f7a4a) 50% 50%/calc(100% - 12px) calc(100% - 10px) no-repeat,repeating-linear-gradient(60deg,transparent 0 9px,#e8b64a 9px 10.6px),repeating-linear-gradient(-60deg,transparent 0 9px,#e8b64a 9px 10.6px),repeating-linear-gradient(0deg,transparent 0 9px,#e8b64a 9px 10.6px),#3f8f5a;border:3px solid #1f5a3a;color:#fff;'+TS('#0a3a1a')},
 tsurumaru:{n:'鶴丸',r:'N',css:'background:#fff;border:3px solid #d6334a;color:#a8282e;'+TS('#fff'),dr:D.tsuru},
 umebachi:{n:'梅鉢',r:'N',css:'background:linear-gradient(#fff0f5,#fff0f5) 50% 50%/calc(100% - 12px) calc(100% - 10px) no-repeat,radial-gradient(#ff9ab8 1.6px,transparent 2.2px) 0 0/12px 12px,#ffe0ea;border:3px solid #e85a8a;color:#b0305a;'+TS('#fff'),dl:D.umebachi,dr:D.umebachi},
 kinbuchi:{n:'金の縁',r:'N',css:'background:#fffaf0;border:4px solid #e8b64a;box-shadow:0 0 0 2px #a8782a,inset 0 0 0 1px #fff3b0;color:#7a5200;'+TS('#fff')},
 hanshi:{n:'書き初めの半紙',r:'N',css:'background:#fffdf6;border:3px solid #1a1a1a;box-shadow:inset 0 0 0 2px #fff,inset 0 0 0 3px rgba(26,26,26,.35);color:#1a1a1a;'+TS('#fff'),dr:D.brush},
 pochi:{n:'ぽち袋',r:'N',css:'background:linear-gradient(180deg,#e8405a,#c8202e);border:3px solid #ffcf3d;box-shadow:0 0 0 2px #8a1a2a;color:#fff;'+TS('#6a0a1a'),dr:D.pochiknot},
 hagaki:{n:'年賀はがき',r:'N',css:'background:#fffdf6;border:2px solid #c8b8a0;box-shadow:0 0 0 2px #fff;color:#3a2a2a;'+TS('#fff'),dl:D.stamp},
 washi:{n:'和紙',r:'N',css:'background:radial-gradient(ellipse 3px 1px,#d0bc90 60%,transparent) 0 0/9px 7px,radial-gradient(ellipse 1px 3px,#d8c8a0 60%,transparent) 4px 3px/11px 9px,#f6eedc;border:3px solid #b8a07a;color:#5a4020;'+TS('#fff')},
 chiyogami:{n:'千代紙',r:'N',css:'background:linear-gradient(#fff4f7,#fff4f7) 50% 50%/calc(100% - 12px) calc(100% - 10px) no-repeat,radial-gradient(#e8304a 2.6px,transparent 3.2px) 0 0/16px 16px,radial-gradient(#3f8f5a 1.8px,transparent 2.4px) 8px 8px/16px 16px,radial-gradient(#fff 1.4px,transparent 2px) 8px 0/16px 16px,#ffd0dc;border:3px solid #c8304a;color:#8a1a2a;'+TS('#fff'),dl:D.temari,dr:D.ume('#fff')},
 kotobuki:{n:'寿',r:'N',css:'background:linear-gradient(180deg,#e8405a,#c8202e);border:3px solid #e8b64a;color:#fff;'+TS('#6a0a1a'),dl:D.kotobuki},
 kinbyobu:{n:'金屏風',r:'R',css:'background:repeating-linear-gradient(90deg,#f6d070 0 15px,#c8962a 15px 16px,#e8b64a 16px 31px,#c8962a 31px 32px);border:3px solid #fff3b0;box-shadow:0 0 0 2px #a8782a,0 0 10px rgba(246,201,69,.7);color:#4a2a00;'+TS('#fff6d0'),dr:D.pine},
 awaji:{n:'金銀のあわじ結び',r:'R',css:'background:linear-gradient(180deg,#fff 0 38%,#e8b64a 38% 46%,#fff 46% 54%,#b8bcc8 54% 62%,#fff 62%);border:3px solid #e8b64a;box-shadow:0 0 0 2px #b8bcc8;color:#7a5200;'+TS('#fff'),dr:D.awaji},
 goshuin:{n:'御朱印',r:'R',css:'background:#f6eedc;border:3px double #8a6a4a;color:#1a1a1a;font-family:serif;'+TS('#fff'),dr:D.seal},
 daikichi:{n:'おみくじ大吉',r:'R',css:'background:linear-gradient(90deg,#d6334a 0 6px,#fff 6px);border:3px solid #d6334a;color:#a8282e;'+TS('#fff'),dl:D.daikichi},
 hagoita:{n:'羽子板',r:'R',css:'background:linear-gradient(180deg,#2e2e40,#14141e);border:3px solid #e8b64a;box-shadow:0 0 0 2px #d6334a;color:#ffe9a0;'+TS('#000'),dr:D.hane},
 fujisan:{n:'富士山',r:'R',css:'background:linear-gradient(180deg,#e4f2ff,#9ac8f0);border:3px solid #2a4a8a;box-shadow:0 0 0 2px #fff;color:#1a2a5a;'+TS('#fff'),dl:D.cloud,dr:D.fuji},
 takarabune:{n:'宝船',r:'R',css:'background:radial-gradient(circle at 50% 100%,#9ac8f0 0 4px,transparent 4.6px) 0 100%/12px 8px repeat-x,linear-gradient(180deg,#2a4a8a,#1a2a5a);border:3px solid #e8b64a;color:#ffe9a0;'+TS('#0a1030'),dr:D.boat},
 karakusa:{n:'獅子舞の唐草',r:'R',css:'background:linear-gradient(#2f7f4a,#2f7f4a) 50% 50%/calc(100% - 12px) calc(100% - 10px) no-repeat,radial-gradient(circle,transparent 3px,#fff 3px 4.4px,transparent 4.4px) 0 0/15px 15px,radial-gradient(circle,#fff 1.2px,transparent 1.8px) 7.5px 7.5px/15px 15px,#2f7f4a;border:3px solid #fff;box-shadow:0 0 0 2px #1f5a3a;color:#fff;'+TS('#0a3a1a'),dl:D.shishi},
 noshi:{n:'熨斗（のし）',r:'R',css:'background:#fff;border:3px solid #d6334a;box-shadow:0 0 0 2px #fff,0 0 0 4px #d6334a;color:#a8282e;'+TS('#fff'),dr:D.noshi},
 masu:{n:'檜の升',r:'R',css:'background:repeating-linear-gradient(90deg,#f0d4a0 0 5px,#e2c088 5px 7px,#ecca94 7px 11px);border:3px solid #a8784a;box-shadow:inset 0 0 0 2px #fff4dc;color:#5a3a1a;'+TS('#fff'),dr:D.masu},
 kagami:{n:'鏡餅',r:'R',css:'background:#fffdf6;border:3px solid #d8c8b0;box-shadow:0 0 0 2px #e8304a;color:#5a4020;'+TS('#fff'),dl:D.kagami,dr:D.kagami},
 shimenawa:{n:'しめ縄',r:'R',css:'background:#fff;border:3px solid #fff;box-shadow:0 0 0 2px #c8a050,inset 0 5px 0 #e8c878;color:#5a4020;'+TS('#fff'),dl:D.shide,dr:D.shide},
 shichifuku:{n:'七福神',r:'R',css:'background:linear-gradient(180deg,#f6d070,#e0a840);border:3px solid #fff;box-shadow:0 0 0 2px #ff5c7a,0 0 0 4px #ffd84a,0 0 0 6px #5ab4ff,0 0 0 8px #a85ad8;color:#4a2a00;'+TS('#fff6d0'),dl:D.orbs,dr:D.orbs},
 hitsuji:{n:'未年の年賀状',r:'R',css:'background:#fffdf6;border:3px solid #d6334a;color:#a8282e;'+TS('#fff'),dl:D.hitsuji},
 hinode:{n:'初日の出',r:'R',css:'background:linear-gradient(0deg,#ff8a3a,#e0607a 45%,#2a3a8a);border:3px solid #ffcf3d;color:#fff;'+TS('#1a1a4a'),dr:D.sun},
};


for (const [k, f] of Object.entries(F)) GA.FRAME[k] = { n: f.n, css: f.css, deco: 'ny', l: f.dl || '', r: f.dr || '' };
const label0 = GA.label;
GA.label = (k, text = 'こよみ') => {
  const f = GA.FRAME[k];
  if (!f || f.deco !== 'ny') return label0(k, text);
  const d = (side, s) => (s ? `<svg class="deco ${side}" width="18" height="18" viewBox="-10 -10 20 20">${s}</svg>` : '');
  return `<div class="lbl" style="${f.css}">${d('l', f.l)}${d('r', f.r)}${text}</div>`;
};
}
})();

// ==== 2026-12-26：お正月限定のURレア2種（元日 2027-01-01 から出る。一覧は gacha.js、初登場の日は gacha.js の DEBUT） ====
(function () {
'use strict';
const GA = window.GACHA_ART; if (!GA) return;
const SH = GA.SH;
const O = 'stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"';
const both = (s) => `<g ${O}>${s}</g>${s}`;
const spark = (x, y, s = 1, c = '#fff', o = 1) => `<path opacity="${o}" d="M${x} ${y - 5 * s} Q${x + s} ${y - s} ${x + 5 * s} ${y} Q${x + s} ${y + s} ${x} ${y + 5 * s} Q${x - s} ${y + s} ${x - 5 * s} ${y} Q${x - s} ${y - s} ${x} ${y - 5 * s}Z" fill="${c}"/>`;
const rng = (seed) => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
const flowSVG = (inner, dur = 2.8) => `<div class="tflow" style="--fd:${dur}s"><svg width="140" height="450" viewBox="0 -150 140 450">${[-150, 0, 150].map((o) => `<g transform="translate(0,${o})">${inner}</g>`).join('')}</svg></div>`;
const pts = (shape, n, seed = 3, spread = 30, sz = 1) => { const r = rng(seed); let out = ''; for (let i = 0; i < n; i++) { const y = (i + r() * .6) / n * 150, x = 70 + (r() - .5) * (spread + 30), s = sz * (1.2 - r() * .4); out += SH[shape](+x.toFixed(1), +y.toFixed(1), s, Math.round(r() * 360), 1, i); } return out; };
const orbit = (n, r, f) => [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return f(110 + Math.cos(a) * r, 110 + Math.sin(a) * r * .95, i); }).join('');
const GOLD = '#f2c230', DGOLD = '#b8860b', RED = '#d8283a';

// ---- 粒の形（名前がぶつからないように ur_ を付ける） ----
Object.assign(SH, {
  ur_koban: (x, y, s, r, o, i) => `<g transform="translate(${x},${y}) rotate(${(r % 40) - 20}) scale(${s})" opacity="${o}"><ellipse rx="5.4" ry="8" fill="${GOLD}" stroke="#fff" stroke-width="2.2" paint-order="stroke"/><ellipse rx="5.4" ry="8" fill="none" stroke="${DGOLD}" stroke-width="1"/><path d="M-3 -4 H3 M-3 -1.4 H3 M-3 1.2 H3 M-3 3.8 H3" stroke="${DGOLD}" stroke-width=".7"/>${i % 2 ? spark(5, -7, .45) : ''}</g>`,
  ur_kumo: (x, y, s, r, o, i) => `<g transform="translate(${x},${y}) scale(${s * (i % 2 ? -1 : 1)},${s})" opacity="${o}">${both(`<path d="M-14 4 Q-16 -3 -9 -3 Q-8 -9 -1 -8 Q3 -12 8 -7 Q15 -7 14 0 Q16 4 11 5 Z" fill="#fff4c8" stroke="${DGOLD}" stroke-width="1"/>`)}<path d="M-8 1 Q-2 -2 4 1 Q8 3 11 1" stroke="${GOLD}" stroke-width="1.2" fill="none"/></g>`,
  // 七福神の光の玉（7色）
  ur_fuku: (x, y, s, r, o, i) => { const c = ['#ff5a6a', '#ffa53a', '#ffe14d', '#6ad07a', '#4ab4ff', '#7a7aff', '#c87aff'][i % 7]; return `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><circle r="8" fill="${c}" opacity=".35"/><circle r="5.2" fill="${c}" stroke="#fff" stroke-width="1.8"/><circle cx="-1.6" cy="-1.8" r="1.6" fill="#fff" opacity=".85"/></g>`; },
  // 初日の光の筋
  ur_hikari: (x, y, s, r, o, i) => `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}"><path d="M0 -14 L2.2 0 L0 14 L-2.2 0Z" fill="${i % 2 ? '#ffe9a0' : '#ffb04a'}" stroke="#fff" stroke-width="1" paint-order="stroke"/>${spark(0, 0, .6, '#fff')}</g>`,
});

// ---- オーラ（URの下に敷く光。ガチャの一覧には出ない） ----
const waves = (c, n = 3) => [...Array(n)].map((_, k) => `<ellipse cx="110" cy="110" rx="${58 + k * 16}" ry="${54 + k * 15}" fill="none" stroke="${c}" stroke-width="${2.6 - k * .6}" opacity="${.8 - k * .22}"/>`).join('');
const sunrise = () => `<g opacity=".95">${[...Array(13)].map((_, k) => { const a = (-180 + k * 15) * Math.PI / 180; return `<path d="M110 150 L${(110 + Math.cos(a - .05) * 100).toFixed(1)} ${(150 + Math.sin(a - .05) * 100).toFixed(1)} L${(110 + Math.cos(a + .05) * 100).toFixed(1)} ${(150 + Math.sin(a + .05) * 100).toFixed(1)}Z" fill="#ffd27a" opacity=".45"/>`; }).join('')}<path d="M62 150 A48 48 0 0 1 158 150Z" fill="#ff7a3a" opacity=".55"/><path d="M76 150 A34 34 0 0 1 144 150Z" fill="#ff5a2a" opacity=".75"/></g>`;
Object.assign(GA.AURA, {
  ur_takara: { n: '宝船の金の海', s: 'rgba(255,196,70,.8)', p: () => waves('#f2c230', 3) + waves('#fff3c0', 2) + spark(110, 26, 1.2, '#fff') + spark(40, 120, .8, '#ffe9a0') + spark(182, 104, .9, '#fff') },
  ur_hinode: { n: '初日の出', s: 'rgba(255,140,60,.8)', p: () => sunrise() + SH.ur_kumo(46, 96, 1.2, 0, 1, 0) + SH.ur_kumo(176, 88, 1.1, 0, 1, 1) + SH.ur_kumo(160, 168, .9, 0, 1, 0) + SH.ur_kumo(58, 172, .85, 0, 1, 1) + spark(110, 40, 1.2, '#fff') + spark(70, 56, .7, '#ffe9a0') + spark(152, 52, .8, '#fff') },
});

// ---- UR①：七福神の宝船（村紗水蜜）。屋根に大きな宝船、まわりを小判と七福神の光がめぐる、しっぽは波と小判 ----
const ship = () => `<svg class="roof" width="96" height="76" viewBox="0 0 92 72" style="left:-6px;top:-34px">
${both(`<path d="M44 4 V50" stroke="#6a3a1a" stroke-width="3"/>`)}
${both(`<path d="M20 8 H68 Q73 27 68 44 H20 Q15 27 20 8Z" fill="#fff8e8" stroke="#c8202e" stroke-width="1.4"/>`)}
<path d="M20 16 H68 M20 37 H68" stroke="#e8c060" stroke-width="2"/>
<circle cx="44" cy="26.5" r="9" fill="${RED}" stroke="${GOLD}" stroke-width="1.6"/><text x="44" y="31" font-size="12" font-weight="900" fill="#fff3b0" text-anchor="middle" font-family="serif">宝</text>
${both(`<path d="M4 46 H88 L80 62 Q46 71 12 62Z" fill="#c8202e" stroke="#7a1010" stroke-width="1.4"/>`)}
<path d="M8 52 H84" stroke="${GOLD}" stroke-width="2.4"/><path d="M13 58 H79" stroke="#7a1010" stroke-width="1" opacity=".6"/>
${both(`<path d="M82 46 Q93 37 90 28 Q86 35 79 40Z" fill="${GOLD}" stroke="${DGOLD}" stroke-width="1"/>`)}
${both(`<path d="M10 46 Q2 40 4 32 Q8 38 13 41Z" fill="${GOLD}" stroke="${DGOLD}" stroke-width="1"/>`)}
${SH.ur_koban(26, 44, .7, 10, 1, 0)}${SH.ur_koban(62, 44, .7, -10, 1, 1)}${SH.ur_koban(44, 43, .62, 0, 1, 2)}
${spark(12, 14, .8, '#ffe9a0')}${spark(78, 8, .7, '#fff')}${spark(86, 22, .5, '#fff')}</svg>`;
const wave = (y, c, w) => `<path d="M30 ${y} q10 -10 20 0 q10 10 20 0 q10 -10 20 0 q10 10 20 0" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
GA.UR.takarabune7 = {
  aura: 'ur_takara',
  roof: ship,
  under: () => `<svg class="aurap orb" width="220" height="220" viewBox="0 0 220 220" style="z-index:4">${orbit(7, 86, (x, y, i) => SH.ur_koban(x, y, 1.05, i * 30, 1, i))}${orbit(7, 62, (x, y, i) => SH.ur_fuku(x, y, .9, 0, 1, (i + 3) % 7))}</svg>`,
  tail: () => flowSVG([0, 50, 100].map((y) => `<g transform="translate(0,${y})">${wave(10, '#fff', 6)}${wave(10, '#3a8ad0', 3)}${wave(32, '#fff', 5)}${wave(32, '#6ab4e0', 2.4)}</g>`).join('') + pts('ur_koban', 8, 731, 40, .9), 2.6),
};

// ---- UR②：初日の出と龍神。屋根に燃える宝珠、そのまわりを龍がうねりながら追いかける、しっぽは初日の光と金の雲 ----
const DG = '#2fa58a', DGD = '#17604f', BELLY = '#ffe39a';
const pearl = () => `<svg class="roof" width="70" height="60" viewBox="0 0 70 60" style="left:8px;top:-14px">
${SH.ur_kumo(17, 48, 1.05, 0, 1, 0)}${SH.ur_kumo(53, 49, 1, 0, 1, 1)}
${both(`<path d="M35 6 C 40 14, 48 16, 47 26 C 52 22, 52 16, 50 12 C 58 20, 56 34, 46 40 H24 C 14 34, 12 20, 20 12 C 18 16, 18 22, 23 26 C 22 16, 30 14, 35 6Z" fill="#ffb04a" stroke="#e0701a" stroke-width="1.2"/>`)}
<path d="M35 14 C 38 20, 43 22, 42 30 H28 C 27 22, 32 20, 35 14Z" fill="#ffe14d" opacity=".9"/>
${both(`<circle cx="35" cy="34" r="11" fill="#fff6d0" stroke="${GOLD}" stroke-width="2"/>`)}
<circle cx="35" cy="34" r="7.5" fill="#ffe9a0" opacity=".8"/><circle cx="31" cy="30" r="3.2" fill="#fff"/>
${spark(8, 20, .8, '#ffe9a0')}${spark(62, 14, .7, '#fff')}${spark(58, 34, .5, '#fff')}</svg>`;
// 龍の体：輪の上をうねりながら回る（頭から尾まで約3/4周）
const dragonRing = () => {
  const N = 64, R = 84, pts2 = [];
  for (let i = 0; i <= N; i++) { const t = i / N, a = -Math.PI / 2 + t * Math.PI * 1.5, rr = R + Math.sin(t * Math.PI * 5) * 4.5; pts2.push([110 + Math.cos(a) * rr, 110 + Math.sin(a) * rr * .95]); }
  const d = 'M' + pts2.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join(' L');
  const [hx, hy] = pts2[N], [px, py] = pts2[N - 2], ang = Math.atan2(hy - py, hx - px) * 180 / Math.PI;
  const [tx, ty] = pts2[0];
  return `<path d="${d}" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${DG}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${BELLY}" stroke-width="3" stroke-dasharray="4 5" stroke-linecap="round"/>`
    + `<g transform="translate(${tx.toFixed(1)},${ty.toFixed(1)}) rotate(-90) scale(1.3)">${both(`<path d="M0 0 L-12 -7 L-8 0 L-12 7Z" fill="#ff8a4a" stroke="#c8501a" stroke-width="1"/>`)}</g>`
    + `<g transform="translate(${hx.toFixed(1)},${hy.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(1.7)">${both(`<path d="M-6 -7 C 2 -10, 12 -6, 14 0 C 12 6, 2 9, -6 7Z" fill="${DG}" stroke="${DGD}" stroke-width="1.2"/>`)}<path d="M2 -8 L-2 -16 M6 -7 L6 -15" stroke="#ffd27a" stroke-width="2.4" stroke-linecap="round"/><circle cx="6" cy="-2.4" r="1.8" fill="#fff"/><circle cx="6.5" cy="-2.2" r="1" fill="#3a1a1a"/><path d="M14 2 C 20 4, 22 9, 18 13" stroke="#ffe39a" stroke-width="1.2" fill="none"/></g>`
;
};
GA.UR.hatsuryu = {
  aura: 'ur_hinode',
  roof: pearl,
  under: () => `<svg class="aurap orb" width="220" height="220" viewBox="0 0 220 220" style="z-index:4">${dragonRing()}</svg>`,
  tail: () => flowSVG(pts('ur_hikari', 10, 741, 44, 1.1) + pts('ur_kumo', 5, 743, 40, .85) + [50, 90].map((x, i) => `<path d="M${x} 0 V150" stroke="${i ? '#ffe9a0' : '#ffb04a'}" stroke-width="${3 - i}" opacity=".55"/>`).join(''), 2.4),
};
})();
