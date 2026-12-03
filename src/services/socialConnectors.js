import { kvGet, kvSet } from '../store/db';

export const SOCIAL_PLATFORMS = [
  {
    id: 'tiktok',
    name: 'TikTok',
    scopes: 'user.info.basic,video.list,video.upload',
    authUrl: 'https://www.tiktok.com/v2/auth/authorize/',
    notes: 'Supports Display API video metrics + Inbox/Drafts upload (no audit lock for Drafts).'
  },
  {
    id: 'youtube',
    name: 'YouTube',
    scopes: 'https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/youtube.upload',
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    notes: 'Google OAuth 2.0 for YouTube Shorts uploads & channel stats.'
  },
  {
    id: 'instagram',
    name: 'Instagram / Meta',
    scopes: 'instagram_basic,instagram_content_publish,pages_show_list',
    authUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
    notes: 'Requires Instagram Creator/Business account linked to a Facebook Page.'
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    scopes: 'tweet.read tweet.write users.read offline.access',
    authUrl: 'https://twitter.com/i/oauth2/authorize',
    notes: 'OAuth 2.0 PKCE with refresh tokens via Cloudflare Worker.'
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    scopes: 'openid profile w_member_social',
    authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
    notes: 'Direct professional posts via Cloudflare Worker token exchange.'
  }
];

function randomString(len = 48) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const arr = new Uint8Array(len);
  crypto.getRandomValues(arr);
  return Array.from(arr, (x) => chars[x % chars.length]).join('');
}

async function sha256Base64Url(input) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function startOAuthConnect(platformId, clientId) {
  const plat = SOCIAL_PLATFORMS.find((p) => p.id === platformId);
  if (!plat) throw new Error('Unknown platform');
  if (!clientId) throw new Error(`Enter your ${plat.name} Client ID / App ID first`);

  const verifier = randomString(64);
  const challenge = await sha256Base64Url(verifier);
  const state = `${platformId}_${randomString(16)}`;
  const redirectUri = window.location.origin + window.location.pathname;
  sessionStorage.setItem('az_oauth_pending', JSON.stringify({ platformId, verifier, state, redirectUri }));

  const params = new URLSearchParams({
    response_type: 'code',
    redirect_uri: redirectUri,
    scope: plat.scopes,
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256'
  });
  if (platformId === 'tiktok') params.set('client_key', clientId);
  else params.set('client_id', clientId);

  window.open(`${plat.authUrl}?${params.toString()}`, '_blank', 'noopener');
  return true;
}

export async function completeOAuthCallbackIfPresent() {
  const url = new URL(window.location.href);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  if (!code || !state) return null;

  const pendingRaw = sessionStorage.getItem('az_oauth_pending');
  if (!pendingRaw) return null;
  const pending = JSON.parse(pendingRaw);
  if (pending.state !== state) return null;

  const cfg = await kvGet('connectors', {});
  const workerUrl = (cfg.workerUrl || '').replace(/\/$/, '');
  if (!workerUrl) return { error: 'Paste your Cloudflare Worker URL in Hub → Connectors to exchange OAuth tokens safely.' };

  const resp = await fetch(`${workerUrl}/api/oauth/exchange`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ platform: pending.platformId, code, redirectUri: pending.redirectUri, codeVerifier: pending.verifier })
  });
  const data = await resp.json();
  if (!resp.ok || data.error) return { error: data.error_description || data.error || 'OAuth exchange failed' };

  const social = { ...(cfg.social || {}), [pending.platformId]: { connected: true, token: data, connectedAt: Date.now() } };
  await kvSet('connectors', { ...cfg, social });
  sessionStorage.removeItem('az_oauth_pending');
  window.history.replaceState({}, document.title, window.location.pathname);
  return { ok: true, platform: pending.platformId };
}