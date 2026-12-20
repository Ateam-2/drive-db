// POST /api/login：Google から届いたログインの証明を確かめ、署名つきのログイン情報（Cookie）を渡す
import { json, readJson, sameOrigin, sessionCookie, verifyGoogleIdToken } from '../_lib/util.js';

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'origin' }, 403);
  let body;
  try { body = await readJson(request, 10_000); } catch { return json({ error: 'bad request' }, 400); }
  let sub;
  try { sub = await verifyGoogleIdToken(body.credential, env.GOOGLE_CLIENT_ID); } catch (e) { return json({ error: 'login unavailable' }, 503); }
  if (!sub) return json({ error: 'invalid credential' }, 401);
  return json({ ok: true }, 200, { 'set-cookie': await sessionCookie(env, sub) });
}
