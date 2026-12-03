import React, { useEffect, useState } from 'react';
import { Sparkles, Copy, Save, ShieldAlert, Maximize2, X, Plus, Trash2, Columns } from 'lucide-react';
import { AI_PROVIDERS, runAI, compareTwoAIs } from '../services/aiHub';
import { kvGet, kvSet } from '../store/db';

const PLATFORMS = ['TikTok', 'Instagram Reels', 'YouTube Shorts', 'Facebook', 'X (Twitter)', 'LinkedIn'];

const TOOLS = [
  { id: 'pack', label: '5-Part Pack' },
  { id: 'hooks', label: '15 Hooks' },
  { id: 'caption', label: 'Caption' },
  { id: 'hashtags', label: 'Hashtags' },
  { id: 'seo', label: 'Search SEO' },
  { id: 'script', label: '3-Line Script' },
  { id: 'thumbnail', label: 'Thumbnail' },
  { id: 'crosspost', label: 'Cross-Post 1→6' },
  { id: 'comments', label: 'Comments & Pin' },
  { id: 'hooklib', label: 'Hook Library' },
  { id: 'adcheck', label: 'UK Ad Check' },
  { id: 'arena', label: 'Multi-AI Arena' }
];

const DEFAULT_LIBRARY = [
  'This £8 spot beat places double the price',
  'Stop ordering the wrong dish at [place]',
  'Three things locals never skip in [town]',
  'Worth the 45-minute drive from Luton?',
  'Save this before your next UK road trip'
];

export default function CreateStudio({ initialSub, prefillTopic, onSendToEditor, toast }) {
  const [tool, setTool] = useState(initialSub || 'pack');
  const [platform, setPlatform] = useState('TikTok');
  const [topic, setTopic] = useState(prefillTopic || '');
  const [tone, setTone] = useState('Direct & Authentic');
  const [duration, setDuration] = useState('10s');
  const [output, setOutput] = useState('');
  const [meta, setMeta] = useState('');
  const [loading, setLoading] = useState(false);

  const [prompterOpen, setPrompterOpen] = useState(false);
  const [mirror, setMirror] = useState(false);

  const [customHooks, setCustomHooks] = useState(DEFAULT_LIBRARY);
  const [newHook, setNewHook] = useState('');

  const [adType, setAdType] = useState('organic');
  const [restrictedCheck, setRestrictedCheck] = useState({ shisha: false, vape: false, tobacco: false });
  const [adDraft, setAdDraft] = useState('');

  const [aiA, setAiA] = useState('gemini');
  const [aiB, setAiB] = useState('claude');
  const [arenaOut, setArenaOut] = useState(null);

  useEffect(() => { if (initialSub) setTool(initialSub); }, [initialSub]);
  useEffect(() => { if (prefillTopic) setTopic(prefillTopic); }, [prefillTopic]);
  useEffect(() => {
    kvGet('hooks_custom', DEFAULT_LIBRARY).then((h) => { if (Array.isArray(h) && h.length) setCustomHooks(h); });
  }, []);

  async function handleGenerate(overrideType = null) {
    const active = overrideType || tool;
    if (!topic.trim() && active !== 'adcheck') { toast('Enter a topic or video idea first'); return; }
    setLoading(true);

    if (active === 'arena') {
      const res = await compareTwoAIs(`Platform: ${platform}. Create a high-retention hook + bilingual English/Urdu Nastaliq caption for: ${topic}`, aiA, aiB);
      setArenaOut(res);
      setLoading(false);
      return;
    }

    const prompts = {
      pack: `Create a complete 5-part production package for ${platform} about "${topic}" (Tone: ${tone}):\n1. On-screen hook + CTA (English + authentic Urdu Nastaliq script)\n2. Caption with long-tail search SEO phrase in line 1 (English then Urdu Nastaliq)\n3. Pinned comment (English + Urdu question)\n4. Cover/Thumbnail frame & high-contrast title\n5. Exactly 5 niche hashtags max.`,
      hooks: `Generate 15 scroll-stopping hooks (3-10 words each) across 6 angles (curiosity, price/value, mistake, insider, challenge, emotion) for ${platform} about "${topic}". Ban clichés ("Hey guys", "Wait until the end", "Picture this"). Score each /10 and list the top 5 first, plus Urdu Nastaliq text for hook #1.`,
      caption: `Write a ${tone} caption for ${platform} about "${topic}". Line 1 MUST be a natural long-tail search phrase. Include English first, then authentic Urdu Nastaliq script, then max 5 niche hashtags.`,
      hashtags: `Give me max 5 hyper-relevant niche hashtags for ${platform} on "${topic}": 1 broad, 2 niche, 1 UK location tag, 1 series/brand tag.`,
      seo: `Create a Search SEO blueprint for ${platform} on "${topic}". Include: 1 exact long-tail search phrase (what + place + price/who), 0-3s spoken line, safe-zone on-screen text (English + Urdu Nastaliq), caption line 1, and 5 related phrases.`,
      script: `Write a ${duration} vertical video script for ${platform} on "${topic}" using 3-line Speaker Mode:\nENGLISH:\nROMAN URDU (for speaking):\nNASTALIQ URDU (for screen):\nInclude [0-2s Cold Open], [2-7s Fast Cuts], [Loop Ending] and physical cues.`,
      thumbnail: `Create a high-CTR Thumbnail / Cover brief for ${platform} on "${topic}". Include: hero frame, 3-4 word English headline, Nastaliq Urdu sub-headline, colour palette, and safe-zone layout.`,
      crosspost: `Adapt this single idea/caption for ALL 6 platforms (TikTok, Instagram Reels, YouTube Shorts, Facebook, X under 280 chars, LinkedIn professional): "${topic}"`,
      comments: `Write 3 genuine replies (Warm, Witty, Question-led) AND 2 bilingual Pinned Comment options (English + Urdu Nastaliq) for: "${topic}"`
    };

    const res = await runAI({
      prompt: prompts[active] || prompts.pack,
      fallbackType: active === 'comments' ? 'pinned' : active,
      fallbackParams: { topic, platform, tone, dur: duration, original: topic }
    });
    setOutput(res.text);
    setMeta(res.source);
    setLoading(false);
  }

  async function saveToVault(content) {
    if (!content.trim()) return;
    const list = (await kvGet('saved', [])) || [];
    list.unshift({ id: Date.now(), tool, platform, text: content, date: new Date().toISOString() });
    await kvSet('saved', list.slice(0, 100));
    toast('Saved to Vault');
  }

  const wpmWords = output.trim() ? output.trim().split(/\s+/).length : 0;
  const estSeconds = Math.round((wpmWords / 140) * 60);

  const isCommercial = adType !== 'organic';
  const hasRestricted = restrictedCheck.shisha || restrictedCheck.vape || restrictedCheck.tobacco;
  const weakTagsFound = /(gifted|spon\b|sponsored|pr\s?sample|aff\b|brand\s?partner)/i.test(adDraft);
  const compliantCaption = isCommercial ? `Ad — ${adDraft.replace(/^#?ad\b[:\s-]*/i, '').trim() || '[Your caption here]'}` : adDraft || '[Your organic caption]';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink">Create &amp; Multi-AI Studio</h1>
          <p className="text-xs text-muted">12 creator tools · All 6 social platforms · Bilingual English + Nastaliq Urdu</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PLATFORMS.map((p) => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                platform === p ? 'bg-indigo-600 text-white' : 'bg-card border border-line text-muted hover:text-ink'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTool(t.id)}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition border ${
              tool === t.id ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/40' : 'bg-card border-line text-muted hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tool === 'hooklib' ? (
        <div className="rounded-2xl border border-line bg-card p-5 space-y-4">
          <h2 className="font-bold text-ink">Personal Hook Library</h2>
          <div className="flex gap-2">
            <input
              value={newHook}
              onChange={(e) => setNewHook(e.target.value)}
              placeholder="Save a winning hook template..."
              className="flex-1 rounded-xl border border-line bg-elevated px-3.5 py-2.5 text-sm text-ink outline-none focus:border-indigo-500"
            />
            <button onClick={async () => {
              if (!newHook.trim()) return;
              const u = [newHook.trim(), ...customHooks];
              setCustomHooks(u);
              await kvSet('hooks_custom', u);
              setNewHook('');
              toast('Hook added to Library');
            }} className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white">
              <Plus className="h-4 w-4" /> Save
            </button>
          </div>
          <div className="space-y-2">
            {customHooks.map((h, i) => (
              <div key={i} className="flex items-center justify-between gap-3 rounded-xl bg-elevated px-4 py-3">
                <span className="text-sm text-ink">{h}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => { navigator.clipboard?.writeText(h); toast('Copied hook'); }} className="text-xs font-bold text-indigo-500 hover:underline">Copy</button>
                  <button onClick={() => onSendToEditor(h, '')} className="text-xs font-bold text-emerald-500 hover:underline">To Editor</button>
                  <button onClick={async () => { const u = customHooks.filter((_, idx) => idx !== i); setCustomHooks(u); await kvSet('hooks_custom', u); }} className="text-muted hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : tool === 'adcheck' ? (
        <div className="rounded-2xl border border-line bg-card p-5 space-y-4">
          <div className="flex items-center gap-2 text-amber-500">
            <ShieldAlert className="h-5 w-5" />
            <h2 className="font-bold text-ink">UK ASA / CMA 2026 Ad Disclosure &amp; Ban Scanner</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <label className="block text-xs font-bold text-muted">Commercial Relationship</label>
              <select value={adType} onChange={(e) => setAdType(e.target.value)} className="w-full rounded-xl border border-line bg-elevated p-3 text-sm text-ink">
                <option value="organic">100% Organic — Paid full price myself, zero relationship</option>
                <option value="paid">Paid Sponsorship / Brand Deal</option>
                <option value="gifted">Free Meal / Gifted Item / PR Invite (Payment in kind)</option>
                <option value="affiliate">TikTok Shop / Affiliate Link / Discount Code</option>
                <option value="own">Friend / Family / Own Business Promotion</option>
              </select>

              <label className="block text-xs font-bold text-muted">Restricted Product Check (Hard Platform &amp; UK Law Risk)</label>
              <div className="flex flex-wrap gap-2.5">
                {['shisha', 'vape', 'tobacco'].map((item) => (
                  <label key={item} className="inline-flex items-center gap-2 rounded-xl border border-line bg-elevated px-3 py-2 text-xs font-semibold capitalize text-ink cursor-pointer">
                    <input type="checkbox" checked={restrictedCheck[item]} onChange={(e) => setRestrictedCheck({ ...restrictedCheck, [item]: e.target.checked })} />
                    {item} / Hookah Lounge
                  </label>
                ))}
              </div>

              <label className="block text-xs font-bold text-muted">Draft Caption to Scan</label>
              <textarea rows={3} value={adDraft} onChange={(e) => setAdDraft(e.target.value)} placeholder="Paste your draft caption here..." className="w-full rounded-xl border border-line bg-elevated p-3 text-sm text-ink outline-none focus:border-indigo-500" />
            </div>

            <div className="rounded-2xl bg-elevated p-4 space-y-3">
              {hasRestricted && isCommercial && (
                <div className="rounded-xl border border-rose-500/50 bg-rose-500/15 p-3 text-xs font-bold text-rose-500">
                  HARD STOP: Never promote shisha, hookah lounges, vapes, or tobacco in paid or gifted UK creator content — risk of ASA ruling &amp; permanent TikTok account ban.
                </div>
              )}
              {weakTagsFound && isCommercial && (
                <div className="rounded-xl border border-amber-500/50 bg-amber-500/15 p-3 text-xs font-semibold text-amber-500">
                  WARNING: Tags like "Gifted", "PR", "Spon", or "Aff" are NOT sufficient alone under UK ASA/CMA rules. Lead upfront with "Ad".
                </div>
              )}
              <div className="text-xs font-bold uppercase text-muted">Required Compliant Output</div>
              <div className="text-xs text-ink space-y-1">
                <p><strong>On-screen (0.0s, Safe Zone):</strong> {isCommercial ? 'Ad (clearly visible from second 0)' : 'Not required (fully organic)'}</p>
                <p><strong>Platform Toggle:</strong> {isCommercial ? 'Switch ON TikTok / IG Branded Content Disclosure toggle' : 'Off'}</p>
              </div>
              <div className="rounded-xl bg-inset border border-line p-3 text-sm font-medium text-emerald-500 whitespace-pre-wrap">{compliantCaption}</div>
              <button onClick={() => { navigator.clipboard?.writeText(compliantCaption); toast('Compliant caption copied'); }} className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white">
                <Copy className="h-3.5 w-3.5" /> Copy Compliant Caption
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-2xl border border-line bg-card p-5 space-y-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-muted">Topic / Video Idea / Draft to Adapt</label>
            <textarea
              rows={4}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. £7.50 halal karak chai & paratha breakfast in Luton worth the drive..."
              className="w-full rounded-xl border border-line bg-elevated p-3.5 text-sm text-ink outline-none focus:border-indigo-500"
            />
            {tool === 'arena' ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">AI Model A</label>
                  <select value={aiA} onChange={(e) => setAiA(e.target.value)} className="w-full rounded-xl border border-line bg-elevated p-2.5 text-sm text-ink">
                    {Object.values(AI_PROVIDERS).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">AI Model B</label>
                  <select value={aiB} onChange={(e) => setAiB(e.target.value)} className="w-full rounded-xl border border-line bg-elevated p-2.5 text-sm text-ink">
                    {Object.values(AI_PROVIDERS).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">Tone</label>
                  <select value={tone} onChange={(e) => setTone(e.target.value)} className="w-full rounded-xl border border-line bg-elevated p-2.5 text-sm text-ink">
                    <option>Direct &amp; Authentic</option><option>High-Energy Food Review</option><option>Calm UK Travel Story</option><option>Witty &amp; Relatable</option><option>Educational / Guide</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">Target Length</label>
                  <select value={duration} onChange={(e) => setDuration(e.target.value)} className="w-full rounded-xl border border-line bg-elevated p-2.5 text-sm text-ink">
                    <option>8s</option><option>10s</option><option>12s</option><option>30s</option><option>60s</option>
                  </select>
                </div>
              </div>
            )}
            <button onClick={() => handleGenerate()} disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-indigo-500 disabled:opacity-50 transition">
              {tool === 'arena' ? <Columns className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              {loading ? 'Generating...' : tool === 'arena' ? 'Compare Both AIs Side-by-Side' : `Generate ${TOOLS.find((t) => t.id === tool)?.label}`}
            </button>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-line bg-card p-5 flex flex-col">
            {tool === 'arena' && arenaOut ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1">
                {[arenaOut.resA, arenaOut.resB].map((r, i) => (
                  <div key={i} className="rounded-xl bg-elevated p-4 flex flex-col">
                    <div className="text-xs font-bold text-indigo-500 mb-2">{r.source}</div>
                    <div className="text-sm text-ink whitespace-pre-wrap flex-1 leading-relaxed">{r.text}</div>
                    <button onClick={() => { navigator.clipboard?.writeText(r.text); toast('Copied'); }} className="mt-3 self-start rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white">Copy Winner</button>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted">{meta || 'Output Ready'}</span>
                  {wpmWords > 0 && <span className="text-[11px] font-bold text-emerald-500">{wpmWords} words · ~{estSeconds}s @ 140 WPM</span>}
                </div>
                <textarea
                  value={output}
                  onChange={(e) => setOutput(e.target.value)}
                  rows={12}
                  placeholder="Your bilingual English + Nastaliq Urdu output appears here (fully editable)..."
                  className="flex-1 w-full rounded-xl border border-line bg-inset p-4 text-sm text-ink leading-relaxed outline-none focus:border-indigo-500"
                />
                <div className="flex flex-wrap gap-2 mt-3">
                  <button onClick={() => { navigator.clipboard?.writeText(output); toast('Copied to clipboard'); }} className="inline-flex items-center gap-1.5 rounded-xl bg-elevated border border-line px-3.5 py-2 text-xs font-bold text-ink">
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </button>
                  <button onClick={() => saveToVault(output)} className="inline-flex items-center gap-1.5 rounded-xl bg-elevated border border-line px-3.5 py-2 text-xs font-bold text-ink">
                    <Save className="h-3.5 w-3.5" /> Save Vault
                  </button>
                  <button onClick={() => onSendToEditor(output.split('\n')[0] || topic, '')} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-500">
                    Send Hook to Media Studio
                  </button>
                  <button onClick={() => setPrompterOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/15 px-3.5 py-2 text-xs font-bold text-indigo-500 ml-auto">
                    <Maximize2 className="h-3.5 w-3.5" /> Teleprompter
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {prompterOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-white">Teleprompter</span>
              <button onClick={() => setMirror(!mirror)} className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-bold text-indigo-300">
                {mirror ? 'Unmirror Text' : 'Mirror for Glass Rig'}
              </button>
            </div>
            <button onClick={() => setPrompterOpen(false)} className="rounded-full bg-slate-800 p-2 text-white"><X className="h-5 w-5" /></button>
          </div>
          <div className={`flex-1 overflow-y-auto text-3xl md:text-5xl font-bold leading-relaxed text-white max-w-4xl mx-auto py-8 whitespace-pre-wrap ${mirror ? '-scale-x-100' : ''}`}>
            {output || topic || 'Generate or type a script first.'}
          </div>
        </div>
      )}
    </div>
  );
}