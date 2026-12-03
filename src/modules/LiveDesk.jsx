import React, { useEffect, useState } from 'react';
import { Radio, Timer, PoundSterling, Volume2, BellRing, Tv } from 'lucide-react';

export default function LiveDesk({ profile, onNotify }) {
  const [rtmpUrl, setRtmpUrl] = useState('');
  const [streamKey, setStreamKey] = useState('');
  const [battleSeconds, setBattleSeconds] = useState(180);
  const [battleRunning, setBattleRunning] = useState(false);
  const [subathonSeconds, setSubathonSeconds] = useState(600);
  const [giftsCount, setGiftsCount] = useState(25);
  const [coinsPerGift, setCoinsPerGift] = useState(100);
  const [alertText, setAlertText] = useState('Milestone alert ready');
  const [triggerRule, setTriggerRule] = useState('Every 10 gifts → Highlight milestone banner');

  useEffect(() => {
    if (!battleRunning) return;
    const t = setInterval(() => {
      setBattleSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [battleRunning]);

  const totalCoins = Math.max(0, Number(giftsCount) || 0) * Math.max(0, Number(coinsPerGift) || 0);
  const estGbp = (totalCoins * 0.005).toFixed(2);

  const playTone = (freq = 520, label = 'Chime') => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        const ctx = new Ctx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.value = 0.08;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        setTimeout(() => {
          osc.stop();
          ctx.close();
        }, 180);
      }
    } catch {}
    onNotify(`Soundboard: ${label}`, 'local');
  };

  const exportObsOverlayPng = () => {
    const c = document.createElement('canvas');
    c.width = 1280;
    c.height = 160;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = 'rgba(15, 20, 34, 0.92)';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#818cf8';
    ctx.fillRect(0, 0, 10, c.height);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 32px sans-serif';
    ctx.fillText(`${profile.creatorName || 'Live Desk'} · ${alertText}`, 36, 66);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 22px sans-serif';
    ctx.fillText(`Rule: ${triggerRule} · Est. £${estGbp}`, 36, 114);
    const link = document.createElement('a');
    link.href = c.toDataURL('image/png');
    link.download = 'zentra-obs-overlay.png';
    link.click();
    onNotify('Exported OBS overlay PNG locally', 'local');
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
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-medium">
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
            placeholder="Stream Key (stored locally on device)"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Timer className="w-4 h-4 text-indigo-400" /> Battle & Subathon Timers
            </h3>
            <span className="text-[11px] text-emerald-400 font-medium">LOCAL</span>
          </div>
          <div className="rounded-xl bg-[var(--bg-elevated)] p-3 border border-[var(--border-subtle)] flex items-center justify-between">
            <div>
              <p className="text-xs text-[var(--text-soft)]">Battle Clock</p>
              <p className="text-xl font-bold tabular-nums">{fmt(battleSeconds)}</p>
            </div>
            <div className="flex gap-1.5">
              <button
                onClick={() => setBattleRunning((r) => !r)}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium"
              >
                {battleRunning ? 'Pause' : 'Start'}
              </button>
              <button
                onClick={() => { setBattleRunning(false); setBattleSeconds(180); }}
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs"
              >
                Reset
              </button>
            </div>
          </div>
          <div className="rounded-xl bg-[var(--bg-elevated)] p-3 border border-[var(--border-subtle)] flex items-center justify-between">
            <div>
              <p className="text-xs text-[var(--text-soft)]">Subathon Clock</p>
              <p className="text-xl font-bold tabular-nums">{fmt(subathonSeconds)}</p>
            </div>
            <button
              onClick={() => setSubathonSeconds((s) => s + 60)}
              className="px-3 py-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 text-indigo-300 text-xs font-medium"
            >
              +1 Min
            </button>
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
              <input
                type="number"
                value={giftsCount}
                onChange={(e) => setGiftsCount(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--text-soft)] mb-1">Coins / Gift</label>
              <input
                type="number"
                value={coinsPerGift}
                onChange={(e) => setCoinsPerGift(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="rounded-xl bg-[var(--bg-elevated)] p-3 border border-[var(--border-subtle)]">
            <p className="text-xs text-[var(--text-soft)]">Estimated Value ({totalCoins.toLocaleString()} coins)</p>
            <p className="text-xl font-bold text-emerald-400">£{estGbp}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <BellRing className="w-4 h-4 text-indigo-400" /> Alerts, Trigger Rules, Soundboard & OBS Export
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            value={alertText}
            onChange={(e) => setAlertText(e.target.value)}
            placeholder="Milestone / alert banner text"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
          />
          <input
            value={triggerRule}
            onChange={(e) => setTriggerRule(e.target.value)}
            placeholder="Trigger rule description"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => playTone(440, 'Alert Ping')}
              className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs flex items-center gap-1.5"
            >
              <Volume2 className="w-3.5 h-3.5 text-indigo-400" /> Ping
            </button>
            <button
              onClick={() => playTone(660, 'Milestone Chime')}
              className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs flex items-center gap-1.5"
            >
              <Volume2 className="w-3.5 h-3.5 text-indigo-400" /> Chime
            </button>
          </div>
          <button
            onClick={exportObsOverlayPng}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1.5"
          >
            <Tv className="w-3.5 h-3.5" /> Export OBS Overlay PNG
          </button>
        </div>
      </div>
    </div>
  );
}
