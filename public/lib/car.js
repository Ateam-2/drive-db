// 車の絵（配信の app.js から、旅の車の部分だけを写したもの。2026-12-15）
(function () {
'use strict';
const FREE_CARS = [
  { lv: 1, name: 'おんぼろ軽', kind: 'old', L: 33, W: 21, shape: 'round', dull: true },
  { lv: 3, name: '軽自動車', kind: 'kei', L: 34, W: 22, shape: 'round' },
  { lv: 5, name: '軽ワゴン', kind: 'keivan', L: 35, W: 22, shape: 'box', roof: 'tall' },
  { lv: 8, name: 'コンパクトカー', kind: 'compact', L: 38, W: 22, shape: 'round' },
  { lv: 12, name: 'ステーションワゴン', kind: 'wagon', L: 46, W: 23, shape: 'round', roof: 'long' },
  { lv: 16, name: 'ミニバン', kind: 'minivan', L: 46, W: 25, shape: 'box', roof: 'tall' },
  { lv: 20, name: 'クラシックカー', kind: 'classic', L: 44, W: 24, shape: 'round', fenders: true },
  { lv: 25, name: 'ラリーカー', kind: 'rally', L: 42, W: 24, shape: 'round', stripes: true, lamps: true },
  { lv: 30, name: 'キャンピングカー', kind: 'camper', L: 56, W: 27, shape: 'box', roof: 'camper' },
  { lv: 40, name: '旅の伝説号', kind: 'legend', L: 58, W: 28, shape: 'box', roof: 'camper', stripes: true, glow: 'travel' },
];
function carSVG(car, color, scale) {
  if (car.prof) return scCarSVG(car, color, scale); // 2026-11-28：スパチャの新しい車は描き込み版で描く
  const W = car.W, L = car.L, x0 = 7, y0 = 8, x1 = x0 + W, y1 = y0 + L, vw = W + 14, vh = L + 14, cx = x0 + W / 2;
  const fill = car.fill === 'gold' ? 'url(#cGold)' : car.fill === 'plat' ? 'url(#cPlat)' : color;
  const glass = 'rgba(25,35,50,.88)', dark = 'rgba(0,0,0,.45)';
  const rr = car.shape === 'box' ? 3.5 : 7;
  let body;
  if (car.shape === 'sport' || car.shape === 'wedge') {
    const n = car.shape === 'wedge' ? .32 : .22, t = car.shape === 'wedge' ? .14 : .08;
    body = `M${x0 + W * n},${y0} L${x1 - W * n},${y0} Q${x1},${y0 + L * t} ${x1},${y0 + L * .3} L${x1},${y1 - 6} Q${x1},${y1} ${x1 - 6},${y1} L${x0 + 6},${y1} Q${x0},${y1} ${x0},${y1 - 6} L${x0},${y0 + L * .3} Q${x0},${y0 + L * t} ${x0 + W * n},${y0} Z`;
  } else body = `M${x0 + rr},${y0} L${x1 - rr},${y0} Q${x1},${y0} ${x1},${y0 + rr} L${x1},${y1 - rr} Q${x1},${y1} ${x1 - rr},${y1} L${x0 + rr},${y1} Q${x0},${y1} ${x0},${y1 - rr} L${x0},${y0 + rr} Q${x0},${y0} ${x0 + rr},${y0} Z`;
  let p = '';
  if (car.fenders) p += [[x0 + 1, y0 + L * .2], [x1 - 1, y0 + L * .2], [x0 + 1, y0 + L * .8], [x1 - 1, y0 + L * .8]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="5" fill="${fill}" stroke="${dark}" stroke-width="1.2"/>`).join('');
  p += `<path d="${body}" fill="${fill}" stroke="${dark}" stroke-width="1.5"/>`;
  // 屋根まわり
  const roof = car.roof || 'normal';
  if (roof === 'open') {
    p += `<rect x="${x0 + W * .14}" y="${y0 + L * .3}" width="${W * .72}" height="${L * .06}" rx="2" fill="${glass}"/>`;
    p += `<rect x="${x0 + W * .18}" y="${y0 + L * .42}" width="${W * .28}" height="${L * .16}" rx="3" fill="#3b2a24"/><rect x="${x1 - W * .46}" y="${y0 + L * .42}" width="${W * .28}" height="${L * .16}" rx="3" fill="#3b2a24"/>`;
  } else {
    const ws = car.kind === 'old' || car.kind === 'kei' || car.kind === 'sportkei' ? .17 : (car.shape === 'sport' || car.shape === 'wedge') ? .34 : (roof === 'tall' || roof === 'camper') ? .1 : .24;
    p += `<rect x="${x0 + W * .13}" y="${y0 + L * ws}" width="${W * .74}" height="${L * .12}" rx="3" fill="${glass}"/>`;
    const rear = roof === 'limo' ? .8 : roof === 'long' ? .82 : (roof === 'tall' || roof === 'camper') ? .86 : .68;
    p += `<rect x="${x0 + W * .16}" y="${y0 + L * rear}" width="${W * .68}" height="${L * .07}" rx="2.5" fill="${glass}"/>`;
    if (roof === 'tall' || roof === 'camper' || roof === 'long') p += `<rect x="${x0 + W * .12}" y="${y0 + L * (ws + .16)}" width="${W * .76}" height="${L * (rear - ws - .2)}" rx="3" fill="rgba(255,255,255,.22)"/>`;
    if (roof === 'camper') p += `<rect x="${x0 + W * .2}" y="${y0 + L * .34}" width="${W * .6}" height="${L * .16}" rx="2" fill="rgba(255,255,255,.55)" stroke="${dark}" stroke-width="1"/>` + [.56, .64, .72].map((t) => `<rect x="${x0 + 1.5}" y="${y0 + L * t}" width="2" height="${L * .05}" fill="${glass}"/><rect x="${x1 - 3.5}" y="${y0 + L * t}" width="2" height="${L * .05}" fill="${glass}"/>`).join('');
    if (roof === 'limo') p += `<rect x="${x0 + 2}" y="${y0 + L * .4}" width="2.5" height="${L * .3}" fill="${glass}"/><rect x="${x1 - 4.5}" y="${y0 + L * .4}" width="2.5" height="${L * .3}" fill="${glass}"/>`;
  }
  if (car.stripes) p += `<rect x="${cx - 3.5}" y="${y0 + 1}" width="2.2" height="${L - 2}" fill="rgba(255,255,255,.75)"/><rect x="${cx + 1.3}" y="${y0 + 1}" width="2.2" height="${L - 2}" fill="rgba(255,255,255,.75)"/>`;
  if (car.rack) p += [.4, .5, .6].map((t) => `<line x1="${x0 + 4}" y1="${y0 + L * t}" x2="${x1 - 4}" y2="${y0 + L * t}" stroke="rgba(0,0,0,.4)" stroke-width="1.5"/>`).join('');
  if (car.lamps) p += [-.3, -.1, .1, .3].map((t) => `<circle cx="${cx + W * t}" cy="${y0 + 4}" r="1.7" fill="#fff8c0" stroke="${dark}" stroke-width=".6"/>`).join('');
  if (car.mascot) p += `<circle cx="${cx}" cy="${y0 + 3}" r="1.6" fill="#eee"/>`;
  if (car.trim) p += `<path d="${body}" fill="none" stroke="#f2c230" stroke-width="1.2" transform="translate(${cx} ${y0 + L / 2}) scale(.86) translate(${-cx} ${-(y0 + L / 2)})"/>`;
  if (car.spoiler) p += `<rect x="${x0 - 2}" y="${y1 - 4}" width="${W + 4}" height="3.5" rx="1.5" fill="rgba(0,0,0,.65)"/>`;
  if (car.dull) p += `<path d="${body}" fill="rgba(120,110,100,.38)"/><path d="M${x0 + 4},${y0 + L * .55} l4,3 M${x1 - 6},${y0 + L * .3} l-3,4" stroke="rgba(0,0,0,.45)" stroke-width="1.2"/>`;
  // 旅の装備（レベル10でルーフキャリア、レベル20で旗）
  if (car.gear >= 1 && roof !== 'open') p += `<rect x="${x0 + W * .2}" y="${y0 + L * .44}" width="${W * .6}" height="${L * .2}" rx="1.5" fill="none" stroke="#2a2320" stroke-width="1.6"/><rect x="${x0 + W * .28}" y="${y0 + L * .48}" width="${W * .44}" height="${L * .12}" rx="1.5" fill="#c98b3c"/>`;
  if (car.gear >= 2) p += `<line x1="${x1 - 3}" y1="${y1 - 4}" x2="${x1 + 4}" y2="${y1 + 4}" stroke="#2a2320" stroke-width="1.2"/><path d="M${x1 + 4},${y1 + 4} l5,-1 -2,4 z" fill="#e0423a"/>`;
  p += `<rect x="${x0 + 2}" y="${y0 + 1}" width="${W * .22}" height="2.6" rx="1" fill="#fff6c0"/><rect x="${x1 - 2 - W * .22}" y="${y0 + 1}" width="${W * .22}" height="2.6" rx="1" fill="#fff6c0"/>`;
  p += `<rect x="${x0 + 2}" y="${y1 - 3}" width="${W * .2}" height="2" fill="#ff4a3a"/><rect x="${x1 - 2 - W * .2}" y="${y1 - 3}" width="${W * .2}" height="2" fill="#ff4a3a"/>`;
  return `<svg width="${vw * scale}" height="${vh * scale}" viewBox="0 0 ${vw} ${vh}">
    <defs><linearGradient id="cGold" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff2a8"/><stop offset=".45" stop-color="#f2c230"/><stop offset="1" stop-color="#a87a10"/></linearGradient>
    <linearGradient id="cPlat" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cfd6e0"/><stop offset="1" stop-color="#8a96a8"/></linearGradient></defs>
    <path d="${body}" transform="translate(2,3)" fill="rgba(0,0,0,.28)"/>${p}</svg>`;
}
window.CARSIM = { FREE_CARS, carSVG };
})();
