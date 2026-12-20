/* 宇宙の旅：みんなの合計距離を宇宙スケールで描く（サイトにそのまま持っていける部品） */
(() => {
  const AU = 149597870, LY = 9460730472580.8, C = 299792.458;
  // k: body=天体の絵あり / mark=目印（目盛りだけ）
  const MILES = [
    { km: 40075, n: '地球1周', k: 'mark', s: '赤道の長さ 約4万75km' },
    { km: 384400, n: '月', k: 'moon', s: '地球から月までの平均 約38万4,400km' },
    { km: 768800, n: '月まで1往復', k: 'mark' },
    { km: 1000000, n: '100万km', k: 'mark' },
    { km: 2573000, n: '地球が1日に進む距離', k: 'mark', s: '地球は太陽のまわりを秒速約29.8kmで回り、1日で約257万km進みます' },
    { km: 3075200, n: '月まで4往復', k: 'mark' },
    { km: 4373000, n: '太陽のまわり1周', k: 'mark', s: '太陽の直径 約139万kmの円周' },
    { km: 7688000, n: '月まで10往復', k: 'mark' },
    { km: 10000000, n: '1,000万km', k: 'mark' },
    { km: 20000000, n: '2,000万km', k: 'mark' },
    { km: 30000000, n: '3,000万km', k: 'mark' },
    { km: 39500000, n: '金星', k: 'venus', s: 'いちばん近づいたときの距離 約3,950万km' },
    { km: 55800000, n: '火星', k: 'mars', s: 'いちばん近づいたときの距離 約5,580万km' },
    { km: 82100000, n: '水星', k: 'mercury', s: 'いちばん近づいたときの距離 約8,210万km' },
    { km: 100000000, n: '1億km', k: 'mark' },
    { km: AU, n: '太陽', k: 'sun', s: '地球から太陽まで 約1億4,960万km（1天文単位）' },
    { km: 590700000, n: '木星', k: 'jupiter', s: 'いちばん近づいたときの距離 約5億9,070万km' },
    { km: 1201300000, n: '土星', k: 'saturn', s: 'いちばん近づいたときの距離 約12億130万km' },
    { km: 2586500000, n: '天王星', k: 'uranus', s: 'いちばん近づいたときの距離 約25億8,650万km' },
    { km: 4310500000, n: '海王星', k: 'neptune', s: 'いちばん近づいたときの距離 約43億1,050万km' },
    { km: 25900000000, n: '1光日', k: 'probe', s: '光が1日で進む距離。探査機ボイジャー1号が2026年11月に到達' },
    { km: LY, n: '1光年', k: 'mark', s: '光が1年で進む距離 約9兆4,600億km' },
    { km: 4.24 * LY, n: 'プロキシマ・ケンタウリ', k: 'star', s: '太陽のつぎに近い恒星 約4.24光年' }
  ];
  const BODY = (m) => m.k !== 'mark';
  const LMIN = 4, LMAX = Math.log10(6e13);

  // ---- 数字を日本語の単位で ----
  const c3 = (v) => Math.round(v).toLocaleString('ja-JP');
  function jp(km) {
    if (km < 1e5) return c3(km) + 'km';
    if (km < 1e8) { const m = km / 1e4; return (m < 100 ? (Math.round(m * 10) / 10) : c3(m)) + '万km'; }
    if (km < 1e12) {
      const o = Math.floor(km / 1e8), r = Math.round((km - o * 1e8) / 1e4);
      if (o >= 100 || r === 0) return c3(km / 1e8) + '億km';
      return o + '億' + c3(r) + '万km';
    }
    const t = km / 1e12; return (t < 100 ? Math.round(t * 10) / 10 : c3(t)) + '兆km';
  }
  function eta(rest, pace, from) {
    if (rest <= 0) return '到着';
    if (!(pace > 0)) return '';
    const d = rest / pace;
    if (d < 1.5) return '今のペースで約1日';
    if (d < 60) return `今のペースで約${Math.round(d)}日`;
    if (d < 365 * 40) { const t = new Date(from.getTime() + d * 864e5); return `今のペースで${t.getFullYear()}年${t.getMonth() + 1}月ごろ`; }
    const y = d / 365.25; return `今のペースで約${y < 1e4 ? c3(y) : c3(y / 1e4) + '万'}年後`;
  }
  const state = (km) => {
    const i = MILES.findIndex((m) => m.km > km);
    const next = i < 0 ? null : MILES[i];
    const prev = i === 0 ? null : MILES[(i < 0 ? MILES.length : i) - 1];
    const nb = MILES.find((m) => BODY(m) && m.km > km) || null;
    const pb = [...MILES].reverse().find((m) => BODY(m) && m.km <= km) || null;
    return { next, prev, nb, pb };
  };

  // ---- 星空（毎回同じ並び） ----
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function stars(ctx, w, h, seed, n) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, s = r(), a = 0.25 + r() * 0.75;
      ctx.fillStyle = s > 0.93 ? `rgba(255,214,226,${a})` : s > 0.86 ? `rgba(200,220,255,${a})` : `rgba(255,255,255,${a * 0.8})`;
      ctx.beginPath(); ctx.arc(x, y, s > 0.97 ? 1.6 : s > 0.8 ? 1.05 : 0.6, 0, 7); ctx.fill();
    }
    // 天の川：斜めの淡い帯（帯の幅方向にぼかす）
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-0.32);
    const g = ctx.createLinearGradient(0, -h * 0.16, 0, h * 0.16);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.4, 'rgba(232,87,126,0.06)'); g.addColorStop(0.6, 'rgba(170,190,255,0.06)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(-w, -h * 0.16, w * 2, h * 0.32); ctx.restore();
    for (let i = 0; i < n * 0.8; i++) {
      const u = r() * w * 1.4 - w * 0.2, v = (r() - 0.5) * h * 0.22;
      const x = w / 2 + (u - w / 2) * Math.cos(-0.32) - v * Math.sin(-0.32), y = h / 2 + (u - w / 2) * Math.sin(-0.32) + v * Math.cos(-0.32);
      ctx.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.35})`; ctx.fillRect(x, y, 1, 1);
    }
  }

  // ---- 天体の絵（光は左上から） ----
  function ball(ctx, x, y, r, a, b) { const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function shade(ctx, x, y, r) {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
    ctx.fillStyle = 'rgba(4,3,10,0.55)'; ctx.beginPath(); ctx.arc(x + r * 0.55, y + r * 0.5, r * 1.05, 0, 7); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = Math.max(1, r * 0.08); ctx.beginPath(); ctx.arc(x, y, r - ctx.lineWidth / 2, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
  }
  function glow(ctx, x, y, r, col) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function bands(ctx, x, y, r, list) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); for (const [dy, hh, col] of list) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y + dy * r, r * 1.2, hh * r, -0.08, 0, 7); ctx.fill(); } ctx.restore(); }
  function body(ctx, k, x, y, r) {
    if (k === 'earth') {
      glow(ctx, x, y, r * 1.7, 'rgba(110,180,255,0.35)'); ball(ctx, x, y, r, '#7cc4ff', '#1b4c9c');
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); ctx.fillStyle = '#56b06e';
      ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.15, r * 0.42, r * 0.3, 0.6, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + r * 0.35, y + r * 0.35, r * 0.3, r * 0.42, -0.4, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = r * 0.09; ctx.beginPath(); ctx.arc(x + r * 0.1, y - r * 0.55, r * 0.6, 0.2, 1.6); ctx.stroke(); ctx.restore(); shade(ctx, x, y, r);
    } else if (k === 'moon') {
      ball(ctx, x, y, r, '#e9e4de', '#8f8880'); ctx.fillStyle = 'rgba(90,84,78,0.45)';
      for (const [a, b, c] of [[-0.3, -0.2, 0.22], [0.3, 0.25, 0.16], [0.1, -0.45, 0.12]]) { ctx.beginPath(); ctx.arc(x + a * r, y + b * r, c * r, 0, 7); ctx.fill(); }
      shade(ctx, x, y, r);
    } else if (k === 'venus') { ball(ctx, x, y, r, '#fbe7bb', '#c8964c'); bands(ctx, x, y, r, [[-0.3, 0.12, 'rgba(255,245,220,0.35)'], [0.25, 0.1, 'rgba(180,120,60,0.25)']]); shade(ctx, x, y, r); }
    else if (k === 'mars') { ball(ctx, x, y, r, '#f08a55', '#9a3a1d'); ctx.fillStyle = '#fff4ee'; ctx.beginPath(); ctx.ellipse(x - r * 0.1, y - r * 0.82, r * 0.35, r * 0.16, 0, 0, 7); ctx.fill(); bands(ctx, x, y, r, [[0.2, 0.12, 'rgba(110,40,20,0.35)']]); shade(ctx, x, y, r); }
    else if (k === 'mercury') { ball(ctx, x, y, r, '#cfc6bc', '#6c635c'); shade(ctx, x, y, r); }
    else if (k === 'sun') {
      glow(ctx, x, y, r * 3.2, 'rgba(255,190,80,0.35)'); glow(ctx, x, y, r * 1.8, 'rgba(255,220,120,0.55)');
      const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#fffbe6'); g.addColorStop(0.55, '#ffd25a'); g.addColorStop(1, '#f2901c'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    } else if (k === 'jupiter') {
      ball(ctx, x, y, r, '#f3dfbf', '#b98656'); bands(ctx, x, y, r, [[-0.55, 0.1, 'rgba(176,110,60,0.6)'], [-0.15, 0.13, 'rgba(255,240,215,0.55)'], [0.2, 0.11, 'rgba(170,100,55,0.6)'], [0.55, 0.09, 'rgba(240,215,180,0.5)']]);
      ctx.fillStyle = '#c4502f'; ctx.beginPath(); ctx.ellipse(x + r * 0.3, y + r * 0.33, r * 0.2, r * 0.11, 0, 0, 7); ctx.fill(); shade(ctx, x, y, r);
    } else if (k === 'saturn') {
      const ring = (front) => { ctx.save(); ctx.beginPath(); ctx.rect(x - r * 3, front ? y : y - r * 3, r * 6, r * 3); ctx.clip(); ctx.strokeStyle = 'rgba(230,205,150,0.85)'; ctx.lineWidth = r * 0.28; ctx.beginPath(); ctx.ellipse(x, y, r * 1.9, r * 0.55, -0.25, 0, 7); ctx.stroke(); ctx.strokeStyle = 'rgba(160,130,90,0.7)'; ctx.lineWidth = r * 0.08; ctx.beginPath(); ctx.ellipse(x, y, r * 1.55, r * 0.43, -0.25, 0, 7); ctx.stroke(); ctx.restore(); };
      ring(false); ball(ctx, x, y, r, '#f6e2ad', '#b9934e'); bands(ctx, x, y, r, [[-0.3, 0.12, 'rgba(255,245,215,0.45)'], [0.25, 0.1, 'rgba(160,120,60,0.35)']]); shade(ctx, x, y, r); ring(true);
    } else if (k === 'uranus') { ball(ctx, x, y, r, '#c9f4f6', '#4fa6b6'); shade(ctx, x, y, r); }
    else if (k === 'neptune') { ball(ctx, x, y, r, '#8aa6ff', '#2236a0'); bands(ctx, x, y, r, [[0.1, 0.08, 'rgba(200,215,255,0.35)']]); shade(ctx, x, y, r); }
    else if (k === 'probe') {
      glow(ctx, x, y, r * 2.2, 'rgba(255,255,255,0.18)'); ctx.strokeStyle = '#e8e6f0'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x - r * 1.4, y + r * 0.2); ctx.lineTo(x + r * 1.6, y - r * 0.5); ctx.moveTo(x, y); ctx.lineTo(x - r * 0.3, y + r * 1.3); ctx.stroke();
      ctx.fillStyle = '#d8d4e2'; ctx.beginPath(); ctx.ellipse(x, y, r * 0.75, r * 0.32, -0.9, 0, 7); ctx.fill(); ctx.fillStyle = '#9c97ab'; ctx.beginPath(); ctx.ellipse(x + r * 0.05, y + r * 0.05, r * 0.45, r * 0.18, -0.9, 0, 7); ctx.fill();
    } else if (k === 'star') {
      glow(ctx, x, y, r * 3, 'rgba(255,90,70,0.35)'); const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#ffe2d2'); g.addColorStop(0.5, '#ff7a55'); g.addColorStop(1, '#c8321e'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  }
  const SIZE = { earth: 15, moon: 6, venus: 9, mars: 7.5, mercury: 5.5, sun: 24, jupiter: 17, saturn: 12, uranus: 10, neptune: 10, probe: 6, star: 11 };

  // みんなの車（横向き、右へ進む）
  function car(ctx, x, y, s, ang) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    const beam = ctx.createLinearGradient(10, 0, 60, 0); beam.addColorStop(0, 'rgba(255,245,200,0.55)'); beam.addColorStop(1, 'rgba(255,245,200,0)');
    ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(11, -2); ctx.lineTo(60, -12); ctx.lineTo(60, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8577e'; ctx.beginPath(); ctx.moveTo(-13, 3); ctx.lineTo(-13, -3); ctx.quadraticCurveTo(-12, -6, -7, -6.5); ctx.lineTo(-4, -12); ctx.quadraticCurveTo(-3, -13.5, -1, -13.5); ctx.lineTo(5, -13.5); ctx.quadraticCurveTo(7, -13.5, 8, -12); ctx.lineTo(11, -6.5); ctx.quadraticCurveTo(13, -6, 13, -3); ctx.lineTo(13, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd1dc'; ctx.beginPath(); ctx.moveTo(-2.5, -7.5); ctx.lineTo(-0.5, -11.8); ctx.lineTo(2, -11.8); ctx.lineTo(2, -7.5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(3.5, -7.5); ctx.lineTo(3.5, -11.8); ctx.lineTo(5.6, -11.8); ctx.lineTo(8, -7.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-13, 0.5, 26, 2.5);
    ctx.fillStyle = '#fff6c8'; ctx.fillRect(11.2, -4.6, 1.8, 2.2);
    for (const wx of [-7.5, 7]) { ctx.fillStyle = '#231a22'; ctx.beginPath(); ctx.arc(wx, 3.5, 3.4, 0, 7); ctx.fill(); ctx.fillStyle = '#cfc8d6'; ctx.beginPath(); ctx.arc(wx, 3.5, 1.3, 0, 7); ctx.fill(); }
    ctx.restore();
  }

  function setup(cv) {
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); return { ctx, w, h };
  }
  function label(ctx, placed, x, y, t, sub, opt) {
    ctx.font = `${opt.b ? 700 : 400} ${opt.fs}px "M PLUS Rounded 1c", sans-serif`;
    const tw = Math.max(ctx.measureText(t).width, sub ? ctx.measureText(sub).width * 0.85 : 0), th = sub ? opt.fs * 2.25 : opt.fs * 1.2;
    let lx = x - tw / 2; lx = Math.max(6, Math.min(opt.w - tw - 6, lx));
    const ly = opt.up ? y - th : y;
    const box = [lx - 3, ly - 2, tw + 6, th + 4];
    if (!opt.force && placed.some((p) => box[0] < p[0] + p[2] && p[0] < box[0] + box[2] && box[1] < p[1] + p[3] && p[1] < box[1] + box[3])) return false;
    placed.push(box);
    ctx.fillStyle = opt.col || '#f4eef8'; ctx.textBaseline = 'top'; ctx.fillText(t, lx, ly);
    if (sub) { ctx.font = `400 ${Math.round(opt.fs * 0.85)}px "M PLUS Rounded 1c", sans-serif`; ctx.fillStyle = 'rgba(232,224,240,0.72)'; ctx.fillText(sub, lx, ly + opt.fs * 1.2); }
    return true;
  }

  // ---- 全体図（対数） ----
  function drawMap(cv, km, top = 0) {
    const { ctx, w, h: H } = setup(cv);
    const h = H;
    const bg = ctx.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#04050b'); bg.addColorStop(1, '#0c0911'); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    stars(ctx, w, h, 7, Math.round(w * h / 900));
    const pad = Math.max(26, w * 0.045), sc = Math.max(0.62, Math.min(1.25, w / 900));
    const X = (v) => pad + (Math.max(LMIN, Math.log10(Math.max(v, 1))) - LMIN) / (LMAX - LMIN) * (w - pad * 2);
    const T = Math.min(top, h * 0.55), A = h - T, Y = (x) => T + A * 0.58 - Math.sin((x - pad) / (w - pad * 2) * Math.PI) * A * 0.14;
    // 目盛り
    const units = ['1万', '10万', '100万', '1000万', '1億', '10億', '100億', '1000億', '1兆', '10兆'];
    ctx.font = `400 ${w < 560 ? 11 : 12}px "M PLUS Rounded 1c", sans-serif`; ctx.textBaseline = 'alphabetic';
    units.forEach((u, i) => { const x = X(10 ** (i + 4)); ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, T + 6); ctx.lineTo(x, h - 22); ctx.stroke(); if (w >= 560 || i % 2 === 0) { ctx.fillStyle = 'rgba(230,220,240,0.5)'; ctx.fillText(u + 'km', x - 12, h - 8); } });
    // オールトの雲（推定のあたり）
    const r = rng(3), ox0 = X(2000 * AU), ox1 = X(100000 * AU);
    for (let i = 0; i < 260 * sc; i++) { const x = ox0 + r() * (ox1 - ox0), yy = Y(x) + (r() - 0.5) * A * 0.6 * Math.sin(Math.PI * (x - ox0) / (ox1 - ox0) * 0.9 + 0.15); ctx.fillStyle = `rgba(170,200,255,${0.12 + r() * 0.25})`; ctx.fillRect(x, yy, 1.4, 1.4); }
    // 道のり
    ctx.setLineDash([3, 6]); ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let x = pad; x <= w - pad; x += 4) (x === pad ? ctx.moveTo : ctx.lineTo).call(ctx, x, Y(x)); ctx.stroke(); ctx.setLineDash([]);
    const cx = X(km);
    const tg = ctx.createLinearGradient(pad, 0, cx, 0); tg.addColorStop(0, 'rgba(232,87,126,0.15)'); tg.addColorStop(1, '#ff7fa3');
    ctx.save(); ctx.shadowColor = '#e8577e'; ctx.shadowBlur = 12; ctx.strokeStyle = tg; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.beginPath();
    for (let x = pad; x <= cx; x += 3) (x === pad ? ctx.moveTo : ctx.lineTo).call(ctx, x, Y(x)); ctx.lineTo(cx, Y(cx)); ctx.stroke(); ctx.restore();
    // 天体
    const st = state(km), placed = [], fs = w < 560 ? 12 : 13;
    const ang = Math.atan2(Y(cx + 2) - Y(cx - 2), 4);
    const carS = Math.max(0.85, sc * 1.05), cy = Y(cx);
    placed.push([cx - 16 * carS, cy - 16 * carS, 32 * carS + 40, 22 * carS]);
    body(ctx, 'earth', X(1), Y(X(1)), SIZE.earth * sc);
    const bodies = MILES.filter(BODY);
    bodies.forEach((m, i) => { const x = X(m.km), off = (m.k === 'sun' || m.k === 'star' || m.k === 'probe') ? 0 : (i % 2 ? -1 : 1) * A * 0.15; m._x = x; m._y = Y(x) + off; m._r = SIZE[m.k] * sc;
      if (off) { ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, Y(x)); ctx.lineTo(x, m._y); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(x, Y(x), 2, 0, 7); ctx.fill(); } });
    [...bodies].sort((a, b) => (b.k === 'sun') - (a.k === 'sun')).forEach((m) => body(ctx, m.k, m._x, m._y, m._r));
    MILES.filter((m) => !BODY(m)).forEach((m) => { const x = X(m.km); ctx.fillStyle = m.km <= km ? '#ff9db8' : 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(x, Y(x), m.n.includes('光年') ? 3 : 1.8, 0, 7); ctx.fill(); });
    // 車（先に描いて場所をとる）
    car(ctx, cx, cy - 4 * carS, carS, ang);
    // ラベル：近い目標→主要→その他
    const pri = (m) => (m === st.nb ? 0 : m === st.next ? 1 : ['moon', 'sun', 'star', 'probe'].includes(m.k) ? 2 : BODY(m) ? 3 : 5);
    label(ctx, placed, X(1), Y(X(1)) + SIZE.earth * sc + 6, '地球', '', { fs, w, b: true });
    [...MILES].sort((a, b) => pri(a) - pri(b)).forEach((m) => {
      const isB = BODY(m), x = isB ? m._x : X(m.km), y = isB ? m._y : Y(x), rr = isB ? m._r : 2;
      const up = isB ? (y < Y(x) || m.k === 'sun' || m.k === 'probe') : true;
      const reached = m.km <= km, t = m.n, sub = m === st.nb || m === st.next ? `あと${jp(m.km - km)}` : (isB ? jp(m.km) : '');
      if (!isB && m !== st.next && pri(m) > 4 && !m.n.includes('光年')) return;
      label(ctx, placed, x, up ? y - rr - 5 : y + rr + 5, t, sub, { fs, w, up, b: isB, col: m === st.nb || m === st.next ? '#ffb3c8' : reached ? '#ffd9e3' : '#f4eef8' });
    });
    if (w >= 560) { ctx.font = `400 12px "M PLUS Rounded 1c", sans-serif`; ctx.fillStyle = 'rgba(190,210,255,0.55)'; ctx.textBaseline = 'top'; ctx.fillText('オールトの雲（推定）', ox0 + 8, T + A * 0.12); }
  }

  // ---- いまの区間（実際の比率） ----
  function drawLeg(cv, km) {
    const { ctx, w, h } = setup(cv);
    const bg = ctx.createLinearGradient(0, 0, w, 0); bg.addColorStop(0, '#0b0910'); bg.addColorStop(1, '#120c16'); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    stars(ctx, w, h, 11, Math.round(w * h / 1400));
    const st = state(km), a = st.pb ? st.pb.km : 0, b = st.nb ? st.nb.km : km * 2;
    const pad = Math.max(34, w * 0.06), sc = Math.max(0.8, Math.min(1.3, w / 800)), y = h * 0.56;
    const X = (v) => pad + (v - a) / (b - a) * (w - pad * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.setLineDash([3, 6]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(w - pad, y); ctx.stroke(); ctx.setLineDash([]);
    const cx = X(Math.min(km, b));
    ctx.save(); ctx.shadowColor = '#e8577e'; ctx.shadowBlur = 10; const g = ctx.createLinearGradient(pad, 0, cx, 0); g.addColorStop(0, 'rgba(232,87,126,0.2)'); g.addColorStop(1, '#ff7fa3'); ctx.strokeStyle = g; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(cx, y); ctx.stroke(); ctx.restore();
    const placed = [], fs = w < 560 ? 12 : 13;
    const lk = st.pb ? st.pb.k : 'earth', rk = st.nb ? st.nb.k : null;
    body(ctx, lk, pad, y, (SIZE[lk] || 12) * sc * 1.25); if (rk) body(ctx, rk, w - pad, y, SIZE[rk] * sc * 1.5);
    car(ctx, cx, y - 5 * sc, sc * 1.25, 0); placed.push([cx - 18 * sc, y - 24 * sc, 36 * sc + 30, 30 * sc]);
    label(ctx, placed, pad, y + 22 * sc, st.pb ? st.pb.n : '地球', '', { fs, w, b: true, force: true });
    if (st.nb) label(ctx, placed, w - pad, y + SIZE[rk] * sc * 1.5 + 8, st.nb.n, jp(st.nb.km), { fs, w, b: true, force: true });
    MILES.filter((m) => m.km > a && m.km < b && !BODY(m)).forEach((m, i) => {
      const x = X(m.km), done = m.km <= km; ctx.strokeStyle = done ? '#ff9db8' : 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7); ctx.stroke();
      const up = i % 2 === 0; label(ctx, placed, x, up ? y - 14 : y + 14, m.n, '', { fs: fs - 1, w, up, col: m === st.next ? '#ffb3c8' : done ? '#ffd9e3' : '#d8d0e0' });
    });
  }

  window.SpaceTrip = { MILES, jp, eta, state, drawMap, drawLeg, C };
})();
