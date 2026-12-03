import React, { useEffect, useRef, useState } from 'react';
import {
  Film, Scissors, Undo2, Redo2, Download, Layers, Sliders, Volume2, Grid, CheckCircle2
} from 'lucide-react';

const PRESETS = [
  { id: 'none', name: 'Natural', filter: 'none' },
  { id: 'cinema', name: 'Cinema', filter: 'contrast(1.12) saturate(1.18) brightness(0.98)' },
  { id: 'warm', name: 'Warm Gold', filter: 'sepia(0.18) saturate(1.22) contrast(1.05)' },
  { id: 'crisp', name: 'Crisp Daylight', filter: 'contrast(1.16) brightness(1.04) saturate(1.08)' }
];

const RATIOS = {
  '9:16': { w: 360, h: 640, label: '9:16 Vertical' },
  '16:9': { w: 640, h: 360, label: '16:9 Landscape' },
  '1:1': { w: 480, h: 480, label: '1:1 Square' }
};

export default function StudioEditor({ incomingOverlay, onNotify }) {
  const canvasRef = useRef(null);
  const [ratioKey, setRatioKey] = useState('9:16');
  const [presetId, setPresetId] = useState('cinema');
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [chromaKey, setChromaKey] = useState(false);
  const [audioGain, setAudioGain] = useState(0.8);
  const [overlayEn, setOverlayEn] = useState('Zentra Studio · Clean Frame');
  const [overlayUr, setOverlayUr] = useState('زینٹرا اسٹوڈیو · صاف منظر');
  const [clips, setClips] = useState([
    { id: 'c1', title: 'Clip 01 · Opening', duration: 4.5, speed: 1.0, color: '#4f46e5' },
    { id: 'c2', title: 'Clip 02 · Highlight', duration: 6.0, speed: 1.0, color: '#0ea5e9' }
  ]);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [exportStatus, setExportStatus] = useState('');

  useEffect(() => {
    if (incomingOverlay) {
      setOverlayEn(incomingOverlay.en?.split('\n')[0] || overlayEn);
      setOverlayUr(incomingOverlay.ur?.split('\n')[0] || overlayUr);
    }
  }, [incomingOverlay]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const spec = RATIOS[ratioKey];
    canvas.width = spec.w;
    canvas.height = spec.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, spec.w, spec.h);
    grad.addColorStop(0, chromaKey ? '#064e3b' : '#111827');
    grad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, spec.w, spec.h);

    const activePreset = PRESETS.find((p) => p.id === presetId) || PRESETS[0];
    ctx.save();
    if (activePreset.filter !== 'none') {
      ctx.filter = activePreset.filter;
    }

    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(28, 28, spec.w - 56, spec.h - 56);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(overlayEn || 'Studio Frame', spec.w / 2, spec.h * 0.42, spec.w - 64);

    ctx.fillStyle = '#e0e7ff';
    ctx.font = '600 24px "Noto Nastaliq Urdu", serif';
    ctx.fillText(overlayUr || 'زینٹرا اسٹوڈیو', spec.w / 2, spec.h * 0.54, spec.w - 64);
    ctx.restore();

    if (showSafeZone) {
      ctx.save();
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.55)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(24, 64, spec.w - 48, spec.h - 148);
      ctx.restore();
    }
  }, [ratioKey, presetId, showSafeZone, chromaKey, overlayEn, overlayUr, clips]);

  const commitClips = (next) => {
    setUndoStack((u) => [...u.slice(-14), clips]);
    setRedoStack([]);
    setClips(next);
  };

  const handleUndo = () => {
    if (!undoStack.length) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, clips]);
    setUndoStack((u) => u.slice(0, -1));
    setClips(prev);
    onNotify('Undid last timeline edit', 'local');
  };

  const handleRedo = () => {
    if (!redoStack.length) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, clips]);
    setRedoStack((r) => r.slice(0, -1));
    setClips(next);
    onNotify('Redid timeline edit', 'local');
  };

  const splitFirstClip = () => {
    if (!clips.length) return;
    const first = clips[0];
    const half = Math.max(1, Number((first.duration / 2).toFixed(1)));
    const partA = { ...first, id: `${first.id}_a_${Date.now()}`, title: `${first.title} (A)`, duration: half };
    const partB = { ...first, id: `${first.id}_b_${Date.now() + 1}`, title: `${first.title} (B)`, duration: half };
    commitClips([partA, partB, ...clips.slice(1)]);
    onNotify('Split clip cleanly on timeline', 'local');
  };

  const exportStillPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setExportStatus('Rendering watermark-free frame locally...');
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `zentra-frame-${ratioKey.replace(':', 'x')}.png`;
    a.click();
    setExportStatus(`Exported watermark-free PNG (${RATIOS[ratioKey].label}) on device.`);
    onNotify('Exported watermark-free PNG locally', 'local');
  };

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-20 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-indigo-400" />
            <span className="text-sm font-semibold">Pinned Monitor</span>
          </div>
          <div className="flex items-center gap-1.5">
            {Object.keys(RATIOS).map((rk) => (
              <button
                key={rk}
                onClick={() => setRatioKey(rk)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                  ratioKey === rk
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-soft)]'
                }`}
              >
                {rk}
              </button>
            ))}
            <button
              onClick={() => setShowSafeZone((v) => !v)}
              className={`px-2.5 py-1 rounded-lg text-xs border flex items-center gap-1 ${
                showSafeZone ? 'border-indigo-500 text-indigo-300 bg-indigo-500/10' : 'border-[var(--border-subtle)] text-[var(--text-soft)]'
              }`}
            >
              <Grid className="w-3.5 h-3.5" /> Safe Guide
            </button>
          </div>
        </div>

        <div className="flex justify-center bg-[var(--bg-elevated)] rounded-xl p-3 border border-[var(--border-subtle)]">
          <canvas
            ref={canvasRef}
            className="max-h-64 w-auto rounded-lg shadow-sm"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleUndo}
              disabled={!undoStack.length}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs disabled:opacity-40 flex items-center gap-1"
            >
              <Undo2 className="w-3.5 h-3.5" /> Undo
            </button>
            <button
              onClick={handleRedo}
              disabled={!redoStack.length}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs disabled:opacity-40 flex items-center gap-1"
            >
              <Redo2 className="w-3.5 h-3.5" /> Redo
            </button>
            <button
              onClick={splitFirstClip}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs flex items-center gap-1"
            >
              <Scissors className="w-3.5 h-3.5" /> Split Clip
            </button>
          </div>

          <button
            onClick={exportStillPng}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export Clean PNG
          </button>
        </div>

        {exportStatus && (
          <div className="mt-2.5 text-xs text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>{exportStatus}</span>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" /> Multi-Clip Timeline
          </h3>
          <span className="text-[11px] text-[var(--text-soft)]">{clips.length} clips · Local preview</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {clips.map((c) => (
            <div
              key={c.id}
              className="min-w-[140px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5"
            >
              <div className="h-1.5 rounded-full mb-2" style={{ backgroundColor: c.color }} />
              <p className="text-xs font-medium truncate">{c.title}</p>
              <p className="text-[11px] text-[var(--text-soft)] mt-0.5">{c.duration}s · {c.speed}x</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <Sliders className="w-4 h-4 text-indigo-400" /> Colour Grading, Chroma Key & Audio Mix
        </h3>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPresetId(p.id)}
              className={`px-3 py-1.5 rounded-xl text-xs border transition ${
                presetId === p.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
              }`}
            >
              {p.name}
            </button>
          ))}
          <button
            onClick={() => setChromaKey((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs border transition ${
              chromaKey
                ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/50'
                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
            }`}
          >
            Chroma / Studio Backdrop: {chromaKey ? 'On' : 'Off'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-xs text-[var(--text-soft)] mb-1">English Overlay</label>
            <input
              value={overlayEn}
              onChange={(e) => setOverlayEn(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-soft)] mb-1">اردو نستعلیق اوورلے (Urdu Overlay)</label>
            <input
              value={overlayUr}
              onChange={(e) => setOverlayUr(e.target.value)}
              className="urdu-nastaliq w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="pt-1">
          <div className="flex items-center justify-between text-xs text-[var(--text-soft)] mb-1">
            <span className="flex items-center gap-1"><Volume2 className="w-3.5 h-3.5" /> Mix Level</span>
            <span>{Math.round(audioGain * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={audioGain}
            onChange={(e) => setAudioGain(parseFloat(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </div>
      </div>
    </div>
  );
}
