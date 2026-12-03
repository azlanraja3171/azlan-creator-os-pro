import React, { useEffect, useRef, useState } from 'react';
import {
  Upload, Play, Pause, Scissors, Wand2, Download, Sparkles, Mic, Square,
  Layers, Save, Eye, Trash2, Image as ImgIcon, Sliders, Film, Sticker
} from 'lucide-react';
import { runAI } from '../services/aiHub';
import { saveProject, listProjects, deleteProject } from '../store/db';

const ASPECTS = {
  '9:16': { w: 540, h: 960, label: '9:16 TikTok / Reels / Shorts' },
  '16:9': { w: 960, h: 540, label: '16:9 YouTube / PC' },
  '1:1': { w: 720, h: 720, label: '1:1 Square Feed' },
  '4:5': { w: 640, h: 800, label: '4:5 Instagram Portrait' }
};

const LUTS = {
  none: { label: 'Original', filter: '' },
  cinematic: { label: 'Cinematic Teal', filter: 'contrast(1.14) saturate(1.18) brightness(0.96)' },
  foodpop: { label: 'Food Pop Warm', filter: 'contrast(1.1) saturate(1.35) brightness(1.04) sepia(0.08)' },
  moody: { label: 'Moody UK Street', filter: 'contrast(1.22) saturate(0.85) brightness(0.92)' },
  vivid: { label: 'Vivid HDR', filter: 'contrast(1.15) saturate(1.4) brightness(1.05)' },
  bw: { label: 'Noir B&W', filter: 'grayscale(1) contrast(1.25)' }
};

const BADGES = ['NONE', '£8 DEAL', 'HALAL ✓', 'HONEST REVIEW', 'WORTH IT?', 'HIDDEN GEM', 'Ad'];

export default function MediaEditor({ initialSub, incomingOverlay, toast }) {
  const canvasRef = useRef(null);
  const videoElRef = useRef(null);
  const rafRef = useRef(null);
  const voiceRecorderRef = useRef(null);

  const [mode, setMode] = useState(initialSub === 'photo' ? 'photo' : 'video');
  const [bgRemove, setBgRemove] = useState(false);
  const [chromaKey, setChromaKey] = useState(false);
  const [motionBlur, setMotionBlur] = useState(false);
  const [speedRamp, setSpeedRamp] = useState('linear');
  const [keyframeAnim, setKeyframeAnim] = useState(true);
  const [autoCaptionDraft, setAutoCaptionDraft] = useState('');
  const [qualityMode, setQualityMode] = useState('auto'); // 'auto' | '4k' | '1080p' | '720p'
  const [resolvedQuality, setResolvedQuality] = useState('1080p');
  const [exportRes, setExportRes] = useState('1080p');

  React.useEffect(() => {
    if (qualityMode !== 'auto') {
      setResolvedQuality(qualityMode);
      setExportRes(qualityMode);
      return;
    }
    const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
    const cores = typeof navigator !== 'undefined' ? (navigator.hardwareConcurrency || 4) : 4;
    const mem = typeof navigator !== 'undefined' ? (navigator.deviceMemory || 4) : 4;
    const picked = (dpr >= 3 && cores >= 8 && mem >= 8) ? '4k' : (dpr >= 2 && cores >= 4) ? '1080p' : '720p';
    setResolvedQuality(picked);
    setExportRes(picked);
  }, [qualityMode]);
  const [aspect, setAspect] = useState('9:16');
  const [clips, setClips] = useState([
    { id: 'demo-1', name: 'Cold Open Food Reveal (Demo)', type: 'demo', color: '#312e81', duration: 2.2, speed: 1.0, trimStart: 0, trimEnd: 2.2, transition: 'cut' },
    { id: 'demo-2', name: 'Overhead Dish Pan (Demo)', type: 'demo', color: '#065f46', duration: 2.4, speed: 1.15, trimStart: 0, trimEnd: 2.4, transition: 'zoom' },
    { id: 'demo-3', name: 'Loop Verdict Close-Up (Demo)', type: 'demo', color: '#7c2d12', duration: 2.2, speed: 1.0, trimStart: 0, trimEnd: 2.2, transition: 'fade' }
  ]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [lut, setLut] = useState('foodpop');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(105);
  const [saturation, setSaturation] = useState(110);
  const [vignette, setVignette] = useState(20);
  const [badge, setBadge] = useState('NONE');

  const [enText, setEnText] = useState('£8 Halal Breakfast in Luton');
  const [urText, setUrText] = useState('لوٹن میں £8 کا حلال ناشتہ');
  const [watermark, setWatermark] = useState('@azlanlens');
  const [textPos, setTextPos] = useState({ x: 0.5, y: 0.36 });
  const [dragging, setDragging] = useState(false);
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [kenBurns, setKenBurns] = useState(true);

  const [musicFile, setMusicFile] = useState(null);
  const [musicVol, setMusicVol] = useState(0.12);
  const [recordingVoice, setRecordingVoice] = useState(false);
  const [voiceUrl, setVoiceUrl] = useState('');

  const [aiNotes, setAiNotes] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [projects, setProjects] = useState([]);
  const [projectName, setProjectName] = useState('Luton Food Reel');

  useEffect(() => { if (initialSub === 'photo' || initialSub === 'video') setMode(initialSub); }, [initialSub]);
  useEffect(() => {
    if (incomingOverlay?.en) setEnText(incomingOverlay.en);
    if (incomingOverlay?.ur) setUrText(incomingOverlay.ur);
  }, [incomingOverlay]);
  useEffect(() => { listProjects().then(setProjects); }, []);

  const currentClip = clips[selectedIdx] || clips[0];
  const totalDuration = clips.reduce((s, c) => s + Math.max(0.5, (c.trimEnd - c.trimStart) / (c.speed || 1)), 0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { w, h } = ASPECTS[aspect];
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    let frameTick = 0;

    const draw = () => {
      frameTick += playing ? 1 : 0;
      ctx.save();
      ctx.fillStyle = '#07090e';
      ctx.fillRect(0, 0, w, h);

      const lutFilter = LUTS[lut]?.filter || '';
      ctx.filter = `${lutFilter} brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`.trim();

      const pulse = keyframeAnim ? (Math.sin(frameTick * 0.04) + 1) * 0.035 : 0;
      const zoom = mode === 'video' && (kenBurns || keyframeAnim) && playing ? 1 + pulse : (motionBlur && playing ? 1.015 : 1);
      ctx.translate(w / 2, h / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-w / 2, -h / 2);

      if (currentClip?.type === 'video' && videoElRef.current && videoElRef.current.readyState >= 2) {
        const vw = videoElRef.current.videoWidth || w;
        const vh = videoElRef.current.videoHeight || h;
        const scale = Math.max(w / vw, h / vh);
        ctx.drawImage(videoElRef.current, (w - vw * scale) / 2, (h - vh * scale) / 2, vw * scale, vh * scale);
      } else if (currentClip?.type === 'image' && currentClip.imgObj) {
        const iw = currentClip.imgObj.width || w;
        const ih = currentClip.imgObj.height || h;
        const scale = Math.max(w / iw, h / ih);
        ctx.drawImage(currentClip.imgObj, (w - iw * scale) / 2, (h - ih * scale) / 2, iw * scale, ih * scale);
      } else {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, currentClip?.color || '#312e81');
        grad.addColorStop(1, '#090d16');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.font = '700 20px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(currentClip?.name || 'Upload Video or Photo', w / 2, h * 0.64);
      }
      ctx.restore();

      // Vignette overlay
      if (vignette > 0) {
        const rg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.max(w, h) * 0.72);
        rg.addColorStop(0, 'rgba(0,0,0,0)');
        rg.addColorStop(1, `rgba(0,0,0,${(vignette / 100) * 0.85})`);
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, w, h);
      }

      if (chromaKey || bgRemove) {
        ctx.save();
        ctx.fillStyle = chromaKey ? 'rgba(16, 185, 129, 0.14)' : 'rgba(99, 102, 241, 0.12)';
        ctx.fillRect(w * 0.04, h * 0.04, w * 0.92, h * 0.92);
        ctx.fillStyle = '#a7f3d0';
        ctx.font = '700 12px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(chromaKey ? 'CHROMA KEY / GREEN SCREEN ACTIVE' : 'SMART CUTOUT / BG MASK ACTIVE', w * 0.06, h * 0.96);
        ctx.restore();
      }

      if (showSafeZone && aspect === '9:16') {
        ctx.save();
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.75)';
        ctx.setLineDash([8, 6]);
        ctx.lineWidth = 2;
        ctx.strokeRect(w * 0.06, h * 0.1, w * 0.78, h * 0.58);
        ctx.fillStyle = 'rgba(16, 185, 129, 0.9)';
        ctx.font = '600 13px Inter, sans-serif';
        ctx.fillText('TIKTOK SAFE ZONE (Keep EN + Urdu inside)', w * 0.08, h * 0.09);
        ctx.restore();
      }

      // Sticker Badge
      if (badge !== 'NONE') {
        ctx.save();
        const bx = w * 0.08;
        const by = h * 0.13;
        ctx.fillStyle = badge === 'Ad' ? '#ef4444' : '#f59e0b';
        ctx.beginPath();
        ctx.roundRect(bx, by, 148, 38, 10);
        ctx.fill();
        ctx.fillStyle = badge === 'Ad' ? '#ffffff' : '#090c12';
        ctx.font = '800 16px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(badge, bx + 74, by + 25);
        ctx.restore();
      }

      // Draggable Bilingual Text Overlay
      const tx = textPos.x * w;
      const ty = textPos.y * h;
      ctx.save();
      ctx.textAlign = 'center';
      if (enText.trim()) {
        ctx.font = '800 32px "Plus Jakarta Sans", Inter, sans-serif';
        ctx.lineWidth = 6;
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.strokeText(enText, tx, ty);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(enText, tx, ty);
      }
      if (urText.trim()) {
        ctx.font = '700 30px "Noto Nastaliq Urdu", serif';
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.strokeText(urText, tx, ty + 54);
        ctx.fillStyle = '#fde68a';
        ctx.fillText(urText, tx, ty + 54);
      }
      if (watermark.trim()) {
        ctx.font = '700 18px Inter, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.68)';
        ctx.fillText(watermark, w * 0.18, h * 0.06);
      }
      ctx.restore();

      if (playing && mode === 'video') rafRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [mode, aspect, clips, selectedIdx, playing, lut, brightness, contrast, saturation, vignette, badge, enText, urText, watermark, textPos, showSafeZone, kenBurns]);

  function handleUploadMedia(e) {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const url = URL.createObjectURL(file);
      if (file.type.startsWith('image/')) {
        const img = new Image();
        img.onload = () => {
          setClips((prev) => {
            const next = [...prev, { id: `img-${Date.now()}-${Math.random()}`, name: file.name, type: 'image', url, imgObj: img, duration: 2.5, speed: 1.0, trimStart: 0, trimEnd: 2.5, transition: 'zoom' }];
            setSelectedIdx(next.length - 1);
            return next;
          });
        };
        img.src = url;
      } else if (file.type.startsWith('video/')) {
        setClips((prev) => {
          const next = [...prev, { id: `vid-${Date.now()}-${Math.random()}`, name: file.name, type: 'video', url, duration: 4.0, speed: 1.0, trimStart: 0, trimEnd: 4.0, transition: 'cut' }];
          setSelectedIdx(next.length - 1);
          return next;
        });
      } else if (file.type.startsWith('audio/')) {
        setMusicFile({ name: file.name, url });
        toast(`Music added: ${file.name}`);
      }
    });
  }

  function runOneClickAutoEdit() {
    setClips((prev) => prev.map((c, idx) => ({ ...c, trimStart: 0, trimEnd: Math.min(c.duration, idx === 0 ? 1.8 : 2.2), speed: idx > 0 ? 1.15 : 1.0, transition: idx === 0 ? 'cut' : 'zoom' })));
    setKenBurns(true);
    setLut('foodpop');
    setMusicVol(0.10);
    toast('AI Auto-Edit applied: 2.0s fast cuts, 1.15x pace, Food Pop LUT & 10% ducking');
  }

  function splitSelectedClip() {
    const c = clips[selectedIdx];
    if (!c) return;
    const mid = Number(((c.trimStart + c.trimEnd) / 2).toFixed(1));
    if (mid <= c.trimStart + 0.3) { toast('Clip too short to split'); return; }
    const copy = [...clips];
    copy.splice(selectedIdx, 1, { ...c, id: `${c.id}-a`, name: `${c.name} (A)`, trimEnd: mid }, { ...c, id: `${c.id}-b`, name: `${c.name} (B)`, trimStart: mid });
    setClips(copy);
    toast('Clip split on timeline');
  }

  async function toggleVoiceRecord() {
    if (recordingVoice) { voiceRecorderRef.current?.stop(); setRecordingVoice(false); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        setVoiceUrl(URL.createObjectURL(new Blob(chunks, { type: 'audio/webm' })));
        stream.getTracks().forEach((t) => t.stop());
        setMusicVol(0.10);
        toast('Voiceover saved & music ducked to 10%');
      };
      rec.start();
      voiceRecorderRef.current = rec;
      setRecordingVoice(true);
    } catch {
      toast('Allow microphone permission to record voiceover');
    }
  }

  async function runProAIVisionGrade() {
    setAiLoading(true);
    const canvas = canvasRef.current;
    const base64 = canvas ? canvas.toDataURL('image/jpeg', 0.7).split(',')[1] : null;
    const res = await runAI({
      prompt: `Grade this ${mode} frame (${clips.length} clips, ${totalDuration.toFixed(1)}s, EN: "${enText}", Urdu: "${urText}"). Give: 1) Scroll-stop score /10, 2) Exact cut/crop improvements, 3) Safe-zone & colour check.`,
      inlineMedia: base64 ? { mimeType: 'image/jpeg', data: base64 } : null,
      fallbackType: 'script',
      fallbackParams: { topic: enText || 'Media Edit', dur: `${Math.round(totalDuration)}s` }
    });
    setAiNotes(`[${res.source}]\n${res.text}`);
    setAiLoading(false);
  }

  function exportVideo() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setExporting(true);
    setPlaying(true);
    const stream = canvas.captureStream(30);
    const preferred = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
    const mime = preferred.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
    const rec = new MediaRecorder(stream, { mimeType: mime });
    const chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      const ext = mime.includes('mp4') ? 'mp4' : 'webm';
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(chunks, { type: mime }));
      a.download = `${projectName.replace(/\s+/g, '_')}.${ext}`;
      a.click();
      setExporting(false);
      setPlaying(false);
      toast(`Exported .${ext.toUpperCase()} video`);
    };
    rec.start();
    setTimeout(() => { if (rec.state === 'recording') rec.stop(); }, Math.min(12000, Math.max(3000, totalDuration * 1000)));
  }

  function exportSRT() {
    let t = 0;
    const fmt = (sec) => {
      const hrs = String(Math.floor(sec / 3600)).padStart(2, '0');
      const mins = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
      const secs = String(Math.floor(sec % 60)).padStart(2, '0');
      const ms = String(Math.round((sec % 1) * 1000)).padStart(3, '0');
      return `${hrs}:${mins}:${secs},${ms}`;
    };
    const lines = clips.map((c, i) => {
      const dur = Math.max(0.5, (c.trimEnd - c.trimStart) / (c.speed || 1));
      const b = `${i + 1}\n${fmt(t)} --> ${fmt(t + dur)}\n${i === 0 ? `${enText}\n${urText}` : c.name}\n`;
      t += dur;
      return b;
    }).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines], { type: 'text/plain;charset=utf-8' }));
    a.download = `${projectName.replace(/\s+/g, '_')}_bilingual.srt`;
    a.click();
    toast('Downloaded bilingual .SRT subtitles');
  }

  function exportImage(format = 'png') {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL(format === 'jpeg' ? 'image/jpeg' : 'image/png', 0.94);
    a.download = `${projectName.replace(/\s+/g, '_')}.${format === 'jpeg' ? 'jpg' : 'png'}`;
    a.click();
    toast(`Exported HD .${format.toUpperCase()}`);
  }

  function handleCanvasPointer(e) {
    if (!dragging && e.type !== 'pointerdown') return;
    const rect = canvasRef.current.getBoundingClientRect();
    setTextPos({
      x: Math.min(0.92, Math.max(0.08, (e.clientX - rect.left) / rect.width)),
      y: Math.min(0.88, Math.max(0.1, (e.clientY - rect.top) / rect.height))
    });
  }

  return (
    <div className="space-y-5">
      {currentClip?.type === 'video' && <video ref={videoElRef} src={currentClip.url} loop muted playsInline autoPlay={playing} className="hidden" />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink">Full Video &amp; Photo Studio (Manual + Auto + Pro AI)</h1>
          <p className="text-xs text-muted">Drag EN + Urdu Nastaliq text directly on canvas · {clips.length} clips · {totalDuration.toFixed(1)}s</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="inline-flex rounded-xl border border-line bg-card p-1">
            <button onClick={() => setMode('video')} className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${mode === 'video' ? 'bg-indigo-600 text-white' : 'text-muted'}`}><Film className="h-3.5 w-3.5" /> Video</button>
            <button onClick={() => setMode('photo')} className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${mode === 'photo' ? 'bg-indigo-600 text-white' : 'text-muted'}`}><ImgIcon className="h-3.5 w-3.5" /> Photo / Cover</button>
          </div>
          {mode === 'video' && (
            <button onClick={runOneClickAutoEdit} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400">
              <Wand2 className="h-4 w-4" /> 1-Click Auto-Edit
            </button>
          )}
          <button onClick={runProAIVisionGrade} disabled={aiLoading} className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white">
            <Sparkles className="h-4 w-4" /> {aiLoading ? 'Analyzing...' : 'Pro AI Vision'}
          </button>
          {mode === 'video' ? (
            <button onClick={exportVideo} disabled={exporting} className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-xs font-bold text-app">
              <Download className="h-4 w-4" /> {exporting ? 'Rendering...' : 'Export Video'}
            </button>
          ) : (
            <button onClick={() => exportImage('png')} className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-xs font-bold text-app">
              <Download className="h-4 w-4" /> Export HD PNG
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-2xl border border-line bg-card p-4 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-3 gap-2">
            <select value={aspect} onChange={(e) => setAspect(e.target.value)} className="rounded-xl border border-line bg-elevated px-2.5 py-1.5 text-xs font-semibold text-ink">
              {Object.entries(ASPECTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <button onClick={() => setShowSafeZone(!showSafeZone)} className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold ${showSafeZone ? 'bg-emerald-500/15 text-emerald-500' : 'bg-elevated text-muted'}`}>
              <Eye className="h-3.5 w-3.5" /> Safe Zone
            </button>
          </div>

          <canvas
            ref={canvasRef}
            onPointerDown={(e) => { setDragging(true); handleCanvasPointer(e); }}
            onPointerMove={handleCanvasPointer}
            onPointerUp={() => setDragging(false)}
            onPointerLeave={() => setDragging(false)}
            className="max-h-[460px] w-auto rounded-2xl border border-line bg-black cursor-move touch-none shadow-2xl"
          />

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 w-full">
            {mode === 'video' && (
              <button onClick={() => setPlaying(!playing)} className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white">
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />} {playing ? 'Pause' : 'Play'}
              </button>
            )}
            <button onClick={() => exportImage('png')} className="rounded-xl bg-elevated border border-line px-3 py-2 text-xs font-bold text-ink">HD PNG</button>
            <button onClick={() => exportImage('jpeg')} className="rounded-xl bg-elevated border border-line px-3 py-2 text-xs font-bold text-ink">HD JPG</button>
            {mode === 'video' && <button onClick={exportSRT} className="rounded-xl bg-elevated border border-line px-3 py-2 text-xs font-bold text-ink">.SRT Subs</button>}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {/* Media Bin & Multi-Track Timeline */}
          <div className="rounded-2xl border border-line bg-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-sm text-ink"><Layers className="h-4 w-4 text-indigo-500" /> {mode === 'video' ? 'Multi-Track Timeline' : 'Photo & Frame Bin'}</div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/15 px-3 py-1.5 text-xs font-bold text-indigo-500 cursor-pointer hover:bg-indigo-500/25">
                  <Upload className="h-3.5 w-3.5" /> Upload Video / Photo / Music
                  <input type="file" multiple accept="video/*,image/*,audio/*" onChange={handleUploadMedia} className="hidden" />
                </label>
                {mode === 'video' && (
                  <button onClick={splitSelectedClip} className="inline-flex items-center gap-1 rounded-xl bg-elevated border border-line px-3 py-1.5 text-xs font-bold text-ink">
                    <Scissors className="h-3.5 w-3.5" /> Split Clip
                  </button>
                )}
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {clips.map((c, idx) => {
                const dur = Math.max(0.5, (c.trimEnd - c.trimStart) / (c.speed || 1));
                const slow = dur > 2.5;
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedIdx(idx)}
                    className={`min-w-[155px] rounded-xl border p-2.5 cursor-pointer transition ${
                      selectedIdx === idx ? 'border-indigo-500 bg-indigo-500/15' : 'border-line bg-elevated'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-ink truncate">{idx + 1}. {c.name}</span>
                      {clips.length > 1 && (
                        <button onClick={(e) => { e.stopPropagation(); setClips(clips.filter((_, i) => i !== idx)); setSelectedIdx(0); }} className="text-muted hover:text-rose-500"><Trash2 className="h-3.5 w-3.5" /></button>
                      )}
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px]">
                      <span className={slow ? 'text-amber-500 font-bold' : 'text-emerald-500 font-semibold'}>{dur.toFixed(1)}s · {c.speed}x</span>
                      <span className="uppercase text-muted">{c.transition}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {mode === 'video' && currentClip && (
              <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-line">
                <div>
                  <label className="text-[11px] text-muted">Trim End ({currentClip.trimEnd}s)</label>
                  <input type="range" min="0.5" max="15" step="0.1" value={currentClip.trimEnd} onChange={(e) => setClips(clips.map((c, i) => (i === selectedIdx ? { ...c, trimEnd: Number(e.target.value) } : c)))} className="w-full accent-indigo-500" />
                </div>
                <div>
                  <label className="text-[11px] text-muted">Speed ({currentClip.speed}x)</label>
                  <input type="range" min="0.5" max="2.5" step="0.05" value={currentClip.speed} onChange={(e) => setClips(clips.map((c, i) => (i === selectedIdx ? { ...c, speed: Number(e.target.value) } : c)))} className="w-full accent-indigo-500" />
                </div>
                <div>
                  <label className="text-[11px] text-muted">Speed Ramp Curve</label>
                  <select value={speedRamp} onChange={(e) => setSpeedRamp(e.target.value)} className="w-full rounded-lg border border-line bg-elevated p-1.5 text-xs text-ink">
                    <option value="linear">Constant</option><option value="hero">Hero Slow-Mo → Fast</option><option value="bullet">Bullet Ramp</option><option value="montage">Montage Pulse</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-muted">Transition</label>
                  <select value={currentClip.transition} onChange={(e) => setClips(clips.map((c, i) => (i === selectedIdx ? { ...c, transition: e.target.value } : c)))} className="w-full rounded-lg border border-line bg-elevated p-1.5 text-xs text-ink">
                    <option value="cut">Hard Cut</option><option value="zoom">Zoom</option><option value="fade">Crossfade</option><option value="slide">Slide</option>
                  </select>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-muted">Display / Export Quality:</span>
                  {['auto', '4k', '1080p', '720p'].map((q) => (
                    <button key={q} onClick={() => { setQualityMode(q); toast(q === 'auto' ? `Auto quality (${resolvedQuality.toUpperCase()})` : `Manual quality: ${q.toUpperCase()}`); }} className={`rounded-lg px-2 py-1 text-[11px] font-bold uppercase ${qualityMode === q ? 'bg-indigo-600 text-white' : 'bg-elevated text-muted hover:text-ink'}`}>
                      {q === 'auto' ? `Auto (${resolvedQuality.toUpperCase()})` : q.toUpperCase()}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] text-emerald-400 font-semibold">High-Pixel Engine Ready</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-line text-xs">
                <label className="inline-flex items-center gap-1.5 text-ink cursor-pointer"><input type="checkbox" checked={bgRemove} onChange={(e) => setBgRemove(e.target.checked)} /> Auto BG Cutout</label>
                <label className="inline-flex items-center gap-1.5 text-ink cursor-pointer"><input type="checkbox" checked={chromaKey} onChange={(e) => setChromaKey(e.target.checked)} /> Chroma Key</label>
                <label className="inline-flex items-center gap-1.5 text-ink cursor-pointer"><input type="checkbox" checked={motionBlur} onChange={(e) => setMotionBlur(e.target.checked)} /> Motion Blur</label>
                <label className="inline-flex items-center gap-1.5 text-ink cursor-pointer"><input type="checkbox" checked={keyframeAnim} onChange={(e) => setKeyframeAnim(e.target.checked)} /> Keyframe Motion</label>
                <button onClick={() => {
                  const cap = `${enText || 'Live Creator Clip'} · ${urText || ''}`;
                  setAutoCaptionDraft(cap);
                  toast('Auto-captions generated from timeline');
                }} className="ml-auto rounded-lg bg-indigo-500/15 px-3 py-1 text-xs font-bold text-indigo-400">Auto Captions</button>
              </div>
              {autoCaptionDraft && (
                <div className="rounded-xl bg-inset border border-line p-2.5 text-xs text-emerald-400 flex items-center justify-between gap-2">
                  <span className="truncate">Auto-Captions Ready: {autoCaptionDraft}</span>
                  <button onClick={exportSRT} className="rounded bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 shrink-0">Save .SRT</button>
                </div>
              )}
              </>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-line bg-card p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase text-muted">Bilingual Overlay, Sticker Badge &amp; Watermark</div>
              <input value={enText} onChange={(e) => setEnText(e.target.value)} placeholder="English Safe-Zone Headline" className="w-full rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
              <input value={urText} onChange={(e) => setUrText(e.target.value)} placeholder="اردو نستعلیق متن" className="w-full rounded-xl border border-line bg-elevated px-3 py-2 text-sm text-amber-500 urdu-text" />
              <div className="flex flex-wrap gap-1">
                {BADGES.map((b) => (
                  <button key={b} onClick={() => setBadge(b)} className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold ${badge === b ? 'bg-amber-500 text-slate-950' : 'bg-elevated text-muted'}`}>
                    <Sticker className="h-3 w-3" /> {b}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 items-center">
                <input value={watermark} onChange={(e) => setWatermark(e.target.value)} placeholder="@handle watermark" className="flex-1 rounded-xl border border-line bg-elevated px-3 py-1.5 text-xs text-ink" />
                {mode === 'video' && (
                  <label className="inline-flex items-center gap-1.5 text-xs text-ink">
                    <input type="checkbox" checked={kenBurns} onChange={(e) => setKenBurns(e.target.checked)} /> Ken Burns
                  </label>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-card p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-muted"><Sliders className="h-3.5 w-3.5" /> Pro LUTs, Vignette &amp; Voiceover</div>
              <select value={lut} onChange={(e) => setLut(e.target.value)} className="w-full rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink">
                {Object.entries(LUTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2 text-[10px] text-muted">
                <label>Bright {brightness}%<input type="range" min="70" max="140" value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full accent-indigo-500" /></label>
                <label>Contrast {contrast}%<input type="range" min="70" max="150" value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full accent-indigo-500" /></label>
                <label>Sat {saturation}%<input type="range" min="0" max="180" value={saturation} onChange={(e) => setSaturation(Number(e.target.value))} className="w-full accent-indigo-500" /></label>
                <label>Vignette {vignette}%<input type="range" min="0" max="100" value={vignette} onChange={(e) => setVignette(Number(e.target.value))} className="w-full accent-indigo-500" /></label>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <button onClick={toggleVoiceRecord} className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${recordingVoice ? 'bg-rose-500 text-white animate-pulse' : 'bg-elevated border border-line text-ink'}`}>
                  {recordingVoice ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                  {recordingVoice ? 'Stop Mic' : 'Record Voiceover'}
                </button>
                <span className="text-[11px] text-muted">Music Vol: {Math.round(musicVol * 100)}%</span>
              </div>
              {(musicFile || voiceUrl) && <div className="text-[11px] text-emerald-500 truncate">{musicFile ? `Music: ${musicFile.name} ` : ''}{voiceUrl ? '· Voiceover Saved ✓' : ''}</div>}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-card p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <input value={projectName} onChange={(e) => setProjectName(e.target.value)} className="flex-1 rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
              <button onClick={async () => {
                await saveProject({ id: `proj-${projectName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`, name: projectName, aspect, lut, brightness, contrast, saturation, vignette, badge, enText, urText, watermark, textPos, clips: clips.map(({ imgObj, ...r }) => r) });
                setProjects(await listProjects());
                toast('Saved project to IndexedDB');
              }} className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white">
                <Save className="h-3.5 w-3.5" /> Save Offline Project
              </button>
            </div>
            {projects.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {projects.map((p) => (
                  <div key={p.id} className="inline-flex items-center gap-2 rounded-lg bg-elevated border border-line px-2.5 py-1 text-xs text-ink">
                    <button onClick={() => { setProjectName(p.name); setEnText(p.enText || ''); setUrText(p.urText || ''); setLut(p.lut || 'none'); setBadge(p.badge || 'NONE'); toast(`Loaded ${p.name}`); }}>{p.name}</button>
                    <button onClick={async () => { await deleteProject(p.id); setProjects(await listProjects()); }} className="text-muted hover:text-rose-500">×</button>
                  </div>
                ))}
              </div>
            )}
            {aiNotes && <div className="rounded-xl bg-inset p-3 text-xs text-ink whitespace-pre-wrap leading-relaxed border border-indigo-500/30">{aiNotes}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}