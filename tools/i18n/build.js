// 多言語の辞書を作る：tools/i18n/dict*.tsv と rules.json → public/i18n_dict.js
// 使い方：node tools/i18n/build.js （繁體中文は简体中文から opencc-js で作る。TSV の5列目があればそちらを使う）
const fs = require('fs');
const path = require('path');
const OpenCC = require('opencc-js');
const tw = OpenCC.Converter({ from: 'cn', to: 'twp' });

const DIR = __dirname;
const OUT = path.join(DIR, '..', '..', 'public', 'i18n_dict.js');
const PH = /\{(?:n\d?|t\d?|q)\}/g;
const count = (s) => (s.match(PH) || []).filter((x) => x.startsWith('{n')).length;
// 繁體にするとき {q} などの印や「!乗る」のようなコマンドは変えない
const toTw = (s) => s.split(/(\{[^}]*\}|![^\s　）)」]+)/).map((p, i) => (i % 2 ? p : tw(p))).join('');

const dict = {};
const warn = [];
for (const f of fs.readdirSync(DIR).filter((f) => /^dict\d*\.tsv$/.test(f)).sort()) {
  fs.readFileSync(path.join(DIR, f), 'utf8').split(/\r?\n/).forEach((line, i) => {
    if (!line.trim() || line.startsWith('#')) return;
    const c = line.split('\t');
    if (c.length < 4) { warn.push(`${f}:${i + 1} 列が足りません`); return; }
    const [ja, en, hans, ko, hant] = c;
    if (dict[ja]) warn.push(`${f}:${i + 1} 重複 ${ja}`);
    const e = { en, 'zh-Hans': hans, 'zh-Hant': hant && hant.trim() ? hant : toTw(hans), ko };
    // 英語は「万・億・兆」をふつうの数字に直してから引くので、英語だけ別のかぎでも引けるようにする
    const n = count(ja);
    for (const [k, v] of Object.entries(e)) {
      const m = count(v);
      const unit = /\{n\}(?:万|億|兆)/.test(ja);
      if (m > n || (m < n && !unit && k !== 'en')) warn.push(`${f}:${i + 1} 数字の数が違います（${k}: ${m} / ${n}）${ja}`);
    }
    dict[ja] = e;
  });
}
// 英語用：「{n}万{n}km」のようなかぎを「{n}km」にした別のかぎ（ほかにないときだけ）
for (const [ja, e] of Object.entries(dict)) {
  if (!/(万|億|兆)/.test(ja)) continue;
  const k = ja.replace(/\{n\}(?:(?:兆|億|万)\{n\})*(?:兆|億|万)(?:\{n\})?/g, '{n}');
  if (k !== ja && !dict[k]) dict[k] = { en: e.en };
  else if (k !== ja && dict[k] && dict[k].en == null) dict[k].en = e.en;
}
// 都道府県の短い名前（地図の県名：「宮城」など）
const terms = {};
{
  const vm = require('vm');
  const sb = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(DIR, '..', '..', 'public', 'i18n_terms.js'), 'utf8'), sb);
  Object.assign(terms, sb.window.I18N_TERMS);
}
for (const [ja, e] of Object.entries(terms)) {
  if (!/[県府都]$/.test(ja)) continue;
  const short = ja.replace(/[県府都]$/, '');
  if (!dict[short] && !terms[short]) dict[short] = { en: e.en, 'zh-Hans': e['zh-Hans'].replace(/[县府都]$/, ''), 'zh-Hant': e['zh-Hant'].replace(/[縣府都]$/, ''), ko: e.ko.replace(/(현|부|도)$/, '') };
}
const rules = JSON.parse(fs.readFileSync(path.join(DIR, 'rules.json'), 'utf8')).map(([p, e]) => [p, { ...e, 'zh-Hant': e['zh-Hant'] || toTw(e['zh-Hans']) }]);

const body = `// 多言語の辞書（tools/i18n/build.js で作る。直すときは tools/i18n/dict*.tsv を直して作り直す）
window.I18N_DICT=${JSON.stringify(dict)};
window.I18N_RULES=${JSON.stringify(rules)};
`;
fs.writeFileSync(OUT, body);
console.log(`語: ${Object.keys(dict).length} / 規則: ${rules.length} / ${Math.round(body.length / 1024)}KB → ${OUT}`);
if (warn.length) console.log('注意:\n' + warn.join('\n'));
