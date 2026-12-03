import React, { useEffect, useState } from 'react';
import {
  Radio, Timer, PoundSterling, Volume2, BellRing, Tv, Zap,
  MessageSquare, Plus, Trash2, Code
} from 'lucide-react';

const SOUNDS = [
  { label: 'Alert Ping', freq: 520, dur: 160, type: 'sine' },
  { label: 'Milestone Chime', freq: 740, dur: 240, type: 'triangle' },
  { label: 'Coin Drop', freq: 980, dur: 140, type: 'sine' },
  { label: 'Victory Tone', freq: 620, dur: 300, type: 'triangle' },
  { label: 'Hype Horn', freq: 310, dur: 280, type: 'sawtooth' },
  { label: 'Soft Bell', freq: 860, dur: 200, type: 'sine' }
];

export default function LiveDesk({ profile, onNotify }) {
  const [rtmpUrl, setRtmpUrl] = useState('');
  const [streamKey, setStreamKey] = useState('');
  const [battleSeconds, setBattleSeconds] = useState(180);
  const [battleRunning, setBattleRunning] = useState(false);
  const [subathonSeconds, setSubathonSeconds] = useState(600);
  const [giftsCount, setGiftsCount] = useState(25);
  const [coinsPerGift, setCoinsPerGift] = useState(100);

  // TikFinity-style Goal Bar, IFTTT Rules, TTS & Event Log (NO spin wheel)
  const [goalLabel, setGoalLabel] = useState('LIVE Gift Goal');
  const [goalCurrent, setGoalCurrent] = useState(35);
  const [goalTarget, setGoalTarget] = useState(100);
  const [alertText, setAlertText] = useState('Milestone alert ready');
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [ttsFilter, setTtsFilter] = useState('Gifters Only');
  const [ttsSample, setTtsSample] = useState('Thank you for the gift!');

  const [rules, setRules] = useState([
    { id: 'r1', trigger: 'Gift >= 100 Coins', action: 'Milestone Chime + Goal +10 + TTS', active: true },
    { id: 'r2', trigger: 'New Follower', action: 'Alert Ping + Banner Highlight', active: true },
    { id: 'r3', trigger: 'Chat !goal', action: 'Show Goal Bar Progress', active: true }
  ]);
  const [newTrigger, setNewTrigger] = useState('');
  const [newAction, setNewAction] = useState('');
  const [eventLog, setEventLog] = useState([
    { id: 'e0', time: 'Ready', text: 'Live Desk initialized locally. Use Simulate Event to test alerts.' }
  ]);

  useEffect(() => {
    if (!battleRunning) return;
    const t = setInterval(() => {
      setBattleSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [battleRunning]);

  const totalCoins = Math.max(0, Number(giftsCount) || 0) * Math.max(0, Number(coinsPerGift) || 0);
  const estGbp = (totalCoins * 0.005).toFixed(2);
  const goalPct = Math.min(100, Math.round((goalCurrent / Math.max(1, goalTarget)) * 100));

  const playTone = (freq = 520, label = 'Chime', dur = 180, type = 'sine') => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        const ctx = new Ctx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.value = 0.07;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        setTimeout(() => {
          osc.stop();
          ctx.close();
        }, dur);
      }
    } catch {}
    onNotify(`Soundboard: ${label}`, 'local');
  };

  const speakTts = (text) => {
    if (!ttsEnabled) return;
    try {
      if ('speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(text);
        u.rate = 1.02;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      }
    } catch {}
  };

  const simulateEvent = (rule) => {
    playTone(740, rule.trigger, 200, 'triangle');
    setGoalCurrent((g) => g + 10);
    setSubathonSeconds((s) => s + 30);
    setAlertText(`Triggered: ${rule.trigger}`);
    if (ttsEnabled) speakTts(ttsSample || rule.trigger);
    const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setEventLog((prev) => [{ id: `ev_${Date.now()}`, time: stamp, text: `[SIMULATED] ${rule.trigger} -> ${rule.action}` }, ...prev.slice(0, 12)]);
    onNotify(`Simulated: ${rule.trigger}`, 'local');
  };

  const addRule = () => {
    if (!newTrigger.trim() || !newAction.trim()) return;
    setRules((prev) => [...prev, { id: `r_${Date.now()}`, trigger: newTrigger.trim(), action: newAction.trim(), active: true }]);
    setNewTrigger('');
    setNewAction('');
    onNotify('Added trigger rule', 'local');
  };

  const exportObsOverlayPng = () => {
    const c = document.createElement('canvas');
    c.width = 1280;
    c.height = 180;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = 'rgba(15, 21, 36, 0.92)';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#6366f1';
    ctx.fillRect(0, 0, 12, c.height);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 32px sans-serif';
    ctx.fillText(`${profile.creatorName || 'Live Desk'} · ${alertText}`, 38, 66);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 22px sans-serif';
    ctx.fillText(`${goalLabel}: ${goalCurrent}/${goalTarget} (${goalPct}%) · Est. £${estGbp}`, 38, 114);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(38, 134, 620, 16);
    ctx.fillStyle = '#6366f1';
    ctx.fillRect(38, 134, Math.round(620 * (goalPct / 100)), 16);
    const link = document.createElement('a');
    link.href = c.toDataURL('image/png');
    link.download = 'zentra-obs-overlay.png';
    link.click();
    onNotify('Exported OBS PNG overlay', 'local');
  };

  const exportBrowserSourceHtml = () => {
    const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
body{margin:0;background:transparent;font-family:sans-serif;color:#f8fafc}
.bar{margin:16px;padding:18px 24px;border-radius:16px;background:rgba(15,21,36,0.9);border-left:8px solid #6366f1;max-width:760px}
.title{font-size:22px;font-weight:700}.sub{font-size:14px;color:#94a3b8;margin-top:6px}
.track{margin-top:10px;height:10px;border-radius:99px;background:#1e293b;overflow:hidden}
.fill{height:100%;width:${goalPct}%;background:#6366f1}
</style></head><body><div class="bar">
<div class="title">${(profile.creatorName || 'Live Desk').replace(/</g, '&lt;')} · ${alertText.replace(/</g, '&lt;')}</div>
<div class="sub">${goalLabel.replace(/</g, '&lt;')}: ${goalCurrent}/${goalTarget} (${goalPct}%)</div>
<div class="track"><div class="fill"></div></div>
</div></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zentra-browser-source.html';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Exported OBS / LIVE Studio HTML Browser Source', 'local');
  };

  const fmt = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-sm flex items-center gap-2">
            <Radio className="w-4 h-4 text-indigo-400" /> Direct RTMP Setup
          </h2>
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-medium">
            EXTERNAL STREAM TARGET NEEDED
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            value={rtmpUrl}
            onChange={(e) => setRtmpUrl(e.target.value)}
            placeholder="RTMP Server URL (from external platform)"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs outline-none focus:border-indigo-500"
          />
          <input
            type="password"
            value={streamKey}
            onChange={(e) => setStreamKey(e.target.value)}
            placeholder="Stream Key (kept local on device)"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Timers & GBP Estimator */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Timer className="w-4 h-4 text-indigo-400" /> Battle & Subathon Clocks
            </h3>
            <span className="text-[11px] text-emerald-400 font-medium">LOCAL</span>
          </div>
          <div className="rounded-xl bg-[var(--bg-elevated)] p-3 border border-[var(--border-subtle)] flex items-center justify-between">
            <div>
              <p className="text-xs text-[var(--text-soft)]">PK Battle Clock</p>
              <p className="text-xl font-bold tabular-nums">{fmt(battleSeconds)}</p>
            </div>
            <div className="flex gap-1.5">
              <button onClick={() => setBattleRunning((r) => !r)} className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium">
                {battleRunning ? 'Pause' : 'Start'}
              </button>
              <button onClick={() => { setBattleRunning(false); setBattleSeconds(180); }} className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs">
                Reset
              </button>
            </div>
          </div>
          <div className="rounded-xl bg-[var(--bg-elevated)] p-3 border border-[var(--border-subtle)] flex items-center justify-between">
            <div>
              <p className="text-xs text-[var(--text-soft)]">Subathon Timer</p>
              <p className="text-xl font-bold tabular-nums">{fmt(subathonSeconds)}</p>
            </div>
            <div className="flex gap-1.5">
              <button onClick={() => setSubathonSeconds((s) => s + 60)} className="px-2.5 py-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 text-indigo-300 text-xs font-medium">+1m</button>
              <button onClick={() => setSubathonSeconds((s) => s + 300)} className="px-2.5 py-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 text-indigo-300 text-xs font-medium">+5m</button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <PoundSterling className="w-4 h-4 text-indigo-400" /> GBP Gift Estimator
            </h3>
            <span className="text-[11px] text-emerald-400 font-medium">LOCAL</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-[var(--text-soft)] mb-1">Gifts</label>
              <input type="number" value={giftsCount} onChange={(e) => setGiftsCount(e.target.value)} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--text-soft)] mb-1">Coins / Gift</label>
              <input type="number" value={coinsPerGift} onChange={(e) => setCoinsPerGift(e.target.value)} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs" />
            </div>
          </div>
          <div className="rounded-xl bg-[var(--bg-elevated)] p-3 border border-[var(--border-subtle)] flex items-center justify-between">
            <div>
              <p className="text-xs text-[var(--text-soft)]">{totalCoins.toLocaleString()} Coins</p>
              <p className="text-xl font-bold text-emerald-400">£{estGbp}</p>
            </div>
            <div className="flex gap-1">
              {[1, 100, 1000].map((c) => (
                <button key={c} onClick={() => setCoinsPerGift(c)} className="px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px]">
                  {c}c
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* TikFinity-Style Automation Engine (IFTTT + Simulate + Goal Bar) */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <Zap className="w-4 h-4 text-indigo-400" /> Actions & Events Engine (If-This-Then-That)
          </h3>
          <span className="text-[11px] text-emerald-400 font-medium">SIMULATE READY</span>
        </div>

        <div className="rounded-xl bg-[var(--bg-elevated)] p-3 border border-[var(--border-subtle)] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium">{goalLabel}: {goalCurrent} / {goalTarget}</span>
            <span className="text-indigo-400 font-semibold">{goalPct}%</span>
          </div>
          <div className="h-2 rounded-full bg-[var(--bg-surface)] overflow-hidden">
            <div className="h-full bg-indigo-500 transition-all" style={{ width: `${goalPct}%` }} />
          </div>
        </div>

        <div className="space-y-2">
          {rules.map((r) => (
            <div key={r.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-semibold">{r.trigger}</p>
                <p className="text-[11px] text-[var(--text-soft)]">Action: {r.action}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={() => simulateEvent(r)} className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-medium">
                  Simulate
                </button>
                <button onClick={() => setRules((p) => p.filter((x) => x.id !== r.id))} className="p-1 text-[var(--text-soft)] hover:text-rose-400" aria-label="Delete rule">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          <input value={newTrigger} onChange={(e) => setNewTrigger(e.target.value)} placeholder="If event (e.g. Share x5)..." className="sm:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs" />
          <input value={newAction} onChange={(e) => setNewAction(e.target.value)} placeholder="Then action (e.g. Alert + TTS)..." className="sm:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs" />
          <button onClick={addRule} className="rounded-xl bg-indigo-600 text-white px-3 py-2 text-xs font-medium flex items-center justify-center gap-1">
            <Plus className="w-3.5 h-3.5" /> Add Rule
          </button>
        </div>
      </div>

      {/* TTS, Soundboard & OBS Overlay Export */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-400" /> TTS, Soundboard & OBS Overlays
          </h3>
          <label className="flex items-center gap-1.5 text-xs">
            <input type="checkbox" checked={ttsEnabled} onChange={() => setTtsEnabled((v) => !v)} className="accent-indigo-600" />
            Local TTS
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input value={ttsSample} onChange={(e) => setTtsSample(e.target.value)} placeholder="TTS alert message..." className="sm:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs" />
          <div className="flex gap-1.5">
            <select value={ttsFilter} onChange={(e) => setTtsFilter(e.target.value)} className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-2 text-xs">
              <option>Gifters Only</option>
              <option>Subscribers</option>
              <option>Everyone</option>
            </select>
            <button onClick={() => speakTts(ttsSample)} className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-medium">
              Test
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {SOUNDS.map((s) => (
            <button
              key={s.label}
              onClick={() => playTone(s.freq, s.label, s.dur, s.type)}
              className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-indigo-500 text-xs flex items-center gap-1.5 transition"
            >
              <Volume2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span className="truncate">{s.label}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 text-xs text-[var(--text-soft)]">
            <BellRing className="w-3.5 h-3.5 text-indigo-400" />
            <span>{eventLog[0]?.text}</span>
          </div>
          <div className="flex gap-2">
            <button onClick={exportObsOverlayPng} className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-medium flex items-center gap-1.5">
              <Tv className="w-3.5 h-3.5" /> OBS PNG
            </button>
            <button onClick={exportBrowserSourceHtml} className="px-3 py-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 text-indigo-300 text-xs font-medium flex items-center gap-1.5">
              <Code className="w-3.5 h-3.5" /> Browser Source HTML
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
