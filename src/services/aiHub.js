import { kvGet } from '../store/db';

export const AI_PROVIDERS = {
  gemini: {
    id: 'gemini',
    name: 'Google Gemini',
    badge: 'FREE TIER AVAILABLE',
    models: ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite'],
    directBrowser: true,
    docsUrl: 'https://aistudio.google.com/apikey'
  },
  claude: {
    id: 'claude',
    name: 'Anthropic Claude',
    badge: 'DIRECT OR WORKER',
    models: ['claude-sonnet-4-5', 'claude-haiku-4-5', 'claude-opus-4-1'],
    directBrowser: true,
    docsUrl: 'https://console.anthropic.com/'
  },
  openai: {
    id: 'openai',
    name: 'OpenAI ChatGPT',
    badge: 'DIRECT OR WORKER',
    models: ['gpt-4.1-mini', 'gpt-4.1', 'o4-mini'],
    directBrowser: true,
    docsUrl: 'https://platform.openai.com/api-keys'
  },
  grok: {
    id: 'grok',
    name: 'xAI Grok',
    badge: 'VIA WORKER',
    models: ['grok-3-mini', 'grok-3'],
    directBrowser: false,
    docsUrl: 'https://console.x.ai/'
  },
  perplexity: {
    id: 'perplexity',
    name: 'Perplexity Sonar (Live Web)',
    badge: 'REAL-TIME CITATIONS',
    models: ['sonar', 'sonar-pro'],
    directBrowser: false,
    docsUrl: 'https://www.perplexity.ai/settings/api'
  }
};

export const AZLAN_SYSTEM_PROMPT = `You are AzLan Creator OS Pro, an expert UK multi-platform content strategist for @azlanlens (UK travel, food, lifestyle; English + real Urdu Nastaliq script — never Roman Urdu on screen unless 3-line speaker mode is requested). Rules: zero clichés ("Hey guys", "Wait until the end", "Picture this", "Let's dive in"), specific details over hype, 7-12s fast-cut pacing, long-tail search SEO phrase in caption line 1, max 5 niche hashtags, UK ASA/CMA ad disclosure compliance.`;

export async function getConnectorConfig() {
  return await kvGet('connectors', {
    activeAI: 'gemini',
    workerUrl: '',
    keys: { gemini: '', claude: '', openai: '', grok: '', perplexity: '' },
    models: {
      gemini: 'gemini-4-hydrogen',
      claude: 'claude-sonnet-4-5',
      openai: 'gpt-4.1-mini',
      grok: 'grok-3-mini',
      perplexity: 'sonar'
    },
    social: {}
  });
}

export async function runAI({
  prompt,
  providerOverride = null,
  system = AZLAN_SYSTEM_PROMPT,
  inlineMedia = null,
  fallbackType = 'generic',
  fallbackParams = {}
}) {
  const cfg = await getConnectorConfig();
  const provider = providerOverride || cfg.activeAI || 'gemini';
  const key = cfg.keys?.[provider] || '';
  const model = cfg.models?.[provider] || AI_PROVIDERS[provider]?.models?.[0];
  const workerUrl = (cfg.workerUrl || '').replace(/\/$/, '');

  if (workerUrl) {
    try {
      const resp = await fetch(`${workerUrl}/api/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(key ? { 'X-User-API-Key': key } : {})
        },
        body: JSON.stringify({ provider, model, prompt, system, inlineMedia })
      });
      const data = await resp.json();
      if (resp.ok && data.text) {
        return { text: data.text, source: `${AI_PROVIDERS[provider]?.name} (Worker)`, citations: data.citations || [], live: true };
      }
    } catch (err) {
      console.warn('Worker AI route failed:', err);
    }
  }

  if (provider === 'gemini' && key) {
    try {
      const parts = [{ text: `${system}\n\n${prompt}` }];
      if (inlineMedia?.mimeType && inlineMedia?.data) parts.push({ inline_data: { mime_type: inlineMedia.mimeType, data: inlineMedia.data } });
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts }] }) }
      );
      const data = await resp.json();
      if (resp.ok) {
        const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
        if (text) return { text, source: `Gemini (${model})`, citations: [], live: true };
      }
    } catch (e) {
      console.warn('Direct Gemini error:', e);
    }
  }

  if (provider === 'claude' && key) {
    try {
      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({ model, max_tokens: 1500, system, messages: [{ role: 'user', content: prompt }] })
      });
      const data = await resp.json();
      if (resp.ok) {
        const text = data.content?.map((c) => c.text).join('') || '';
        if (text) return { text, source: `Claude (${model})`, citations: [], live: true };
      }
    } catch (e) {
      console.warn('Direct Claude error:', e);
    }
  }

  if (provider === 'openai' && key) {
    try {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }] })
      });
      const data = await resp.json();
      const text = data.choices?.[0]?.message?.content || '';
      if (resp.ok && text) return { text, source: `ChatGPT (${model})`, citations: [], live: true };
    } catch (e) {
      console.warn('Direct OpenAI error:', e);
    }
  }

  return {
    text: offlineFallback(fallbackType, fallbackParams),
    source: 'Offline Smart Engine (Add Free Gemini Key in Hub → Connectors for Live AI)',
    citations: [],
    live: false
  };
}

export async function compareTwoAIs(prompt, providerA, providerB) {
  const [resA, resB] = await Promise.all([
    runAI({ prompt, providerOverride: providerA }),
    runAI({ prompt, providerOverride: providerB })
  ]);
  return { resA, resB };
}

function offlineFallback(type, p = {}) {
  const topic = p.topic || 'Luton halal breakfast spot';
  const plat = p.platform || 'TikTok';
  const map = {
    pack: `1. ON-SCREEN HOOK (EN + URDU)\nEN: Worth the drive for ${topic}?\nUR: کیا ${topic} کے لیے یہاں آنا بنتا ہے؟\n\n2. CAPTION (LINE-1 SEARCH SEO)\nBest ${topic} in the UK under £10 — honest review.\nبرطانیہ میں بہترین ${topic} کا مکمل ریویو۔\n\n3. PINNED COMMENT\nEN: Have you tried ${topic} yet, or where beats it?\nUR: کیا آپ نے یہ جگہ ٹرائی کی ہے؟ کمنٹ میں بتائیں!\n\n4. COVER IDEA\nFreeze frame at 0.3s (steam/reveal close-up) | Title: "${topic.toUpperCase()}" / "مکمل ریویو"\n\n5. HASHTAGS (MAX 5)\n#ukfood #halalfooduk #luton #uktravel #azlanlens`,
    hooks: `1. [9/10 | Price+Challenge] This £8 ${topic} beat spots double the price\n2. [9/10 | Mistake] Stop ordering the wrong dish at ${topic}\n3. [8/10 | Insider] The one thing locals order at ${topic}\n4. [8/10 | Emotion] I drove 40 minutes for ${topic} — honest verdict\n5. [8/10 | Curiosity] Why ${topic} sells out before 2 PM\n\nURDU #1: یہ ${topic} دگنی قیمت والی جگہوں سے بہتر ہے`,
    caption: `Best ${topic} in the UK — honest price & verdict for ${plat}.\n\nEvery road tells a story. Save this for your weekend list.\n\nبرطانیہ میں بہترین ${topic} — ویک اینڈ کے لیے محفوظ کریں۔\n\n#uklifestyle #halaluk #ukfood #traveluk #azlanlens`,
    hashtags: `#${topic.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16) || 'ukcreator'} #ukfood #halalfooduk #uktravel #azlanlens`,
    seo: `TARGET SEARCH PHRASE: best ${topic} UK under £10\n- Spoken (0-3s): "Looking for the best ${topic} in the UK?"\n- On-screen (Safe Zone): Best ${topic} UK / بہترین ${topic}\n- Caption Line 1: Best ${topic} in the UK — full prices inside.\n- Related Phrases: where to eat ${topic}, ${topic} honest review, ${topic} worth the drive`,
    script: `[0.0s - 2.0s | COLD OPEN]\nEN: Don't scroll — this £8 ${topic} surprised me.\nROMAN: Ruko — yeh £8 wala ${topic} waqai kamaal hai.\nURDU: یہ £8 والا ${topic} واقعی کمال ہے۔ [point at subject]\n\n[2.0s - 7.5s | FAST CUTS]\nEN: Freshly made, huge portion, zero shortcuts. [cut every 2s]\nROMAN: Bilkul taza, bara portion, zabardast taste.\nURDU: بالکل تازہ، بڑا پورشن، زبردست ذائقہ۔\n\n[7.5s - 10.0s | LOOP ENDING]\nEN: Save this for the weekend — because...\nROMAN: Weekend ke liye save kar lo — kyunke...\nURDU: ویک اینڈ کے لیے محفوظ کریں۔`,
    thumbnail: `PLATFORM: ${plat}\nMAIN TEXT (3-4 words): "${topic.toUpperCase()}"\nURDU SUB-TEXT: "کیا یہ واقعی بہتر ہے؟"\nCOMPOSITION: Close-up hero frame on right, bold white/amber type inside 10%-68% safe zone.`,
    crosspost: `Adapted for ${plat}:\n\n${p.original || topic}\n\nOptimised length, spacing and platform-native CTA for ${plat}.`,
    pinned: `EN: Save this for your next trip & tell me your #1 UK spot below 👇\nUR: اگلے ٹرپ کے لیے محفوظ کریں اور اپنی پسندیدہ جگہ بتائیں 👇`,
    live: `LIVE RUN-SHEET (${p.dur || 30} mins · ${plat})\n00:00 — Cold open + tap notification bell reminder\n05:00 — Main topic: ${topic}\n15:00 — Multi-guest Q&A + supporter shoutouts\n22:00 — 5-minute friendly battle + goal bar push\n28:00 — Next stream schedule + clean wrap`,
    audit: `BLUNT AUDIT:\n1. Judge performance on true aggregate Engagement Rate (Total Likes+Comments+Shares ÷ Total Views).\n2. Cut every intro over 1.5s — open straight on the visual payoff.\n3. Test 19:00–20:30 UK time across your next 3 posts and log completion rate.`,
    generic: `Offline draft ready for "${topic}". Paste a free Google AI Studio Gemini key in Hub → Connectors for live AI generation.`
  };
  return map[type] || map.generic;
}