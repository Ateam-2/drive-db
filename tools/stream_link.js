// 配信プログラム（app.js）に足す !連携 と !データ削除 の処理。
// app.js のコマンドを振り分けている所から呼んでください（差し込み方は 手順書 と下の「使い方」）。
//
// 使い方（app.js 側の例）:
//   const siteLink = require('./tools/stream_link');           // ← tools フォルダの場所に合わせる
//   // コマンドを読む所で（text はチャットの本文、channelId は投稿者のチャンネルID）
//   if (siteLink.isLinkCommand(text)) {
//     siteLink.handleLink(text, channelId).then((msg) => say(msg));   // say は配信の返事を出す関数
//     return;
//   }
//   // 今ある !データ削除 の処理の最後に1行足す
//   siteLink.handleDelete(channelId);
//
// チャットへの返事には、コードやドライバーIDを出さない（全員に見えるため）。
'use strict';
const path = require('path');
const { STATE, loadConfig, readJson, writeJson, log, api, driverIdOf } = require('./lib_common');

const LINK_RE = /^[!！/／]\s*(連携|れんけい|link)\s+([0-9０-９]{6})\s*$/i;

function isLinkCommand(text) {
  return /^[!！/／]\s*(連携|れんけい|link)(\s|$)/i.test(String(text || '').trim());
}

async function handleLink(text, channelId) {
  const en = /link/i.test(text);
  const m = String(text || '').trim().match(LINK_RE);
  if (!m) return en ? 'Type "!link" and the 6-digit code shown on the website.' : 'サイトに出た6桁の数字をつけて「!連携 123456」と打ってください。';
  const code = m[2].normalize('NFKC');
  let cfg, id;
  try { cfg = loadConfig(); id = driverIdOf(cfg, channelId); } catch (e) {
    log('!連携: 設定エラー ' + e.message);
    return en ? 'Linking is not available right now.' : 'いまは連携できません。少し待ってからもう一度どうぞ。';
  }
  try {
    const r = await api(cfg, '/api/admin/link', { code, driverId: id });
    if (r && r.ok) return en ? 'Linked! Open "My page" on the website.' : '連携しました！サイトの「自分のページ」を開いてください。';
    return en ? 'That code was not found or has expired. Please get a new one on the website.' : 'コードが見つからないか、10分たって切れています。サイトで新しいコードを出してください。';
  } catch (e) {
    log('!連携: 送信エラー ' + e.message);
    return en ? 'Could not reach the website. Please try again later.' : 'サイトにつながりませんでした。少し待ってからもう一度どうぞ。';
  }
}

// !データ削除：配信側の記録を消したあとに呼ぶ。送れなかったら次の書き出しのときに送り直す
async function handleDelete(channelId) {
  let cfg, id;
  try { cfg = loadConfig(); id = driverIdOf(cfg, channelId); } catch (e) { log('!データ削除: 設定エラー ' + e.message); return false; }
  try {
    await api(cfg, '/api/admin/delete', { driverId: id });
    return true;
  } catch (e) {
    const p = path.join(STATE, 'pending-deletes.json');
    const L = readJson(p, []);
    if (!L.includes(id)) L.push(id);
    writeJson(p, L);
    log('!データ削除: 送れなかったので後で送ります ' + e.message);
    return false;
  }
}

module.exports = { isLinkCommand, handleLink, handleDelete };
