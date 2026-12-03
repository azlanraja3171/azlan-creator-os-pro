import React, { useEffect, useState } from 'react';
import { Search, ArrowRight, X } from 'lucide-react';

const COMMANDS = [
  { id: 'home', label: 'Home Command Deck', space: 'home', sub: null, tags: 'dashboard trends stats' },
  { id: 'c-pack', label: 'Full 5-Part Production Pack (EN + Urdu)', space: 'create', sub: 'pack', tags: 'tiktok youtube ig bilingual' },
  { id: 'c-hooks', label: '15-Hook Multi-Angle Scorer', space: 'create', sub: 'hooks', tags: 'viral hooks score' },
  { id: 'c-cap', label: 'Caption Generator + Search SEO', space: 'create', sub: 'caption', tags: 'caption copy' },
  { id: 'c-hash', label: 'Hashtag Planner (Max 5 Niche)', space: 'create', sub: 'hashtags', tags: 'tags' },
  { id: 'c-seo', label: 'Search SEO Keyword Planner', space: 'create', sub: 'seo', tags: 'search rank' },
  { id: 'c-script', label: '3-Line Speaker Script + Teleprompter', space: 'create', sub: 'script', tags: 'voiceover wpm roman urdu' },
  { id: 'c-thumb', label: 'Thumbnail Brief Builder', space: 'create', sub: 'thumbnail', tags: 'cover design' },
  { id: 'c-cross', label: '1-to-6 Cross-Post Adapter', space: 'create', sub: 'crosspost', tags: 'instagram youtube x linkedin facebook' },
  { id: 'c-ad', label: 'UK ASA / CMA 2026 Ad Compliance Check', space: 'create', sub: 'adcheck', tags: 'legal disclosure shisha vape' },
  { id: 'c-arena', label: 'Multi-AI Side-by-Side Compare Arena', space: 'create', sub: 'arena', tags: 'gemini claude chatgpt grok perplexity' },
  { id: 'm-vid', label: 'Full Video Editor (Manual + Auto + Pro AI)', space: 'media', sub: 'video', tags: 'capcut timeline trim lut mp4 srt' },
  { id: 'm-pho', label: 'Photo & Thumbnail Studio (Stickers + Badges + HD Export)', space: 'media', sub: 'photo', tags: 'image edit filter cover' },
  { id: 't-trans', label: 'Full Translator & Live Voice Interpreter', space: 'translate', sub: 'translator', tags: 'urdu nastaliq punjabi hindi arabic mic' },
  { id: 't-fonts', label: '25+ Writing Fonts & Transparent PNG Exporter', space: 'translate', sub: 'fonts', tags: 'typography unicode bio font' },
  { id: 'l-live', label: 'LIVE Cockpit (TikFinity Rules, Battle, Gifts £, OBS)', space: 'live', sub: null, tags: 'stream soundboard wheel subathon shoutout' },
  { id: 'h-conn', label: 'AI & Social OAuth Connectors + Cloudflare Worker', space: 'hub', sub: 'connectors', tags: 'api key tiktok youtube instagram claude gemini' },
  { id: 'h-cal', label: 'Content Calendar & Posting Streak', space: 'hub', sub: 'calendar', tags: 'schedule' },
  { id: 'h-an', label: 'Analytics (CSV Import/Export + Bar Chart + AI Audit)', space: 'hub', sub: 'analytics', tags: 'views engagement csv' },
  { id: 'h-prof', label: 'Profile, Reminders, Goals & 7-Point Checklist', space: 'hub', sub: 'goals', tags: 'profile alerts checklist' },
  { id: 'h-legal', label: 'UK Legal Docs & DUAA 2025 Complaints Form', space: 'hub', sub: 'legal', tags: 'privacy terms gdpr ico' }
];

export default function CommandPalette({ open, onClose, onJump }) {
  const [q, setQ] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open ? onClose() : onJump('__toggle__');
      } else if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, onJump]);

  if (!open) return null;

  const filtered = COMMANDS.filter((c) => `${c.label} ${c.tags}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 backdrop-blur-sm p-4 pt-20" onClick={onClose}>
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-card shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search className="h-5 w-5 text-muted" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Jump to any tool (e.g. Urdu, Photo, Video, Battle, Gemini, CSV)..."
            className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
          />
          <button onClick={onClose} className="rounded-lg p-1 text-muted hover:bg-elevated hover:text-ink"><X className="h-4 w-4" /></button>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.map((item) => (
            <button
              key={item.id}
              onClick={() => { onJump(item.space, item.sub); setQ(''); onClose(); }}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-ink transition hover:bg-indigo-500/15"
            >
              <span>{item.label}</span>
              <ArrowRight className="h-4 w-4 text-muted" />
            </button>
          ))}
          {!filtered.length && <p className="p-6 text-center text-sm text-muted">No matching tool found.</p>}
        </div>
      </div>
    </div>
  );
}