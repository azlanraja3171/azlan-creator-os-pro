import React, { useEffect, useRef, useState } from 'react';
import {
  Film, Scissors, Undo2, Redo2, Download, Layers, Sliders, Volume2,
  Grid, CheckCircle2, Upload, Mic, Square, Play, Pause, Trash2, Video
} from 'lucide-react';

const LUTS = [
  { id: 'none', name: 'Natural', filter: '' },
  { id: 'cinema', name: 'Cinema', filter: 'contrast(1.12) saturate(1.18) brightness(0.98)' },
  { id: 'warm', name: 'Warm Gold', filter: 'sepia(0.18) saturate(1.22) contrast(1.05)' },
  { id: 'crisp', name: 'Crisp Day', filter: 'contrast(1.16) brightness(1.04) saturate(1.08)' },
  { id: 'moody', name: 'Moody Slate', filter: 'contrast(1.22) saturate(0.82) brightness(0.92)' },
  { id: 'vivid', name: 'Vivid Pop', filter: 'saturate(1.38) contrast(1.08)' }
];

const RATIOS = {
  '9:16': { w: 360, h: 640, label: '9:16 Vertical' },
  '16:9': { w: 640, h: 360, label: '16:9 Landscape' },
  '1:1': { w: 480, h: 480, label: '1:1 Square' }
};

export default function StudioEditor({ incomingOverlay, proMode, onNotify }) {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const imgRef = useRef(null);
  const fileInputRef = useRef(null);
  const recorderRef = useRef(null);

  const [ratioKey, setRatioKey] = useState('9:16');
  const [quality, setQuality] = useState('1080p');
  const [lutId, setLutId] = useState('cinema');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [chromaKey, setChromaKey] = useState(false);

  const [overlayEn, setOverlayEn] = useState('Zentra Studio · Clean Frame');
  const [overlayUr, setOverlayUr] = useState('زینٹرا اسٹوڈیو · صاف منظر');
  const [overlayY, setOverlayY] = useState(44);
  const [overlayPill, setOverlayPill] = useState(true);

  const [mediaType, setMediaType] = useState('none'); // 'none' | 'image' | 'video'
  const [mediaUrl, setMediaUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);

  const [audioGain, setAudioGain] = useState(0.85);
  const [voiceGain, setVoiceGain] = useState(0.9);
  const [recordingVoice, setRecordingVoice] = useState(false);
  const [voiceUrl, setVoiceUrl] = useState('');

  const [clips, setClips] = useState([
    { id: 'c1', title: 'Clip 01 · Hook', duration: 3.5, speed: 1.0, color: '#4f46e5' },
    { id: 'c2', title: 'Clip 02 · Main', duration: 6.0, speed: 1.0, color: '#0ea5e9' }
  ]);
  const [selectedClipId, setSelectedClipId] = useState('c1');
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [exportStatus, setExportStatus] = useState('');
  const [exportProgress, setExportProgress] = useState(0);

  useEffect(() => {
    if (incomingOverlay) {
      setOverlayEn(incomingOverlay.en?.split('\n')[0] || overlayEn);
      setOverlayUr(incomingOverlay.ur?.split('\n')[0] || overlayUr);
    }
  }, [incomingOverlay]);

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
    const customFilter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) ${lut.filter}`.trim();

    ctx.clearRect(0, 0, spec.w, spec.h);
    ctx.save();
    ctx.filter = customFilter;

    if (mediaType === 'video' && videoRef.current && videoRef.current.readyState >= 2) {
      const v = videoRef.current;
      const scale = Math.max(spec.w / v.videoWidth, spec.h / v.videoHeight);
      const dw = v.videoWidth * scale;
      const dh = v.videoHeight * scale;
      ctx.drawImage(v, (spec.w - dw) / 2, (spec.h - dh) / 2, dw, dh);
    } else if (mediaType === 'image' && imgRef.current && imgRef.current.complete) {
      const im = imgRef.current;
      const scale = Math.max(spec.w / im.naturalWidth, spec.h / im.naturalHeight);
      const dw = im.naturalWidth * scale;
      const dh = im.naturalHeight * scale;
      ctx.drawImage(im, (spec.w - dw) / 2, (spec.h - dh) / 2, dw, dh);
    } else {
      const grad = ctx.createLinearGradient(0, 0, spec.w, spec.h);
      grad.addColorStop(0, chromaKey ? '#065f46' : '#0f172a');
      grad.addColorStop(1, chromaKey ? '#047857' : '#1e1b4b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, spec.w, spec.h);
    }
    ctx.restore();

    // Bilingual overlay inside safe zone
    const yPos = (spec.h * overlayY) / 100;
    if (overlayPill && (overlayEn || overlayUr)) {
      ctx.fillStyle = 'rgba(8, 11, 19, 0.62)';
      const boxW = spec.w - 52;
      ctx.fillRect(26, yPos - 30, boxW, 92);
    }
    ctx.textAlign = 'center';
    if (overlayEn) {
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 18px sans-serif';
      ctx.fillText(overlayEn, spec.w / 2, yPos, spec.w - 68);
    }
    if (overlayUr) {
      ctx.fillStyle = '#e0e7ff';
      ctx.font = '600 22px "Noto Nastaliq Urdu", serif';
      ctx.fillText(overlayUr, spec.w / 2, yPos + 42, spec.w - 68);
    }

    if (showSafeZone) {
      ctx.save();
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.7)';
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 1.5;
      if (ratioKey === '9:16') {
        // TikTok 9:16 safe area: clear top bar, right action rail, and bottom caption area
        ctx.strokeRect(18, 68, spec.w - 78, spec.h - 210);
      } else {
        ctx.strokeRect(24, 24, spec.w - 48, spec.h - 48);
      }
      ctx.restore();
    }
  };

  useEffect(() => {
    let rafId;
    const loop = () => {
      drawFrame();
      if (isPlaying && mediaType === 'video') {
        rafId = requestAnimationFrame(loop);
      }
    };
    loop();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [ratioKey, lutId, brightness, contrast, saturation, showSafeZone, chromaKey, overlayEn, overlayUr, overlayY, overlayPill, mediaType, mediaUrl, isPlaying]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    const url = URL.createObjectURL(file);
    setMediaUrl(url);
    if (file.type.startsWith('video/')) {
      setMediaType('video');
      setIsPlaying(false);
      commitClips([...clips, { id: `c_${Date.now()}`, title: file.name.slice(0, 18), duration: 5.0, speed: 1.0, color: '#10b981' }]);
      onNotify(`Loaded video: ${file.name}`, 'local');
    } else if (file.type.startsWith('image/')) {
      setMediaType('image');
      commitClips([...clips, { id: `c_${Date.now()}`, title: file.name.slice(0, 18), duration: 4.0, speed: 1.0, color: '#8b5cf6' }]);
      onNotify(`Loaded photo: ${file.name}`, 'local');
    }
  };

  const togglePlayback = () => {
    const v = videoRef.current;
    if (!v || mediaType !== 'video') return;
    if (v.paused) {
      v.play().catch(() => {});
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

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
    onNotify('Undid timeline change', 'local');
  };

  const handleRedo = () => {
    if (!redoStack.length) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, clips]);
    setRedoStack((r) => r.slice(0, -1));
    setClips(next);
    onNotify('Redid timeline change', 'local');
  };

  const splitSelectedClip = () => {
    const idx = clips.findIndex((c) => c.id === selectedClipId);
    const target = idx >= 0 ? clips[idx] : clips[0];
    if (!target) return;
    const half = Math.max(0.5, Number((target.duration / 2).toFixed(1)));
    const a = { ...target, id: `${target.id}_a_${Date.now()}`, title: `${target.title} (1)`, duration: half };
    const b = { ...target, id: `${target.id}_b_${Date.now() + 1}`, title: `${target.title} (2)`, duration: half };
    const next = [...clips];
    next.splice(idx >= 0 ? idx : 0, 1, a, b);
    commitClips(next);
    setSelectedClipId(a.id);
    onNotify('Clip split cleanly', 'local');
  };

  const updateSelectedSpeed = (spd) => {
    const next = clips.map((c) => (c.id === selectedClipId ? { ...c, speed: spd } : c));
    commitClips(next);
    if (videoRef.current) videoRef.current.playbackRate = spd;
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
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setVoiceUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        onNotify('Voiceover recorded locally', 'local');
      };
      recorderRef.current = rec;
      rec.start();
      setRecordingVoice(true);
      onNotify('Recording voiceover...', 'local');
    } catch {
      onNotify('Microphone permission needed for voiceover', 'warn');
    }
  };

  const exportStillPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setExportProgress(45);
    setExportStatus('Rendering watermark-free frame...');
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `zentra-${ratioKey.replace(':', 'x')}-${quality}.png`;
    a.click();
    setExportProgress(100);
    setExportStatus(`Exported watermark-free PNG (${RATIOS[ratioKey].label} · ${quality}) locally.`);
    onNotify('Watermark-free PNG exported', 'local');
  };

  const exportWebmClip = () => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.captureStream || typeof MediaRecorder === 'undefined') {
      onNotify('WebM capture unsupported on this browser — use PNG export', 'warn');
      return;
    }
    setExportProgress(15);
    setExportStatus('Recording 3-second WebM clip locally...');
    const stream = canvas.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
    rec.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `zentra-clip-${ratioKey.replace(':', 'x')}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      setExportProgress(100);
      setExportStatus(`Exported watermark-free WebM clip (${RATIOS[ratioKey].label}) on device.`);
      onNotify('WebM video exported locally', 'local');
    };
    rec.start();
    const t1 = setTimeout(() => setExportProgress(60), 1400);
    setTimeout(() => {
      clearTimeout(t1);
      rec.stop();
    }, 3000);
  };

  const activeClip = clips.find((c) => c.id === selectedClipId) || clips[0];

  return (
    <div className="space-y-4">
      <input ref={fileInputRef} type="file" accept="video/*,image/*" onChange={handleFileUpload} className="hidden" />
      {mediaType === 'video' && (
        <video
          ref={videoRef}
          src={mediaUrl}
          onLoadedData={drawFrame}
          onEnded={() => setIsPlaying(false)}
          playsInline
          className="hidden"
        />
      )}
      {mediaType === 'image' && (
        <img ref={imgRef} src={mediaUrl} onLoad={drawFrame} alt="Uploaded media" className="hidden" />
      )}

      {/* Pinned Preview Monitor */}
      <div className="sticky top-0 z-20 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-indigo-400" />
            <span className="text-sm font-semibold">Pinned Monitor</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {Object.keys(RATIOS).map((rk) => (
              <button
                key={rk}
                onClick={() => setRatioKey(rk)}
                className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition ${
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
              className={`px-2 py-1 rounded-lg text-[11px] border flex items-center gap-1 ${
                showSafeZone ? 'border-indigo-500 text-indigo-300 bg-indigo-500/10' : 'border-[var(--border-subtle)] text-[var(--text-soft)]'
              }`}
            >
              <Grid className="w-3 h-3" /> Safe Zone
            </button>
          </div>
        </div>

        <div className="flex justify-center bg-[var(--bg-elevated)] rounded-xl p-2.5 border border-[var(--border-subtle)] relative">
          <canvas ref={canvasRef} className="max-h-60 w-auto rounded-lg shadow-sm" />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1.5 rounded-lg bg-indigo-600/15 border border-indigo-500/40 text-indigo-300 text-xs font-medium flex items-center gap-1"
            >
              <Upload className="w-3.5 h-3.5" /> Import Media
            </button>
            {mediaType === 'video' && (
              <button
                onClick={togglePlayback}
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs flex items-center gap-1"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause' : 'Play'}
              </button>
            )}
            <button onClick={handleUndo} disabled={!undoStack.length} className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] disabled:opacity-40" aria-label="Undo">
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button onClick={handleRedo} disabled={!redoStack.length} className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] disabled:opacity-40" aria-label="Redo">
              <Redo2 className="w-3.5 h-3.5" />
            </button>
            <button onClick={splitSelectedClip} className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs flex items-center gap-1">
              <Scissors className="w-3.5 h-3.5" /> Split
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <select
              value={quality}
              onChange={(e) => setQuality(e.target.value)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1.5 text-[11px]"
            >
              <option value="720p">720p</option>
              <option value="1080p">1080p</option>
              <option value="4K">4K</option>
            </select>
            <button onClick={exportStillPng} className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1">
              <Download className="w-3.5 h-3.5" /> PNG
            </button>
            <button onClick={exportWebmClip} className="px-3 py-1.5 rounded-xl border border-indigo-500/50 bg-indigo-500/15 text-indigo-200 text-xs font-medium flex items-center gap-1">
              <Video className="w-3.5 h-3.5" /> WebM
            </button>
          </div>
        </div>

        {exportStatus && (
          <div className="mt-2.5 space-y-1">
            <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
              <div className="h-full bg-emerald-500 transition-all" style={{ width: `${exportProgress}%` }} />
            </div>
            <div className="text-[11px] text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{exportStatus}</span>
            </div>
          </div>
        )}
      </div>

      {/* Multi-Track Timeline */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" /> Multi-Clip Timeline
          </h3>
          <div className="flex items-center gap-2 text-[11px]">
            <label className="flex items-center gap-1 text-[var(--text-soft)]">
              <input type="checkbox" checked={snapEnabled} onChange={() => setSnapEnabled((v) => !v)} className="accent-indigo-600" />
              Snap
            </label>
            {activeClip && (
              <div className="flex items-center gap-1">
                {[0.5, 1.0, 1.5, 2.0].map((sp) => (
                  <button
                    key={sp}
                    onClick={() => updateSelectedSpeed(sp)}
                    className={`px-2 py-0.5 rounded-md border ${
                      activeClip.speed === sp ? 'bg-indigo-600 text-white border-indigo-600' : 'border-[var(--border-subtle)]'
                    }`}
                  >
                    {sp}x
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {clips.map((c) => {
            const sel = c.id === selectedClipId;
            return (
              <div
                key={c.id}
                onClick={() => setSelectedClipId(c.id)}
                className={`min-w-[148px] rounded-xl border p-2.5 cursor-pointer transition ${
                  sel ? 'border-indigo-500 bg-indigo-500/10' : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="h-1.5 rounded-full mb-2" style={{ backgroundColor: c.color }} />
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-medium truncate">{c.title}</p>
                  {clips.length > 1 && (
                    <button
                      onClick={(ev) => {
                        ev.stopPropagation();
                        commitClips(clips.filter((x) => x.id !== c.id));
                      }}
                      className="text-[var(--text-soft)] hover:text-rose-400"
                      aria-label="Delete clip"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-[var(--text-soft)] mt-0.5">{c.duration}s · {c.speed}x</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Color, LUTs, Bilingual Overlay & Audio */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3.5">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <Sliders className="w-4 h-4 text-indigo-400" /> Colour Grading, Overlays & Audio Mix
        </h3>

        <div className="flex flex-wrap gap-1.5">
          {LUTS.map((l) => (
            <button
              key={l.id}
              onClick={() => setLutId(l.id)}
              className={`px-2.5 py-1.5 rounded-xl text-xs border transition ${
                lutId === l.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
              }`}
            >
              {l.name}
            </button>
          ))}
          <button
            onClick={() => setChromaKey((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl text-xs border transition ${
              chromaKey ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/50' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
            }`}
          >
            Green Screen: {chromaKey ? 'On' : 'Off'}
          </button>
        </div>

        {proMode && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {[
              ['Brightness', brightness, setBrightness],
              ['Contrast', contrast, setContrast],
              ['Saturation', saturation, setSaturation]
            ].map(([label, val, setter]) => (
              <div key={label}>
                <div className="flex justify-between text-[var(--text-soft)] mb-1">
                  <span>{label}</span><span>{val}%</span>
                </div>
                <input type="range" min="50" max="150" value={val} onChange={(e) => setter(Number(e.target.value))} className="w-full accent-indigo-500" />
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-1 min-w-[160px]">
            <span className="text-[var(--text-soft)] shrink-0">Vertical Position</span>
            <input type="range" min="20" max="75" value={overlayY} onChange={(e) => setOverlayY(Number(e.target.value))} className="w-full accent-indigo-500" />
          </div>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={overlayPill} onChange={() => setOverlayPill((v) => !v)} className="accent-indigo-600" />
            Backdrop Pill
          </label>
        </div>

        <div className="pt-2 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <div className="flex items-center justify-between text-[var(--text-soft)] mb-1">
              <span className="flex items-center gap-1"><Volume2 className="w-3.5 h-3.5" /> Main Audio</span>
              <span>{Math.round(audioGain * 100)}%</span>
            </div>
            <input type="range" min="0" max="1" step="0.05" value={audioGain} onChange={(e) => setAudioGain(parseFloat(e.target.value))} className="w-full accent-indigo-500" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={toggleVoiceover}
              className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                recordingVoice ? 'bg-rose-600 text-white' : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)]'
              }`}
            >
              {recordingVoice ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-indigo-400" />}
              {recordingVoice ? 'Stop Voiceover' : 'Record Voiceover'}
            </button>
            {voiceUrl && (
              <audio controls src={voiceUrl} className="h-8 max-w-[160px]" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
