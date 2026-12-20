// Pages Functions の共通部品（外部ライブラリなし。Cloudflare の Web Crypto だけを使う）
const enc = new TextEncoder();
const COOKIE = 'dd_s';
const SESSION_DAYS = 30;
export const CODE_TTL_MS = 10 * 60 * 1000; // 連携コードは10分で無効

export function json(obj, status = 200, headers = {}) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

export function b64u(buf) {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function unb64u(s) {
  const t = String(s).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(t + '='.repeat((4 - (t.length % 4)) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmacKey(secret) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

// ---------- ログイン情報（署名つき Cookie。サーバーには何も保存しない） ----------
export async function sessionCookie(env, sub) {
  if (!env.SESSION_SECRET) throw new Error('SESSION_SECRET が設定されていません');
  const body = b64u(enc.encode(JSON.stringify({ s: sub, e: Date.now() + SESSION_DAYS * 864e5 })));
  const sig = b64u(await crypto.subtle.sign('HMAC', await hmacKey(env.SESSION_SECRET), enc.encode(body)));
  return `${COOKIE}=${body}.${sig}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`;
}
export const clearCookie = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;

export async function readSession(request, env) {
  if (!env.SESSION_SECRET) return null;
  const m = (request.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([A-Za-z0-9_-]+)\\.([A-Za-z0-9_-]+)`));
  if (!m) return null;
  try {
    const ok = await crypto.subtle.verify('HMAC', await hmacKey(env.SESSION_SECRET), unb64u(m[2]), enc.encode(m[1]));
    if (!ok) return null;
    const p = JSON.parse(new TextDecoder().decode(unb64u(m[1])));
    if (!p || typeof p.s !== 'string' || !(p.e > Date.now())) return null;
    return p.s;
  } catch { return null; }
}

// 視聴者用の書き込み窓口は、このサイトのページからの呼び出しだけ受け付ける
export function sameOrigin(request) {
  const o = request.headers.get('origin');
  return !!o && o === new URL(request.url).origin;
}

// ---------- 配信用ノートPCの合言葉 ----------
export async function isAdmin(request, env) {
  const secret = env.ADMIN_SECRET;
  if (!secret || secret.length < 24) return false; // 短い合言葉では動かさない
  const m = (request.headers.get('authorization') || '').match(/^Bearer\s+(.+)$/);
  if (!m) return false;
  // 長さや中身で時間が変わらないよう、両方のハッシュを比べる
  const [a, b] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(m[1])), crypto.subtle.digest('SHA-256', enc.encode(secret))]);
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

export async function readJson(request, max = 2_000_000) {
  const len = +request.headers.get('content-length') || 0;
  if (len > max) throw new Error('too large');
  const t = await request.text();
  if (t.length > max) throw new Error('too large');
  return JSON.parse(t);
}

export const DRIVER_ID = /^[A-Za-z0-9_-]{4,40}$/;

// ---------- Google のログイン証明（IDトークン）の確認 ----------
let KEYS = null; // { at, keys }
async function googleKeys(force) {
  if (!force && KEYS && Date.now() - KEYS.at < 3600e3) return KEYS.keys;
  const r = await fetch('https://www.googleapis.com/oauth2/v3/certs', { cf: { cacheTtl: 3600, cacheEverything: true } });
  if (!r.ok) throw new Error('google keys ' + r.status);
  const { keys } = await r.json();
  KEYS = { at: Date.now(), keys };
  return keys;
}

// 正しければ Google アカウントID（sub）を返す。名前やメールは使わない・保存しない。
export async function verifyGoogleIdToken(token, clientId, opts = {}) {
  if (!clientId) throw new Error('GOOGLE_CLIENT_ID が設定されていません');
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  let header, payload;
  try {
    header = JSON.parse(new TextDecoder().decode(unb64u(parts[0])));
    payload = JSON.parse(new TextDecoder().decode(unb64u(parts[1])));
  } catch { return null; }
  if (header.alg !== 'RS256' || !header.kid) return null;
  const getKeys = opts.keys ? async () => opts.keys : googleKeys;
  let jwk = (await getKeys(false)).find((k) => k.kid === header.kid);
  if (!jwk && !opts.keys) jwk = (await getKeys(true)).find((k) => k.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, unb64u(parts[2]), enc.encode(parts[0] + '.' + parts[1]));
  if (!ok) return null;
  const now = Math.floor(Date.now() / 1000);
  if (payload.iss !== 'accounts.google.com' && payload.iss !== 'https://accounts.google.com') return null;
  if (payload.aud !== clientId) return null;
  if (!(payload.exp > now - 60)) return null;
  if (payload.iat && payload.iat > now + 300) return null;
  if (typeof payload.sub !== 'string' || !payload.sub) return null;
  return payload.sub;
}
