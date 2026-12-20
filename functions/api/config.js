// GET /api/config：ページが「Googleでログイン」ボタンを出すための公開設定
import { json } from '../_lib/util.js';

export async function onRequestGet({ env }) {
  return json({
    googleClientId: env.GOOGLE_CLIENT_ID || '',
    privacyUrl: env.PRIVACY_URL || '',
    ready: !!(env.GOOGLE_CLIENT_ID && env.SESSION_SECRET && env.DB),
  });
}
