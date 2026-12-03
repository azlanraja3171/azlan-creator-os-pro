import React, { useEffect, useRef, useState } from 'react';
import {
  Clapperboard, Upload, Play, Pause, Scissors, Copy, Trash2, ChevronLeft, ChevronRight,
  Sliders, Sparkles, Type, Music, Mic, MicOff, Download, Save, Layers, RotateCcw,
  FlipHorizontal, FlipVertical, Grid, ShieldCheck, Plus, Volume2, VolumeX, Eye, Image as ImgIcon
} from 'lucide-react';
import { kvGet, kvSet } from '../store/db';

const ASPECTS = [
  { id: '9:16', label: '9:16 TikTok', w: 720, h: 1280, hdW: 1080, hdH: 1920 },
  { id: '16:9', label: '16:9 YouTube', w: 1280, h: 720, hdW: 1920, hdH: 1080 },
  { id: '1:1', label: '1:1 Square', w: 1080, h: 1080, hdW: 1080, hdH: 1080 },
  { id: '4:5', label: '4:5 Insta', w: 864, h: 1080, hdW: 1080, hdH: 1350 }
];

const LUTS = [
  { id: 'orig', name: 'Original', f: { brightness: 100, contrast: 100, saturate: 100, sepia: 0, hue: 0, blur: 0, vignette: 0, grain: 0 } },
  { id: 'food', name: 'Vivid Food', f: { brightness: 106, contrast: 114, saturate: 138, sepia: 8, hue: 0, blur: 0, vignette: 18, grain: 0 } },
  { id: 'gold', name: 'Golden Travel', f: { brightness: 105, contrast: 108, saturate: 126, sepia: 24, hue: -4, blur: 0, vignette: 24, grain: 8 } },
  { id: 'cine', name: 'Moody Cinema', f: { brightness: 94, contrast: 126, saturate: 88, sepia: 12, hue: -8, blur: 0, vignette: 46, grain: 14 } },
  { id: 'neon', name: 'Neon Night', f: { brightness: 104, contrast: 128, saturate: 150, sepia: 0, hue: 14, blur: 0, vignette: 32, grain: 10 } },
  { id: 'clean', name: 'Clean Daylight', f: { brightness: 110, contrast: 106, saturate: 112, sepia: 0, hue: 0, blur: 0, vignette: 6, grain: 0 } },
  { id: 'film', name: 'Warm Film', f: { brightness: 102, contrast: 112, saturate: 108, sepia: 32, hue: -5, blur: 0, vignette: 35, grain: 22 } },
  { id: 'teal', name: 'Teal & Orange', f: { brightness: 100, contrast: 120, saturate: 128, sepia: 14, hue: -12, blur: 0, vignette: 30, grain: 6 } },
  { id: 'bw', name: 'Crisp B&W', f: { brightness: 105, contrast: 130, saturate: 0, sepia: 0, hue: 0, blur: 0, vignette: 32, grain: 16 } },
  { id: 'vhs', name: 'Vintage 90s', f: { brightness: 98, contrast: 118, saturate: 82, sepia: 38, hue: 6, blur: 0, vignette: 50, grain: 35 } },
  { id: 'glow', name: 'Soft Glow', f: { brightness: 112, contrast: 95, saturate: 115, sepia: 10, hue: 0, blur: 0, vignette: 15, grain: 0 } },
  { id: 'hdr', name: 'HDR Pop', f: { brightness: 104, contrast: 132, saturate: 135, sepia: 0, hue: 0, blur: 0, vignette: 18, grain: 0 } }
];

const FONTS = [
  { id: 'Inter, sans-serif', label: 'Inter Bold' },
  { id: '"Noto Nastaliq Urdu", serif', label: 'Urdu Nastaliq' },
  { id: '"Gulzar", serif', label: 'Gulzar Urdu' },
  { id: '"Bebas Neue", sans-serif', label: 'Bebas Impact' },
  { id: '"Montserrat", sans-serif', label: 'Montserrat' },
  { id: '"Poppins", sans-serif', label: 'Poppins' },
  { id: '"Space Grotesk", sans-serif', label: 'Space Grotesk' }
];

const STICKERS = ['🔥', '✨', '📍 UK', '⭐ 10/10', '💯 HONEST', '🎥 LIVE', '🍽️ HALAL', '✈️ TRAVEL', '⚡ NEW', '❤️ SAVE'];
const DEFAULT_FILTER = LUTS[0].f;
const DEFAULT_TRANSFORM = { scale: 100, panX: 0, panY: 0, rotate: 0, flipH: false, flipV: false, motion: 'none' };

function hexToRgb(hex) {
  const clean = (hex || '#00b140').replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function fmtSec(s) {
  const sec = Math.max(0, Number(s) || 0);
  const m = Math.floor(sec / 60);
  const rem = (sec % 60).toFixed(1).padStart(4, '0');
  return `${m}:${rem}`;
}

export default function MediaEditor({ initialSub, incomingOverlay, toast }) {
  const [toolTab, setToolTab] = useState(initialSub || 'clips');
  const [aspectId, setAspectId] = useState('9:16');
  const [exportHd, setExportHd] = useState(false);
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [compareOrig, setCompareOrig] = useState(false);

  const [clips, setClips] = useState([]);
  const [selectedClipId, setSelectedClipId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playTime, setPlayTime] = useState(0);

  const [activeLut, setActiveLut] = useState('orig');
  const [filters, setFilters] = useState(DEFAULT_FILTER);
  const [transform, setTransform] = useState(DEFAULT_TRANSFORM);
  const [chroma, setChroma] = useState({ enabled: false, color: '#00b140', tolerance: 68, softness: 20, bgMode: 'dark' });
  const [customBgUrl, setCustomBgUrl] = useState(null);

  const [layers, setLayers] = useState([
    { id: 'l-en', text: '', font: 'Inter, sans-serif', size: 46, color: '#ffffff', bg: true, x: 50, y: 68, anim: 'pop', rtl: false, start: 0, end: 60 },
    { id: 'l-ur', text: '', font: '"Noto Nastaliq Urdu", serif', size: 48, color: '#fde047', bg: true, x: 50, y: 78, anim: 'fade', rtl: true, start: 0, end: 60 }
  ]);
  const [selectedLayerId, setSelectedLayerId] = useState('l-en');

  const [videoVol, setVideoVol] = useState(100);
  const [videoMuted, setVideoMuted] = useState(false);
  const [musicUrl, setMusicUrl] = useState(null);
  const [musicName, setMusicName] = useState('');
  const [musicVol, setMusicVol] = useState(35);
  const [voUrl, setVoUrl] = useState(null);
  const [voVol, setVoVol] = useState(100);
  const [isRecordingVo, setIsRecordingVo] = useState(false);
  const [voSec, setVoSec] = useState(0);

  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportMsg, setExportMsg] = useState('');
  const [savedProjects, setSavedProjects] = useState([]);

  const canvasRef = useRef(null);
  const hiddenVideoRef = useRef(null);
  const hiddenImgRef = useRef(null);
  const bgImgRef = useRef(null);
  const musicAudioRef = useRef(null);
  const voAudioRef = useRef(null);
  const voRecRef = useRef(null);
  const voStreamRef = useRef(null);
  const rafRef = useRef(null);
  const playStartWallRef = useRef(0);

  const aspect = ASPECTS.find(a => a.id === aspectId) || ASPECTS[0];
  const selectedClip = clips.find(c => c.id === selectedClipId) || clips[0] || null;
  const selectedLayer = layers.find(l => l.id === selectedLayerId) || layers[0] || null;

  useEffect(() => {
    kvGet('zentra_editor_projects', []).then(list => { if (Array.isArray(list)) setSavedProjects(list); });
  }, []);

  useEffect(() => {
    if (!incomingOverlay) return;
    setLayers(prev => {
      const next = [...prev];
      if (incomingOverlay.en !== undefined) {
        const idx = next.findIndex(l => l.id === 'l-en');
        if (idx >= 0) next[idx] = { ...next[idx], text: incomingOverlay.en };
      }
      if (incomingOverlay.ur !== undefined) {
        const idx = next.findIndex(l => l.id === 'l-ur');
        if (idx >= 0) next[idx] = { ...next[idx], text: incomingOverlay.ur };
      }
      return next;
    });
    setToolTab('text');
  }, [incomingOverlay]);

  useEffect(() => {
    if (!isRecordingVo) return;
    const t = setInterval(() => setVoSec(s => s + 1), 1000);
    return () => clearInterval(t);
  }, [isRecordingVo]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      if (voStreamRef.current) voStreamRef.current.getTracks().forEach(t => t.stop());
    };
  }, []);

  useEffect(() => {
    if (hiddenVideoRef.current) {
      hiddenVideoRef.current.muted = videoMuted;
      hiddenVideoRef.current.volume = Math.min(1, videoVol / 100);
      if (selectedClip) hiddenVideoRef.current.playbackRate = selectedClip.speed || 1;
    }
  }, [videoVol, videoMuted, selectedClip]);

  useEffect(() => { if (musicAudioRef.current) musicAudioRef.current.volume = Math.min(1, musicVol / 100); }, [musicVol]);
  useEffect(() => { if (voAudioRef.current) voAudioRef.current.volume = Math.min(1, voVol / 100); }, [voVol]);

  const clipDuration = c => {
    if (!c) return 0;
    if (c.type === 'image') return c.photoDuration || 4;
    const raw = Math.max(0.2, (c.trimEnd || c.duration || 5) - (c.trimStart || 0));
    return raw / (c.speed || 1);
  };
  const totalTimelineSec = clips.reduce((sum, c) => sum + clipDuration(c), 0);

  const handleAddMedia = e => {
    const fileList = Array.from(e.target.files || []);
    if (!fileList.length) return;
    fileList.forEach(file => {
      const url = URL.createObjectURL(file);
      const isVideo = file.type.startsWith('video');
      const id = `clip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      if (isVideo) {
        const probe = document.createElement('video');
        probe.preload = 'metadata';
        probe.src = url;
        probe.onloadedmetadata = () => {
          const dur = Math.max(1, Number(probe.duration) || 5);
          const item = { id, name: file.name, type: 'video', url, duration: dur, trimStart: 0, trimEnd: dur, speed: 1, transition: 'crossfade', photoDuration: 4 };
          setClips(prev => {
            const next = [...prev, item];
            if (!selectedClipId) setSelectedClipId(id);
            return next;
          });
        };
      } else {
        const item = { id, name: file.name, type: 'image', url, duration: 4, trimStart: 0, trimEnd: 4, speed: 1, transition: 'crossfade', photoDuration: 4 };
        setClips(prev => {
          const next = [...prev, item];
          if (!selectedClipId) setSelectedClipId(id);
          return next;
        });
      }
    });
    e.target.value = '';
    if (toast) toast(`Added ${fileList.length} clip(s) to timeline`);
  };

  const updateSelectedClip = patch => {
    if (!selectedClip) return;
    setClips(prev => prev.map(c => (c.id === selectedClip.id ? { ...c, ...patch } : c)));
  };

  const splitSelectedClip = () => {
    if (!selectedClip || selectedClip.type !== 'video') {
      if (toast) toast('Select a video clip to split');
      return;
    }
    const vid = hiddenVideoRef.current;
    const splitPoint = vid && vid.currentTime > selectedClip.trimStart + 0.3 && vid.currentTime < selectedClip.trimEnd - 0.3
      ? Number(vid.currentTime.toFixed(2))
      : Number(((selectedClip.trimStart + selectedClip.trimEnd) / 2).toFixed(2));
    const idx = clips.findIndex(c => c.id === selectedClip.id);
    if (idx < 0) return;
    const first = { ...selectedClip, trimEnd: splitPoint };
    const second = { ...selectedClip, id: `clip-${Date.now()}`, name: `${selectedClip.name} (Part 2)`, trimStart: splitPoint };
    const next = [...clips];
    next.splice(idx, 1, first, second);
    setClips(next);
    setSelectedClipId(second.id);
    if (toast) toast(`Split at ${fmtSec(splitPoint)}`);
  };

  const duplicateSelectedClip = () => {
    if (!selectedClip) return;
    const copy = { ...selectedClip, id: `clip-${Date.now()}`, name: `${selectedClip.name} (Copy)` };
    const idx = clips.findIndex(c => c.id === selectedClip.id);
    const next = [...clips];
    next.splice(idx + 1, 0, copy);
    setClips(next);
    setSelectedClipId(copy.id);
    if (toast) toast('Clip duplicated');
  };

  const moveClip = dir => {
    if (!selectedClip) return;
    const idx = clips.findIndex(c => c.id === selectedClip.id);
    const target = idx + dir;
    if (target < 0 || target >= clips.length) return;
    const next = [...clips];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setClips(next);
  };

  const deleteSelectedClip = () => {
    if (!selectedClip) return;
    const next = clips.filter(c => c.id !== selectedClip.id);
    setClips(next);
    setSelectedClipId(next[0]?.id || null);
    setIsPlaying(false);
  };

  const renderFrame = (sourceEl, clipObj, localSec = 0, totalDur = 5, transProgress = 1, isHdExport = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const W = isHdExport ? aspect.hdW : aspect.w;
    const H = isHdExport ? aspect.hdH : aspect.h;
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const ctx = canvas.getContext('2d', { willReadFrequently: chroma.enabled });

    if (chroma.enabled && chroma.bgMode === 'transparent') {
      ctx.clearRect(0, 0, W, H);
    } else if (chroma.enabled && chroma.bgMode === 'gradient') {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#0f172a');
      g.addColorStop(0.5, '#312e81');
      g.addColorStop(1, '#0c4a6e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    } else if (chroma.enabled && chroma.bgMode === 'image' && bgImgRef.current && bgImgRef.current.complete) {
      ctx.drawImage(bgImgRef.current, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#05070c';
      ctx.fillRect(0, 0, W, H);
    }

    if (sourceEl) {
      const srcW = clipObj?.type === 'video' ? (sourceEl.videoWidth || W) : (sourceEl.naturalWidth || W);
      const srcH = clipObj?.type === 'video' ? (sourceEl.videoHeight || H) : (sourceEl.naturalHeight || H);
      if (srcW > 0 && srcH > 0) {
        const ratio = Math.min(W / srcW, H / srcH);
        const drawW = srcW * ratio;
        const drawH = srcH * ratio;
        const normT = Math.min(1, Math.max(0, localSec / Math.max(0.2, totalDur)));
        let kfScale = 1;
        let kfPanX = 0;
        if (!compareOrig) {
          if (transform.motion === 'zoomIn') kfScale = 1 + normT * 0.22;
          else if (transform.motion === 'zoomOut') kfScale = 1.22 - normT * 0.22;
          else if (transform.motion === 'panRight') { kfScale = 1.18; kfPanX = (normT - 0.5) * W * 0.14; }
          else if (transform.motion === 'panLeft') { kfScale = 1.18; kfPanX = (0.5 - normT) * W * 0.14; }
        }
        let transAlpha = 1;
        let transScale = 1;
        if (transProgress < 1 && clipObj?.transition && clipObj.transition !== 'cut') {
          if (clipObj.transition === 'crossfade' || clipObj.transition === 'dipBlack') transAlpha = transProgress;
          if (clipObj.transition === 'zoomPush') transScale = 1.18 - transProgress * 0.18;
        }
        const filterStr = compareOrig
          ? 'none'
          : `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturate}%) sepia(${filters.sepia}%) hue-rotate(${filters.hue}deg) blur(${filters.blur}px)`;

        if (chroma.enabled && !compareOrig) {
          const off = document.createElement('canvas');
          off.width = W;
          off.height = H;
          const octx = off.getContext('2d', { willReadFrequently: true });
          octx.save();
          octx.translate(W / 2 + (transform.panX / 100) * W + kfPanX, H / 2 + (transform.panY / 100) * H);
          octx.rotate((transform.rotate * Math.PI) / 180);
          octx.scale(
            (transform.scale / 100) * kfScale * transScale * (transform.flipH ? -1 : 1),
            (transform.scale / 100) * kfScale * transScale * (transform.flipV ? -1 : 1)
          );
          octx.filter = filterStr;
          octx.drawImage(sourceEl, -drawW / 2, -drawH / 2, drawW, drawH);
          octx.restore();
          const imgData = octx.getImageData(0, 0, W, H);
          const data = imgData.data;
          const [kr, kg, kb] = hexToRgb(chroma.color);
          const tol = chroma.tolerance;
          const soft = Math.max(1, chroma.softness);
          for (let i = 0; i < data.length; i += 4) {
            const dr = data[i] - kr;
            const dg = data[i + 1] - kg;
            const db = data[i + 2] - kb;
            const dist = Math.sqrt(dr * dr + dg * dg + db * db);
            if (dist < tol) data[i + 3] = 0;
            else if (dist < tol + soft) data[i + 3] = Math.round(((dist - tol) / soft) * data[i + 3]);
          }
          octx.putImageData(imgData, 0, 0);
          ctx.save();
          ctx.globalAlpha = transAlpha;
          ctx.drawImage(off, 0, 0);
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha = transAlpha;
          ctx.translate(W / 2 + (transform.panX / 100) * W + kfPanX, H / 2 + (transform.panY / 100) * H);
          ctx.rotate((transform.rotate * Math.PI) / 180);
          ctx.scale(
            (transform.scale / 100) * kfScale * transScale * (transform.flipH ? -1 : 1),
            (transform.scale / 100) * kfScale * transScale * (transform.flipV ? -1 : 1)
          );
          ctx.filter = filterStr;
          ctx.drawImage(sourceEl, -drawW / 2, -drawH / 2, drawW, drawH);
          ctx.restore();
        }
        if (transProgress < 1 && clipObj?.transition === 'flashWhite') {
          ctx.fillStyle = `rgba(255,255,255,${1 - transProgress})`;
          ctx.fillRect(0, 0, W, H);
        }
      }
    }

    if (!compareOrig && filters.vignette > 0) {
      const grad = ctx.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, Math.max(W, H) * 0.72);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(0,0,0,${(filters.vignette / 100) * 0.88})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }
    if (!compareOrig && filters.grain > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(255,255,255,${filters.grain / 420})`;
      const dots = Math.min(450, filters.grain * 8);
      for (let i = 0; i < dots; i++) ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      ctx.restore();
    }

    const scaleFactor = W / 720;
    layers.forEach(layer => {
      if (!layer.text || !layer.text.trim()) return;
      if (localSec < (layer.start || 0) || localSec > (layer.end || 999)) return;
      const elapsed = localSec - (layer.start || 0);
      let alpha = 1;
      let yOffset = 0;
      let popScale = 1;
      if (layer.anim === 'fade') alpha = Math.min(1, elapsed / 0.35);
      else if (layer.anim === 'slideUp') {
        const p = Math.min(1, elapsed / 0.35);
        alpha = p;
        yOffset = (1 - p) * 32 * scaleFactor;
      } else if (layer.anim === 'pop') {
        popScale = 0.75 + Math.min(1, elapsed / 0.25) * 0.25;
      }
      const px = Math.round((layer.size || 44) * scaleFactor);
      const cx = (layer.x / 100) * W;
      const cy = (layer.y / 100) * H + yOffset;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      ctx.scale(popScale, popScale);
      ctx.font = `800 ${px}px ${layer.font}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (layer.rtl) ctx.direction = 'rtl';
      const metrics = ctx.measureText(layer.text);
      const padX = 20 * scaleFactor;
      const padY = 12 * scaleFactor;
      const boxW = Math.min(W * 0.92, metrics.width + padX * 2);
      const boxH = px * (layer.rtl ? 1.75 : 1.3) + padY;
      if (layer.bg) {
        ctx.fillStyle = 'rgba(7, 9, 14, 0.72)';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 16 * scaleFactor);
        else ctx.rect(-boxW / 2, -boxH / 2, boxW, boxH);
        ctx.fill();
      }
      ctx.lineWidth = Math.max(3, 4.5 * scaleFactor);
      ctx.strokeStyle = 'rgba(0,0,0,0.9)';
      ctx.strokeText(layer.text, 0, 0, W * 0.88);
      ctx.fillStyle = layer.color || '#ffffff';
      ctx.fillText(layer.text, 0, 0, W * 0.88);
      ctx.restore();
    });
  };

  useEffect(() => {
    if (isPlaying) return;
    if (!selectedClip) { renderFrame(null, null, 0, 5, 1, false); return; }
    const el = selectedClip.type === 'video' ? hiddenVideoRef.current : hiddenImgRef.current;
    const timer = setTimeout(() => renderFrame(el, selectedClip, playTime, clipDuration(selectedClip), 1, false), 40);
    return () => clearTimeout(timer);
  }, [selectedClip, aspectId, filters, transform, chroma, customBgUrl, layers, compareOrig, playTime, isPlaying]);

  const togglePlay = () => {
    if (!selectedClip) { if (toast) toast('Load a video or photo first'); return; }
    if (isPlaying) {
      setIsPlaying(false);
      cancelAnimationFrame(rafRef.current);
      if (hiddenVideoRef.current) hiddenVideoRef.current.pause();
      if (musicAudioRef.current) musicAudioRef.current.pause();
      if (voAudioRef.current) voAudioRef.current.pause();
      return;
    }
    setIsPlaying(true);
    playStartWallRef.current = performance.now();
    if (selectedClip.type === 'video' && hiddenVideoRef.current) {
      const v = hiddenVideoRef.current;
      v.currentTime = selectedClip.trimStart || 0;
      v.playbackRate = selectedClip.speed || 1;
      v.play().catch(() => {});
    }
    if (musicAudioRef.current && musicUrl) { musicAudioRef.current.currentTime = 0; musicAudioRef.current.play().catch(() => {}); }
    if (voAudioRef.current && voUrl) { voAudioRef.current.currentTime = 0; voAudioRef.current.play().catch(() => {}); }

    const dur = clipDuration(selectedClip);
    const loop = () => {
      let elapsed = 0;
      if (selectedClip.type === 'video' && hiddenVideoRef.current) {
        const v = hiddenVideoRef.current;
        elapsed = Math.max(0, (v.currentTime - (selectedClip.trimStart || 0)) / (selectedClip.speed || 1));
        if (v.currentTime >= (selectedClip.trimEnd || v.duration) || v.ended) {
          v.currentTime = selectedClip.trimStart || 0;
          if (musicAudioRef.current && musicUrl) musicAudioRef.current.currentTime = 0;
          if (voAudioRef.current && voUrl) voAudioRef.current.currentTime = 0;
        }
        renderFrame(v, selectedClip, elapsed, dur, Math.min(1, elapsed / 0.45), false);
      } else {
        elapsed = ((performance.now() - playStartWallRef.current) / 1000) % Math.max(0.5, dur);
        renderFrame(hiddenImgRef.current, selectedClip, elapsed, dur, Math.min(1, elapsed / 0.45), false);
      }
      setPlayTime(elapsed);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  const toggleVoiceover = async () => {
    if (isRecordingVo && voRecRef.current) {
      voRecRef.current.stop();
      setIsRecordingVo(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      voStreamRef.current = stream;
      const chunks = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = ev => { if (ev.data.size > 0) chunks.push(ev.data); };
      rec.onstop = () => {
        if (voUrl) URL.revokeObjectURL(voUrl);
        setVoUrl(URL.createObjectURL(new Blob(chunks, { type: 'audio/webm' })));
        stream.getTracks().forEach(t => t.stop());
        voStreamRef.current = null;
        if (toast) toast('Voiceover recorded & ready for mixing');
      };
      voRecRef.current = rec;
      setVoSec(0);
      rec.start();
      setIsRecordingVo(true);
    } catch {
      if (toast) toast('Microphone permission denied or unavailable');
    }
  };

  const addTextLayer = (text = 'New Headline', rtl = false) => {
    const id = `l-${Date.now()}`;
    setLayers(prev => [...prev, { id, text, font: rtl ? '"Noto Nastaliq Urdu", serif' : 'Inter, sans-serif', size: rtl ? 48 : 42, color: rtl ? '#fde047' : '#ffffff', bg: true, x: 50, y: 35, anim: 'pop', rtl, start: 0, end: Math.max(15, Math.ceil(totalTimelineSec || 30)) }]);
    setSelectedLayerId(id);
  };

  const updateSelectedLayer = patch => {
    if (!selectedLayer) return;
    setLayers(prev => prev.map(l => (l.id === selectedLayer.id ? { ...l, ...patch } : l)));
  };

  const removeSelectedLayer = () => {
    if (!selectedLayer || layers.length <= 1) return;
    const next = layers.filter(l => l.id !== selectedLayer.id);
    setLayers(next);
    setSelectedLayerId(next[0].id);
  };

  const exportStill = format => {
    const el = selectedClip ? (selectedClip.type === 'video' ? hiddenVideoRef.current : hiddenImgRef.current) : null;
    renderFrame(el, selectedClip, playTime, clipDuration(selectedClip), 1, exportHd);
    const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
    const link = document.createElement('a');
    link.download = `zentra-frame-${Date.now()}.${format}`;
    link.href = canvasRef.current.toDataURL(mime, 0.96);
    link.click();
    setExportMsg(`Watermark-free ${format.toUpperCase()} saved.`);
    if (toast) toast(`Exported ${format.toUpperCase()} frame`);
  };

  const exportSrt = () => {
    const activeLayers = layers.filter(l => l.text && l.text.trim());
    if (!activeLayers.length) { if (toast) toast('Add at least one caption first'); return; }
    const toSrtTime = sec => {
      const s = Math.max(0, Number(sec) || 0);
      return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')},000`;
    };
    const srt = activeLayers.map((l, i) => `${i + 1}\n${toSrtTime(l.start)} --> ${toSrtTime(l.end)}\n${l.text.trim()}\n`).join('\n');
    const url = URL.createObjectURL(new Blob([srt], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `zentra-subtitles-${Date.now()}.srt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
    setExportMsg('Bilingual SRT subtitles exported.');
  };

  const exportFullTimelineVideo = async () => {
    if (!clips.length) { if (toast) toast('Add at least one clip first'); return; }
    if (typeof MediaRecorder === 'undefined') { setExportMsg('Video recorder unavailable in this WebView — use PNG/JPG export.'); return; }

    setIsPlaying(false);
    cancelAnimationFrame(rafRef.current);
    setExporting(true);
    setExportProgress(2);
    setExportMsg('Preparing multi-clip video & audio mixer...');

    try {
      const canvas = canvasRef.current;
      renderFrame(null, null, 0, 1, 1, exportHd);
      const videoStream = canvas.captureStream(30);
      let audioCtx = null;
      const tracks = [...videoStream.getVideoTracks()];

      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx && (musicUrl || voUrl)) {
          audioCtx = new AudioCtx();
          const dest = audioCtx.createMediaStreamDestination();
          if (musicUrl) {
            const resp = await fetch(musicUrl);
            const buf = await audioCtx.decodeAudioData(await resp.arrayBuffer());
            const src = audioCtx.createBufferSource();
            const g = audioCtx.createGain();
            g.gain.value = musicVol / 100;
            src.buffer = buf;
            src.loop = true;
            src.connect(g);
            g.connect(dest);
            src.start(0);
          }
          if (voUrl) {
            const resp = await fetch(voUrl);
            const buf = await audioCtx.decodeAudioData(await resp.arrayBuffer());
            const src = audioCtx.createBufferSource();
            const g = audioCtx.createGain();
            g.gain.value = voVol / 100;
            src.buffer = buf;
            src.connect(g);
            g.connect(dest);
            src.start(0);
          }
          dest.stream.getAudioTracks().forEach(t => tracks.push(t));
        }
      } catch {
        // Fallback smoothly to video stream if AudioContext decode fails
      }

      const combinedStream = new MediaStream(tracks);
      const mp4Ok = MediaRecorder.isTypeSupported('video/mp4');
      const vp9Ok = MediaRecorder.isTypeSupported('video/webm;codecs=vp9');
      const mimeType = mp4Ok ? 'video/mp4' : vp9Ok ? 'video/webm;codecs=vp9' : 'video/webm';
      const ext = mp4Ok ? 'mp4' : 'webm';
      const chunks = [];
      const recorder = new MediaRecorder(combinedStream, { mimeType, videoBitsPerSecond: exportHd ? 6500000 : 3800000 });
      recorder.ondataavailable = ev => { if (ev.data.size > 0) chunks.push(ev.data); };

      const donePromise = new Promise(resolve => {
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: mimeType });
          const dlUrl = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = dlUrl;
          a.download = `zentra-studio-${Date.now()}.${ext}`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(dlUrl), 4000);
          if (audioCtx) audioCtx.close().catch(() => {});
          resolve();
        };
      });

      recorder.start();
      let timelineCursor = 0;

      for (let i = 0; i < clips.length; i++) {
        const clip = clips[i];
        const dur = clipDuration(clip);
        setExportMsg(`Rendering clip ${i + 1} of ${clips.length}: ${clip.name}`);
        if (clip.type === 'video') {
          const v = document.createElement('video');
          v.src = clip.url;
          v.muted = videoMuted;
          v.volume = Math.min(1, videoVol / 100);
          v.playsInline = true;
          v.playbackRate = clip.speed || 1;
          await new Promise(res => { v.onloadeddata = res; v.onerror = res; });
          v.currentTime = clip.trimStart || 0;
          await v.play().catch(() => {});
          await new Promise(resolve => {
            const step = () => {
              const localElapsed = Math.max(0, (v.currentTime - (clip.trimStart || 0)) / (clip.speed || 1));
              renderFrame(v, clip, timelineCursor + localElapsed, dur, Math.min(1, localElapsed / 0.45), exportHd);
              setExportProgress(Math.min(98, Math.round(((timelineCursor + localElapsed) / Math.max(0.5, totalTimelineSec)) * 100)));
              if (v.ended || v.currentTime >= (clip.trimEnd || v.duration)) { v.pause(); resolve(); return; }
              requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          });
        } else {
          const img = new Image();
          img.src = clip.url;
          await new Promise(res => { img.onload = res; img.onerror = res; });
          const startWall = performance.now();
          await new Promise(resolve => {
            const step = () => {
              const localElapsed = (performance.now() - startWall) / 1000;
              renderFrame(img, clip, timelineCursor + localElapsed, dur, Math.min(1, localElapsed / 0.45), exportHd);
              setExportProgress(Math.min(98, Math.round(((timelineCursor + localElapsed) / Math.max(0.5, totalTimelineSec)) * 100)));
              if (localElapsed >= dur) { resolve(); return; }
              requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          });
        }
        timelineCursor += dur;
      }

      if (recorder.state === 'recording') recorder.stop();
      await donePromise;
      setExportProgress(100);
      setExportMsg(`Exported watermark-free ${exportHd ? '1080p HD' : '720p'} video (.${ext})!`);
      if (toast) toast(`Exported .${ext} with zero watermark`);
    } catch (err) {
      setExportMsg(`Export interrupted: ${err?.message || 'Try 720p mode'}`);
    } finally {
      setExporting(false);
    }
  };

  const saveProjectPreset = async () => {
    const entry = {
      id: Date.now(),
      name: (layers.find(l => l.text.trim())?.text || selectedClip?.name || 'Zentra Edit').slice(0, 34),
      savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      aspectId, filters, transform, chroma, layers
    };
    const next = [entry, ...savedProjects].slice(0, 12);
    setSavedProjects(next);
    await kvSet('zentra_editor_projects', next);
    if (toast) toast('Project settings & captions saved');
  };

  const loadProjectPreset = p => {
    setAspectId(p.aspectId || '9:16');
    if (p.filters) setFilters(p.filters);
    if (p.transform) setTransform(p.transform);
    if (p.chroma) setChroma(p.chroma);
    if (Array.isArray(p.layers)) setLayers(p.layers);
    if (toast) toast(`Loaded "${p.name}"`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-ink flex items-center gap-2">
            <Clapperboard className="h-5 w-5 text-sky-400" /> Pro Video &amp; Photo Studio
          </h1>
          <p className="text-xs text-muted">Multi-clip timeline · Real pixel chroma key · 12 LUTs · Keyframes · Urdu Nastaliq · Zero watermark</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <label className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 cursor-pointer shadow">
            <Upload className="h-3.5 w-3.5" /> Add Clips
            <input type="file" multiple accept="video/*,image/*" onChange={handleAddMedia} className="hidden" />
          </label>
          <button onClick={saveProjectPreset} className="inline-flex items-center gap-1 rounded-xl border border-line bg-elevated px-3 py-2 text-xs font-bold text-ink">
            <Save className="h-3.5 w-3.5" /> Save
          </button>
        </div>
      </div>

      {selectedClip?.type === 'video' && (
        <video key={selectedClip.id + selectedClip.url} ref={hiddenVideoRef} src={selectedClip.url} playsInline crossOrigin="anonymous" onLoadedData={() => renderFrame(hiddenVideoRef.current, selectedClip, 0, clipDuration(selectedClip), 1, false)} className="hidden" />
      )}
      {selectedClip?.type === 'image' && (
        <img key={selectedClip.id + selectedClip.url} ref={hiddenImgRef} src={selectedClip.url} alt="" onLoad={() => renderFrame(hiddenImgRef.current, selectedClip, 0, clipDuration(selectedClip), 1, false)} className="hidden" />
      )}
      {customBgUrl && <img ref={bgImgRef} src={customBgUrl} alt="" className="hidden" />}
      {musicUrl && <audio ref={musicAudioRef} src={musicUrl} loop className="hidden" />}
      {voUrl && <audio ref={voAudioRef} src={voUrl} className="hidden" />}

      <div className="sticky top-12 z-20 rounded-2xl border border-line bg-card/95 backdrop-blur-xl p-3 sm:p-4 space-y-2.5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap gap-1">
            {ASPECTS.map(a => (
              <button key={a.id} onClick={() => setAspectId(a.id)} className={`px-2.5 py-1 rounded-lg font-bold ${aspectId === a.id ? 'bg-sky-500 text-slate-950' : 'bg-elevated text-muted'}`}>{a.label}</button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={() => setShowSafeZone(v => !v)} className={`px-2.5 py-1 rounded-lg font-bold ${showSafeZone ? 'bg-emerald-500/20 text-emerald-400' : 'bg-elevated text-muted'}`}>Safe Zone</button>
            <button onClick={() => setShowGrid(v => !v)} className={`p-1.5 rounded-lg ${showGrid ? 'bg-sky-500/20 text-sky-400' : 'bg-elevated text-muted'}`} title="Rule of Thirds Grid"><Grid className="h-3.5 w-3.5" /></button>
            <button onMouseDown={() => setCompareOrig(true)} onMouseUp={() => setCompareOrig(false)} onMouseLeave={() => setCompareOrig(false)} onTouchStart={() => setCompareOrig(true)} onTouchEnd={() => setCompareOrig(false)} className="px-2.5 py-1 rounded-lg bg-elevated text-ink font-bold flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> Compare</button>
          </div>
        </div>

        <div className="relative mx-auto flex items-center justify-center bg-black rounded-2xl overflow-hidden border border-slate-800 max-h-[260px] sm:max-h-[380px]" style={{ aspectRatio: `${aspect.w}/${aspect.h}` }}>
          <canvas ref={canvasRef} className="w-full h-full object-contain" />
          {!clips.length && (
            <label className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center cursor-pointer bg-slate-950/75 hover:bg-slate-900/70 transition">
              <Upload className="h-9 w-9 text-sky-400 mb-2" />
              <div className="text-sm font-extrabold text-white">Tap to Add Video or Photo Clips</div>
              <div className="text-xs text-slate-400 mt-1 max-w-xs">Load 1 or multiple clips to edit with timeline split, real chroma key, 12 LUTs, keyframes &amp; audio mixing.</div>
              <input type="file" multiple accept="video/*,image/*" onChange={handleAddMedia} className="hidden" />
            </label>
          )}
          {showSafeZone && aspectId === '9:16' && <div className="pointer-events-none absolute inset-x-[7%] top-[10%] bottom-[20%] border border-dashed border-sky-400/60 rounded-xl" />}
          {showGrid && <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">{Array.from({ length: 9 }).map((_, idx) => <div key={idx} className="border border-white/15" />)}</div>}
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <button onClick={togglePlay} className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 text-slate-950 px-4 py-2 text-xs font-extrabold">
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {isPlaying ? 'Pause' : 'Play'}
            </button>
            <div className="text-xs font-mono font-bold text-ink">{fmtSec(playTime)} / {fmtSec(totalTimelineSec)} · {clips.length} clip{clips.length === 1 ? '' : 's'}</div>
            <div className="flex items-center gap-1">
              <button onClick={splitSelectedClip} className="p-2 rounded-lg bg-elevated text-ink hover:text-sky-400" title="Split clip"><Scissors className="h-4 w-4" /></button>
              <button onClick={duplicateSelectedClip} className="p-2 rounded-lg bg-elevated text-ink hover:text-sky-400" title="Duplicate"><Copy className="h-4 w-4" /></button>
              <button onClick={() => moveClip(-1)} className="p-2 rounded-lg bg-elevated text-ink" title="Move left"><ChevronLeft className="h-4 w-4" /></button>
              <button onClick={() => moveClip(1)} className="p-2 rounded-lg bg-elevated text-ink" title="Move right"><ChevronRight className="h-4 w-4" /></button>
              <button onClick={deleteSelectedClip} className="p-2 rounded-lg bg-rose-500/15 text-rose-400" title="Delete"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {clips.map((c, idx) => (
              <button key={c.id} onClick={() => { setSelectedClipId(c.id); setPlayTime(0); }} className={`shrink-0 rounded-xl px-3 py-2 text-left border min-w-[130px] transition ${selectedClip?.id === c.id ? 'border-sky-400 bg-sky-500/15 text-ink' : 'border-line bg-elevated text-muted'}`}>
                <div className="text-[11px] font-extrabold truncate">{idx + 1}. {c.name}</div>
                <div className="text-[10px] opacity-80">{c.type.toUpperCase()} · {fmtSec(clipDuration(c))} · {c.speed}x</div>
              </button>
            ))}
            <label className="shrink-0 rounded-xl border border-dashed border-sky-400/60 px-3 py-2 text-xs font-bold text-sky-400 cursor-pointer flex items-center gap-1">
              <Plus className="h-3.5 w-3.5" /> Add Clip
              <input type="file" multiple accept="video/*,image/*" onChange={handleAddMedia} className="hidden" />
            </label>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {[
          ['clips', 'Trim & Speed', Scissors],
          ['color', 'Color & LUTs', Sliders],
          ['chroma', 'Chroma Key', Sparkles],
          ['motion', 'Motion', RotateCcw],
          ['text', 'Text & Urdu', Type],
          ['audio', 'Audio & Mic', Music],
          ['export', 'Export HD', Download]
        ].map(([id, label, Icon]) => (
          <button key={id} onClick={() => setToolTab(id)} className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${toolTab === id ? 'bg-sky-500 text-slate-950' : 'border border-line bg-card text-muted hover:text-ink'}`}>
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 space-y-4">
        {toolTab === 'clips' && (selectedClip ? (
          <div className="space-y-3 text-xs">
            <div className="font-bold text-sm text-ink">Selected Clip: {selectedClip.name}</div>
            {selectedClip.type === 'video' ? (
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between mb-1"><span>Trim Start</span><span>{fmtSec(selectedClip.trimStart)}</span></div>
                  <input type="range" min={0} max={Math.max(0.5, selectedClip.duration - 0.5)} step={0.1} value={selectedClip.trimStart} onChange={e => updateSelectedClip({ trimStart: Math.min(Number(e.target.value), selectedClip.trimEnd - 0.3) })} className="w-full" />
                </div>
                <div>
                  <div className="flex justify-between mb-1"><span>Trim End</span><span>{fmtSec(selectedClip.trimEnd)}</span></div>
                  <input type="range" min={0.5} max={selectedClip.duration} step={0.1} value={selectedClip.trimEnd} onChange={e => updateSelectedClip({ trimEnd: Math.max(Number(e.target.value), selectedClip.trimStart + 0.3) })} className="w-full" />
                </div>
              </div>
            ) : (
              <div>
                <div className="flex justify-between mb-1"><span>Photo Duration</span><span>{selectedClip.photoDuration}s</span></div>
                <input type="range" min={1} max={15} step={0.5} value={selectedClip.photoDuration} onChange={e => updateSelectedClip({ photoDuration: Number(e.target.value) })} className="w-full" />
              </div>
            )}
            <div className="space-y-1.5">
              <div className="font-bold text-muted">Clip Speed</div>
              <div className="flex flex-wrap gap-1.5">{[0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4].map(s => <button key={s} onClick={() => updateSelectedClip({ speed: s })} className={`px-2.5 py-1 rounded-lg font-bold ${selectedClip.speed === s ? 'bg-sky-500 text-slate-950' : 'bg-elevated text-ink'}`}>{s}x</button>)}</div>
            </div>
            <div className="space-y-1.5">
              <div className="font-bold text-muted">Clip Transition</div>
              <div className="flex flex-wrap gap-1.5">{[['cut', 'Hard Cut'], ['crossfade', 'Crossfade'], ['flashWhite', 'Flash White'], ['dipBlack', 'Dip Black'], ['zoomPush', 'Zoom Push']].map(([id, label]) => <button key={id} onClick={() => updateSelectedClip({ transition: id })} className={`px-3 py-1.5 rounded-lg font-bold ${selectedClip.transition === id ? 'bg-violet-500 text-white' : 'bg-elevated text-ink'}`}>{label}</button>)}</div>
            </div>
          </div>
        ) : <p className="text-xs text-muted">Add a clip above to unlock Trim, Split, Speed &amp; Transitions.</p>)}

        {toolTab === 'color' && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap gap-1.5">{LUTS.map(lut => <button key={lut.id} onClick={() => { setActiveLut(lut.id); setFilters(lut.f); }} className={`px-3 py-1.5 rounded-xl font-bold ${activeLut === lut.id ? 'bg-sky-500 text-slate-950' : 'bg-elevated text-ink'}`}>{lut.name}</button>)}</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[['brightness', 'Brightness', 50, 175, '%'], ['contrast', 'Contrast', 50, 180, '%'], ['saturate', 'Saturation', 0, 220, '%'], ['sepia', 'Warmth', 0, 100, '%'], ['hue', 'Hue Shift', -180, 180, '°'], ['blur', 'Soft Blur', 0, 12, 'px'], ['vignette', 'Vignette', 0, 100, '%'], ['grain', 'Film Grain', 0, 100, '%']].map(([key, label, min, max, unit]) => (
                <div key={key}>
                  <div className="flex justify-between"><span>{label}</span><span>{filters[key]}{unit}</span></div>
                  <input type="range" min={min} max={max} value={filters[key]} onChange={e => { setActiveLut('custom'); setFilters(prev => ({ ...prev, [key]: Number(e.target.value) })); }} className="w-full" />
                </div>
              ))}
            </div>
          </div>
        )}

        {toolTab === 'chroma' && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-sm text-ink">Real Pixel Chroma Key (Green / Blue Screen)</div>
                <div className="text-muted">Removes matching background pixels directly on canvas and exported video/PNG.</div>
              </div>
              <button onClick={() => setChroma(prev => ({ ...prev, enabled: !prev.enabled }))} className={`px-4 py-2 rounded-xl font-extrabold ${chroma.enabled ? 'bg-emerald-500 text-slate-950' : 'bg-elevated text-ink'}`}>{chroma.enabled ? 'Chroma Key: ON' : 'Enable Chroma Key'}</button>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <div className="font-bold text-muted">Key Color</div>
                <div className="flex items-center gap-2">
                  <input type="color" value={chroma.color} onChange={e => setChroma(p => ({ ...p, color: e.target.value, enabled: true }))} className="h-8 w-12 rounded cursor-pointer" />
                  <button onClick={() => setChroma(p => ({ ...p, color: '#00b140', enabled: true }))} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold">Green</button>
                  <button onClick={() => setChroma(p => ({ ...p, color: '#0047bb', enabled: true }))} className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold">Blue</button>
                </div>
              </div>
              <div>
                <div className="flex justify-between"><span>Tolerance</span><span>{chroma.tolerance}</span></div>
                <input type="range" min={10} max={150} value={chroma.tolerance} onChange={e => setChroma(p => ({ ...p, tolerance: Number(e.target.value) }))} className="w-full" />
              </div>
              <div>
                <div className="flex justify-between"><span>Edge Softness</span><span>{chroma.softness}</span></div>
                <input type="range" min={1} max={60} value={chroma.softness} onChange={e => setChroma(p => ({ ...p, softness: Number(e.target.value) }))} className="w-full" />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="font-bold text-muted">Replacement BG:</span>
              {[['dark', 'Studio Dark'], ['gradient', 'Cyber Gradient'], ['transparent', 'Transparent PNG']].map(([id, label]) => <button key={id} onClick={() => setChroma(p => ({ ...p, bgMode: id }))} className={`px-3 py-1.5 rounded-lg font-bold ${chroma.bgMode === id ? 'bg-sky-500 text-slate-950' : 'bg-elevated text-ink'}`}>{label}</button>)}
              <label className="px-3 py-1.5 rounded-lg bg-violet-500 text-white font-bold cursor-pointer inline-flex items-center gap-1">
                <ImgIcon className="h-3.5 w-3.5" /> Custom Photo BG
                <input type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) { setCustomBgUrl(URL.createObjectURL(f)); setChroma(p => ({ ...p, bgMode: 'image', enabled: true })); } }} />
              </label>
            </div>
          </div>
        )}

        {toolTab === 'motion' && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">{[['none', 'Static'], ['zoomIn', 'Smooth Zoom In'], ['zoomOut', 'Smooth Zoom Out'], ['panRight', 'Pan Left → Right'], ['panLeft', 'Pan Right → Left']].map(([id, label]) => <button key={id} onClick={() => setTransform(p => ({ ...p, motion: id }))} className={`px-3 py-1.5 rounded-xl font-bold ${transform.motion === id ? 'bg-sky-500 text-slate-950' : 'bg-elevated text-ink'}`}>{label}</button>)}</div>
              <div className="flex gap-1.5">
                <button onClick={() => setTransform(p => ({ ...p, flipH: !p.flipH }))} className="p-2 rounded-lg bg-elevated text-ink"><FlipHorizontal className="h-4 w-4" /></button>
                <button onClick={() => setTransform(p => ({ ...p, flipV: !p.flipV }))} className="p-2 rounded-lg bg-elevated text-ink"><FlipVertical className="h-4 w-4" /></button>
                <button onClick={() => setTransform(DEFAULT_TRANSFORM)} className="px-3 py-1.5 rounded-lg bg-elevated text-muted font-bold">Reset</button>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div><div className="flex justify-between"><span>Zoom</span><span>{transform.scale}%</span></div><input type="range" min={50} max={250} value={transform.scale} onChange={e => setTransform(p => ({ ...p, scale: Number(e.target.value) }))} className="w-full" /></div>
              <div><div className="flex justify-between"><span>Pan X</span><span>{transform.panX}%</span></div><input type="range" min={-50} max={50} value={transform.panX} onChange={e => setTransform(p => ({ ...p, panX: Number(e.target.value) }))} className="w-full" /></div>
              <div><div className="flex justify-between"><span>Pan Y</span><span>{transform.panY}%</span></div><input type="range" min={-50} max={50} value={transform.panY} onChange={e => setTransform(p => ({ ...p, panY: Number(e.target.value) }))} className="w-full" /></div>
              <div><div className="flex justify-between"><span>Rotate</span><span>{transform.rotate}°</span></div><input type="range" min={-180} max={180} value={transform.rotate} onChange={e => setTransform(p => ({ ...p, rotate: Number(e.target.value) }))} className="w-full" /></div>
            </div>
          </div>
        )}

        {toolTab === 'text' && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {layers.map((l, idx) => <button key={l.id} onClick={() => setSelectedLayerId(l.id)} className={`px-3 py-1.5 rounded-xl font-bold ${selectedLayer?.id === l.id ? 'bg-sky-500 text-slate-950' : 'bg-elevated text-ink'}`}><Layers className="h-3 w-3 inline mr-1" />{l.text.trim() ? l.text.trim().slice(0, 12) : `Layer ${idx + 1} (${l.rtl ? 'Urdu' : 'EN'})`}</button>)}
              <button onClick={() => addTextLayer('English Headline', false)} className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 font-bold">+ EN Text</button>
              <button onClick={() => addTextLayer('خوبصورت اردو ٹیکسٹ', true)} className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-400 font-bold">+ Urdu Nastaliq</button>
            </div>
            {selectedLayer && (
              <div className="space-y-3 p-3 rounded-xl bg-elevated/60 border border-line">
                <div className="flex gap-2">
                  <input dir={selectedLayer.rtl ? 'rtl' : 'ltr'} value={selectedLayer.text} onChange={e => updateSelectedLayer({ text: e.target.value })} placeholder={selectedLayer.rtl ? 'یہاں اردو نستعلیق لکھیں...' : 'Type headline or caption...'} className={`flex-1 rounded-xl border border-line bg-inset px-3 py-2 text-sm text-ink ${selectedLayer.rtl ? 'urdu-text' : ''}`} />
                  {layers.length > 1 && <button onClick={removeSelectedLayer} className="p-2 rounded-xl bg-rose-500/15 text-rose-400"><Trash2 className="h-4 w-4" /></button>}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <select value={selectedLayer.font} onChange={e => updateSelectedLayer({ font: e.target.value, rtl: e.target.value.includes('Urdu') || e.target.value.includes('Gulzar') })} className="rounded-xl border border-line bg-inset px-2.5 py-1.5 text-ink">{FONTS.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}</select>
                  <select value={selectedLayer.anim} onChange={e => updateSelectedLayer({ anim: e.target.value })} className="rounded-xl border border-line bg-inset px-2.5 py-1.5 text-ink"><option value="none">No Anim</option><option value="pop">Pop Scale</option><option value="fade">Fade In</option><option value="slideUp">Slide Up</option></select>
                  <div className="flex items-center gap-2"><input type="color" value={selectedLayer.color} onChange={e => updateSelectedLayer({ color: e.target.value })} className="h-8 w-10 rounded" /><button onClick={() => updateSelectedLayer({ bg: !selectedLayer.bg })} className={`flex-1 py-1.5 rounded-lg font-bold ${selectedLayer.bg ? 'bg-sky-500 text-slate-950' : 'bg-card text-muted'}`}>Pill: {selectedLayer.bg ? 'ON' : 'OFF'}</button></div>
                  <div><div className="flex justify-between"><span>Size</span><span>{selectedLayer.size}px</span></div><input type="range" min={18} max={96} value={selectedLayer.size} onChange={e => updateSelectedLayer({ size: Number(e.target.value) })} className="w-full" /></div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div><div className="flex justify-between"><span>Pos X</span><span>{selectedLayer.x}%</span></div><input type="range" min={10} max={90} value={selectedLayer.x} onChange={e => updateSelectedLayer({ x: Number(e.target.value) })} className="w-full" /></div>
                  <div><div className="flex justify-between"><span>Pos Y</span><span>{selectedLayer.y}%</span></div><input type="range" min={8} max={92} value={selectedLayer.y} onChange={e => updateSelectedLayer({ y: Number(e.target.value) })} className="w-full" /></div>
                  <div><div className="flex justify-between"><span>Show From</span><span>{selectedLayer.start}s</span></div><input type="range" min={0} max={60} value={selectedLayer.start} onChange={e => updateSelectedLayer({ start: Number(e.target.value) })} className="w-full" /></div>
                  <div><div className="flex justify-between"><span>Hide At</span><span>{selectedLayer.end}s</span></div><input type="range" min={1} max={120} value={selectedLayer.end} onChange={e => updateSelectedLayer({ end: Number(e.target.value) })} className="w-full" /></div>
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-1.5">{STICKERS.map(st => <button key={st} onClick={() => addTextLayer(st, false)} className="px-2.5 py-1 rounded-lg bg-elevated text-ink font-bold border border-line">{st}</button>)}</div>
          </div>
        )}

        {toolTab === 'audio' && (
          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-elevated/70 border border-line space-y-2">
              <div className="flex items-center justify-between font-bold"><span>Original Video Audio</span><button onClick={() => setVideoMuted(v => !v)}>{videoMuted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-sky-400" />}</button></div>
              <input type="range" min={0} max={100} value={videoMuted ? 0 : videoVol} onChange={e => { setVideoMuted(false); setVideoVol(Number(e.target.value)); }} className="w-full" />
              <div className="text-muted">Level: {videoMuted ? 'Muted' : `${videoVol}%`}</div>
            </div>
            <div className="p-3 rounded-xl bg-elevated/70 border border-line space-y-2">
              <div className="flex items-center justify-between font-bold"><span>Music Track</span><label className="text-sky-400 cursor-pointer">Upload MP3/WAV<input type="file" accept="audio/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) { setMusicUrl(URL.createObjectURL(f)); setMusicName(f.name); } }} /></label></div>
              <input type="range" min={0} max={100} value={musicVol} onChange={e => setMusicVol(Number(e.target.value))} className="w-full" />
              <div className="text-muted truncate">{musicName ? `${musicName} (${musicVol}%)` : 'No music added yet'}</div>
            </div>
            <div className="p-3 rounded-xl bg-elevated/70 border border-line space-y-2">
              <div className="flex items-center justify-between font-bold"><span>Voiceover Mic</span><button onClick={toggleVoiceover} className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 ${isRecordingVo ? 'bg-rose-500 text-white animate-pulse' : 'bg-sky-500 text-slate-950'}`}>{isRecordingVo ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />} {isRecordingVo ? `Stop (${voSec}s)` : 'Record'}</button></div>
              <input type="range" min={0} max={100} value={voVol} onChange={e => setVoVol(Number(e.target.value))} className="w-full" />
              {voUrl ? <audio controls src={voUrl} className="w-full h-7" /> : <div className="text-muted">Tap Record to narrate over your clip</div>}
            </div>
          </div>
        )}

        {toolTab === 'export' && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-400" /><span className="font-bold text-ink">100% Free · Zero Watermark · Mixed Audio Render</span></div>
              <div className="flex gap-1.5">
                <button onClick={() => setExportHd(false)} className={`px-3 py-1 rounded-lg font-bold ${!exportHd ? 'bg-sky-500 text-slate-950' : 'bg-elevated text-muted'}`}>720p Fast</button>
                <button onClick={() => setExportHd(true)} className={`px-3 py-1 rounded-lg font-bold ${exportHd ? 'bg-sky-500 text-slate-950' : 'bg-elevated text-muted'}`}>1080p Full HD</button>
              </div>
            </div>
            {exporting && (
              <div className="space-y-1">
                <div className="flex justify-between font-bold text-sky-400"><span>{exportMsg}</span><span>{exportProgress}%</span></div>
                <div className="h-2.5 rounded-full bg-elevated overflow-hidden"><div className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all" style={{ width: `${exportProgress}%` }} /></div>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <button onClick={exportFullTimelineVideo} disabled={exporting} className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold disabled:opacity-50 inline-flex items-center gap-1.5"><Download className="h-4 w-4" /> Export Full Video ({exportHd ? '1080p' : '720p'})</button>
              <button onClick={() => exportStill('png')} className="px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold">Export PNG</button>
              <button onClick={() => exportStill('jpg')} className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold">Export JPG</button>
              <button onClick={exportSrt} className="px-4 py-2.5 rounded-xl bg-violet-500 text-white font-extrabold">Export SRT Captions</button>
            </div>
            {!exporting && exportMsg && <div className="text-emerald-400 font-bold">{exportMsg}</div>}
            {savedProjects.length > 0 && (
              <div className="pt-2 border-t border-line space-y-1.5">
                <div className="font-bold text-muted">Saved Project Presets</div>
                <div className="flex flex-wrap gap-2">{savedProjects.map(p => <button key={p.id} onClick={() => loadProjectPreset(p)} className="px-3 py-1.5 rounded-xl bg-elevated border border-line text-ink font-semibold">{p.name} ({p.savedAt})</button>)}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
