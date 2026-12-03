const CORS = (origin = '*') => ({
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-User-API-Key, X-Provider'
});
const json = (data, status = 200, origin = '*') =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...CORS(origin) } });

export default {
  async fetch(request, env) {
    const origin = env.ALLOWED_ORIGIN || '*';
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS(origin) });
    const url = new URL(request.url);
    try {
      if (url.pathname === '/health') return json({ ok: true, service: 'azlan-creator-os-gateway', date: new Date().toISOString() }, 200, origin);
      if (url.pathname === '/api/ai/chat' && request.method === 'POST') return await handleAIChat(request, env, origin);
      if (url.pathname === '/api/realtime/trends' && request.method === 'GET') return await handleRealtimeTrends(url, origin);
      if (url.pathname === '/api/realtime/fx' && request.method === 'GET') return await handleLiveFX(origin);
      if (url.pathname === '/api/oauth/exchange' && request.method === 'POST') return await handleOAuthExchange(request, env, origin);
      if (url.pathname === '/api/tiktok/draft-init' && request.method === 'POST') return await handleTikTokDraftInit(request, origin);
      if (url.pathname === '/api/tiktok/metrics' && request.method === 'GET') return await handleTikTokMetrics(request, origin);
      return json({ error: 'Route not found' }, 404, origin);
    } catch (err) {
      return json({ error: err.message || 'Gateway error' }, 500, origin);
    }
  }
};

async function handleAIChat(request, env, origin) {
  const { provider = 'gemini', model, prompt, system = '', inlineMedia = null } = await request.json();
  const userKey = request.headers.get('X-User-API-Key') || '';
  if (provider === 'gemini') {
    const key = userKey || env.GEMINI_API_KEY;
    if (!key) return json({ error: 'Missing Gemini API key' }, 401, origin);
    const mdl = model || 'gemini-4-hydrogen';
    const parts = [{ text: system ? `${system}\n\n${prompt}` : prompt }];
    if (inlineMedia?.mimeType && inlineMedia?.data) parts.push({ inline_data: { mime_type: inlineMedia.mimeType, data: inlineMedia.data } });
    const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mdl)}:generateContent?key=${encodeURIComponent(key)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts }] })
    });
    const data = await resp.json();
    if (!resp.ok) return json({ error: data.error?.message || 'Gemini error' }, resp.status, origin);
    return json({ provider: 'gemini', model: mdl, text: data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '' }, 200, origin);
  }
  if (provider === 'claude') {
    const key = userKey || env.ANTHROPIC_API_KEY;
    if (!key) return json({ error: 'Missing Claude API key' }, 401, origin);
    const mdl = model || 'claude-sonnet-4-5';
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: mdl, max_tokens: 1500, system: system || undefined, messages: [{ role: 'user', content: prompt }] })
    });
    const data = await resp.json();
    if (!resp.ok) return json({ error: data.error?.message || 'Claude error' }, resp.status, origin);
    return json({ provider: 'claude', model: mdl, text: data.content?.map((c) => c.text).join('') || '' }, 200, origin);
  }
  const endpoints = {
    openai: { url: 'https://api.openai.com/v1/chat/completions', key: userKey || env.OPENAI_API_KEY, defaultModel: 'gpt-4.1-mini' },
    grok: { url: 'https://api.x.ai/v1/chat/completions', key: userKey || env.XAI_API_KEY, defaultModel: 'grok-3-mini' },
    perplexity: { url: 'https://api.perplexity.ai/chat/completions', key: userKey || env.PERPLEXITY_API_KEY, defaultModel: 'sonar' }
  };
  const cfg = endpoints[provider];
  if (!cfg) return json({ error: `Unsupported provider: ${provider}` }, 400, origin);
  if (!cfg.key) return json({ error: `Missing API key for ${provider}` }, 401, origin);
  const messages = [];
  if (system) messages.push({ role: 'system', content: system });
  messages.push({ role: 'user', content: prompt });
  const resp = await fetch(cfg.url, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.key}` },
    body: JSON.stringify({ model: model || cfg.defaultModel, messages })
  });
  const data = await resp.json();
  if (!resp.ok) return json({ error: data.error?.message || `${provider} error` }, resp.status, origin);
  return json({ provider, model: model || cfg.defaultModel, text: data.choices?.[0]?.message?.content || '', citations: data.citations || [] }, 200, origin);
}

async function handleRealtimeTrends(url, origin) {
  const region = (url.searchParams.get('region') || 'GB').toUpperCase();
  const feedUrl = region === 'GB' ? 'https://feeds.bbci.co.uk/news/uk/rss.xml' : 'https://feeds.bbci.co.uk/news/world/rss.xml';
  const resp = await fetch(feedUrl, { headers: { 'User-Agent': 'AzLanCreatorOS/3.5' } });
  const xml = await resp.text();
  const items = [];
  const regex = /<item>[\s\S]*?<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>[\s\S]*?<link>([\s\S]*?)<\/link>[\s\S]*?<pubDate>([\s\S]*?)<\/pubDate>[\s\S]*?<\/item>/g;
  let m;
  while ((m = regex.exec(xml)) !== null && items.length < 12) {
    items.push({ title: m[1].trim(), link: m[2].trim(), pubDate: m[3].trim(), source: 'BBC News Live RSS' });
  }
  return json({ region, fetchedAt: new Date().toISOString(), items }, 200, origin);
}

async function handleLiveFX(origin) {
  const resp = await fetch('https://open.er-api.com/v6/latest/USD');
  const data = await resp.json();
  return json({ fetchedAt: new Date().toISOString(), usdToGbp: data.rates?.GBP || 0.79, usdToPkr: data.rates?.PKR || 278.0, usdToEur: data.rates?.EUR || 0.92 }, 200, origin);
}

async function handleOAuthExchange(request, env, origin) {
  const { platform, code, redirectUri, codeVerifier } = await request.json();
  const routes = {
    tiktok: { url: 'https://open.tiktokapis.com/v2/oauth/token/', body: { client_key: env.TIKTOK_CLIENT_KEY || '', client_secret: env.TIKTOK_CLIENT_SECRET || '', code, grant_type: 'authorization_code', redirect_uri: redirectUri, code_verifier: codeVerifier || '' } },
    youtube: { url: 'https://oauth2.googleapis.com/token', body: { client_id: env.GOOGLE_YT_CLIENT_ID || '', client_secret: env.GOOGLE_YT_CLIENT_SECRET || '', code, grant_type: 'authorization_code', redirect_uri: redirectUri, code_verifier: codeVerifier || '' } },
    instagram: { url: 'https://graph.facebook.com/v21.0/oauth/access_token', body: { client_id: env.META_APP_ID || '', client_secret: env.META_APP_SECRET || '', code, redirect_uri: redirectUri } },
    x: { url: 'https://api.x.com/2/oauth2/token', body: { client_id: env.X_CLIENT_ID || '', code, grant_type: 'authorization_code', redirect_uri: redirectUri, code_verifier: codeVerifier || '' } },
    linkedin: { url: 'https://www.linkedin.com/oauth/v2/accessToken', body: { client_id: env.LINKEDIN_CLIENT_ID || '', client_secret: env.LINKEDIN_CLIENT_SECRET || '', code, grant_type: 'authorization_code', redirect_uri: redirectUri } }
  };
  const r = routes[platform];
  if (!r) return json({ error: `Unsupported OAuth platform: ${platform}` }, 400, origin);
  const resp = await fetch(r.url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(r.body) });
  return json(await resp.json(), resp.status, origin);
}

async function handleTikTokDraftInit(request, origin) {
  const auth = request.headers.get('Authorization');
  if (!auth) return json({ error: 'Missing Bearer access token' }, 401, origin);
  const { videoSize, chunkSize, totalChunkCount } = await request.json();
  const resp = await fetch('https://open.tiktokapis.com/v2/post/publish/inbox/video/init/', {
    method: 'POST', headers: { Authorization: auth, 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify({ source_info: { source: 'FILE_UPLOAD', video_size: videoSize, chunk_size: chunkSize || videoSize, total_chunk_count: totalChunkCount || 1 } })
  });
  return json(await resp.json(), resp.status, origin);
}

async function handleTikTokMetrics(request, origin) {
  const auth = request.headers.get('Authorization');
  if (!auth) return json({ error: 'Missing Bearer access token' }, 401, origin);
  const resp = await fetch('https://open.tiktokapis.com/v2/video/list/?fields=id,title,view_count,like_count,comment_count,share_count,create_time', {
    method: 'POST', headers: { Authorization: auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ max_count: 20 })
  });
  return json(await resp.json(), resp.status, origin);
}