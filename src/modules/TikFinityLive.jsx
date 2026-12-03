import React, { useEffect, useState } from 'react';
import {
  Radio, Zap, LayoutGrid, Volume2, MessageSquare, Timer, PoundSterling,
  Plus, Trash2, Tv, Code, Users, Trophy
} from 'lucide-react';

const LIVE_MODULES = [
  { id: 'actions', label: 'Actions & Events', icon: Zap },
  { id: 'overlays', label: 'Overlay Gallery', icon: LayoutGrid },
  { id: 'sound-tts', label: 'Sound & TTS', icon: Volume2 },
  { id: 'battle', label: 'Battle & GBP', icon: Timer },
  { id: 'chatbot', label: 'Chatbot & Points', icon: Users },
  { id: 'setup', label: 'RTMP Setup', icon: Radio }
];

const SOUNDS = [
  { label: 'Gift Ping', freq: 540, dur: 160, type: 'sine' },
  { label: 'Combo Chime', freq: 780, dur: 220, type: 'triangle' },
  { label: 'Coin Jar Drop', freq: 1020, dur: 130, type: 'sine' },
  { label: 'PK Victory', freq: 640, dur: 300, type: 'triangle' },
  { label: 'Hype Horn', freq: 310, dur: 260, type: 'sawtooth' },
  { label: 'Sub Bell', freq: 880, dur: 200, type: 'sine' }
];

export default function TikFinityLive({ profile, onNotify }) {
  const [mod, setMod] = useState('actions');
  const [rtmpUrl, setRtmpUrl] = useState('');
  const [streamKey, setStreamKey] = useState('');
  const [wsBridge, setWsBridge] = useState('');

  // Battle / Subathon / GBP
  const [battleSec, setBattleSec] = useState(180);
  const [battleOn, setBattleOn] = useState(false);
  const [subSec, setSubSec] = useState(600);
  const [giftsCount, setGiftsCount] = useState(25);
  const [coinsPerGift, setCoinsPerGift] = useState(100);

  // Overlays & Event Engine (NO Spin Wheel)
  const [goalLabel, setGoalLabel] = useState('LIVE Diamond Goal');
  const [goalCur, setGoalCur] = useState(40);
  const [goalMax, setGoalMax] = useState(100);
  const [topGifter, setTopGifter] = useState('Viewer_01 · 1,200 coins');
  const [comboCount, setComboCount] = useState(12);
  const [coinJar, setCoinJar] = useState(450);
  const [alertBanner, setAlertBanner] = useState('Waiting for live trigger...');

  // TTS & Rules
  const [ttsOn, setTtsOn] = useState(true);
  const [ttsPerm, setTtsPerm] = useState('Gifters Only');
  const [ttsMsg, setTtsMsg] = useState('Thank you for supporting the LIVE!');
  const [rules, setRules] = useState([
    { id: 'r1', trigger: 'Gift >= 100 Coins', action: 'Combo Chime + Goal +10 + TTS' },
    { id: 'r2', trigger: 'Follow / Share', action: 'Gift Ping + Top Banner Alert' },
    { id: 'r3', trigger: 'Chat !points', action: 'Reply with viewer loyalty balance' }
  ]);
  const [newTrig, setNewTrig] = useState('');
  const [newAct, setNewAct] = useState('');

  // Chatbot & Loyalty Points
  const [viewers, setViewers] = useState([
    { id: 'v1', name: 'Guest_A', points: 240 },
    { id: 'v2', name: 'Guest_B', points: 150 }
  ]);
  const [chatCmd, setChatCmd] = useState('!points');
  const [eventLog, setEventLog] = useState([
    { id: 'e0', time: 'Local', text: 'TikFinity Desk ready. Tap Simulate on any rule to preview overlays, sound & TTS.' }
  ]);

  useEffect(() => {
    if (!battleOn) return;
    const t = setInterval(() => setBattleSec((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [battleOn]);

  const totalCoins = Math.max(0, Number(giftsCount) || 0) * Math.max(0, Number(coinsPerGift) || 0);
  const estGbp = (totalCoins * 0.005).toFixed(2);
  const goalPct = Math.min(100, Math.round((goalCur / Math.max(1, goalMax)) * 100));

  const playTone = (freq = 540, label = 'Sound', dur = 180, type = 'sine') => {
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
        setTimeout(() => { osc.stop(); ctx.close(); }, dur);
      }
    } catch {}
    onNotify(`Played: ${label}`, 'local');
  };

  const speakTts = (text) => {
    if (!ttsOn) return;
    try {
      if ('speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(text);
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      }
    } catch {}
  };

  const simulateRule = (r) => {
    playTone(780, r.trigger, 200, 'triangle');
    setGoalCur((g) => g + 10);
    setComboCount((c) => c + 1);
    setCoinJar((j) => j + 100);
    setSubSec((s) => s + 30);
    setAlertBanner(`${r.trigger} -> ${r.action}`);
    if (ttsOn) speakTts(ttsMsg || r.trigger);
    const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setEventLog((prev) => [{ id: `ev_${Date.now()}`, time: stamp, text: `[SIM] ${r.trigger} -> ${r.action}` }, ...prev.slice(0, 10)]);
  };

  const exportBrowserSource = () => {
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;background:transparent;font-family:sans-serif;color:#fff}
.wrap{margin:16px;padding:16px 20px;border-radius:16px;background:rgba(14,16,22,0.9);border-left:6px solid #fe2c55;max-width:720px}
.row{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:18px}
.sub{font-size:13px;color:#94a3b8;margin-top:6px}
.bar{margin-top:10px;height:10px;border-radius:99px;background:#1e293b;overflow:hidden}
.fill{height:100%;width:${goalPct}%;background:linear-gradient(90deg,#fe2c55,#25f4ee)}
</style></head><body><div class="wrap">
<div class="row"><span>${goalLabel.replace(/</g, '&lt;')}</span><span>${goalCur}/${goalMax} (${goalPct}%)</span></div>
<div class="sub">Top Gifter: ${topGifter.replace(/</g, '&lt;')} · Combo x${comboCount} · Coin Jar: ${coinJar}</div>
<div class="bar"><div class="fill"></div></div>
</div></body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zentra-tikfinity-overlay.html';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Exported transparent Browser Source HTML for OBS / LIVE Studio', 'local');
  };

  const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-3.5">
      {/* TikFinity Module Switcher */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {LIVE_MODULES.map((m) => {
          const Icon = m.icon;
          const active = mod === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setMod(m.id)}
              className={`shrink-0 px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition ${
                active ? 'bg-[#fe2c55] text-white border-[#fe2c55]' : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-soft)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {m.label}
            </button>
          );
        })}
      </div>

      {/* Live Overlay Preview Strip (Always Visible) */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-r from-[#131722] to-[#0e1016] p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-white flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#fe2c55]" /> {alertBanner}
          </span>
          <button onClick={exportBrowserSource} className="px-2.5 py-1 rounded-lg bg-[#25f4ee]/15 border border-[#25f4ee]/40 text-[#25f4ee] text-[11px] font-semibold flex items-center gap-1">
            <Code className="w-3 h-3" /> Export Browser Source
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <div className="rounded-xl bg-white/5 p-2">
            <p className="text-slate-400">{goalLabel}</p>
            <p className="font-bold text-white">{goalCur}/{goalMax} ({goalPct}%)</p>
          </div>
          <div className="rounded-xl bg-white/5 p-2">
            <p className="text-slate-400">Combo Counter</p>
            <p className="font-bold text-[#25f4ee]">x{comboCount}</p>
          </div>
          <div className="rounded-xl bg-white/5 p-2">
            <p className="text-slate-400">Coin Jar</p>
            <p className="font-bold text-amber-400">{coinJar} coins</p>
          </div>
        </div>
      </div>

      {mod === 'actions' && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-sm">If-This-Then-That Actions & Events</h2>
            <span className="text-[11px] text-emerald-400 font-medium">SIMULATE READY</span>
          </div>
          <div className="space-y-2">
            {rules.map((r) => (
              <div key={r.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-semibold">{r.trigger}</p>
                  <p className="text-[11px] text-[var(--text-soft)]">{r.action}</p>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => simulateRule(r)} className="px-3 py-1 rounded-lg bg-[#fe2c55] text-white text-[11px] font-semibold">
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
            <input value={newTrig} onChange={(e) => setNewTrig(e.target.value)} placeholder="If event (e.g. Rose x10)..." className="sm:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs" />
            <input value={newAct} onChange={(e) => setNewAct(e.target.value)} placeholder="Then action (e.g. Sound + TTS)..." className="sm:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs" />
            <button onClick={() => {
              if (!newTrig.trim() || !newAct.trim()) return;
              setRules((p) => [...p, { id: `r_${Date.now()}`, trigger: newTrig.trim(), action: newAct.trim() }]);
              setNewTrig(''); setNewAct('');
            }} className="rounded-xl bg-indigo-600 text-white px-3 py-2 text-xs font-semibold flex items-center justify-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          <div className="rounded-xl bg-[var(--bg-elevated)] p-2.5 border border-[var(--border-subtle)] text-[11px] space-y-1 max-h-28 overflow-y-auto">
            {eventLog.map((e) => (
              <div key={e.id} className="text-[var(--text-soft)]">
                <span className="text-[#25f4ee] font-mono mr-1.5">[{e.time}]</span>{e.text}
              </div>
            ))}
          </div>
        </div>
      )}

      {mod === 'overlays' && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3 text-xs">
          <h2 className="font-semibold text-sm flex items-center gap-2"><Trophy className="w-4 h-4 text-[#25f4ee]" /> Overlay Gallery (Goal Bar, Top Gifter, Coin Jar)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input value={goalLabel} onChange={(e) => setGoalLabel(e.target.value)} placeholder="Goal bar title" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2" />
            <input value={topGifter} onChange={(e) => setTopGifter(e.target.value)} placeholder="Top gifter ticker" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2" />
            <input type="number" value={goalCur} onChange={(e) => setGoalCur(Number(e.target.value))} placeholder="Current goal" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2" />
            <input type="number" value={goalMax} onChange={(e) => setGoalMax(Number(e.target.value))} placeholder="Target goal" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2" />
          </div>
          <button onClick={exportBrowserSource} className="px-4 py-2 rounded-xl bg-[#fe2c55] text-white font-semibold flex items-center gap-1.5">
            <Tv className="w-3.5 h-3.5" /> Download Transparent OBS / LIVE Studio HTML
          </button>
        </div>
      )}

      {mod === 'sound-tts' && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-sm">Sound Alerts & Text-to-Speech (TTS)</h2>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={ttsOn} onChange={() => setTtsOn((v) => !v)} className="accent-[#fe2c55]" /> TTS Active
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input value={ttsMsg} onChange={(e) => setTtsMsg(e.target.value)} className="sm:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2" />
            <div className="flex gap-1.5">
              <select value={ttsPerm} onChange={(e) => setTtsPerm(e.target.value)} className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-2">
                <option>Gifters Only</option>
                <option>Subscribers</option>
                <option>Everyone</option>
              </select>
              <button onClick={() => speakTts(ttsMsg)} className="px-3 py-2 rounded-xl bg-[#fe2c55] text-white font-semibold">Speak</button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SOUNDS.map((s) => (
              <button key={s.label} onClick={() => playTone(s.freq, s.label, s.dur, s.type)} className="px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[#fe2c55] flex items-center gap-1.5 font-medium">
                <Volume2 className="w-3.5 h-3.5 text-[#25f4ee]" /> {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {mod === 'battle' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
            <h3 className="font-semibold text-sm flex items-center gap-1.5"><Timer className="w-4 h-4 text-[#fe2c55]" /> PK Battle & Subathon</h3>
            <div className="rounded-xl bg-[var(--bg-elevated)] p-3 flex items-center justify-between">
              <div><p className="text-[var(--text-soft)]">PK Match</p><p className="text-xl font-bold tabular-nums">{fmt(battleSec)}</p></div>
              <div className="flex gap-1.5">
                <button onClick={() => setBattleOn((v) => !v)} className="px-3 py-1.5 rounded-lg bg-[#fe2c55] text-white font-semibold">{battleOn ? 'Pause' : 'Start'}</button>
                <button onClick={() => { setBattleOn(false); setBattleSec(180); }} className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)]">Reset</button>
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-elevated)] p-3 flex items-center justify-between">
              <div><p className="text-[var(--text-soft)]">Subathon</p><p className="text-xl font-bold tabular-nums">{fmt(subSec)}</p></div>
              <button onClick={() => setSubSec((s) => s + 60)} className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold">+1 Min</button>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
            <h3 className="font-semibold text-sm flex items-center gap-1.5"><PoundSterling className="w-4 h-4 text-emerald-400" /> GBP Gift Value</h3>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" value={giftsCount} onChange={(e) => setGiftsCount(e.target.value)} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2" placeholder="Gifts" />
              <input type="number" value={coinsPerGift} onChange={(e) => setCoinsPerGift(e.target.value)} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2" placeholder="Coins/gift" />
            </div>
            <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
              <p className="text-[var(--text-soft)]">{totalCoins.toLocaleString()} coins</p>
              <p className="text-2xl font-bold text-emerald-400">£{estGbp}</p>
            </div>
          </div>
        </div>
      )}

      {mod === 'chatbot' && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3 text-xs">
          <h2 className="font-semibold text-sm flex items-center gap-2"><MessageSquare className="w-4 h-4 text-[#25f4ee]" /> Chatbot Commands & Viewer Loyalty Points</h2>
          <div className="flex gap-2">
            <input value={chatCmd} onChange={(e) => setChatCmd(e.target.value)} className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2" />
            <button onClick={() => {
              setViewers((vs) => vs.map((v, i) => (i === 0 ? { ...v, points: v.points + 25 } : v)));
              onNotify(`Simulated ${chatCmd} -> +25 loyalty points`, 'local');
            }} className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white font-semibold">Test Command</button>
          </div>
          <div className="space-y-1.5">
            {viewers.map((v) => (
              <div key={v.id} className="rounded-xl bg-[var(--bg-elevated)] p-2.5 flex justify-between">
                <span className="font-medium">{v.name}</span>
                <span className="font-bold text-[#25f4ee]">{v.points} pts</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {mod === 'setup' && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-sm">RTMP & External Bridge Connection</h2>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-semibold">EXTERNAL ACCESS REQUIRED</span>
          </div>
          <p className="text-[11px] text-[var(--text-soft)]">
            TikTok restricts direct RTMP Stream Keys to approved accounts/agencies and LIVE Studio. Paste your RTMP URL/key or local WebSocket bridge endpoint below when you have access.
          </p>
          <input value={rtmpUrl} onChange={(e) => setRtmpUrl(e.target.value)} placeholder="RTMP Server URL" className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2" />
          <input type="password" value={streamKey} onChange={(e) => setStreamKey(e.target.value)} placeholder="Stream Key (kept locally on device)" className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2" />
          <input value={wsBridge} onChange={(e) => setWsBridge(e.target.value)} placeholder="Optional WebSocket Event Bridge URL (e.g. ws://localhost:8081)" className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2" />
        </div>
      )}
    </div>
  );
}
