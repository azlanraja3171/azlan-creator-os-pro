import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Swords, Gift, Volume2, Download, Plus, Sparkles, Wifi, Trash2 } from 'lucide-react';
import { kvGet, kvSet } from '../store/db';
import { runAI } from '../services/aiHub';
import { fetchLiveFX } from '../services/realtimeData';

const SOUNDS = [
  { id: 'airhorn', label: 'Airhorn', freq: [420, 520, 620] },
  { id: 'ding', label: 'Gift Ding', freq: [880, 1320] },
  { id: 'victory', label: 'Battle Win', freq: [523, 659, 784, 1046] },
  { id: 'hype', label: 'Hype Drop', freq: [160, 220, 320] },
  { id: 'applause', label: 'Cheer Pop', freq: [660, 880, 990] },
  { id: 'glove', label: 'Glove Alert!', freq: [950, 720, 950] },
  { id: 'laugh', label: 'Chuckle', freq: [340, 400, 340] },
  { id: 'whoosh', label: 'Whoosh', freq: [200, 600] }
];

const QUICK_GIFTS = [
  { name: 'Rose', coins: 1 }, { name: 'Heart Me', coins: 1 }, { name: 'Finger Heart', coins: 5 },
  { name: 'Rosa', coins: 10 }, { name: 'Doughnut', coins: 30 }, { name: 'Paper Crane', coins: 99 }, { name: 'Galaxy', coins: 1000 }
];

const RESCUE_PROMPTS = [
  'Drop your UK city in the chat right now — who is representing tonight?',
  'Quick debate: Best biryani in the UK — London, Luton, Birmingham or Bradford?',
  'Tap the notification bell up top so you catch our next hidden gem food tour live!',
  'If we hit our Rose goal in 2 minutes, I am spinning the wheel for a live shoutout!'
];

const DEFAULT_RULES = [
  { trigger: 'Rose / Gift >= 10 coins', action: 'Play Gift Ding + TTS Thank You + Add +30s Subathon' },
  { trigger: 'Galaxy (1000 coins)', action: 'Play Battle Win SFX + Spin Wheel + Priority Shoutout' }
];

export default function LiveCommand({ toast }) {
  const [liveSec, setLiveSec] = useState(0);
  const [liveRun, setLiveRun] = useState(false);

  const [battleSec, setBattleSec] = useState(300);
  const [battleRun, setBattleRun] = useState(false);
  const [scoreMe, setScoreMe] = useState(0);
  const [scoreThem, setScoreThem] = useState(0);

  const [subSec, setSubSec] = useState(1800);
  const [subRun, setSubRun] = useState(false);

  const [gifts, setGifts] = useState([]);
  const [usdToGbp, setUsdToGbp] = useState(0.79);
  const [giftGoal, setGiftGoal] = useState(2000);

  const [wsUrl, setWsUrl] = useState('');
  const [rtmpUrl, setRtmpUrl] = useState(() => localStorage.getItem('zentra_rtmp_url') || '');
  const [rtmpKey, setRtmpKey] = useState(() => localStorage.getItem('zentra_rtmp_key') || '');
  const [showRtmpKey, setShowRtmpKey] = useState(false);
  const [showRtmpGuide, setShowRtmpGuide] = useState(false);
  const [wsStatus, setWsStatus] = useState('SIMULATOR');
  const [events, setEvents] = useState([]);

  const [rules, setRules] = useState(DEFAULT_RULES);
  const [ruleForm, setRuleForm] = useState({ trigger: '', action: '' });
  const [shoutouts, setShoutouts] = useState([]);
  const [newShout, setNewShout] = useState('');
  const [liveTopic, setLiveTopic] = useState('');
  const [livePlan, setLivePlan] = useState('');
  const [ttsText, setTtsText] = useState('Thank you so much for the gift — massive love to the family!');

  const wheelCanvasRef = useRef(null);
  const [wheelItems, setWheelItems] = useState('Shoutout, Follow Back, Song Request, Food Vote, 2x Battle Push, Q&A Pick');
  const [wheelAngle, setWheelAngle] = useState(0);
  const [wheelWinner, setWheelWinner] = useState('');
  const [liveScene, setLiveScene] = useState('Main Camera + Chat');
  const [guests, setGuests] = useState(['Guest Slot 1 (Open)', 'Guest Slot 2 (Open)']);
  const [autoBotOn, setAutoBotOn] = useState(true);
  const [livePlatforms, setLivePlatforms] = useState(['TikTok LIVE', 'YouTube LIVE']);
  const [chatScreenA, setChatScreenA] = useState('TikTok LIVE');
  const [chatScreenB, setChatScreenB] = useState('YouTube LIVE');

  const ALL_LIVE_PLATFORMS = ['TikTok LIVE', 'YouTube LIVE', 'Instagram LIVE', 'Facebook LIVE', 'Twitch', 'X LIVE'];

  function toggleLivePlatform(plat) {
    setLivePlatforms((prev) => {
      const next = prev.includes(plat) ? prev.filter((p) => p !== plat) : [...prev, plat];
      if (next.length && !next.includes(chatScreenA)) setChatScreenA(next[0]);
      if (next.length > 1 && !next.includes(chatScreenB)) setChatScreenB(next[1]);
      return next;
    });
  }

  useEffect(() => {
    kvGet('gifts', []).then((g) => Array.isArray(g) && setGifts(g));
    kvGet('shoutouts', []).then((s) => Array.isArray(s) && setShoutouts(s));
    kvGet('rules', DEFAULT_RULES).then((r) => Array.isArray(r) && r.length && setRules(r));
    fetchLiveFX().then((fx) => fx?.usdToGbp && setUsdToGbp(fx.usdToGbp));
  }, []);

  useEffect(() => { if (!liveRun) return; const t = setInterval(() => setLiveSec((s) => s + 1), 1000); return () => clearInterval(t); }, [liveRun]);
  useEffect(() => { if (!battleRun || battleSec <= 0) return; const t = setInterval(() => setBattleSec((s) => Math.max(0, s - 1)), 1000); return () => clearInterval(t); }, [battleRun, battleSec]);
  useEffect(() => { if (!subRun || subSec <= 0) return; const t = setInterval(() => setSubSec((s) => Math.max(0, s - 1)), 1000); return () => clearInterval(t); }, [subRun, subSec]);

  useEffect(() => {
    const c = wheelCanvasRef.current;
    if (!c) return;
    const items = wheelItems.split(',').map((s) => s.trim()).filter(Boolean);
    const ctx = c.getContext('2d');
    const r = c.width / 2;
    ctx.clearRect(0, 0, c.width, c.height);
    const palette = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6'];
    const slice = (Math.PI * 2) / (items.length || 1);
    items.forEach((label, i) => {
      const start = wheelAngle + i * slice;
      ctx.beginPath(); ctx.moveTo(r, r); ctx.arc(r, r, r - 6, start, start + slice);
      ctx.fillStyle = palette[i % palette.length]; ctx.fill();
      ctx.save(); ctx.translate(r, r); ctx.rotate(start + slice / 2);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Inter, sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(label.slice(0, 14), r - 18, 4); ctx.restore();
    });
  }, [wheelItems, wheelAngle]);

  function playSynth(freqs) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator(); const gain = ctx.createGain();
        osc.type = 'triangle'; osc.frequency.value = f;
        gain.gain.setValueAtTime(0.18, ctx.currentTime + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.22);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.08); osc.stop(ctx.currentTime + idx * 0.08 + 0.24);
      });
    } catch { /* ignore */ }
  }

  function speakLive(text) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB';
      window.speechSynthesis.speak(u);
    }
  }

  async function logGift(name, coins, sender = '@viewer') {
    const next = [{ name, coins, sender, at: new Date().toLocaleTimeString('en-GB') }, ...gifts];
    setGifts(next); await kvSet('gifts', next);
    setSubSec((s) => s + Math.min(300, coins * 2));
    setEvents((e) => [`🎁 ${sender} sent ${name} (${coins} coins)`, ...e.slice(0, 14)]);
    playSynth(coins >= 100 ? [523, 659, 784, 1046] : [880, 1320]);
  }

  function connectWebSocket() {
    if (!wsUrl.startsWith('ws')) { toast('Enter a valid ws:// or wss:// LIVE relay URL'); return; }
    try {
      const sock = new WebSocket(wsUrl);
      sock.onopen = () => { setWsStatus('LIVE CONNECTED'); toast('LIVE WebSocket Connected'); };
      sock.onmessage = (m) => setEvents((e) => [`⚡ ${String(m.data).slice(0, 120)}`, ...e.slice(0, 14)]);
      sock.onerror = () => setWsStatus('ERROR / SIMULATOR');
      sock.onclose = () => setWsStatus('DISCONNECTED');
    } catch { toast('Could not open WebSocket'); }
  }

  function spinWheel() {
    const items = wheelItems.split(',').map((s) => s.trim()).filter(Boolean);
    if (!items.length) return;
    const target = wheelAngle + Math.PI * 6 + Math.random() * Math.PI * 4;
    setWheelAngle(target);
    const idx = Math.floor(((Math.PI * 2 - (target % (Math.PI * 2))) / (Math.PI * 2)) * items.length) % items.length;
    setWheelWinner(items[idx]);
    playSynth([523, 659, 784, 1046]);
    toast(`Wheel landed on: ${items[idx]}`);
  }

  function exportOBSOverlay() {
    const totalCoins = gifts.reduce((s, g) => s + g.coins, 0);
    const pct = Math.min(100, Math.round((totalCoins / Math.max(1, giftGoal)) * 100));
    const html = `<!doctype html><html><body style="margin:0;background:transparent;font-family:Inter,sans-serif;color:#fff;padding:24px;">
<div style="max-width:460px;background:rgba(7,9,14,0.82);border:2px solid #6366f1;border-radius:20px;padding:18px;box-shadow:0 12px 32px rgba(0,0,0,0.45)">
  <div style="display:flex;justify-content:space-between;font-weight:800;font-size:16px"><span>🔥 @azlanlens LIVE Goal</span><span>${totalCoins} / ${giftGoal} coins (${pct}%)</span></div>
  <div style="height:14px;background:#1e293b;border-radius:999px;overflow:hidden;margin-top:10px"><div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#6366f1,#10b981)"></div></div>
</div></body></html>`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.download = 'azlan-obs-tiktok-live-overlay.html';
    a.click();
    toast('Transparent OBS / TikTok LIVE Studio HTML overlay downloaded');
  }

  const totalCoins = gifts.reduce((s, g) => s + g.coins, 0);
  const estGBP = (totalCoins * 0.005 * usdToGbp).toFixed(2);
  const fmtClock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const gloveAlert = battleRun && battleSec <= 30 && battleSec > 0;

  return (
    <div className="space-y-5">
      {/* Multi-Platform LIVE Broadcaster + Max 2-Screen Comment Reader */}
      <div className="rounded-2xl border border-line bg-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink">Multi-Platform LIVE Hub (All Socials)</h2>
            <p className="text-[11px] text-muted">Pick which platforms go LIVE together, then view comments on up to 2 screens side-by-side for clear reading.</p>
          </div>
          <span className="rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-bold text-indigo-400">
            {livePlatforms.length} Platform{livePlatforms.length === 1 ? '' : 's'} Selected
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ALL_LIVE_PLATFORMS.map((plat) => {
            const active = livePlatforms.includes(plat);
            return (
              <button
                key={plat}
                onClick={() => toggleLivePlatform(plat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${active ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-elevated text-muted border-line hover:text-ink'}`}
              >
                {active ? `LIVE ✓ ${plat}` : plat}
              </button>
            );
          })}
        </div>

        <div className="pt-2 border-t border-line space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-ink">Split Comment Reader (Max 2 Platforms)</span>
            <div className="flex flex-wrap items-center gap-2">
              <select value={chatScreenA} onChange={(e) => setChatScreenA(e.target.value)} className="rounded-lg border border-line bg-elevated px-2 py-1 text-xs text-ink">
                {ALL_LIVE_PLATFORMS.map((p) => <option key={p} value={p}>Screen 1: {p}</option>)}
              </select>
              <select value={chatScreenB} onChange={(e) => setChatScreenB(e.target.value)} className="rounded-lg border border-line bg-elevated px-2 py-1 text-xs text-ink">
                <option value="NONE">Single Screen Only (1 Platform)</option>
                {ALL_LIVE_PLATFORMS.filter((p) => p !== chatScreenA).map((p) => <option key={p} value={p}>Screen 2: {p}</option>)}
              </select>
            </div>
          </div>

          <div className={`grid grid-cols-1 ${chatScreenB !== 'NONE' ? 'md:grid-cols-2' : ''} gap-3`}>
            <div className="rounded-xl border border-line bg-inset p-3">
              <div className="text-[11px] font-bold text-indigo-400 mb-1">Screen 1 — {chatScreenA}</div>
              <p className="text-xs text-muted">Live feed &amp; comment stream ready. Connect your account or trigger a test alert below to read comments clearly.</p>
            </div>
            {chatScreenB !== 'NONE' && (
              <div className="rounded-xl border border-line bg-inset p-3">
                <div className="text-[11px] font-bold text-emerald-400 mb-1">Screen 2 — {chatScreenB}</div>
                <p className="text-xs text-muted">Second platform comment view side-by-side (capped at 2 screens max so text stays large and easy to read).</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card p-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase text-muted mr-1">LIVE Studio Scene:</span>
          {['Main Camera + Chat', 'Co-Host / Multi-Guest', 'Battle Arena', 'Screen / Gameplay'].map((sc) => (
            <button key={sc} onClick={() => { setLiveScene(sc); toast(`Scene: ${sc}`); }} className={`rounded-lg px-2.5 py-1 text-xs font-bold ${liveScene === sc ? 'bg-indigo-600 text-white' : 'bg-elevated text-muted hover:text-ink'}`}>
              {sc}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs">
          <button onClick={() => { setAutoBotOn(!autoBotOn); toast(autoBotOn ? 'Auto-Mod/Hype Bot paused' : 'Auto-Mod/Hype Bot active'); }} className={`rounded-lg px-2.5 py-1 font-bold ${autoBotOn ? 'bg-emerald-500/15 text-emerald-400' : 'bg-elevated text-muted'}`}>
            {autoBotOn ? 'Auto-Hype Bot: ON' : 'Auto-Hype Bot: OFF'}
          </button>
          <span className="text-muted">Guests: {guests.filter((g) => !g.includes('(Open)')).length}/2</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink">Unified Live Desk</h1>
          <p className="text-xs text-muted">Oversized mid-stream cockpit · Live GBP £ FX (1 USD = £{usdToGbp.toFixed(2)})</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${wsStatus === 'LIVE CONNECTED' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'}`}>{wsStatus}</span>
          <button onClick={exportOBSOverlay} className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white"><Download className="h-3.5 w-3.5" /> Export OBS Overlay (.HTML)</button>
        </div>
      </div>

      <div className="rounded-2xl border border-rose-500/35 bg-card p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-extrabold uppercase text-rose-400">Direct RTMP Broadcast Setup (Stored Locally Only)</div>
          <button
            onClick={() => setShowRtmpGuide((v) => !v)}
            className="text-xs font-bold text-sky-400 hover:underline"
          >
            {showRtmpGuide ? 'Hide RTMP Guide' : 'How to get RTMP Key?'}
          </button>
        </div>
        {showRtmpGuide && (
          <div className="rounded-xl bg-elevated p-3 text-xs text-muted space-y-1">
            <div className="font-bold text-ink">Step-by-step RTMP setup (never share your Stream Key):</div>
            <div>1. Sign in to TikTok LIVE on desktop (or Chrome Desktop Site) and open Go LIVE → Stream Settings.</div>
            <div>2. Copy your Server URL and private Stream Key into the two boxes below.</div>
            <div>3. If Custom RTMP is not enabled yet on your account, request it in TikTok Profile → Settings → Report a problem → LIVE → Hosting LIVE, or export the OBS Overlay HTML button above.</div>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <input
            value={rtmpUrl}
            onChange={(e) => { setRtmpUrl(e.target.value); localStorage.setItem('zentra_rtmp_url', e.target.value); }}
            placeholder="RTMP Server URL (e.g. rtmp://push.example/live/)"
            className="rounded-xl border border-line bg-inset px-3 py-2 text-xs text-ink"
          />
          <div className="flex gap-2">
            <input
              type={showRtmpKey ? 'text' : 'password'}
              value={rtmpKey}
              onChange={(e) => { setRtmpKey(e.target.value); localStorage.setItem('zentra_rtmp_key', e.target.value); }}
              placeholder="Private Stream Key"
              className="flex-1 rounded-xl border border-line bg-inset px-3 py-2 text-xs text-ink"
            />
            <button
              onClick={() => setShowRtmpKey((v) => !v)}
              className="rounded-xl border border-line bg-elevated px-3 py-2 text-xs font-bold text-ink"
            >
              {showRtmpKey ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-line bg-card p-5 text-center space-y-3">
          <div className="text-xs font-bold uppercase text-muted">LIVE Session Timer</div>
          <div className="text-4xl font-black tracking-widest text-ink font-mono">{fmtClock(liveSec)}</div>
          <div className="flex justify-center gap-2">
            <button onClick={() => setLiveRun(!liveRun)} className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white">{liveRun ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />} {liveRun ? 'Pause' : 'Start'}</button>
            <button onClick={() => { setLiveRun(false); setLiveSec(0); }} className="rounded-xl bg-elevated border border-line p-2 text-ink"><RotateCcw className="h-4 w-4" /></button>
          </div>
        </div>

        <div className={`rounded-2xl border p-5 space-y-3 ${gloveAlert ? 'border-rose-500 bg-rose-500/15 animate-pulse' : 'border-line bg-card'}`}>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-ink"><Swords className="h-4 w-4 text-rose-500" /> 5:00 Battle</span>
            <span className="font-mono text-lg font-extrabold text-amber-500">{fmtClock(battleSec)}</span>
          </div>
          {gloveAlert && <div className="text-center text-xs font-extrabold text-rose-500">⚡ FINAL 30 SECONDS — GLOVE / SPEED ALERT!</div>}
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-elevated p-2.5">
              <div className="text-[10px] text-muted">YOU</div>
              <div className="text-2xl font-black text-indigo-500">{scoreMe}</div>
              <div className="flex justify-center gap-1 mt-1">
                <button onClick={() => setScoreMe((s) => s + 100)} className="rounded bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">+100</button>
                <button onClick={() => setScoreMe((s) => s + 500)} className="rounded bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">+500</button>
              </div>
            </div>
            <div className="rounded-xl bg-elevated p-2.5">
              <div className="text-[10px] text-muted">OPPONENT</div>
              <div className="text-2xl font-black text-rose-500">{scoreThem}</div>
              <div className="flex justify-center gap-1 mt-1">
                <button onClick={() => setScoreThem((s) => s + 100)} className="rounded bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">+100</button>
                <button onClick={() => setScoreThem((s) => s + 500)} className="rounded bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">+500</button>
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-2">
            <button onClick={() => setBattleRun(!battleRun)} className="rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950">{battleRun ? 'Pause' : 'Start 5:00'}</button>
            <button onClick={() => { setBattleRun(false); setBattleSec(300); setScoreMe(0); setScoreThem(0); }} className="rounded-xl bg-elevated border border-line px-3 py-1.5 text-xs font-bold text-ink">Reset</button>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-card p-5 text-center space-y-3">
          <div className="text-xs font-bold uppercase text-muted">Subathon Countdown</div>
          <div className="text-4xl font-black tracking-widest text-emerald-500 font-mono">{fmtClock(subSec)}</div>
          <div className="flex justify-center gap-2">
            <button onClick={() => setSubRun(!subRun)} className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950">{subRun ? 'Pause' : 'Run'}</button>
            <button onClick={() => setSubSec((s) => s + 60)} className="rounded-xl bg-elevated border border-line px-3 py-2 text-xs font-bold text-ink">+1m</button>
            <button onClick={() => setSubSec((s) => s + 300)} className="rounded-xl bg-elevated border border-line px-3 py-2 text-xs font-bold text-ink">+5m</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 rounded-2xl border border-line bg-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 font-bold text-sm text-ink"><Gift className="h-4 w-4 text-amber-500" /> Quick-Tap Gift &amp; GBP £ Payout</div>
            <span className="text-sm font-extrabold text-emerald-500">~£{estGBP} ({totalCoins} coins)</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_GIFTS.map((g) => (
              <button key={g.name} onClick={() => logGift(g.name, g.coins)} className="rounded-xl bg-elevated border border-line px-3 py-2 text-xs font-bold text-ink hover:border-amber-500">{g.name} ({g.coins})</button>
            ))}
          </div>
          <div className="flex items-center gap-2 text-xs text-muted">
            <span>Goal Coins:</span>
            <input type="number" value={giftGoal} onChange={(e) => setGiftGoal(Number(e.target.value) || 100)} className="w-24 rounded-lg border border-line bg-elevated px-2 py-1 text-ink" />
            <button onClick={async () => { setGifts([]); await kvSet('gifts', []); toast('Gift session cleared'); }} className="ml-auto text-rose-500 font-bold">Clear</button>
          </div>
          <div className="space-y-1 max-h-28 overflow-y-auto text-xs text-ink">
            {events.map((e, i) => <div key={i} className="rounded-lg bg-elevated px-2.5 py-1.5">{e}</div>)}
            {!events.length && <div className="text-muted">Tap any gift above or connect a LIVE WebSocket bridge below.</div>}
          </div>
          <div className="flex gap-2 pt-2 border-t border-line">
            <input value={wsUrl} onChange={(e) => setWsUrl(e.target.value)} placeholder="wss://your-live-relay (Optional)" className="flex-1 rounded-xl border border-line bg-elevated px-3 py-1.5 text-xs text-ink" />
            <button onClick={connectWebSocket} className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white"><Wifi className="h-3.5 w-3.5" /> Link</button>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-line bg-card p-5 space-y-3">
          <div className="inline-flex items-center gap-2 font-bold text-sm text-ink"><Volume2 className="h-4 w-4 text-indigo-500" /> 8-Pad Synth Soundboard &amp; TTS</div>
          <div className="grid grid-cols-2 gap-2">
            {SOUNDS.map((s) => (
              <button key={s.id} onClick={() => playSynth(s.freq)} className="rounded-xl bg-elevated border border-line py-2.5 text-xs font-bold text-ink hover:border-indigo-500">🔊 {s.label}</button>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={ttsText} onChange={(e) => setTtsText(e.target.value)} className="flex-1 rounded-xl border border-line bg-elevated px-2.5 py-1.5 text-xs text-ink" />
            <button onClick={() => speakLive(ttsText)} className="rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950">Speak</button>
          </div>
          <div className="pt-2 border-t border-line space-y-1.5">
            <div className="text-[11px] font-bold uppercase text-muted">Dead-Chat &amp; Multi-Guest Rescue Lines</div>
            {RESCUE_PROMPTS.map((line, i) => (
              <button key={i} onClick={() => { speakLive(line); toast('Speaking rescue line'); }} className="w-full text-left rounded-lg bg-elevated px-2.5 py-1.5 text-[11px] text-ink hover:border-indigo-500">{line}</button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 rounded-2xl border border-line bg-card p-5 flex flex-col items-center space-y-3">
          <div className="font-bold text-sm text-ink">LIVE Spin Wheel</div>
          <canvas ref={wheelCanvasRef} width={210} height={210} className="rounded-full" />
          {wheelWinner && <div className="text-xs font-extrabold text-amber-500">Winner: {wheelWinner}</div>}
          <button onClick={spinWheel} className="w-full rounded-xl bg-amber-500 py-2 text-xs font-extrabold text-slate-950">Spin Now</button>
          <input value={wheelItems} onChange={(e) => setWheelItems(e.target.value)} className="w-full rounded-lg border border-line bg-elevated px-2.5 py-1.5 text-[11px] text-ink" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-line bg-card p-4 space-y-2.5">
          <div className="font-bold text-sm text-ink">Shoutout Queue</div>
          <div className="flex gap-2">
            <input value={newShout} onChange={(e) => setNewShout(e.target.value)} placeholder="@username" className="flex-1 rounded-xl border border-line bg-elevated px-3 py-1.5 text-xs text-ink" />
            <button onClick={async () => {
              if (!newShout.trim()) return;
              const u = newShout.startsWith('@') ? newShout.trim() : `@${newShout.trim()}`;
              const next = [...shoutouts, u]; setShoutouts(next); await kvSet('shoutouts', next); setNewShout('');
            }} className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white"><Plus className="h-3.5 w-3.5" /></button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {shoutouts.map((u, i) => (
              <span key={i} className="inline-flex items-center gap-1 rounded-lg bg-elevated border border-line px-2.5 py-1 text-xs text-indigo-500 font-semibold">
                {u}<button onClick={async () => { const n = shoutouts.filter((_, idx) => idx !== i); setShoutouts(n); await kvSet('shoutouts', n); }}>×</button>
              </span>
            ))}
          </div>
          <button onClick={() => speakLive(`Big shoutout to ${shoutouts.join(', ') || 'everyone in the chat'} — thank you for the love!`)} className="w-full rounded-xl bg-elevated border border-line py-2 text-xs font-bold text-ink">Read Queue Aloud</button>
        </div>

        <div className="rounded-2xl border border-line bg-card p-4 space-y-2">
          <div className="font-bold text-sm text-ink">Custom Trigger → Action Rules</div>
          <div className="grid grid-cols-2 gap-1.5">
            <input placeholder="When (e.g. 50 Roses)" value={ruleForm.trigger} onChange={(e) => setRuleForm({ ...ruleForm, trigger: e.target.value })} className="rounded-lg border border-line bg-elevated px-2 py-1 text-xs text-ink" />
            <input placeholder="Do (e.g. Spin Wheel)" value={ruleForm.action} onChange={(e) => setRuleForm({ ...ruleForm, action: e.target.value })} className="rounded-lg border border-line bg-elevated px-2 py-1 text-xs text-ink" />
          </div>
          <button onClick={async () => {
            if (!ruleForm.trigger || !ruleForm.action) return;
            const n = [ruleForm, ...rules]; setRules(n); await kvSet('rules', n); setRuleForm({ trigger: '', action: '' }); toast('Automation rule added');
          }} className="w-full rounded-lg bg-indigo-600 py-1.5 text-xs font-bold text-white">+ Add Rule</button>
          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {rules.map((r, i) => (
              <div key={i} className="flex items-start justify-between gap-2 rounded-xl bg-elevated p-2 text-xs">
                <div><div className="font-bold text-emerald-500">WHEN: {r.trigger}</div><div className="text-ink">DO: {r.action}</div></div>
                <button onClick={async () => { const n = rules.filter((_, idx) => idx !== i); setRules(n); await kvSet('rules', n); }} className="text-muted hover:text-rose-500"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-card p-4 space-y-2.5">
          <div className="font-bold text-sm text-ink">AI LIVE Run-Sheet Planner</div>
          <div className="flex gap-2">
            <input value={liveTopic} onChange={(e) => setLiveTopic(e.target.value)} placeholder="LIVE topic..." className="flex-1 rounded-xl border border-line bg-elevated px-3 py-1.5 text-xs text-ink" />
            <button onClick={async () => {
              const res = await runAI({ prompt: `Create a punchy 30-minute TikTok LIVE run-sheet for "${liveTopic || 'UK Food & Travel Q&A'}" including bell opener, multi-guest talking points, battle callouts, and gift shoutouts.`, fallbackType: 'live', fallbackParams: { topic: liveTopic || 'UK Food Q&A', dur: 30, platform: 'TikTok' } });
              setLivePlan(res.text);
            }} className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white"><Sparkles className="h-3.5 w-3.5" /> Plan</button>
          </div>
          <div className="max-h-36 overflow-y-auto rounded-xl bg-inset border border-line p-2.5 text-xs text-ink whitespace-pre-wrap">{livePlan || 'Generate a timed run-sheet with bell CTAs.'}</div>
        </div>
      </div>
    </div>
  );
}