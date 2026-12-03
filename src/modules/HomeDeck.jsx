import React, { useEffect, useState } from 'react';
import {
  Sparkles, Clapperboard, Languages, Radio, TrendingUp, RefreshCw,
  Calendar as CalIcon, Flame, ExternalLink, ArrowUpRight, CheckCircle2,
  BookOpen, Settings, Globe
} from 'lucide-react';
import { kvGet } from '../store/db';
import { fetchLiveTrends } from '../services/realtimeData';

export default function HomeDeck({ onJump, onOpenGuide, simpleMode }) {
  const [stats, setStats] = useState({ followers: 0, views: 0, eng: '—', posts: 0, streak: 0 });
  const [trends, setTrends] = useState({ live: false, source: 'Loading...', items: [] });
  const [upcoming, setUpcoming] = useState([]);
  const [loadingTrends, setLoadingTrends] = useState(false);

  async function loadDashboard() {
    const [prof, an, streak, cal] = await Promise.all([
      kvGet('profile', {}),
      kvGet('analytics', []),
      kvGet('streak', { count: 0 }),
      kvGet('calendar', {})
    ]);
    const totalViews = (an || []).reduce((s, p) => s + (Number(p.views) || 0), 0) || Number(prof?.views) || 0;
    const totalInteractions = (an || []).reduce((s, p) => s + (Number(p.likes) || 0) + (Number(p.comments) || 0) + (Number(p.shares) || 0), 0);
    const eng = totalViews > 0 ? `${((totalInteractions / totalViews) * 100).toFixed(1)}%` : '—';
    setStats({
      followers: Number(prof?.followers) || 0,
      views: totalViews,
      eng,
      posts: (an || []).length,
      streak: streak?.count || 0
    });

    const next7 = [];
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      (cal?.[key] || []).forEach((item) => next7.push({ ...item, date: key }));
    }
    setUpcoming(next7.slice(0, 5));
  }

  async function refreshTrends() {
    setLoadingTrends(true);
    const res = await fetchLiveTrends('GB');
    setTrends(res);
    setLoadingTrends(false);
  }

  useEffect(() => {
    loadDashboard();
    if (!simpleMode) refreshTrends();
  }, [simpleMode]);

  const fmt = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : String(n));

  return (
    <div className="space-y-6">
      {/* Simple Welcome & Picture Guide Strip */}
      <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
          <div className="text-xs text-ink space-y-0.5">
            <div className="font-bold">Ready to Use Right Now — Zero API Keys or Coding Needed</div>
            <div className="text-muted">
              New here? Tap <strong>Picture Guide</strong> to see every menu explained in plain English, or tap <strong>Connect My Apps</strong> to manage your connected accounts, calendar, and video projects.
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950"
          >
            <BookOpen className="h-3.5 w-3.5" /> Picture Guide
          </button>
          <button
            onClick={() => onJump('hub', 'connectors')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white"
          >
            <Globe className="h-3.5 w-3.5" /> Connect My Apps
          </button>
        </div>
      </div>

      {/* Hero Card */}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 p-6 md:p-8 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Flame className="h-3.5 w-3.5 text-amber-300" />
              <span>Zentra Studio · {stats.streak} Day Streak</span>
            </div>
            <h1 className="mt-3 text-2xl md:text-3xl font-extrabold tracking-tight">
              Pick a Job Below — Everything in One Place
            </h1>
            <p className="mt-1.5 text-sm text-indigo-100/90 max-w-2xl">
              Write English + Urdu TikTok packs, edit video overlays, run LIVE tools, and open all your creator websites from one clean screen.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button onClick={() => onJump('create', 'pack')} className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-indigo-900 shadow-lg hover:bg-indigo-50 transition">
              <Sparkles className="h-4 w-4" /> Make a TikTok Pack
            </button>
            <button onClick={() => onJump('settings')} className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-5 py-3 text-sm font-bold text-white backdrop-blur hover:bg-white/25 transition">
              <Settings className="h-4 w-4" /> Settings &amp; Downloads
            </button>
          </div>
        </div>
      </div>

      {/* 6 Big Simple-English Task Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {[
          { title: '1. Create Hooks & Captions', desc: 'Write English + Urdu hooks, captions, hashtags & UK ad checks.', icon: Sparkles, color: 'text-indigo-500 bg-indigo-500/15', space: 'create', sub: 'pack' },
          { title: '2. Video & Photo Studio', desc: 'Add English + Urdu Nastaliq text overlays & safe-zone previews.', icon: Clapperboard, color: 'text-emerald-500 bg-emerald-500/15', space: 'media', sub: 'video' },
          { title: '3. Urdu Translate & Fonts', desc: 'Translate voice or text into real Nastaliq Urdu + 25 fonts.', icon: Languages, color: 'text-amber-500 bg-amber-500/15', space: 'translate', sub: 'translator' },
          { title: '4. LIVE Stream Cockpit', desc: 'Battle timer, £ gift calculator, sound buttons & shoutouts.', icon: Radio, color: 'text-rose-500 bg-rose-500/15', space: 'live', sub: null },
          { title: '5. Connect My Apps (No API)', desc: 'Manage connected accounts, calendar, analytics & bio links.', icon: Globe, color: 'text-sky-500 bg-sky-500/15', space: 'hub', sub: 'connectors' },
          { title: '6. Settings & Downloads', desc: 'Bigger text, Light/Dark theme, PIN lock, Backup & APK/EXE.', icon: Settings, color: 'text-violet-500 bg-violet-500/15', space: 'settings', sub: null }
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              onClick={() => onJump(card.space, card.sub)}
              className="group flex flex-col items-start rounded-2xl border border-line bg-card p-5 text-left transition hover:border-indigo-500/60 hover:bg-elevated/70"
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="mt-4 flex items-center gap-1 font-bold text-ink group-hover:text-indigo-500">
                {card.title}
                <ArrowUpRight className="h-4 w-4 opacity-50 group-hover:opacity-100" />
              </div>
              <p className="mt-1 text-xs text-muted leading-relaxed">{card.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Extra Pro-Mode Dashboard (Hidden in Simple Mode to keep screen clean) */}
      {!simpleMode && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Followers', val: fmt(stats.followers), sub: 'Saved in Profile' },
              { label: 'Logged Views', val: fmt(stats.views), sub: `${stats.posts} posts tracked` },
              { label: 'True Eng%', val: stats.eng, sub: 'Interactions ÷ views' },
              { label: 'Posting Streak', val: `${stats.streak}d`, sub: 'Calendar consistency' }
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-line bg-card p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted">{k.label}</div>
                <div className="mt-1.5 text-2xl font-extrabold text-ink">{k.val}</div>
                <div className="mt-0.5 text-xs text-muted">{k.sub}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 rounded-2xl border border-line bg-card p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-emerald-500" />
                  <div>
                    <h2 className="font-bold text-ink text-sm">Real-Time Trends &amp; UK News Feed</h2>
                    <p className="text-[11px] text-muted">{trends.source}</p>
                  </div>
                </div>
                <button onClick={refreshTrends} className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-elevated px-3 py-1.5 text-xs font-semibold text-ink hover:opacity-80">
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingTrends ? 'animate-spin' : ''}`} /> Refresh
                </button>
              </div>
              <div className="space-y-2">
                {trends.items.slice(0, 6).map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 rounded-xl bg-elevated px-3.5 py-2.5">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-ink truncate">{item.title}</div>
                      <div className="text-[11px] text-muted">{item.meta || item.pubDate || item.source}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={() => onJump('create', 'hooks', item.title)} className="rounded-lg bg-indigo-500/15 px-2.5 py-1 text-xs font-bold text-indigo-500 hover:bg-indigo-500/25">
                        Make Hooks
                      </button>
                      {item.link && (
                        <a href={item.link} target="_blank" rel="noreferrer" className="text-muted hover:text-ink">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-card p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <CalIcon className="h-5 w-5 text-indigo-500" />
                  <h2 className="font-bold text-ink text-sm">Next 7 Days</h2>
                </div>
                <button onClick={() => onJump('hub', 'calendar')} className="text-xs font-bold text-indigo-500 hover:underline">
                  Open Calendar
                </button>
              </div>
              {upcoming.length ? (
                <div className="space-y-2">
                  {upcoming.map((p, i) => (
                    <div key={i} className="rounded-xl bg-elevated p-3">
                      <div className="text-sm font-semibold text-ink">{p.title}</div>
                      <div className="text-xs text-muted mt-0.5">{p.date} · {p.platform} {p.time || ''}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted py-8 text-center">No posts scheduled in the next 7 days. Tap Open Calendar to add one.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
