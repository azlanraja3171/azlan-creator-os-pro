import React, { useState } from 'react';
import { X, BookOpen, CheckCircle2, ArrowRight } from 'lucide-react';

const CHAPTERS = [
  {
    id: 'menus',
    title: '1. Menu Map (What Every Button Does)',
    summary: 'See the exact top bar and bottom menu buttons at a glance — no guessing needed.',
    diagram: 'menus',
    steps: [
      'Home: Your start screen with 6 big buttons so you can jump straight into any job.',
      'Create: Writes English + Urdu TikTok hooks, captions, hashtags, scripts, and UK Ad checks.',
      'Media: Adds English + Urdu Nastaliq text overlays on your videos and photos.',
      'Urdu (Translate & Fonts): Translates English to real Urdu Nastaliq script and exports PNG text.',
      'Live: Runs Direct RTMP, battle timer, gift calculator (£), soundboard, spin wheel & OBS overlays (similar to TikTok LIVE Studio + TikFinity).',
      'Hub: Consent-based account connectors (Outlook, Gmail, YouTube, TikTok), Calendar, Analytics, Goals & Bio Links.',
      'Top Bar Guide & Gear Icon: Tap Guide anytime for this picture manual, or tap the Gear icon for Settings, Text Size, and Downloads.'
    ],
    jumpLabel: 'Go to Home',
    jumpSpace: 'home'
  },
  {
    id: 'connect',
    title: '2. Connect Apps (Zero API Keys Needed)',
    summary: 'Add any website link, tick your consent once, and sign in safely on the real site.',
    diagram: 'connect',
    steps: [
      'Tap "Apps" on the bottom bar (or "Connect & Hub" on PC).',
      'Tick the green Consent box once so the app remembers your permission.',
      'Tap "Open Site & Sign In" on TikTok Studio, YouTube Studio, CapCut, Canva, Gemini, or ChatGPT.',
      'Sign in normally with your own username and password on that official website. This app NEVER sees your password.',
      'Want another site? Type any name and website link in "Add Any Website Link" and tap Add — it stays saved forever.',
      'You never need to touch API keys or developer settings — those stay tucked away out of sight.'
    ],
    jumpLabel: 'Open App Connectors',
    jumpSpace: 'hub',
    jumpSub: 'connectors'
  },
  {
    id: 'video',
    title: '3. Make a Bilingual TikTok Pack in 3 Taps',
    summary: 'Go from an idea to English + Urdu hook, caption, hashtags, and overlay in under 1 minute.',
    diagram: 'workflow',
    steps: [
      'Tap "Create" on the bottom menu and type your video topic (for example: "Luton £8 Halal Breakfast").',
      'Tap Generate — works 100% offline right out of the box with zero setup.',
      'Copy your English + Urdu hook, caption, and 5 niche hashtags, or tap "Send to Media Studio" to place the text straight onto your clip.',
      'Finish your full multi-clip edit right inside the built-in Edit tab (similar to CapCut), then export watermark-free.'
    ],
    jumpLabel: 'Open Create Studio',
    jumpSpace: 'create',
    jumpSub: 'pack'
  },
  {
    id: 'install',
    title: '4. Settings, Text Size & Android/PC Install',
    summary: 'Make text bigger, switch Simple/Pro mode, back up your data, or download the latest app.',
    diagram: 'settings',
    steps: [
      'Tap the Gear icon in the top-right corner to open Settings.',
      'Choose Normal, Large, or Extra Large text so every button is easy to read on your phone.',
      'Keep Simple Mode ON for a clean, clutter-free screen — or switch to Pro anytime if you want extra charts and news feeds.',
      'On Android (Samsung S26 Ultra): download the .apk file from Settings → Downloads, tap it, allow "Install unknown apps" for your browser if asked, and tap Install.',
      'On Windows PC: download the .exe file and double-click it to run straight away.'
    ],
    jumpLabel: 'Open Settings',
    jumpSpace: 'settings'
  }
];

function MenuDiagram({ type }) {
  if (type === 'menus') {
    return (
      <svg viewBox="0 0 640 250" className="w-full rounded-2xl border border-line bg-slate-950" role="img" aria-label="Visual map of top bar and bottom menu buttons">
        <rect x="0" y="0" width="640" height="250" fill="#0b101b" rx="16" />
        {/* Top bar mockup */}
        <rect x="20" y="18" width="600" height="44" rx="12" fill="#151d2e" stroke="#334155" />
        <rect x="34" y="28" width="24" height="24" rx="6" fill="#4f46e5" />
        <text x="46" y="44" fill="#fff" fontSize="11" fontWeight="bold" textAnchor="middle">AZ</text>
        <text x="68" y="44" fill="#f8fafc" fontSize="13" fontWeight="bold">Zentra Studio</text>

        <rect x="360" y="27" width="68" height="26" rx="13" fill="#065f46" stroke="#10b981" />
        <text x="394" y="44" fill="#ecfdf5" fontSize="11" fontWeight="bold" textAnchor="middle">Guide</text>
        <circle cx="394" cy="14" r="9" fill="#10b981" />
        <text x="394" y="18" fill="#022c22" fontSize="10" fontWeight="bold" textAnchor="middle">1</text>

        <rect x="438" y="27" width="76" height="26" rx="13" fill="#064e3b" stroke="#34d399" />
        <text x="476" y="44" fill="#a7f3d0" fontSize="11" fontWeight="bold" textAnchor="middle">Simple</text>
        <circle cx="476" cy="14" r="9" fill="#34d399" />
        <text x="476" y="18" fill="#022c22" fontSize="10" fontWeight="bold" textAnchor="middle">2</text>

        <rect x="524" y="27" width="84" height="26" rx="10" fill="#4f46e5" />
        <text x="566" y="44" fill="#fff" fontSize="11" fontWeight="bold" textAnchor="middle">⚙ Settings</text>
        <circle cx="566" cy="14" r="9" fill="#818cf8" />
        <text x="566" y="18" fill="#0f172a" fontSize="10" fontWeight="bold" textAnchor="middle">3</text>

        {/* Callout labels */}
        <text x="320" y="96" fill="#94a3b8" fontSize="12" textAnchor="middle">1 = Picture Guide · 2 = Easy/Pro Switch · 3 = Settings, Text Size &amp; Downloads</text>

        {/* Bottom Dock Mockup */}
        <rect x="20" y="132" width="600" height="72" rx="14" fill="#151d2e" stroke="#334155" />
        {[
          { x: 70, name: 'Home', sub: 'Start', active: true },
          { x: 170, name: 'Create', sub: 'Hooks/SEO' },
          { x: 270, name: 'Media', sub: 'Video/Photo' },
          { x: 370, name: 'Urdu', sub: 'Translate' },
          { x: 470, name: 'LIVE', sub: 'Stream' },
          { x: 570, name: 'Apps', sub: 'Web Links' }
        ].map((item) => (
          <g key={item.name}>
            <rect x={item.x - 42} y="142" width="84" height="52" rx="10" fill={item.active ? '#4f46e5' : '#1e293b'} />
            <text x={item.x} y="165" fill="#fff" fontSize="12" fontWeight="bold" textAnchor="middle">{item.name}</text>
            <text x={item.x} y="183" fill={item.active ? '#e0e7ff' : '#94a3b8'} fontSize="10" textAnchor="middle">{item.sub}</text>
          </g>
        ))}
        <text x="320" y="228" fill="#cbd5e1" fontSize="12" fontWeight="bold" textAnchor="middle">Bottom Menu Bar — Always 1 Tap Away on Your Phone</text>
      </svg>
    );
  }

  if (type === 'connect') {
    return (
      <svg viewBox="0 0 640 210" className="w-full rounded-2xl border border-line bg-slate-950" role="img" aria-label="Visual steps to connect apps without API keys">
        <rect x="0" y="0" width="640" height="210" fill="#0b101b" rx="16" />
        {[
          { x: 24, step: 'STEP 1', title: 'Tick Consent', line1: 'Confirm once in', line2: 'Apps → Connectors', color: '#10b981' },
          { x: 228, step: 'STEP 2', title: 'Tap Any Site', line1: 'TikTok, YouTube,', line2: 'CapCut, Gemini...', color: '#6366f1' },
          { x: 432, step: 'STEP 3', title: 'Sign In Safely', line1: 'Log in on the real', line2: 'website. Done!', color: '#f59e0b' }
        ].map((b, i) => (
          <g key={b.step}>
            <rect x={b.x} y="28" width="184" height="148" rx="14" fill="#151d2e" stroke={b.color} strokeWidth="2" />
            <rect x={b.x + 14} y="42" width="66" height="22" rx="11" fill={b.color} />
            <text x={b.x + 47} y="57" fill="#020617" fontSize="10" fontWeight="bold" textAnchor="middle">{b.step}</text>
            <text x={b.x + 14} y="92" fill="#f8fafc" fontSize="15" fontWeight="bold">{b.title}</text>
            <text x={b.x + 14} y="118" fill="#cbd5e1" fontSize="12">{b.line1}</text>
            <text x={b.x + 14} y="138" fill="#cbd5e1" fontSize="12">{b.line2}</text>
            {i < 2 && <text x={b.x + 194} y="108" fill="#94a3b8" fontSize="22" fontWeight="bold">→</text>}
          </g>
        ))}
        <text x="320" y="196" fill="#94a3b8" fontSize="11" textAnchor="middle">Zero API keys · Your passwords stay only on the official websites</text>
      </svg>
    );
  }

  if (type === 'workflow') {
    return (
      <svg viewBox="0 0 640 200" className="w-full rounded-2xl border border-line bg-slate-950" role="img" aria-label="3-tap video workflow diagram">
        <rect x="0" y="0" width="640" height="200" fill="#0b101b" rx="16" />
        {[
          { x: 24, n: '1', t: 'Create Pack', d: 'Type topic → Get EN + Urdu', c: '#6366f1' },
          { x: 228, n: '2', t: 'Media Studio', d: 'Place text in 9:16 Safe Zone', c: '#10b981' },
          { x: 432, n: '3', t: 'Post & Go LIVE', d: 'Open TikTok Studio & share', c: '#f43f5e' }
        ].map((b, i) => (
          <g key={b.n}>
            <rect x={b.x} y="32" width="184" height="130" rx="14" fill="#151d2e" stroke={b.c} strokeWidth="2" />
            <circle cx={b.x + 28} cy="62" r="14" fill={b.c} />
            <text x={b.x + 28} y="67" fill="#fff" fontSize="13" fontWeight="bold" textAnchor="middle">{b.n}</text>
            <text x={b.x + 16} y="102" fill="#fff" fontSize="14" fontWeight="bold">{b.t}</text>
            <text x={b.x + 16} y="128" fill="#cbd5e1" fontSize="11">{b.d}</text>
            {i < 2 && <text x={b.x + 194} y="104" fill="#94a3b8" fontSize="22" fontWeight="bold">→</text>}
          </g>
        ))}
        <text x="320" y="184" fill="#94a3b8" fontSize="11" textAnchor="middle">Works offline on your phone or PC — no extra accounts required</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 640 200" className="w-full rounded-2xl border border-line bg-slate-950" role="img" aria-label="Settings menu visual overview">
      <rect x="0" y="0" width="640" height="200" fill="#0b101b" rx="16" />
      <rect x="24" y="24" width="592" height="152" rx="14" fill="#151d2e" stroke="#334155" />
      <text x="44" y="54" fill="#f8fafc" fontSize="15" fontWeight="bold">⚙ Settings &amp; Downloads Screen</text>
      {[
        { x: 44, y: 72, t: 'Simple / Pro Mode', s: 'Keep screens clean' },
        { x: 234, y: 72, t: 'Text Size', s: 'Normal · Large · XL' },
        { x: 424, y: 72, t: 'Download App', s: 'Android APK & PC EXE' },
        { x: 44, y: 122, t: 'Dark / Light Theme', s: 'Easy on your eyes' },
        { x: 234, y: 122, t: '4-Digit PIN Lock', s: 'Private on your device' },
        { x: 424, y: 122, t: '1-Tap Backup', s: 'Save & restore anytime' }
      ].map((c) => (
        <g key={c.t}>
          <rect x={c.x} y={c.y} width="174" height="38" rx="9" fill="#1e293b" />
          <text x={c.x + 10} y={c.y + 16} fill="#fff" fontSize="11" fontWeight="bold">{c.t}</text>
          <text x={c.x + 10} y={c.y + 31} fill="#94a3b8" fontSize="9.5">{c.s}</text>
        </g>
      ))}
    </svg>
  );
}

export default function VisualGuideModal({ open, onClose, onJump }) {
  const [idx, setIdx] = useState(0);
  if (!open) return null;

  const ch = CHAPTERS[idx];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6" onClick={onClose}>
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-ink">Plain-English Step-by-Step Guide</h2>
              <p className="text-xs text-muted">Picture guide to every menu — zero technical jargon</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-xl p-2 bg-elevated text-muted hover:text-ink" title="Close Guide">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto border-b border-line px-5 py-2.5 bg-elevated/40">
          {CHAPTERS.map((c, i) => (
            <button
              key={c.id}
              onClick={() => setIdx(i)}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                i === idx ? 'bg-indigo-600 text-white' : 'bg-card border border-line text-muted hover:text-ink'
              }`}
            >
              {c.title.split(' (')[0]}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div>
            <h3 className="text-lg font-extrabold text-ink">{ch.title}</h3>
            <p className="text-xs text-muted mt-0.5">{ch.summary}</p>
          </div>

          <MenuDiagram type={ch.diagram} />

          <div className="space-y-2">
            {ch.steps.map((step, i) => (
              <div key={i} className="flex items-start gap-2.5 rounded-xl bg-elevated p-3 text-xs sm:text-sm text-ink leading-relaxed">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{step}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3.5 bg-elevated/40">
          <div className="flex gap-2">
            <button
              disabled={idx === 0}
              onClick={() => setIdx((v) => Math.max(0, v - 1))}
              className="rounded-xl border border-line bg-card px-3.5 py-2 text-xs font-bold text-ink disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={idx === CHAPTERS.length - 1}
              onClick={() => setIdx((v) => Math.min(CHAPTERS.length - 1, v + 1))}
              className="rounded-xl border border-line bg-card px-3.5 py-2 text-xs font-bold text-ink disabled:opacity-40"
            >
              Next Picture
            </button>
          </div>

          <button
            onClick={() => {
              onClose();
              onJump(ch.jumpSpace, ch.jumpSub || null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
          >
            {ch.jumpLabel} <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
