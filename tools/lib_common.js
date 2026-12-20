// 書き出しスクリプトと配信プログラム用の部品で共通に使うもの（Node.js 18 以上）
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const TOOLS = __dirname;
const STATE = path.join(TOOLS, 'state');

function loadConfig() {
  const p = path.join(TOOLS, 'config.json');
  if (!fs.existsSync(p)) throw new Error(`設定ファイルがありません: ${p}\nconfig.example.json をコピーして config.json を作ってください。`);
  const c = JSON.parse(fs.readFileSync(p, 'utf8'));
  c.siteUrl = String(c.siteUrl || '').replace(/\/+$/, '');
  if (!/^https:\/\//.test(c.siteUrl) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(c.siteUrl)) throw new Error('config.json の siteUrl は https:// から書いてください');
  if (!c.adminSecret || String(c.adminSecret).length < 24) throw new Error('config.json の adminSecret が短すぎます（24文字以上）');
  return c;
}

function readJson(p, dflt) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return dflt; }
}
function writeJson(p, v) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const tmp = p + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(v));
  fs.renameSync(tmp, p);
}

function log(msg) {
  const line = `${new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' })} ${msg}`;
  console.log(line);
  try {
    fs.mkdirSync(STATE, { recursive: true });
    const p = path.join(STATE, 'log.txt');
    fs.appendFileSync(p, line + '\n');
    const st = fs.statSync(p);
    if (st.size > 1_000_000) { const t = fs.readFileSync(p, 'utf8'); fs.writeFileSync(p, t.slice(-500_000)); }
  } catch { /* 記録できなくても続ける */ }
}

async function api(cfg, pathName, body) {
  if (typeof fetch !== 'function') throw new Error('Node.js 18 以上が必要です（fetch がありません）');
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 30_000);
  try {
    const r = await fetch(cfg.siteUrl + pathName, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + cfg.adminSecret },
      body: JSON.stringify(body),
      signal: ctl.signal,
    });
    const text = await r.text();
    let j = null;
    try { j = JSON.parse(text); } catch { /* そのまま */ }
    if (!r.ok) throw new Error(`${pathName} が ${r.status} を返しました: ${text.slice(0, 200)}`);
    return j;
  } finally { clearTimeout(t); }
}

// ドライバーIDの作り方（tools/check_driver_id.js で確かめて config.json の driverId に書く）
function driverIdOf(cfg, channelId) {
  const d = cfg.driverId || {};
  if (!d.algo) throw new Error('config.json の driverId がまだ設定されていません（check_driver_id.js で確かめてください）');
  const h = crypto.createHash(d.algo).update(String(d.prefix || '') + String(channelId) + String(d.suffix || '')).digest(d.encoding === 'base64url' ? 'base64url' : 'hex');
  return h.slice(0, d.length || 10);
}

// 中身が同じなら同じ文字列になるように、キーを並べ替えてから JSON にする
function stable(v) {
  if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}';
  return JSON.stringify(v);
}
const hashOf = (v) => crypto.createHash('sha1').update(stable(v)).digest('base64url');

module.exports = { TOOLS, STATE, loadConfig, readJson, writeJson, log, api, driverIdOf, stable, hashOf };
