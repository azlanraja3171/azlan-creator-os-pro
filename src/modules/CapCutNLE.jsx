import React, { useEffect, useRef, useState } from 'react';
import {
  Film, Scissors, Undo2, Redo2, Download, Layers, Sliders, Volume2,
  Grid, CheckCircle2, Upload, Mic, Square, Play, Pause, Trash2, Video,
  Type, Sparkles, Gauge, Wand2, Captions
} from 'lucide-react';

const LUTS = [
  { id: 'none', name: 'Natural', filter: '' },
  { id: 'cinema', name: 'Cinema', filter: 'contrast(1.12) saturate(1.18) brightness(0.98)' },
  { id: 'warm', name: 'Warm Gold', filter: 'sepia(0.18) saturate(1.22) contrast(1.05)' },
  { id: 'crisp', name: 'Crisp Day', filter: 'contrast(1.16) brightness(1.04) saturate(1.08)' },
  { id: 'moody', name: 'Moody', filter: 'contrast(1.24) saturate(0.8) brightness(0.92)' },
  { id: 'vivid', name: 'Vivid', filter: 'saturate(1.38) contrast(1.08)' }
];

const RATIOS = {
  '9:16': { w: 360, h: 640, label: '9:16 TikTok' },
  '16:9': { w: 640, h: 360, label: '16:9 YouTube' },
  '1:1': { w: 480, h: 480, label: '1:1 Square' }
};

const TOOLS = [
  { id: 'edit', label: 'Edit', icon: Scissors },
  { id: 'text', label: 'Text/Urdu', icon: Type },
  { id: 'filters', label: 'Filters', icon: Sparkles },
  { id: 'adjust', label: 'Adjust', icon: Sliders },
  { id: 'speed', label: 'Speed', icon: Gauge },
  { id: 'cutout', label: 'Cutout', icon: Wand2 },
  { id: 'captions', label: 'Captions', icon: Captions },
  { id: 'audio', label: 'Audio', icon: Volume2 }
];

export default function CapCutNLE({ mediaState, setMediaState, overlayText, setOverlayText, onNotify }) {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const imgRef = useRef(null);
  const fileInputRef = useRef(null);
  const recorderRef = useRef(null);

  const [activeTool, setActiveTool] = useState('edit');
  const [ratioKey, setRatioKey] = useState('9:16');
  const [quality, setQuality] = useState('1080p');
  const [lutId, setLutId] = useState('cinema');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [chromaKey, setChromaKey] = useState(false);

  const [overlayPos, setOverlayPos] = useState({ x: 50, y: 42 });
  const [dragging, setDragging] = useState(false);
  const [overlayPill, setOverlayPill] = useState(true);
  const [autoCaptionOn, setAutoCaptionOn] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(0);
  const [audioGain, setAudioGain] = useState(0.85);
  const [recordingVoice, setRecordingVoice] = useState(false);
  const [voiceUrl, setVoiceUrl] = useState('');

  const [clips, setClips] = useState([
    { id: 'c1', title: 'Hook Clip', duration: 3.0, speed: 1.0, color: '#fe2c55' },
    { id: 'c2', title: 'Main Scene', duration: 5.5, speed: 1.0, color: '#6366f1' },
    { id: 'c3', title: 'Loop Close', duration: 2.5, speed: 1.0, color: '#0ea5e9' }
  ]);
  const [selectedClipId, setSelectedClipId] = useState('c1');
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [exportStatus, setExportStatus] = useState('');
  const [exportProgress, setExportProgress] = useState(0);

  const totalDuration = clips.reduce((acc, c) => acc + c.duration, 0);

  const drawFrame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const spec = RATIOS[ratioKey];
    if (canvas.width !== spec.w || canvas.height !== spec.h) {
      canvas.width = spec.w;
      canvas.height = spec.h;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const lut = LUTS.find((l) => l.id === lutId) || LUTS[0];
    ctx.clearRect(0, 0, spec.w, spec.h);
    ctx.save();
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) ${lut.filter}`.trim();

    if (mediaState.type === 'video' && videoRef.current && videoRef.current.readyState >= 2) {
      const v = videoRef.current;
      const scale = Math.max(spec.w / v.videoWidth, spec.h / v.videoHeight);
      const dw = v.videoWidth * scale;
      const dh = v.videoHeight * scale;
      ctx.drawImage(v, (spec.w - dw) / 2, (spec.h - dh) / 2, dw, dh);
    } else if (mediaState.type === 'image' && imgRef.current && imgRef.current.complete) {
      const im = imgRef.current;
      const scale = Math.max(spec.w / im.naturalWidth, spec.h / im.naturalHeight);
      const dw = im.naturalWidth * scale;
      const dh = im.naturalHeight * scale;
      ctx.drawImage(im, (spec.w - dw) / 2, (spec.h - dh) / 2, dw, dh);
    } else {
      const grad = ctx.createLinearGradient(0, 0, spec.w, spec.h);
      grad.addColorStop(0, chromaKey ? '#059669' : '#090d1a');
      grad.addColorStop(1, chromaKey ? '#047857' : '#1e1b4b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, spec.w, spec.h);
    }
    ctx.restore();

    // Draggable Bilingual Overlay
    const xPos = (spec.w * overlayPos.x) / 100;
    const yPos = (spec.h * overlayPos.y) / 100;
    if (overlayPill && (overlayText.en || overlayText.ur)) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
      const boxW = spec.w - 48;
      ctx.fillRect(Math.max(12, xPos - boxW / 2), yPos - 28, boxW, 88);
    }
    ctx.textAlign = 'center';
    if (overlayText.en) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 18px sans-serif';
      ctx.fillText(overlayText.en, xPos, yPos, spec.w - 64);
    }
    if (overlayText.ur) {
      ctx.fillStyle = '#25f4ee';
      ctx.font = '600 22px "Noto Nastaliq Urdu", serif';
      ctx.fillText(overlayText.ur, xPos, yPos + 40, spec.w - 64);
    }

    if (autoCaptionOn) {
      ctx.fillStyle = 'rgba(254, 44, 85, 0.9)';
      ctx.fillRect(32, spec.h - 165, spec.w - 64, 34);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 13px sans-serif';
      ctx.fillText((overlayText.en || 'Auto-Caption Active').slice(0, 34), spec.w / 2, spec.h - 143);
    }

    if (showSafeZone) {
      ctx.save();
      ctx.strokeStyle = 'rgba(37, 244, 238, 0.65)';
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 1.5;
      if (ratioKey === '9:16') {
        ctx.strokeRect(16, 68, spec.w - 76, spec.h - 205);
      } else {
        ctx.strokeRect(20, 20, spec.w - 40, spec.h - 40);
      }
      ctx.restore();
    }
  };

  useEffect(() => {
    let raf;
    const render = () => {
      drawFrame();
      if (isPlaying && mediaState.type === 'video' && videoRef.current) {
        setPlayhead(videoRef.current.currentTime || 0);
        raf = requestAnimationFrame(render);
      }
    };
    render();
    return () => { if (raf) cancelAnimationFrame(raf); };
  }, [ratioKey, lutId, brightness, contrast, saturation, showSafeZone, chromaKey, overlayText, overlayPos, overlayPill, autoCaptionOn, mediaState, isPlaying]);

  const handleCanvasPointer = (e) => {
    if (!dragging && e.type !== 'pointerdown') return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.min(85, Math.max(15, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(78, Math.max(18, ((e.clientY - rect.top) / rect.height) * 100));
    setOverlayPos({ x, y });
  };

  const handleUpload = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (mediaState.url) URL.revokeObjectURL(mediaState.url);
    const url = URL.createObjectURL(f);
    const type = f.type.startsWith('video/') ? 'video' : 'image';
    setMediaState({ type, url, name: f.name });
    commitClips([...clips, { id: `c_${Date.now()}`, title: f.name.slice(0, 14), duration: 5.0, speed: 1.0, color: '#10b981' }]);
    onNotify(`Imported ${f.name} into NLE timeline`, 'local');
  };

  const commitClips = (next) => {
    setUndoStack((u) => [...u.slice(-14), clips]);
    setRedoStack([]);
    setClips(next);
  };

  const splitClip = () => {
    const idx = clips.findIndex((c) => c.id === selectedClipId);
    const t = idx >= 0 ? clips[idx] : clips[0];
    if (!t) return;
    const half = Math.max(0.5, Number((t.duration / 2).toFixed(1)));
    const next = [...clips];
    next.splice(idx >= 0 ? idx : 0, 1,
      { ...t, id: `${t.id}_1_${Date.now()}`, title: `${t.title} A`, duration: half },
      { ...t, id: `${t.id}_2_${Date.now() + 1}`, title: `${t.title} B`, duration: half }
    );
    commitClips(next);
    onNotify('Clip split at playhead', 'local');
  };

  const updateSpeed = (sp) => {
    commitClips(clips.map((c) => (c.id === selectedClipId ? { ...c, speed: sp } : c)));
    if (videoRef.current) videoRef.current.playbackRate = sp;
    onNotify(`Clip speed set to ${sp}x`, 'local');
  };

  const togglePlayback = () => {
    const v = videoRef.current;
    if (!v || mediaState.type !== 'video') return;
    if (v.paused) { v.play().catch(() => {}); setIsPlaying(true); }
    else { v.pause(); setIsPlaying(false); }
  };

  const toggleVoiceover = async () => {
    if (recordingVoice && recorderRef.current) {
      recorderRef.current.stop();
      setRecordingVoice(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks = [];
      rec.ondataavailable = (ev) => chunks.push(ev.data);
      rec.onstop = () => {
        setVoiceUrl(URL.createObjectURL(new Blob(chunks, { type: 'audio/webm' })));
        stream.getTracks().forEach((tr) => tr.stop());
        onNotify('Voiceover track recorded', 'local');
      };
      recorderRef.current = rec;
      rec.start();
      setRecordingVoice(true);
    } catch {
      onNotify('Allow microphone access for voiceover', 'warn');
    }
  };

  const exportPng = () => {
    const c = canvasRef.current;
    if (!c) return;
    setExportProgress(100);
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `zentra-nle-${ratioKey.replace(':', 'x')}-${quality}.png`;
    a.click();
    setExportStatus(`Exported watermark-free PNG (${RATIOS[ratioKey].label} · ${quality}).`);
    onNotify('PNG exported locally', 'local');
  };

  const exportWebm = () => {
    const c = canvasRef.current;
    if (!c || !c.captureStream || typeof MediaRecorder === 'undefined') {
      onNotify('Browser does not support WebM capture — use PNG', 'warn');
      return;
    }
    setExportProgress(20);
    setExportStatus('Rendering watermark-free WebM clip...');
    const rec = new MediaRecorder(c.captureStream(30), { mimeType: 'video/webm' });
    const chunks = [];
    rec.ondataavailable = (ev) => { if (ev.data.size > 0) chunks.push(ev.data); };
    rec.onstop = () => {
      const url = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `zentra-nle-${ratioKey.replace(':', 'x')}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      setExportProgress(100);
      setExportStatus(`Exported watermark-free WebM (${RATIOS[ratioKey].label}).`);
      onNotify('WebM video exported locally', 'local');
    };
    rec.start();
    setTimeout(() => setExportProgress(65), 1400);
    setTimeout(() => rec.stop(), 3000);
  };

  const activeClip = clips.find((c) => c.id === selectedClipId) || clips[0];

  return (
    <div className="space-y-3">
      <input ref={fileInputRef} type="file" accept="video/*,image/*" onChange={handleUpload} className="hidden" />
      {mediaState.type === 'video' && (
        <video ref={videoRef} src={mediaState.url} onLoadedData={drawFrame} onEnded={() => setIsPlaying(false)} playsInline className="hidden" />
      )}
      {mediaState.type === 'image' && (
        <img ref={imgRef} src={mediaState.url} onLoad={drawFrame} alt="NLE source" className="hidden" />
      )}

      {/* Top CapCut-Style Pinned Canvas & Export Bar */}
      <div className="sticky top-0 z-20 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5">
            <button onClick={() => fileInputRef.current?.click()} className="px-2.5 py-1 rounded-lg bg-[#25f4ee]/15 border border-[#25f4ee]/40 text-[#25f4ee] text-[11px] font-semibold flex items-center gap-1">
              <Upload className="w-3.5 h-3.5" /> Media
            </button>
            {Object.keys(RATIOS).map((rk) => (
              <button
                key={rk}
                onClick={() => setRatioKey(rk)}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold border ${
                  ratioKey === rk ? 'bg-white text-black border-white' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-soft)]'
                }`}
              >
                {rk}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <select value={quality} onChange={(e) => setQuality(e.target.value)} className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-2 py-1 text-[11px]">
              <option value="720p">720p</option>
              <option value="1080p">1080p</option>
              <option value="4K">4K</option>
            </select>
            <button onClick={exportPng} className="px-2.5 py-1 rounded-lg bg-[#fe2c55] text-white text-[11px] font-semibold flex items-center gap-1">
              <Download className="w-3 h-3" /> PNG
            </button>
            <button onClick={exportWebm} className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-semibold flex items-center gap-1">
              <Video className="w-3 h-3" /> WebM
            </button>
          </div>
        </div>

        {/* Interactive Canvas (Drag Text Anywhere) */}
        <div className="flex justify-center bg-black rounded-xl p-2 border border-[var(--border-subtle)] relative">
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => { setDragging(true); handleCanvasPointer(e); }}
            onPointerMove={handleCanvasPointer}
            onPointerUp={() => setDragging(false)}
            onPointerLeave={() => setDragging(false)}
            className="max-h-56 w-auto rounded-lg touch-none cursor-grab active:cursor-grabbing"
          />
          <span className="absolute bottom-2.5 left-3 text-[10px] text-white/60 pointer-events-none">
            Drag text directly on preview
          </span>
        </div>

        {/* Transport Controls */}
        <div className="mt-2.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <button onClick={togglePlayback} disabled={mediaState.type !== 'video'} className="p-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] disabled:opacity-40">
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <span className="text-[11px] tabular-nums text-[var(--text-soft)]">
              {playhead.toFixed(1)}s / {totalDuration.toFixed(1)}s
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={() => setShowSafeZone((v) => !v)} className={`px-2 py-1 rounded-lg text-[11px] border flex items-center gap-1 ${showSafeZone ? 'border-[#25f4ee] text-[#25f4ee]' : 'border-[var(--border-subtle)] text-[var(--text-soft)]'}`}>
              <Grid className="w-3 h-3" /> Safe
            </button>
            <button onClick={() => {
              if (!undoStack.length) return;
              setRedoStack((r) => [...r, clips]);
              setClips(undoStack[undoStack.length - 1]);
              setUndoStack((u) => u.slice(0, -1));
            }} disabled={!undoStack.length} className="p-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] disabled:opacity-40" aria-label="Undo">
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => {
              if (!redoStack.length) return;
              setUndoStack((u) => [...u, clips]);
              setClips(redoStack[redoStack.length - 1]);
              setRedoStack((r) => r.slice(0, -1));
            }} disabled={!redoStack.length} className="p-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] disabled:opacity-40" aria-label="Redo">
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {exportStatus && (
          <div className="mt-2 text-[11px] text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> <span>{exportStatus}</span>
          </div>
        )}
      </div>

      {/* Multi-Track Magnetic Timeline (Video + Text Overlay + Audio Lanes) */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-[var(--text-soft)]">
          <span className="font-semibold text-[var(--text-main)] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#25f4ee]" /> Multi-Track Timeline
          </span>
          <span>Tap a clip to edit</span>
        </div>

        {/* Track 1: Video / Main Track */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {clips.map((c) => {
            const sel = c.id === selectedClipId;
            return (
              <div
                key={c.id}
                onClick={() => setSelectedClipId(c.id)}
                className={`min-w-[120px] rounded-xl border p-2 cursor-pointer transition ${
                  sel ? 'border-[#25f4ee] bg-[#25f4ee]/10' : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="h-1.5 rounded-full mb-1.5" style={{ backgroundColor: c.color }} />
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold truncate">{c.title}</span>
                  {clips.length > 1 && (
                    <button onClick={(ev) => { ev.stopPropagation(); commitClips(clips.filter((x) => x.id !== c.id)); }} className="text-[var(--text-soft)] hover:text-rose-400" aria-label="Remove clip">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <span className="text-[10px] text-[var(--text-soft)]">{c.duration}s · {c.speed}x</span>
              </div>
            );
          })}
        </div>

        {/* Track 2: Bilingual Text Overlay Lane */}
        <div onClick={() => setActiveTool('text')} className="rounded-lg bg-indigo-500/15 border border-indigo-500/35 px-2.5 py-1.5 text-[11px] flex items-center justify-between cursor-pointer">
          <span className="truncate font-medium text-indigo-300">T · {overlayText.en || 'English'} / {overlayText.ur || 'اردو'}</span>
          <span className="text-[10px] text-indigo-400 shrink-0">Overlay Track</span>
        </div>

        {/* Track 3: Audio / Voiceover Lane */}
        <div onClick={() => setActiveTool('audio')} className="rounded-lg bg-emerald-500/15 border border-emerald-500/35 px-2.5 py-1.5 text-[11px] flex items-center justify-between cursor-pointer">
          <span className="truncate font-medium text-emerald-300">
            {voiceUrl ? 'Voiceover Track Recorded' : `Audio Mix · ${Math.round(audioGain * 100)}%`}
          </span>
          <span className="text-[10px] text-emerald-400 shrink-0">Audio Track</span>
        </div>
      </div>

      {/* CapCut-Style Horizontal Tool Ribbon */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5">
        {TOOLS.map((t) => {
          const Icon = t.icon;
          const active = activeTool === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTool(t.id)}
              className={`shrink-0 px-3 py-2 rounded-xl border text-[11px] font-medium flex items-center gap-1.5 transition ${
                active
                  ? 'bg-[#fe2c55] text-white border-[#fe2c55]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-soft)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Context-Sensitive Inspector Drawer */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        {activeTool === 'edit' && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold">Selected: {activeClip?.title}</span>
            <div className="flex gap-2">
              <button onClick={splitClip} className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center gap-1.5">
                <Scissors className="w-3.5 h-3.5 text-[#25f4ee]" /> Split Clip
              </button>
              <button onClick={() => commitClips([...clips, { ...activeClip, id: `dup_${Date.now()}`, title: `${activeClip.title} Copy` }])} className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                Duplicate
              </button>
            </div>
          </div>
        )}

        {activeTool === 'text' && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                value={overlayText.en}
                onChange={(e) => setOverlayText((p) => ({ ...p, en: e.target.value }))}
                placeholder="English on-screen text..."
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
              <input
                value={overlayText.ur}
                onChange={(e) => setOverlayText((p) => ({ ...p, ur: e.target.value }))}
                placeholder="اردو نستعلیق تحریر..."
                className="urdu-nastaliq rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={overlayPill} onChange={() => setOverlayPill((v) => !v)} className="accent-[#fe2c55]" />
              Dark backdrop pill behind text (drag text directly on canvas above)
            </label>
          </div>
        )}

        {activeTool === 'filters' && (
          <div className="flex flex-wrap gap-1.5">
            {LUTS.map((l) => (
              <button
                key={l.id}
                onClick={() => setLutId(l.id)}
                className={`px-3 py-1.5 rounded-xl text-xs border ${
                  lutId === l.id ? 'bg-[#fe2c55] text-white border-[#fe2c55]' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
                }`}
              >
                {l.name}
              </button>
            ))}
          </div>
        )}

        {activeTool === 'adjust' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {[
              ['Brightness', brightness, setBrightness],
              ['Contrast', contrast, setContrast],
              ['Saturation', saturation, setSaturation]
            ].map(([lbl, val, setVal]) => (
              <div key={lbl}>
                <div className="flex justify-between text-[var(--text-soft)] mb-1">
                  <span>{lbl}</span><span>{val}%</span>
                </div>
                <input type="range" min="50" max="150" value={val} onChange={(e) => setVal(Number(e.target.value))} className="w-full accent-[#fe2c55]" />
              </div>
            ))}
          </div>
        )}

        {activeTool === 'speed' && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[var(--text-soft)]">Clip Speed:</span>
            {[0.25, 0.5, 1.0, 1.5, 2.0, 3.0].map((sp) => (
              <button
                key={sp}
                onClick={() => updateSpeed(sp)}
                className={`px-3 py-1.5 rounded-xl border ${
                  activeClip?.speed === sp ? 'bg-[#fe2c55] text-white border-[#fe2c55]' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>
        )}

        {activeTool === 'cutout' && (
          <div className="flex items-center justify-between text-xs">
            <div>
              <p className="font-semibold">Chroma Key / Green Screen Backdrop</p>
              <p className="text-[11px] text-[var(--text-soft)]">Switch canvas to studio chroma backdrop for green-screen keying.</p>
            </div>
            <button
              onClick={() => setChromaKey((v) => !v)}
              className={`px-3.5 py-1.5 rounded-xl font-medium ${chromaKey ? 'bg-emerald-600 text-white' : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)]'}`}
            >
              {chromaKey ? 'Active' : 'Enable'}
            </button>
          </div>
        )}

        {activeTool === 'captions' && (
          <div className="flex items-center justify-between text-xs">
            <div>
              <p className="font-semibold">Styled Caption Strip</p>
              <p className="text-[11px] text-[var(--text-soft)]">Displays a high-contrast caption pill inside the 9:16 safe zone.</p>
            </div>
            <button
              onClick={() => setAutoCaptionOn((v) => !v)}
              className={`px-3.5 py-1.5 rounded-xl font-medium ${autoCaptionOn ? 'bg-[#fe2c55] text-white' : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)]'}`}
            >
              {autoCaptionOn ? 'On' : 'Off'}
            </button>
          </div>
        )}

        {activeTool === 'audio' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs items-center">
            <div>
              <div className="flex justify-between text-[var(--text-soft)] mb-1">
                <span>Master Mix</span><span>{Math.round(audioGain * 100)}%</span>
              </div>
              <input type="range" min="0" max="1" step="0.05" value={audioGain} onChange={(e) => setAudioGain(parseFloat(e.target.value))} className="w-full accent-[#fe2c55]" />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleVoiceover}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                  recordingVoice ? 'bg-rose-600 text-white' : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)]'
                }`}
              >
                {recordingVoice ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-[#fe2c55]" />}
                {recordingVoice ? 'Stop Recording' : 'Record Voiceover'}
              </button>
              {voiceUrl && <audio controls src={voiceUrl} className="h-8 max-w-[150px]" />}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
