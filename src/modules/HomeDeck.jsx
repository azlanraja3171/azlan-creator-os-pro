import React, { useEffect, useState } from 'react';
import {
  Sparkles, Clapperboard, Languages, Radio, TrendingUp, RefreshCw,
  Calendar as CalIcon, Flame, ArrowUpRight, CheckCircle2,
  BookOpen, Globe, Type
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

  const QUICK_TILES = [
    {
      title: '1. Edit Video & Photo',
      desc: 'Multi-clip timeline, chroma key, 12 LUTs, keyframes, Urdu overlays & HD export.',
      icon: Clapperboard,
      accent: 'text-sky-400',
      onClick: () => onJump('media', 'clips')
    },
    {
      title: '2. Hooks, Scripts & Ad Check',
      desc: 'Scored viral hooks, teleprompter script, search SEO & UK ad compliance check.',
      icon: Sparkles,
      accent: 'text-violet-400',
      onClick: () => onJump('create', 'pack')
    },
    {
      title: '3. Urdu Nastaliq & Fonts',
      desc: 'English to authentic Urdu Nastaliq script, live mic interpreter & text PNGs.',
      icon: Languages,
      accent: 'text-amber-400',
      onClick: () => onJump('translate', 'translator')
    },
    {
      title: '4. Live Desk & RTMP',
      desc: 'Direct RTMP setup, battle & subathon timers, GBP gift payout, wheel & OBS HTML.',
      icon: Radio,
      accent: 'text-rose-400',
      onClick: () => onJump('live', null)
    },
    {
      title: '5. Consent Hub & Vault',
      desc: 'Approve consent once, manage accounts, calendar, analytics, goals & bio links.',
      icon: Globe,
      accent: 'text-emerald-400',
      onClick: () => onJump('hub', 'connectors')
    },
    {
      title: '6. Picture Guide',
      desc: 'Plain-English visual walkthrough of every studio tool and workflow.',
      icon: BookOpen,
      accent: 'text-cyan-400',
      onClick: onOpenGuide
    }
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
          <div className="text-xs text-ink space-y-0.5">
            <div className="font-extrabold">Zentra Studio Ready — Local-First &amp; Zero Watermark</div>
            <div className="text-muted">
              Your projects, captions, consent vault, and settings stay saved locally on this device.
            </div>
          </div>
        </div>
        <button
          onClick={() => onJump('media', 'clips')}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-extrabold text-slate-950"
        >
          Open Edit Studio <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {QUICK_TILES.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.title}
              onClick={tile.onClick}
              className="group text-left rounded-2xl border border-line bg-card p-4 hover:border-sky-400/60 transition flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Icon className={`h-5 w-5 ${tile.accent}`} />
                  <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-sky-400 transition" />
                </div>
                <div className="text-sm font-extrabold text-ink">{tile.title}</div>
                <p className="text-xs text-muted leading-relaxed">{tile.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {!simpleMode && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              ['Followers', fmt(stats.followers), Flame],
              ['Total Views', fmt(stats.views), TrendingUp],
              ['Engagement', stats.eng, Type],
              ['Logged Posts', String(stats.posts), CalIcon],
              ['Day Streak', `${stats.streak}d`, Flame]
            ].map(([label, val, Icon]) => (
              <div key={label} className="rounded-2xl border border-line bg-card p-3.5">
                <div className="flex items-center justify-between text-xs text-muted font-semibold">
                  <span>{label}</span>
                  <Icon className="h-4 w-4 text-sky-400" />
                </div>
                <div className="text-xl font-black text-ink mt-1">{val}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 rounded-2xl border border-line bg-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-sky-400" />
                  <h2 className="font-bold text-ink text-sm">UK Topic Feed ({trends.source})</h2>
                </div>
                <button
                  onClick={refreshTrends}
                  disabled={loadingTrends}
                  className="inline-flex items-center gap-1 rounded-xl border border-line bg-elevated px-2.5 py-1 text-xs font-bold text-ink"
                >
                  <RefreshCw className={`h-3 w-3 ${loadingTrends ? 'animate-spin' : ''}`} /> Refresh
                </button>
              </div>
              {trends.items?.length ? (
                <div className="space-y-2">
                  {trends.items.slice(0, 5).map((t, i) => (
                    <button
                      key={i}
                      onClick={() => onJump('create', 'pack', t.title || t)}
                      className="w-full text-left rounded-xl bg-elevated hover:bg-elevated/80 p-3 flex items-center justify-between gap-2 transition"
                    >
                      <span className="text-xs font-bold text-ink truncate">{t.title || t}</span>
                      <span className="text-[11px] font-extrabold text-sky-400 shrink-0">Use Topic →</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted py-4">Tap Refresh to load UK creator topic ideas.</p>
              )}
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-line bg-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalIcon className="h-4 w-4 text-violet-400" />
                  <h2 className="font-bold text-ink text-sm">Next 7 Days</h2>
                </div>
                <button onClick={() => onJump('hub', 'calendar')} className="text-xs font-bold text-sky-400 hover:underline">
                  Calendar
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
                <p className="text-xs text-muted py-6 text-center">No scheduled items in the next 7 days.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
