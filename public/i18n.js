// 多言語：画面に出た日本語を、選んだ言葉に置きかえる（辞書は i18n_dict.js の window.I18N_DICT）
// site.js には手を入れず、画面に文字が入るたびに（MutationObserver）置きかえる。
// 数字は {n} として辞書を引き、訳文の {n}（または {n1} {n2}…）に戻す。
// キャラ名・都道府県などの「言葉」は {t} として引ける（例：「{t}へ」）。
// ドライバーの名前・町の名前・おみやげの名前は辞書にないので、そのまま日本語で出る。
(function () {
  const LANGS = [['ja', '日本語'], ['en', 'English'], ['zh-Hans', '简体中文'], ['zh-Hant', '繁體中文'], ['ko', '한국어']];
  const OK = new Set(LANGS.map((l) => l[0]));
  function fromNav() {
    for (const n of navigator.languages || [navigator.language || 'ja']) {
      const s = String(n).toLowerCase();
      if (s.startsWith('ja')) return 'ja';
      if (/^zh-(tw|hk|mo|hant)/.test(s)) return 'zh-Hant';
      if (s.startsWith('zh')) return 'zh-Hans';
      if (s.startsWith('ko')) return 'ko';
      if (s.startsWith('en')) return 'en';
    }
    return 'ja';
  }
  let L = 'ja';
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q && OK.has(q)) localStorage.setItem('lang', q);
    const s = localStorage.getItem('lang');
    L = s && OK.has(s) ? s : fromNav();
  } catch (e) { L = fromNav(); }
  document.documentElement.lang = L;
  const miss = new Set();
  window.I18N = { lang: L, langs: LANGS, miss };

  // 言葉の切りかえ（ヘッダーの右上）
  function switcher() {
    const cta = document.querySelector('header .cta');
    if (!cta || document.getElementById('langsel')) return;
    const s = document.createElement('select');
    s.id = 'langsel'; s.className = 'langsel'; s.setAttribute('aria-label', 'Language');
    s.setAttribute('data-noi18n', '');
    s.innerHTML = LANGS.map(([k, n]) => `<option value="${k}"${k === L ? ' selected' : ''}>${n}</option>`).join('');
    s.addEventListener('change', () => { try { localStorage.setItem('lang', s.value); } catch (e) {} const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.toString()); });
    cta.appendChild(s);
  }
  switcher();
  if (L === 'ja') return;

  const D = window.I18N_DICT || {};
  const T = window.I18N_TERMS || {};
  const TK = Object.keys(T).sort((a, b) => b.length - a.length);
  const TRE = TK.length ? new RegExp(TK.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g') : null;
  const JP = /[ぁ-んァ-ヶ一-龯々〆〜ー]/;
  const NUM = /\d[\d,]*(?:\.\d+)?/g;
  const pickL = (e) => (e == null ? null : typeof e === 'string' ? e : e[L] != null ? e[L] : null);
  const esc = (k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // 形で引く規則（町の名前など、辞書にない言葉がまざる文）。{T} は言葉のどれか
  const RULES = (window.I18N_RULES || []).map(([p, e]) => [new RegExp(p.replace('{T}', TK.map(esc).join('|') || '(?!)')), e]);
  // 英語では「38万4,400」「5億9,070万」のような数字を 384,400 のようにしてから引く
  const UNIT = { '兆': 1e12, '億': 1e8, '万': 1e4 };
  const UNUM = /(?:\d[\d,]*(?:\.\d+)?(?:兆|億|万))+(?:\d[\d,]*(?:\.\d+)?(?![\d,.]*(?:兆|億|万)))?/g;
  function plainNum(s) {
    let v = 0;
    s.replace(/(\d[\d,]*(?:\.\d+)?)(兆|億|万)?/g, (m, n, u) => { v += parseFloat(n.replace(/,/g, '')) * (u ? UNIT[u] : 1); return m; });
    return Math.round(v).toLocaleString('en-US');
  }
  function fill(tpl, nums, terms, qs) {
    let i = 0, j = 0, k = 0;
    return tpl.replace(/\{n(\d)?\}|\{t(\d)?\}|\{q\}/g, (m, a, b) => {
      if (m === '{q}') return (qs && qs[k++]) ?? '';
      if (m[1] === 'n') return a ? (nums[a - 1] ?? '') : (nums[i++] ?? '');
      const w = b ? terms[b - 1] : terms[j++];
      return w == null ? '' : (pickL(T[w]) ?? w);
    });
  }
  function tr(s, quiet) {
    if (!JP.test(s)) return null;
    const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
    let core = m[2].replace(/\s+/g, ' ');
    if (L === 'en' && /\d(?:兆|億|万)/.test(core)) {
      core = core.replace(UNUM, plainNum);
      if (!JP.test(core)) return m[1] + core.replace(/(\d)km/g, '$1 km') + m[3];
    }
    const o = look(core);
    if (o != null) return m[1] + o + m[3];
    if (!quiet) miss.add(core.replace(NUM, '{n}'));
    return null;
  }
  function look(core) {
    const nums = [];
    const key = core.replace(NUM, (x) => { nums.push(x); return '{n}'; });
    let out = pickL(D[key]);
    if (out == null && T[key]) out = pickL(T[key]);
    if (out != null) return fill(out, nums, []);
    // 言葉（{t}）→ かぎかっこの中身（{q}、そのまま残す）の順にまとめて引く
    const terms = [];
    const k2 = TRE ? key.replace(TRE, (w) => { terms.push(w); return '{t}'; }) : key;
    if (terms.length) { const o2 = pickL(D[k2]); if (o2 != null) return fill(o2, nums, terms); }
    const qs = [];
    const k3 = k2.replace(/「([^「」]*)」/g, (w, c) => { qs.push(c); return '「{q}」'; });
    if (qs.length) { const o3 = pickL(D[k3]); if (o3 != null) return fill(o3, nums, terms, qs); }
    for (const [re, e] of RULES) {
      const g = core.match(re);
      if (!g) continue;
      const tpl = pickL(e);
      if (tpl == null) continue;
      return tpl.replace(/\$(\d)/g, (x, i) => { const v = g[i] || ''; return (JP.test(v) && tr(v, true)) || v; });
    }
    return null;
  }
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'NOSCRIPT']);
  const done = new WeakMap();
  function textNode(n) {
    const p = n.parentNode;
    if (!p || SKIP.has(p.nodeName) || (p.closest && p.closest('[data-noi18n]'))) return;
    if (done.get(n) === n.data) return;
    const o = tr(n.data);
    if (o != null && o !== n.data) n.data = o;
    done.set(n, n.data);
  }
  const ATTR = ['placeholder', 'title', 'aria-label', 'alt'];
  function attrs(el) {
    if (el.closest('[data-noi18n]')) return;
    for (const a of ATTR) { const v = el.getAttribute(a); if (v && JP.test(v)) { const o = tr(v); if (o != null) el.setAttribute(a, o); } }
  }
  function walk(root) {
    if (root.nodeType === 3) return textNode(root);
    if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
    attrs(root);
    for (const el of root.querySelectorAll('[placeholder],[title],[aria-label],[alt]')) attrs(el);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) textNode(n);
  }
  const t0 = tr(document.title); if (t0) document.title = t0;
  walk(document.body);
  new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === 'characterData') textNode(m.target);
      else if (m.type === 'attributes') attrs(m.target);
      else for (const n of m.addedNodes) walk(n);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
})();
