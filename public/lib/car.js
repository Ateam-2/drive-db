// 車の絵（配信の app.js から export_split.js が自動で写したもの。手で直さないでください）
(function () {
'use strict';
const FREE_CARS = [{"lv":1,"name":"おんぼろ軽","kind":"old","L":33,"W":21,"shape":"round","dull":true},{"lv":3,"name":"軽自動車","kind":"kei","L":34,"W":22,"shape":"round"},{"lv":5,"name":"軽ワゴン","kind":"keivan","L":35,"W":22,"shape":"box","roof":"tall"},{"lv":8,"name":"コンパクトカー","kind":"compact","L":38,"W":22,"shape":"round"},{"lv":12,"name":"ステーションワゴン","kind":"wagon","L":46,"W":23,"shape":"round","roof":"long"},{"lv":16,"name":"ミニバン","kind":"minivan","L":46,"W":25,"shape":"box","roof":"tall"},{"lv":20,"name":"クラシックカー","kind":"classic","L":44,"W":24,"shape":"round","fenders":true},{"lv":25,"name":"ラリーカー","kind":"rally","L":42,"W":24,"shape":"round","stripes":true,"lamps":true},{"lv":30,"name":"キャンピングカー","kind":"camper","L":56,"W":27,"shape":"box","roof":"camper"},{"lv":40,"name":"旅の伝説号","kind":"legend","L":58,"W":28,"shape":"box","roof":"camper","stripes":true,"glow":"travel"}];
const SC_CARS = [{"kind":"w01","name":"欧州シティコミューター","L":30,"W":21,"prof":"bubble","roof":"white","lamps":"round","glassF":0.2,"glassR":0.78},{"kind":"w02","name":"フレンチハッチ","L":36,"W":22,"prof":"hatch","roof":"canvas","lamps":"oval","glassF":0.22,"glassR":0.8},{"kind":"w03","name":"英国クラシック小型車","L":34,"W":22,"prof":"classic","roof":"white","lamps":"round","chromeBumper":true,"hoodStripes":true,"glassF":0.26,"glassR":0.8},{"kind":"w04","name":"ドイツ製セダン","L":46,"W":23,"prof":"sedan","sunroof":true,"chromeLine":true,"lamps":"led","glassF":0.3,"glassR":0.72},{"kind":"w05","name":"北欧ワゴン","L":48,"W":23,"prof":"wagon","rails":true,"lamps":"led","glassF":0.27,"glassR":0.88,"longRoof":true},{"kind":"w06","name":"イタリアン・ホットハッチ","L":38,"W":24,"prof":"hothatch","flares":true,"offsetStripe":true,"spoiler":"lip","lamps":"quad","glassF":0.27,"glassR":0.8},{"kind":"w07","name":"アメリカン・マッスルカー","L":50,"W":25,"prof":"muscle","bigStripes":true,"scoop":true,"spoiler":"duck","lamps":"round2","glassF":0.44,"glassR":0.74},{"kind":"w08","name":"英国ロードスター","L":40,"W":22,"prof":"roadster","open":true,"hoops":true,"chromeBumper":true,"lamps":"round","glassF":0.44},{"kind":"w09","name":"ドイツGTクーペ","L":46,"W":24,"prof":"gt911","louvers":"rear","spoiler":"duck","lamps":"frog","glassF":0.3,"glassR":0.62},{"kind":"w10","name":"イタリアンGT","L":50,"W":25,"prof":"gt","hoodVents":true,"quadExhaust":true,"lamps":"led","glassF":0.42,"glassR":0.76},{"kind":"w11","name":"アメリカン・ラグジュアリーSUV","L":52,"W":27,"prof":"suv","rails":true,"panorama":true,"grilleBar":true,"steps":true,"lamps":"led","glassF":0.22,"glassR":0.86,"longRoof":true},{"kind":"w12","name":"英国ラグジュアリーセダン","L":58,"W":26,"prof":"luxsedan","twoTone":true,"mascot":true,"chromeLine":true,"hoodSpine":true,"lamps":"led","glassF":0.34,"glassR":0.74},{"kind":"w13","name":"イタリアンスーパーカー","L":50,"W":27,"prof":"wedge","louvers":"engine","intakes":true,"spoiler":"wing","lamps":"blade","glassF":0.3,"glassR":0.5,"cabFwd":true},{"kind":"w14","name":"ドイツ・サーキットマシン","L":50,"W":27,"prof":"racer","spoiler":"bigwing","canards":true,"roundel":true,"louvers":"engine","lamps":"blade","glassF":0.32,"glassR":0.56,"centerLock":true},{"kind":"w15","name":"英国グランドツアラー","L":54,"W":26,"prof":"gt","hoodStrakes":true,"chromeLine":true,"quadExhaust":true,"lamps":"led","glassF":0.44,"glassR":0.78},{"kind":"w16","name":"フレンチ・ハイパーカー","L":54,"W":28,"prof":"hyper","twoToneSplit":true,"spine":true,"spoiler":"wing","lamps":"quadbar","glassF":0.32,"glassR":0.52,"cabFwd":true},{"kind":"w17","name":"イタリアンV12ハイパーカー","L":56,"W":28,"prof":"hyper","carbonHood":true,"goldAccent":true,"louvers":"engine","intakes":true,"spoiler":"bigwing","tripleExhaust":true,"lamps":"blade","glassF":0.3,"glassR":0.5,"cabFwd":true},{"kind":"w18","name":"英国ロイヤルリムジン","L":76,"W":26,"prof":"limo","twoTone":true,"goldTrim":true,"mascot":true,"flags":true,"coachLine":true,"lamps":"led","glassF":0.26,"glassR":0.84},{"kind":"w19","name":"ワンオフ特注車","L":60,"W":28,"prof":"boattail","woodDeck":true,"goldTrim":true,"mascot":true,"open":true,"lamps":"blade","glassF":0.3},{"kind":"gold","name":"伝説の黄金ハイパーカー","L":60,"W":29,"prof":"hyper","paint":"gold","fill":"gold","carbonHood":true,"rainbowLine":true,"spoiler":"bigwing","louvers":"engine","intakes":true,"lamps":"jewel","tripleExhaust":true,"glassF":0.3,"glassR":0.5,"cabFwd":true,"fixed":true}];
function carSVG(car, color, scale) {
  if (car.cc && window.CHARCAR) return CHARCAR.svg(car, scale); // 2026-12-22：キャラの車（色は固定）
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

// ---------------- スパチャの車（世界の高級車20種）の絵 ----------------
// 車体の輪郭（前→後ろ、t=長さ方向、w=半分の幅に対する割合）
const PROF = {
  bubble:   [[0, .62], [.06, .9], [.2, 1], [.8, 1], [.94, .92], [1, .7]],
  hatch:    [[0, .6], [.07, .9], [.22, 1], [.86, 1], [.97, .9], [1, .78]],
  classic:  [[0, .66], [.05, .92], [.18, 1], [.84, 1], [.96, .9], [1, .74]],
  sedan:    [[0, .66], [.05, .92], [.16, 1], [.86, 1], [.97, .92], [1, .78]],
  wagon:    [[0, .64], [.05, .92], [.15, 1], [.9, 1], [.99, .94], [1, .86]],
  hothatch: [[0, .6], [.07, .92], [.16, .97], [.24, 1], [.78, 1], [.88, .97], [.98, .9], [1, .8]],
  muscle:   [[0, .8], [.04, .96], [.12, 1], [.88, 1], [.97, .96], [1, .84]],
  roadster: [[0, .5], [.06, .8], [.18, .94], [.3, .9], [.62, .9], [.76, 1], [.95, .9], [1, .72]],
  gt911:    [[0, .5], [.06, .86], [.16, .96], [.3, .9], [.6, .94], [.76, 1], [.95, .9], [1, .7]],
  gt:       [[0, .48], [.07, .84], [.2, .97], [.36, .93], [.62, .95], [.78, 1], [.96, .88], [1, .7]],
  suv:      [[0, .82], [.03, .97], [.1, 1], [.92, 1], [.99, .96], [1, .9]],
  luxsedan: [[0, .78], [.04, .96], [.12, 1], [.88, 1], [.98, .94], [1, .82]],
  wedge:    [[0, .3], [.08, .7], [.2, .92], [.36, .88], [.56, .96], [.72, 1], [.92, .96], [1, .82]],
  racer:    [[0, .36], [.08, .78], [.2, .98], [.34, .86], [.56, .96], [.72, 1], [.93, .98], [1, .86]],
  hyper:    [[0, .28], [.07, .68], [.18, .94], [.34, .84], [.54, .9], [.7, 1], [.9, .98], [1, .8]],
  limo:     [[0, .76], [.03, .95], [.08, 1], [.92, 1], [.985, .94], [1, .82]],
  boattail: [[0, .5], [.06, .86], [.18, 1], [.6, .98], [.8, .82], [.94, .5], [1, .22]],
};

function outline(pts, x0, y0, W, L) {
  const cx = x0 + W / 2, hw = W / 2;
  const R = pts.map(([t, w]) => [cx + hw * w, y0 + L * t]);
  const Lf = pts.slice().reverse().map(([t, w]) => [cx - hw * w, y0 + L * t]);
  const all = [[cx, y0], ...R, [cx, y0 + L], ...Lf];
  // Catmull-Rom → ベジェで滑らかに
  const P = all, n = P.length; let d = `M${P[0][0].toFixed(2)},${P[0][1].toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n], k = .18;
    const c1 = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k], c2 = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    d += ` C${c1[0].toFixed(2)},${c1[1].toFixed(2)} ${c2[0].toFixed(2)},${c2[1].toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
  }
  return d + 'Z';
}
const halfAt = (pts, t) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, wa] = pts[i - 1], [b, wb] = pts[i]; return wa + (wb - wa) * (t - a) / (b - a || 1); } return pts[pts.length - 1][1]; };

let scUid = 0;
function scCarSVG(car, color, scale) {
  const id = 'sc' + (scUid++);
  const W = car.W, L = car.L, x0 = 7, y0 = 8, x1 = x0 + W, y1 = y0 + L, vw = W + 14, vh = L + 14, cx = x0 + W / 2;
  const pts = PROF[car.prof], body = outline(pts, x0, y0, W, L);
  const hw = (t) => W / 2 * halfAt(pts, t) - 1.2; // その位置の内側の半幅
  const Y = (t) => y0 + L * t;
  const dark = 'rgba(0,0,0,.5)', glass = '#1c2836', glassHi = 'rgba(150,190,230,.35)', chrome = '#e8eef4', chromeDk = '#9aa6b2', gold = '#f2c230';
  const paint = car.paint === 'gold' ? `url(#${id}g)` : color;
  let s = '';
  // タイヤ（車体の外にのぞく）
  const tire = (t, wide) => { const ww = wide ? 3.6 : 3, hh = L > 56 ? 8 : 7, off = W / 2 * halfAt(pts, t); return [-1, 1].map((sg) => `<rect x="${(cx + sg * off - ww / 2 - sg * .6).toFixed(2)}" y="${(Y(t) - hh / 2).toFixed(2)}" width="${ww}" height="${hh}" rx="1.4" fill="#15171a"/>${car.centerLock ? `<circle cx="${(cx + sg * off - sg * .6).toFixed(2)}" cy="${Y(t).toFixed(2)}" r=".9" fill="${gold}"/>` : ''}`).join(''); };
  const fT = L > 60 ? .16 : .2, rT = L > 60 ? .82 : .78;
  s += tire(fT, false) + tire(rT, car.flares || car.prof === 'muscle' || car.prof === 'hyper' || car.prof === 'racer' || car.prof === 'wedge');
  // 影と車体
  s += `<path d="${body}" transform="translate(2,3)" fill="rgba(0,0,0,.3)"/>`;
  s += `<path d="${body}" fill="${paint}" stroke="${dark}" stroke-width="1.3"/>`;
  s += `<path d="${body}" fill="url(#${id}sh)"/>`; // 丸みの陰影（左右の端を少し暗く）
  // 二色塗り
  if (car.twoTone) s += `<path d="${body}" fill="rgba(20,20,30,.55)" clip-path="url(#${id}top)"/>`;
  if (car.twoToneSplit) s += `<path d="M${x0 - 2},${Y(.46)} C${cx - W * .2},${Y(.36)} ${cx + W * .2},${Y(.36)} ${x1 + 2},${Y(.46)} L${x1 + 2},${y1 + 2} L${x0 - 2},${y1 + 2}Z" fill="rgba(15,20,30,.72)" clip-path="url(#${id}b)"/>`;
  if (car.carbonHood) s += `<path d="${body}" fill="url(#${id}cf)" clip-path="url(#${id}hood)"/>`;
  // ボンネットの線・飾り
  if (car.hoodStripes) s += [-.16, .16].map((k) => `<rect x="${(cx + W * k - 1).toFixed(2)}" y="${Y(.03)}" width="2" height="${L * .2}" fill="rgba(255,255,255,.85)"/>`).join('');
  if (car.offsetStripe) s += `<rect x="${(cx + W * .1).toFixed(2)}" y="${y0 + .5}" width="${W * .14}" height="${L - 1}" fill="rgba(255,255,255,.8)"/><rect x="${(cx + W * .27).toFixed(2)}" y="${y0 + .5}" width="1" height="${L - 1}" fill="rgba(255,255,255,.8)"/>`;
  if (car.bigStripes) s += [-1, 1].map((sg) => `<rect x="${(cx + sg * W * .06 - (sg < 0 ? W * .16 : 0)).toFixed(2)}" y="${y0 + .5}" width="${W * .16}" height="${L - 1}" fill="rgba(255,255,255,.88)" clip-path="url(#${id}b)"/>`).join('');
  if (car.rainbowLine) s += [-1, 1].map((sg) => `<rect x="${(cx + sg * W * .2 - .7).toFixed(2)}" y="${y0 + 1}" width="1.4" height="${L - 2}" fill="url(#${id}rb)" clip-path="url(#${id}b)"/>`).join('');
  if (car.scoop) s += `<rect x="${cx - W * .14}" y="${Y(.17)}" width="${W * .28}" height="${L * .1}" rx="2" fill="#1a1a1a"/><rect x="${cx - W * .1}" y="${Y(.19)}" width="${W * .2}" height="${L * .03}" fill="#444"/>`;
  if (car.hoodVents) s += [-1, 1].map((sg) => [0, 1, 2].map((i) => `<rect x="${(cx + sg * W * .2 - 1.6).toFixed(2)}" y="${(Y(.12) + i * 2.2).toFixed(2)}" width="3.2" height="1.1" rx=".5" fill="rgba(0,0,0,.55)"/>`).join('')).join('');
  if (car.hoodStrakes) s += [-1, 1].map((sg) => `<rect x="${(cx + sg * W * .22 - 1).toFixed(2)}" y="${Y(.1)}" width="2" height="${L * .2}" rx="1" fill="${chrome}" stroke="${chromeDk}" stroke-width=".4"/>`).join('');
  if (car.hoodSpine) s += `<rect x="${cx - .5}" y="${y0 + 1}" width="1" height="${L * .3}" fill="${chrome}"/>`;
  if (car.spine) s += `<rect x="${cx - 1}" y="${Y(.04)}" width="2" height="${L * .9}" rx="1" fill="rgba(255,255,255,.35)"/>`;
  if (car.intakes) s += [-1, 1].map((sg) => `<path d="M${(cx + sg * hw(.58)).toFixed(2)},${Y(.56)} L${(cx + sg * (hw(.58) - W * .14)).toFixed(2)},${Y(.6)} L${(cx + sg * hw(.66)).toFixed(2)},${Y(.68)}Z" fill="#111"/>`).join('');
  if (car.canards) s += [-1, 1].map((sg) => `<path d="M${(cx + sg * hw(.06)).toFixed(2)},${Y(.07)} l${sg * 3},-1 l0,2.4Z" fill="#111"/>`).join('');
  if (car.flares) s += [fT, rT].map((t) => [-1, 1].map((sg) => `<rect x="${(cx + sg * (W / 2 * halfAt(pts, t)) - (sg > 0 ? 2.2 : 0)).toFixed(2)}" y="${(Y(t) - 5).toFixed(2)}" width="2.2" height="10" rx="1" fill="rgba(0,0,0,.35)"/>`).join('')).join('');
  if (car.steps) s += [-1, 1].map((sg) => `<rect x="${(cx + sg * (W / 2) - (sg > 0 ? .4 : 1.4)).toFixed(2)}" y="${Y(.3)}" width="1.8" height="${L * .42}" rx=".8" fill="${chromeDk}"/>`).join('');
  // 客室
  if (car.open) {
    const t0 = car.glassF;
    s += `<path d="M${(cx - hw(t0) + 1).toFixed(2)},${Y(t0 + .04)} Q${cx},${Y(t0 - .02)} ${(cx + hw(t0) - 1).toFixed(2)},${Y(t0 + .04)} L${(cx + hw(t0) - 1.5).toFixed(2)},${Y(t0 + .08)} Q${cx},${Y(t0 + .03)} ${(cx - hw(t0) + 1.5).toFixed(2)},${Y(t0 + .08)}Z" fill="${glass}"/>`;
    const seat = car.woodDeck ? '#5a2e22' : '#a8743a';
    s += [-1, 1].map((sg) => `<rect x="${(cx + (sg < 0 ? -W * .34 : W * .06)).toFixed(2)}" y="${Y(t0 + .12)}" width="${W * .28}" height="${L * .16}" rx="3" fill="${seat}" stroke="rgba(0,0,0,.4)" stroke-width=".6"/><rect x="${(cx + (sg < 0 ? -W * .31 : W * .09)).toFixed(2)}" y="${Y(t0 + .25)}" width="${W * .22}" height="${L * .04}" rx="1.5" fill="rgba(0,0,0,.25)"/>`).join('');
    s += `<rect x="${cx - W * .05}" y="${Y(t0 + .1)}" width="${W * .1}" height="${L * .2}" rx="1.5" fill="#2a2a2a"/>`;
    if (car.hoops) s += [-1, 1].map((sg) => `<path d="M${(cx + sg * W * .08).toFixed(2)},${Y(t0 + .33)} q${sg * W * .12},-3 ${sg * W * .24},0" stroke="${chrome}" stroke-width="1.4" fill="none"/>`).join('');
  } else {
    const tf = car.glassF, tr = car.glassR, wf = hw(tf + .04), wr = hw(tr);
    // 屋根
    const roofCol = car.roof === 'white' ? '#f4f1ea' : car.roof === 'canvas' ? '#2b2b30' : 'rgba(0,0,0,.08)';
    s += `<path d="M${(cx - wf + 1.6).toFixed(2)},${Y(tf + .1)} L${(cx + wf - 1.6).toFixed(2)},${Y(tf + .1)} L${(cx + wr - 1.4).toFixed(2)},${Y(tr - .01)} L${(cx - wr + 1.4).toFixed(2)},${Y(tr - .01)}Z" fill="${roofCol}"/>`;
    if (car.roof === 'canvas') s += [.3, .4, .5, .6].map((k) => `<line x1="${cx - wf + 3}" y1="${Y(tf + .1 + (tr - tf - .1) * k)}" x2="${cx + wf - 3}" y2="${Y(tf + .1 + (tr - tf - .1) * k)}" stroke="rgba(255,255,255,.18)" stroke-width=".6"/>`).join('');
    // 前のガラス（台形）
    s += `<path d="M${(cx - hw(tf) + 1).toFixed(2)},${Y(tf)} Q${cx},${Y(tf - .025)} ${(cx + hw(tf) - 1).toFixed(2)},${Y(tf)} L${(cx + wf - 1.6).toFixed(2)},${Y(tf + .1)} L${(cx - wf + 1.6).toFixed(2)},${Y(tf + .1)}Z" fill="${glass}"/><path d="M${(cx - hw(tf) + 3).toFixed(2)},${Y(tf + .015)} L${(cx - wf + 4).toFixed(2)},${Y(tf + .08)}" stroke="${glassHi}" stroke-width="1.4"/>`;
    // 後ろのガラス
    s += `<path d="M${(cx - wr + 1.4).toFixed(2)},${Y(tr)} L${(cx + wr - 1.4).toFixed(2)},${Y(tr)} L${(cx + hw(tr + .07) - 1.2).toFixed(2)},${Y(tr + .07)} Q${cx},${Y(tr + .085)} ${(cx - hw(tr + .07) + 1.2).toFixed(2)},${Y(tr + .07)}Z" fill="${glass}"/>`;
    // 横の窓
    s += [-1, 1].map((sg) => `<path d="M${(cx + sg * (wf - .6)).toFixed(2)},${Y(tf + .11)} L${(cx + sg * (wr - .4)).toFixed(2)},${Y(tr - .02)}" stroke="${glass}" stroke-width="1.6"/>`).join('');
    if (car.sunroof) s += `<rect x="${cx - W * .18}" y="${Y(tf + .14)}" width="${W * .36}" height="${L * .12}" rx="1.5" fill="${glass}" stroke="${chromeDk}" stroke-width=".4"/>`;
    if (car.panorama) s += `<rect x="${cx - W * .2}" y="${Y(tf + .13)}" width="${W * .4}" height="${L * (tr - tf - .2)}" rx="2" fill="${glass}"/><line x1="${cx - W * .2}" y1="${Y((tf + tr) / 2 + .02)}" x2="${cx + W * .2}" y2="${Y((tf + tr) / 2 + .02)}" stroke="${chromeDk}" stroke-width=".6"/>`;
    if (car.rails) s += [-1, 1].map((sg) => `<rect x="${(cx + sg * (wf - 3) - .7).toFixed(2)}" y="${Y(tf + .12)}" width="1.4" height="${L * (tr - tf - .14)}" rx=".7" fill="${chromeDk}"/>`).join('');
    if (car.chromeLine) s += [-1, 1].map((sg) => `<path d="M${(cx + sg * (wf + .8)).toFixed(2)},${Y(tf + .1)} L${(cx + sg * (wr + .8)).toFixed(2)},${Y(tr)}" stroke="${chrome}" stroke-width=".7"/>`).join('');
    if (car.coachLine) s += [-1, 1].map((sg) => `<path d="M${(cx + sg * (W / 2 - 1.8)).toFixed(2)},${Y(.12)} L${(cx + sg * (W / 2 - 1.8)).toFixed(2)},${Y(.9)}" stroke="${gold}" stroke-width=".6"/>`).join('');
    if (car.prof === 'limo') s += [-1, 1].map((sg) => [.42, .56].map((t) => `<line x1="${(cx + sg * (wf - .6)).toFixed(2)}" y1="${Y(t)}" x2="${(cx + sg * (wf - .6)).toFixed(2)}" y2="${Y(t) + 1.2}" stroke="${paint}" stroke-width="1.8"/>`).join('')).join('');
  }
  // ドアの継ぎ目
  if (!car.open) s += [-1, 1].map((sg) => `<line x1="${(cx + sg * (W / 2 * halfAt(pts, .45) - .8)).toFixed(2)}" y1="${Y(.44)}" x2="${(cx + sg * (W / 2 * halfAt(pts, .45) - .8)).toFixed(2)}" y2="${Y(.47)}" stroke="rgba(0,0,0,.35)" stroke-width=".6"/>`).join('');
  // ミラー
  if (!car.open || car.prof === 'roadster') s += [-1, 1].map((sg) => `<ellipse cx="${(cx + sg * (W / 2 * halfAt(pts, car.glassF + .02) + 1.2)).toFixed(2)}" cy="${Y(car.glassF + .02)}" rx="1.6" ry="1.1" fill="${paint}" stroke="${dark}" stroke-width=".5"/>`).join('');
  // エンジンのルーバー
  if (car.louvers) { const t0 = car.louvers === 'rear' ? .78 : (car.glassR || .5) + .08; s += [0, 1, 2, 3, 4].map((i) => `<rect x="${cx - W * .2}" y="${(Y(t0) + i * 1.8).toFixed(2)}" width="${W * .4}" height=".9" rx=".4" fill="rgba(0,0,0,.6)"/>`).join(''); }
  if (car.woodDeck) { s += `<path d="M${cx - W * .3},${Y(.6)} L${cx + W * .3},${Y(.6)} L${cx + W * .1},${Y(.95)} L${cx - W * .1},${Y(.95)}Z" fill="#8a5a2e"/>` + [-.15, -.05, .05, .15].map((k) => `<line x1="${cx + W * k * 1.6}" y1="${Y(.61)}" x2="${cx + W * k * .5}" y2="${Y(.94)}" stroke="#5a3418" stroke-width=".5"/>`).join('') + `<rect x="${cx - .5}" y="${Y(.6)}" width="1" height="${L * .35}" fill="${chrome}"/>`; }
  if (car.roundel) s += `<circle cx="${cx}" cy="${Y(.2)}" r="${W * .14}" fill="#fff" stroke="#111" stroke-width=".6"/><text x="${cx}" y="${Y(.2) + W * .07}" font-size="${W * .2}" font-weight="900" text-anchor="middle" font-family="sans-serif" fill="#111">1</text>`;
  // 前：ライト・グリル
  const lampY = Y(.025) + .3, lw = W * .2;
  const lamp = { round: (x) => `<circle cx="${x}" cy="${lampY + 1.2}" r="1.8" fill="#fff8d0" stroke="${chromeDk}" stroke-width=".6"/>`, round2: (x) => `<circle cx="${x - 1.6}" cy="${lampY + 1.6}" r="1.3" fill="#fff8d0"/><circle cx="${x + 1.6}" cy="${lampY + 1.6}" r="1.3" fill="#fff8d0"/>`, oval: (x) => `<ellipse cx="${x}" cy="${lampY + 1.3}" rx="2.4" ry="1.4" fill="#fff8d0"/>`, led: (x) => `<rect x="${x - lw / 2}" y="${lampY + .6}" width="${lw}" height="1.6" rx=".8" fill="#ffffff"/><rect x="${x - lw / 2}" y="${lampY + 2.3}" width="${lw * .7}" height=".6" fill="#bfe6ff"/>`, quad: (x) => `<circle cx="${x - 1.4}" cy="${lampY + 1.4}" r="1.2" fill="#fff8d0"/><circle cx="${x + 1.4}" cy="${lampY + 1.4}" r="1.2" fill="#fff8d0"/>`, frog: (x) => `<ellipse cx="${x}" cy="${lampY + 2}" rx="2" ry="1.8" fill="#fff8d0" stroke="${chromeDk}" stroke-width=".5"/>`, blade: (x) => `<path d="M${x - lw / 2},${lampY + 2.6} L${x + lw / 2},${lampY + 1.6} L${x + lw / 2},${lampY + 2.4}Z" fill="#ffffff"/>`, quadbar: (x) => [0, 1, 2, 3].map((i) => `<rect x="${x - 2.4 + i * 1.3}" y="${lampY + 1.4}" width=".8" height="1.6" fill="#ffffff"/>`).join(''), jewel: (x) => `<path d="M${x - lw / 2},${lampY + 2.4} L${x + lw / 2},${lampY + 1.4}" stroke="#fff" stroke-width="1.3"/><circle cx="${x}" cy="${lampY + 1.9}" r=".9" fill="#7ad8ff"/>` }[car.lamps];
  const lx = (t) => cx + (W / 2 * halfAt(pts, .035) - 3) * t;
  s += lamp(lx(-1) + 1) + lamp(lx(1) - 1);
  if (car.grilleBar) s += `<rect x="${cx - W * .2}" y="${Y(.01)}" width="${W * .4}" height="2.2" rx="1" fill="${chrome}" stroke="${chromeDk}" stroke-width=".4"/>`;
  else if (['luxsedan', 'limo', 'classic', 'sedan', 'muscle'].includes(car.prof)) s += `<rect x="${cx - W * .1}" y="${y0 + .6}" width="${W * .2}" height="1.8" rx=".6" fill="${car.prof === 'luxsedan' || car.prof === 'limo' ? chrome : '#222'}"/>`;
  if (car.chromeBumper) s += `<path d="M${cx - W * .36},${y0 + .3} Q${cx},${y0 - 1} ${cx + W * .36},${y0 + .3}" stroke="${chrome}" stroke-width="1.1" fill="none"/><path d="M${cx - W * .34},${y1 - .3} Q${cx},${y1 + 1} ${cx + W * .34},${y1 - .3}" stroke="${chrome}" stroke-width="1.1" fill="none"/>`;
  if (car.mascot) s += `<path d="M${cx},${y0 + 1.6} l1,1.6 h-2Z" fill="${chrome}"/>`;
  if (car.flags) s += [-1, 1].map((sg) => `<line x1="${(cx + sg * W * .36).toFixed(2)}" y1="${Y(.06)}" x2="${(cx + sg * W * .36).toFixed(2)}" y2="${Y(.03)}" stroke="${chrome}" stroke-width=".5"/><rect x="${(cx + sg * W * .36 - (sg < 0 ? 3.6 : 0)).toFixed(2)}" y="${Y(.03) - .2}" width="3.6" height="2.2" fill="${sg < 0 ? '#1f3a75' : '#c8102e'}"/>`).join('');
  // 後ろ：テールランプ・マフラー・羽
  const tl = W * .2, ty = y1 - 2.2;
  if (['wedge', 'hyper', 'racer', 'gt', 'gt911'].includes(car.prof)) s += `<rect x="${cx - W * .36}" y="${ty}" width="${W * .72}" height="1" rx=".5" fill="#ff3a2a"/>`;
  else s += `<rect x="${x0 + 2.5}" y="${ty - .2}" width="${tl}" height="1.6" rx=".6" fill="#ff3a2a"/><rect x="${x1 - 2.5 - tl}" y="${ty - .2}" width="${tl}" height="1.6" rx=".6" fill="#ff3a2a"/>`;
  const pipe = (x) => `<circle cx="${x}" cy="${y1 + .3}" r=".9" fill="${chromeDk}" stroke="#333" stroke-width=".3"/>`;
  if (car.quadExhaust) s += [-.28, -.18, .18, .28].map((k) => pipe(cx + W * k)).join('');
  else if (car.tripleExhaust) s += [-.06, 0, .06].map((k) => pipe(cx + W * k * 1.4)).join('');
  if (car.spoiler === 'lip') s += `<rect x="${cx - W * .3}" y="${Y(.84)}" width="${W * .6}" height="1.4" rx=".7" fill="rgba(0,0,0,.6)"/>`;
  if (car.spoiler === 'duck') s += `<path d="M${cx - W * .36},${y1 - 3.2} Q${cx},${y1 - 4.6} ${cx + W * .36},${y1 - 3.2}" stroke="rgba(0,0,0,.55)" stroke-width="1.3" fill="none"/>`;
  if (car.spoiler === 'wing') s += `<rect x="${x0 - .5}" y="${y1 - 4.2}" width="${W + 1}" height="2.6" rx="1.2" fill="#15171a"/>`;
  if (car.spoiler === 'bigwing') s += `<rect x="${x0 - 2.5}" y="${y1 - 5}" width="${W + 5}" height="3.4" rx="1" fill="#15171a"/>` + [-1, 1].map((sg) => `<rect x="${(cx + sg * W * .2 - .6).toFixed(2)}" y="${y1 - 7}" width="1.2" height="2.4" fill="#15171a"/><rect x="${(sg < 0 ? x0 - 3 : x1 + 1.6).toFixed(2)}" y="${y1 - 6}" width="1.4" height="5.4" rx=".5" fill="#15171a"/>`).join('');
  if (car.goldAccent) s += `<path d="${body}" fill="none" stroke="${gold}" stroke-width=".7" clip-path="url(#${id}hood)"/>` + `<rect x="${x0 - 2.5}" y="${y1 - 5}" width="${W + 5}" height=".7" fill="${gold}"/>`;
  if (car.goldTrim) s += `<path d="${body}" fill="none" stroke="${gold}" stroke-width=".8" transform="translate(${cx} ${y0 + L / 2}) scale(.9 .95) translate(${-cx} ${-(y0 + L / 2)})"/>`;
  // 旅の装備（レベル10でルーフキャリア、レベル20で旗）：今までの車と同じ
  if (car.gear >= 1 && !car.open) { const tm = ((car.glassF || .3) + (car.glassR || .7)) / 2; s += `<rect x="${x0 + W * .22}" y="${Y(tm - .09)}" width="${W * .56}" height="${L * .18}" rx="1.5" fill="none" stroke="#2a2320" stroke-width="1.4"/><rect x="${x0 + W * .3}" y="${Y(tm - .055)}" width="${W * .4}" height="${L * .11}" rx="1.5" fill="#c98b3c"/>`; }
  if (car.gear >= 2) s += `<line x1="${x1 - 3}" y1="${y1 - 4}" x2="${x1 + 4}" y2="${y1 + 4}" stroke="#2a2320" stroke-width="1.2"/><path d="M${x1 + 4},${y1 + 4} l5,-1 -2,4 z" fill="#e0423a"/>`;
  const defs = `<defs>
<linearGradient id="${id}sh" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".18" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset=".82" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
<linearGradient id="${id}g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff4b0"/><stop offset=".35" stop-color="#f2c230"/><stop offset=".6" stop-color="#ffe680"/><stop offset="1" stop-color="#a87a10"/></linearGradient>
<linearGradient id="${id}rb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff5a5a"/><stop offset=".2" stop-color="#ffb347"/><stop offset=".4" stop-color="#ffe14d"/><stop offset=".6" stop-color="#5ad07a"/><stop offset=".8" stop-color="#5ab4ff"/><stop offset="1" stop-color="#b48cff"/></linearGradient>
<pattern id="${id}cf" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="2" height="2" fill="#1d1f22"/><rect width="1" height="1" fill="#2c2f34"/><rect x="1" y="1" width="1" height="1" fill="#2c2f34"/></pattern>
<clipPath id="${id}b"><path d="${body}"/></clipPath>
<clipPath id="${id}top"><rect x="0" y="${Y(car.glassF || .3)}" width="${vw}" height="${L * ((car.glassR || .8) - (car.glassF || .3) + .07)}"/></clipPath>
<clipPath id="${id}hood"><path d="${body}" transform=""/></clipPath>
</defs>`.replace(`<clipPath id="${id}hood"><path d="${body}" transform=""/></clipPath>`, `<clipPath id="${id}hood"><rect x="0" y="0" width="${vw}" height="${Y((car.glassF || .3) - .01)}"/></clipPath>`);
  return `<svg width="${vw * scale}" height="${vh * scale}" viewBox="0 0 ${vw} ${vh}" xmlns="http://www.w3.org/2000/svg">${defs}${s}</svg>`;
}
const ALL = new Map([...FREE_CARS, ...SC_CARS].map((c) => [c.kind, c]));
const level = (xp) => Math.floor(Math.sqrt((+xp || 0) / 60)) + 1;
// 公開データの car（車の種類）と xp（レベル＝旅の装備）から、配信と同じ車を作る
function carFor(kind, xp) { const base = ALL.get(kind) || FREE_CARS[0], lv = level(xp); return { ...base, gear: lv >= 20 ? 2 : lv >= 10 ? 1 : 0 }; }
window.CARSIM = { FREE_CARS, SC_CARS, carSVG, carFor, byKind: (k) => ALL.get(k) || null };
})();
