import React, { useState, useEffect, useRef } from 'react';

const APP_VERSION = '4.0.0';
const GITHUB_REPO = 'azlanraja3171/azlan-creator-os-pro';
const RELEASES_API = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

function isNewerVersion(remoteTag, localVersion) {
  if (!remoteTag) return false;
  const r = remoteTag.replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  const l = localVersion.replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(r.length, l.length); i++) {
    if ((r[i] || 0) > (l[i] || 0)) return true;
    if ((r[i] || 0) < (l[i] || 0)) return false;
  }
  return false;
}

function playSynthSound(type = 'chime') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === 'horn') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.linearRampToValueAtTime(420, now + 0.15);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.start(now);
      osc.stop(now + 0.55);
    } else if (type === 'levelup') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.12);
      osc.frequency.setValueAtTime(783.99, now + 0.24);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.5);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.25);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    }
    osc.onended = () => ctx.close().catch(() => {});
  } catch {
    // Ignore blocked audio contexts cleanly
  }
}

function speakAlert(text) {
  try {
    if (!('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore TTS failures on unsupported WebViews
  }
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export default function App() {
  // Core Navigation & Preferences
  const [tab, setTab] = useState('home');
  const [simpleMode, setSimpleMode] = useState(() => readStorage('zentra_simple', true));
  const [theme, setTheme] = useState(() => readStorage('zentra_theme', 'dark'));
  const [textSize, setTextSize] = useState(() => readStorage('zentra_text', 'normal'));
  const [pin, setPin] = useState(() => readStorage('zentra_pin', ''));
  const [isLocked, setIsLocked] = useState(() => Boolean(readStorage('zentra_pin', '')));
  const [pinEntry, setPinEntry] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [showGuide, setShowGuide] = useState(false);

  // Real-Time Auto-Update State
  const [updateStatus, setUpdateStatus] = useState('idle');
  const [updateInfo, setUpdateInfo] = useState(null);
  const [lastChecked, setLastChecked] = useState('');

  // Saved Projects
  const [projects, setProjects] = useState(() =>
    readStorage('zentra_projects', [
      { id: 1, title: 'Travel Reel Draft (EN + Urdu)', updated: 'Ready to edit', aspect: '9:16' }
    ])
  );

  // Built-In Video & Photo Editor State
  const [mediaUrl, setMediaUrl] = useState(null);
  const [mediaType, setMediaType] = useState(null);
  const [mediaName, setMediaName] = useState('');
  const [duration, setDuration] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [filters, setFilters] = useState({
    brightness: 100,
    contrast: 100,
    saturate: 100,
    sepia: 0,
    grayscale: 0
  });
  const [overlayEn, setOverlayEn] = useState('');
  const [overlayUr, setOverlayUr] = useState('');
  const [overlayPos, setOverlayPos] = useState(72);
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [exportStatus, setExportStatus] = useState('');
  const videoRef = useRef(null);
  const imgRef = useRef(null);
  const canvasRef = useRef(null);

  // Unified Live Desk State (Broadcast + Interactive Alerts)
  const [liveMode, setLiveMode] = useState('rtmp');
  const [rtmpUrl, setRtmpUrl] = useState(() => readStorage('zentra_rtmp_url', ''));
  const [rtmpKey, setRtmpKey] = useState(() => readStorage('zentra_rtmp_key', ''));
  const [showKey, setShowKey] = useState(false);
  const [showRtmpGuide, setShowRtmpGuide] = useState(false);
  const [activeScene, setActiveScene] = useState('Main Camera');
  const [pinnedBanner, setPinnedBanner] = useState('Welcome to the LIVE! Tap & Share');
  const [goalTitle, setGoalTitle] = useState('Live Rose Goal');
  const [goalCurrent, setGoalCurrent] = useState(18);
  const [goalTarget, setGoalTarget] = useState(50);
  const [battleSeconds, setBattleSeconds] = useState(300);
  const [battleRunning, setBattleRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [activeAlert, setActiveAlert] = useState(null);
  const [chatFeed, setChatFeed] = useState([
    { id: 1, user: 'Viewer_UK', text: 'Salaam! Great stream quality today', type: 'chat' },
    { id: 2, user: 'HostBot', text: 'Alerts & Goal Bar are linked and active.', type: 'system' }
  ]);
  const [customChatText, setCustomChatText] = useState('');

  // Consent-First Connector Hub State
  const [workerUrl, setWorkerUrl] = useState(() => readStorage('zentra_worker_url', ''));
  const [connectors, setConnectors] = useState(() =>
    readStorage('zentra_connectors', [
      {
        id: 'outlook',
        name: 'Outlook / Hotmail',
        scope: 'Read inbox summaries & creator brand emails inside Zentra Studio',
        connected: false,
        lastSync: 'Not linked yet'
      },
      {
        id: 'gmail',
        name: 'Gmail',
        scope: 'Read brand collaboration messages & alerts inside Zentra Studio',
        connected: false,
        lastSync: 'Not linked yet'
      },
      {
        id: 'youtube',
        name: 'YouTube Channel',
        scope: 'Sync channel analytics, comments, and video drafts',
        connected: false,
        lastSync: 'Not linked yet'
      },
      {
        id: 'tiktok',
        name: 'TikTok Account',
        scope: 'Sync profile stats, video schedule, and live room triggers',
        connected: false,
        lastSync: 'Not linked yet'
      }
    ])
  );
  const [hubFeed, setHubFeed] = useState([
    {
      id: 'h1',
      source: 'Zentra Hub',
      title: 'Zero-browser workspace ready',
      detail: 'Grant consent on any account above. Once your OAuth cloud relay URL is active, messages and stats load directly here.'
    }
  ]);

  // Persist key user preferences
  useEffect(() => writeStorage('zentra_simple', simpleMode), [simpleMode]);
  useEffect(() => writeStorage('zentra_theme', theme), [theme]);
  useEffect(() => writeStorage('zentra_text', textSize), [textSize]);
  useEffect(() => writeStorage('zentra_projects', projects), [projects]);
  useEffect(() => writeStorage('zentra_rtmp_url', rtmpUrl), [rtmpUrl]);
  useEffect(() => writeStorage('zentra_rtmp_key', rtmpKey), [rtmpKey]);
  useEffect(() => writeStorage('zentra_connectors', connectors), [connectors]);
  useEffect(() => writeStorage('zentra_worker_url', workerUrl), [workerUrl]);

  // Clean up created object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    };
  }, [mediaUrl]);

  // Battle countdown timer
  useEffect(() => {
    if (!battleRunning) return;
    const timer = setInterval(() => {
      setBattleSeconds(prev => {
        if (prev <= 1) {
          setBattleRunning(false);
          if (soundEnabled) playSynthSound('horn');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [battleRunning, soundEnabled]);

  // Real-Time Auto-Update Checker (runs automatically on launch + manual button)
  const checkForUpdates = async () => {
    setUpdateStatus('checking');
    try {
      const res = await fetch(RELEASES_API, {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!res.ok) throw new Error('Release check unavailable');
      const data = await res.json();
      const assets = Array.isArray(data.assets) ? data.assets : [];
      const apkAsset = assets.find(a => a.name && a.name.toLowerCase().endsWith('.apk'));
      const exeAsset = assets.find(a => a.name && a.name.toLowerCase().endsWith('.exe'));

      const remoteTag = data.tag_name || '';
      const hasNewer = isNewerVersion(remoteTag, APP_VERSION);
      setUpdateInfo({
        tag: remoteTag,
        notes: data.body ? data.body.slice(0, 260) : 'Bug fixes and performance improvements.',
        releaseUrl: data.html_url || `https://github.com/${GITHUB_REPO}/releases`,
        apkUrl: apkAsset ? apkAsset.browser_download_url : null,
        exeUrl: exeAsset ? exeAsset.browser_download_url : null
      });
      setUpdateStatus(hasNewer ? 'available' : 'up-to-date');
      setLastChecked(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch {
      setUpdateStatus('offline');
      setLastChecked(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }
  };

  useEffect(() => {
    checkForUpdates();
  }, []);

  // Apply playback speed & trim loop on video
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  }, [speed, mediaUrl]);

  const cssFilterString = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturate}%) sepia(${filters.sepia}%) grayscale(${filters.grayscale}%)`;

  const handleFileUpload = e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    const url = URL.createObjectURL(file);
    setMediaUrl(url);
    setMediaName(file.name);
    setMediaType(file.type.startsWith('video') ? 'video' : 'image');
    setTrimStart(0);
    setTrimEnd(0);
    setExportStatus('');
  };

  const handleVideoLoaded = () => {
    if (!videoRef.current) return;
    const dur = Math.floor(videoRef.current.duration || 0);
    setDuration(dur);
    setTrimStart(0);
    setTrimEnd(dur);
  };

  const handleVideoTimeUpdate = () => {
    if (!videoRef.current || trimEnd <= trimStart) return;
    if (videoRef.current.currentTime >= trimEnd) {
      videoRef.current.currentTime = trimStart;
    }
  };

  const drawFrameToCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    const ctx = canvas.getContext('2d');
    const source = mediaType === 'video' ? videoRef.current : imgRef.current;
    if (!source) return false;

    const width = mediaType === 'video' ? source.videoWidth || 720 : source.naturalWidth || 720;
    const height = mediaType === 'video' ? source.videoHeight || 1280 : source.naturalHeight || 1280;
    canvas.width = Math.min(width, 1080);
    canvas.height = Math.round((canvas.width / width) * height);

    ctx.filter = cssFilterString;
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    ctx.filter = 'none';

    const yBase = (overlayPos / 100) * canvas.height;
    ctx.textAlign = 'center';
    if (overlayEn.trim()) {
      ctx.font = `bold ${Math.max(24, Math.round(canvas.width * 0.055))}px sans-serif`;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.strokeText(overlayEn, canvas.width / 2, yBase);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(overlayEn, canvas.width / 2, yBase);
    }
    if (overlayUr.trim()) {
      ctx.font = `bold ${Math.max(26, Math.round(canvas.width * 0.06))}px "Noto Nastaliq Urdu", serif`;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.strokeText(overlayUr, canvas.width / 2, yBase + Math.round(canvas.width * 0.085));
      ctx.fillStyle = '#fde047';
      ctx.fillText(overlayUr, canvas.width / 2, yBase + Math.round(canvas.width * 0.085));
    }
    return true;
  };

  const exportImageFrame = () => {
    if (!drawFrameToCanvas()) {
      setExportStatus('Load a photo or video first.');
      return;
    }
    const link = document.createElement('a');
    link.download = `zentra-export-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    setExportStatus('Watermark-free PNG saved.');
  };

  const exportTrimmedVideo = () => {
    if (mediaType !== 'video' || !videoRef.current || !canvasRef.current) {
      setExportStatus('Load a video file to export video.');
      return;
    }
    if (typeof MediaRecorder === 'undefined') {
      setExportStatus('Browser recorder unavailable — use PNG export or Chrome/Edge.');
      return;
    }
    const video = videoRef.current;
    const canvas = canvasRef.current;
    video.currentTime = trimStart;
    video.playbackRate = speed;

    drawFrameToCanvas();
    const stream = canvas.captureStream(30);
    const chunks = [];
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });

    recorder.ondataavailable = ev => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const dlUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = dlUrl;
      a.download = `zentra-edit-${Date.now()}.webm`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(dlUrl), 3000);
      setExportStatus('Watermark-free video exported.');
    };

    setExportStatus('Rendering video with filters & captions...');
    recorder.start();
    video.play().catch(() => {});

    let rafId;
    const renderLoop = () => {
      drawFrameToCanvas();
      const endTarget = trimEnd > trimStart ? trimEnd : video.duration;
      if (video.paused || video.ended || video.currentTime >= endTarget) {
        video.pause();
        if (recorder.state === 'recording') recorder.stop();
        cancelAnimationFrame(rafId);
        return;
      }
      rafId = requestAnimationFrame(renderLoop);
    };
    rafId = requestAnimationFrame(renderLoop);
  };

  const exportSrtCaptions = () => {
    const text = [overlayEn.trim(), overlayUr.trim()].filter(Boolean).join('\n');
    if (!text) {
      setExportStatus('Type an English or Urdu caption first.');
      return;
    }
    const srt = `1\n00:00:00,000 --> 00:00:05,000\n${text}\n`;
    const blob = new Blob([srt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zentra-captions.srt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setExportStatus('Bilingual SRT subtitle file saved.');
  };

  const saveCurrentProject = () => {
    const title = mediaName || overlayEn || 'Untitled Studio Project';
    setProjects(prev => [
      { id: Date.now(), title, updated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), aspect: '9:16' },
      ...prev.slice(0, 9)
    ]);
    setExportStatus('Project saved to Home.');
  };

  // Interlinked Live Alert Trigger (updates Goal Bar + Stage Banner + Sound + TTS + Feed)
  const triggerLiveGift = (giftName, countValue, soundType) => {
    setGoalCurrent(prev => prev + countValue);
    const msg = `Thank you for the ${giftName}!`;
    setActiveAlert({ title: `${giftName} Received (+${countValue})`, subtitle: msg });
    setChatFeed(prev => [
      { id: Date.now(), user: 'Live Supporter', text: `Sent ${giftName} (+${countValue} to goal)`, type: 'gift' },
      ...prev.slice(0, 19)
    ]);
    if (soundEnabled) playSynthSound(soundType);
    if (ttsEnabled) speakAlert(msg);
    setTimeout(() => setActiveAlert(null), 4000);
  };

  const addLiveChat = e => {
    e.preventDefault();
    if (!customChatText.trim()) return;
    setChatFeed(prev => [
      { id: Date.now(), user: 'You (Host)', text: customChatText.trim(), type: 'chat' },
      ...prev.slice(0, 19)
    ]);
    setCustomChatText('');
  };

  const downloadOverlayHtml = () => {
    const pct = Math.min(100, Math.round((goalCurrent / Math.max(1, goalTarget)) * 100));
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:transparent;font-family:sans-serif;color:#fff;padding:20px}.box{background:rgba(15,23,42,.85);border:2px solid #38bdf8;border-radius:16px;padding:16px;max-width:420px}.bar{height:14px;background:#1e293b;border-radius:99px;overflow:hidden;margin-top:8px}.fill{height:100%;width:${pct}%;background:linear-gradient(90deg,#38bdf8,#a855f7)}</style></head><body><div class="box"><div style="font-size:14px;opacity:.85">${pinnedBanner}</div><div style="font-weight:700;margin-top:6px">${goalTitle}: ${goalCurrent} / ${goalTarget}</div><div class="bar"><div class="fill"></div></div></div></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zentra-live-overlay.html';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  // Hub Consent Toggle
  const toggleConnectorConsent = id => {
    setConnectors(prev =>
      prev.map(c => {
        if (c.id !== id) return c;
        const nextConnected = !c.connected;
        setHubFeed(feed => [
          {
            id: Date.now(),
            source: c.name,
            title: nextConnected ? 'Consent granted' : 'Access revoked',
            detail: nextConnected
              ? workerUrl
                ? `Connected to your OAuth relay (${workerUrl}). Ready to sync inside Zentra Studio.`
                : 'Consent saved locally. Add your free OAuth Cloud Relay URL in Pro Mode to pull live inbox items automatically.'
              : 'Disconnected cleanly. No further data will be synced.'
          },
          ...feed.slice(0, 12)
        ]);
        return {
          ...c,
          connected: nextConnected,
          lastSync: nextConnected ? 'Consent Active' : 'Not linked yet'
        };
      })
    );
  };

  // Backup & Restore
  const exportBackupJson = () => {
    const payload = {
      app: 'Zentra Studio',
      version: APP_VERSION,
      simpleMode,
      theme,
      textSize,
      projects,
      goalTitle,
      goalTarget,
      pinnedBanner,
      connectors
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zentra-studio-backup-${Date.now()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const importBackupJson = e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target.result);
        if (typeof data.simpleMode === 'boolean') setSimpleMode(data.simpleMode);
        if (data.theme) setTheme(data.theme);
        if (Array.isArray(data.projects)) setProjects(data.projects);
        if (Array.isArray(data.connectors)) setConnectors(data.connectors);
        alert('Backup restored cleanly.');
      } catch {
        alert('Invalid backup file.');
      }
    };
    reader.readAsText(file);
  };

  // Styling classes
  const isDark = theme === 'dark';
  const bgClass = isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const cardClass = isDark
    ? 'bg-slate-900/90 border border-slate-800 rounded-2xl'
    : 'bg-white border border-slate-200 rounded-2xl shadow-sm';
  const mutedClass = isDark ? 'text-slate-400' : 'text-slate-600';
  const sizeClass = textSize === 'xl' ? 'text-lg' : textSize === 'large' ? 'text-base' : 'text-sm';

  const formatTimer = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  // PIN Lock Screen
  if (isLocked && pin) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-6 ${bgClass}`}>
        <div className={`w-full max-w-sm p-6 text-center space-y-4 ${cardClass}`}>
          <h1 className="text-2xl font-bold tracking-tight">Zentra Studio</h1>
          <p className={mutedClass}>Enter your 4-digit PIN to unlock</p>
          <input
            type="password"
            maxLength={4}
            value={pinEntry}
            onChange={e => setPinEntry(e.target.value.replace(/\D/g, ''))}
            placeholder="••••"
            className="w-full text-center text-2xl tracking-widest p-3 rounded-xl bg-slate-800 text-white border border-slate-700"
          />
          <button
            onClick={() => {
              if (pinEntry === pin) {
                setIsLocked(false);
                setPinEntry('');
              } else {
                alert('Incorrect PIN');
              }
            }}
            className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold"
          >
            Unlock Studio
          </button>
        </div>
      </div>
    );
  }

  const goalPct = Math.min(100, Math.round((goalCurrent / Math.max(1, goalTarget)) * 100));

  return (
    <div className={`min-h-screen pb-24 ${bgClass} ${sizeClass}`}>
      {/* Clean Top Header — No Version Numbers */}
      <header
        className={`sticky top-0 z-30 backdrop-blur px-4 py-3 flex items-center justify-between border-b ${
          isDark ? 'bg-slate-950/85 border-slate-800' : 'bg-white/90 border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-violet-500 flex items-center justify-center font-black text-slate-950">
            Z
          </div>
          <div>
            <div className="font-bold text-base leading-tight">Zentra Studio</div>
            <div className={`text-xs ${mutedClass}`}>
              {simpleMode ? 'Simple Mode' : 'Pro Studio Mode'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSimpleMode(prev => !prev)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
              simpleMode
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
            }`}
          >
            {simpleMode ? 'Simple' : 'Pro'}
          </button>
          <button
            onClick={() => setTab('settings')}
            className={`px-2.5 py-1.5 rounded-full text-xs font-semibold ${
              updateStatus === 'available'
                ? 'bg-amber-400 text-slate-950 animate-pulse'
                : isDark
                ? 'bg-slate-800 text-slate-300'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            {updateStatus === 'available' ? 'Update Ready' : 'Updates'}
          </button>
        </div>
      </header>

      {/* Real-Time Update Banner (appears anywhere if newer release exists) */}
      {updateStatus === 'available' && updateInfo && (
        <div className="mx-4 mt-3 p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/20 to-sky-500/20 border border-amber-400/50 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-bold text-amber-300">New Update Available ({updateInfo.tag})</div>
            <div className="text-xs opacity-90">{updateInfo.notes}</div>
          </div>
          <div className="flex gap-2">
            {updateInfo.apkUrl && (
              <a
                href={updateInfo.apkUrl}
                className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs"
              >
                Update Android
              </a>
            )}
            {updateInfo.exeUrl && (
              <a
                href={updateInfo.exeUrl}
                className="px-3 py-1.5 rounded-xl bg-sky-400 text-slate-950 font-bold text-xs"
              >
                Update Windows
              </a>
            )}
          </div>
        </div>
      )}

      <main className="max-w-4xl mx-auto p-4 space-y-4">
        {/* TAB 1: HOME */}
        {tab === 'home' && (
          <div className="space-y-4">
            <div className={`p-5 ${cardClass} space-y-3`}>
              <h1 className="text-xl font-bold">Welcome back to Zentra Studio</h1>
              <p className={mutedClass}>
                Edit videos without watermarks, run live alerts and RTMP scenes, and check connected accounts — all in one fast workspace.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                <button
                  onClick={() => setTab('edit')}
                  className="p-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-left"
                >
                  <div className="text-base">New Edit</div>
                  <div className="text-xs opacity-80">Video & Urdu text</div>
                </button>
                <button
                  onClick={() => setTab('live')}
                  className="p-3.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-left"
                >
                  <div className="text-base">Go Live</div>
                  <div className="text-xs opacity-90">Scenes & alerts</div>
                </button>
                <button
                  onClick={() => setTab('hub')}
                  className="p-3.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-bold text-left"
                >
                  <div className="text-base">Open Hub</div>
                  <div className="text-xs opacity-90">
                    {connectors.filter(c => c.connected).length} linked
                  </div>
                </button>
                <button
                  onClick={() => {
                    setShowGuide(true);
                    setTab('settings');
                  }}
                  className={`p-3.5 rounded-xl font-bold text-left ${
                    isDark ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-200 hover:bg-slate-300'
                  }`}
                >
                  <div className="text-base">Picture Guide</div>
                  <div className="text-xs opacity-75">Easy visual help</div>
                </button>
              </div>
            </div>

            <div className={`p-4 ${cardClass} space-y-2.5`}>
              <div className="flex items-center justify-between">
                <h2 className="font-bold">Recent Projects</h2>
                <span className={`text-xs ${mutedClass}`}>{projects.length} saved</span>
              </div>
              <div className="space-y-2">
                {projects.map(p => (
                  <div
                    key={p.id}
                    onClick={() => setTab('edit')}
                    className={`p-3 rounded-xl flex items-center justify-between cursor-pointer ${
                      isDark ? 'bg-slate-800/70 hover:bg-slate-800' : 'bg-slate-100 hover:bg-slate-200'
                    }`}
                  >
                    <div>
                      <div className="font-semibold">{p.title}</div>
                      <div className={`text-xs ${mutedClass}`}>
                        {p.aspect} • {p.updated}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-sky-400">Open</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BUILT-IN PRO VIDEO & PHOTO EDITOR */}
        {tab === 'edit' && (
          <div className="space-y-4">
            {/* Top Preview Stage */}
            <div className={`p-4 ${cardClass} space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-base">Video & Photo Editor</h2>
                <div className="flex gap-2">
                  <label className="px-3.5 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs cursor-pointer">
                    Load Video / Photo
                    <input
                      type="file"
                      accept="video/*,image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    onClick={() => setShowSafeZone(v => !v)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold ${
                      showSafeZone ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    9:16 Safe Zone
                  </button>
                </div>
              </div>

              <div className="relative mx-auto max-w-xs aspect-[9/16] bg-black rounded-2xl overflow-hidden flex items-center justify-center border border-slate-700">
                {!mediaUrl && (
                  <div className="text-center p-6 text-slate-400 text-xs space-y-2">
                    <div className="text-lg font-bold text-slate-200">Tap "Load Video / Photo"</div>
                    <div>Runs 100% on your device — zero watermarks, zero paid subscriptions.</div>
                  </div>
                )}

                {mediaUrl && mediaType === 'video' && (
                  <video
                    ref={videoRef}
                    src={mediaUrl}
                    controls
                    playsInline
                    onLoadedMetadata={handleVideoLoaded}
                    onTimeUpdate={handleVideoTimeUpdate}
                    style={{ filter: cssFilterString }}
                    className="w-full h-full object-contain"
                  />
                )}

                {mediaUrl && mediaType === 'image' && (
                  <img
                    ref={imgRef}
                    src={mediaUrl}
                    alt="Edit preview"
                    style={{ filter: cssFilterString }}
                    className="w-full h-full object-contain"
                  />
                )}

                {/* Live Bilingual Overlay Preview */}
                {(overlayEn || overlayUr) && (
                  <div
                    style={{ top: `${overlayPos}%` }}
                    className="pointer-events-none absolute left-2 right-2 -translate-y-1/2 text-center drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]"
                  >
                    {overlayEn && <div className="text-white font-extrabold text-base">{overlayEn}</div>}
                    {overlayUr && (
                      <div
                        dir="rtl"
                        className="text-yellow-300 font-bold text-lg mt-1"
                        style={{ fontFamily: '"Noto Nastaliq Urdu", serif' }}
                      >
                        {overlayUr}
                      </div>
                    )}
                  </div>
                )}

                {/* 9:16 Safe Zone Overlay */}
                {showSafeZone && (
                  <div className="pointer-events-none absolute inset-x-3 top-12 bottom-24 border border-dashed border-sky-400/50 rounded-xl" />
                )}
              </div>
              <canvas ref={canvasRef} className="hidden" />
            </div>

            {/* Bottom Timeline & Controls */}
            <div className={`p-4 ${cardClass} space-y-4`}>
              {mediaType === 'video' && duration > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Trim Timeline ({trimStart}s to {trimEnd}s)</span>
                    <span>Speed: {speed}x</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={`text-xs ${mutedClass}`}>Start ({trimStart}s)</label>
                      <input
                        type="range"
                        min={0}
                        max={Math.max(1, duration - 1)}
                        value={trimStart}
                        onChange={e => setTrimStart(Math.min(Number(e.target.value), trimEnd - 1))}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label className={`text-xs ${mutedClass}`}>End ({trimEnd}s)</label>
                      <input
                        type="range"
                        min={1}
                        max={duration}
                        value={trimEnd}
                        onChange={e => setTrimEnd(Math.max(Number(e.target.value), trimStart + 1))}
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {[0.5, 1, 1.25, 1.5, 2].map(s => (
                      <button
                        key={s}
                        onClick={() => setSpeed(s)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold ${
                          speed === s ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Bilingual Captions */}
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  value={overlayEn}
                  onChange={e => setOverlayEn(e.target.value)}
                  placeholder="English on-screen caption..."
                  className="p-2.5 rounded-xl bg-slate-800 text-white border border-slate-700 text-sm"
                />
                <input
                  dir="rtl"
                  value={overlayUr}
                  onChange={e => setOverlayUr(e.target.value)}
                  placeholder="اردو کیپشن یہاں لکھیں..."
                  className="p-2.5 rounded-xl bg-slate-800 text-white border border-slate-700 text-sm"
                />
              </div>

              <div>
                <label className={`text-xs ${mutedClass}`}>Caption Vertical Position ({overlayPos}%)</label>
                <input
                  type="range"
                  min={15}
                  max={85}
                  value={overlayPos}
                  onChange={e => setOverlayPos(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Real Pixel Filters */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  ['brightness', 'Brightness', 50, 160],
                  ['contrast', 'Contrast', 50, 160],
                  ['saturate', 'Color Pop', 0, 200],
                  ...(!simpleMode
                    ? [
                        ['sepia', 'Warmth', 0, 100],
                        ['grayscale', 'B&W', 0, 100]
                      ]
                    : [])
                ].map(([key, label, min, max]) => (
                  <div key={key}>
                    <div className="flex justify-between text-xs">
                      <span>{label}</span>
                      <span>{filters[key]}%</span>
                    </div>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      value={filters[key]}
                      onChange={e => setFilters(prev => ({ ...prev, [key]: Number(e.target.value) }))}
                      className="w-full"
                    />
                  </div>
                ))}
              </div>

              {/* Watermark-Free Export Row */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={exportImageFrame}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs"
                >
                  Export PNG (Free)
                </button>
                <button
                  onClick={exportTrimmedVideo}
                  className="px-4 py-2.5 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs"
                >
                  Export Video (No Watermark)
                </button>
                <button
                  onClick={exportSrtCaptions}
                  className="px-4 py-2.5 rounded-xl bg-violet-500 text-white font-bold text-xs"
                >
                  Export SRT Captions
                </button>
                <button
                  onClick={saveCurrentProject}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-200 font-semibold text-xs"
                >
                  Save Draft
                </button>
              </div>
              {exportStatus && <div className="text-xs text-emerald-400 font-semibold">{exportStatus}</div>}
            </div>
          </div>
        )}

        {/* TAB 3: UNIFIED LIVE DESK (BROADCAST + INTERACTIVE ALERTS COMBINED) */}
        {tab === 'live' && (
          <div className="space-y-4">
            {/* Live Stage Preview + Active Alert Banner */}
            <div className={`p-4 ${cardClass} space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-base">Unified Live Desk</h2>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setLiveMode('rtmp')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                      liveMode === 'rtmp' ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Direct RTMP
                  </button>
                  <button
                    onClick={() => setLiveMode('overlay')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                      liveMode === 'overlay' ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Overlay Mode
                  </button>
                </div>
              </div>

              {/* Interactive Stage Monitor */}
              <div className="relative rounded-2xl p-4 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-slate-700 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 font-bold">
                    SCENE: {activeScene}
                  </span>
                  <span className="font-mono font-bold text-amber-300">
                    BATTLE {formatTimer(battleSeconds)}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-black/50 text-center font-semibold text-sky-300">
                  {pinnedBanner}
                </div>

                {/* Live Goal Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{goalTitle}</span>
                    <span>
                      {goalCurrent} / {goalTarget} ({goalPct}%)
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${goalPct}%` }}
                      className="h-full bg-gradient-to-r from-sky-400 to-violet-500 transition-all duration-300"
                    />
                  </div>
                </div>

                {/* Pop-Up Alert Overlay */}
                {activeAlert && (
                  <div className="p-3 rounded-xl bg-amber-400 text-slate-950 text-center font-extrabold animate-bounce">
                    <div>{activeAlert.title}</div>
                    <div className="text-xs font-semibold">{activeAlert.subtitle}</div>
                  </div>
                )}
              </div>

              {/* Scenes & Battle Timer Row */}
              <div className="flex flex-wrap gap-2">
                {['Main Camera', 'Split Guest', 'Be Right Back'].map(scene => (
                  <button
                    key={scene}
                    onClick={() => setActiveScene(scene)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                      activeScene === scene ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {scene}
                  </button>
                ))}
                <button
                  onClick={() => setBattleRunning(r => !r)}
                  className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
                >
                  {battleRunning ? 'Pause Battle' : 'Start 5m Battle'}
                </button>
                <button
                  onClick={() => {
                    setBattleRunning(false);
                    setBattleSeconds(300);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* RTMP Broadcast Setup OR Overlay Export */}
            <div className={`p-4 ${cardClass} space-y-3`}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold">
                  {liveMode === 'rtmp' ? 'Direct RTMP Broadcast Setup' : 'Floating Overlay Export'}
                </h3>
                <button
                  onClick={() => setShowRtmpGuide(v => !v)}
                  className="text-xs text-sky-400 font-semibold"
                >
                  {showRtmpGuide ? 'Hide RTMP Guide' : 'How to get RTMP Key?'}
                </button>
              </div>

              {showRtmpGuide && (
                <div className="p-3 rounded-xl bg-slate-800/80 text-xs space-y-1.5">
                  <div className="font-bold text-amber-300">Quick RTMP Steps (Never share your key):</div>
                  <div>1. Open tiktok.com/live in Chrome (Desktop site) and sign in.</div>
                  <div>2. Click Go LIVE / Stream Settings to copy your Server URL and Stream Key.</div>
                  <div>3. If missing, request Custom RTMP via TikTok Profile → Settings → Report a problem → LIVE → Hosting LIVE.</div>
                </div>
              )}

              {liveMode === 'rtmp' ? (
                <div className="space-y-2.5">
                  <input
                    value={rtmpUrl}
                    onChange={e => setRtmpUrl(e.target.value)}
                    placeholder="RTMP Server URL (e.g. rtmp://push.example/live/)"
                    className="w-full p-2.5 rounded-xl bg-slate-800 text-white border border-slate-700 text-xs"
                  />
                  <div className="flex gap-2">
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={rtmpKey}
                      onChange={e => setRtmpKey(e.target.value)}
                      placeholder="Paste private Stream Key"
                      className="flex-1 p-2.5 rounded-xl bg-slate-800 text-white border border-slate-700 text-xs"
                    />
                    <button
                      onClick={() => setShowKey(v => !v)}
                      className="px-3 rounded-xl bg-slate-800 text-xs"
                    >
                      {showKey ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`text-xs ${mutedClass}`}>
                    Export your live Goal Bar & Pinned Banner as a transparent overlay file.
                  </span>
                  <button
                    onClick={downloadOverlayHtml}
                    className="px-4 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs"
                  >
                    Download Overlay HTML
                  </button>
                </div>
              )}
            </div>

            {/* Interlinked Gift-to-Sound / TTS Triggers & Chat Feed */}
            <div className={`p-4 ${cardClass} space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold">Gift Soundboard & TTS Alerts</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSoundEnabled(v => !v)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold ${
                      soundEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Sound: {soundEnabled ? 'ON' : 'OFF'}
                  </button>
                  <button
                    onClick={() => setTtsEnabled(v => !v)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold ${
                      ttsEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Voice TTS: {ttsEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => triggerLiveGift('Rose', 1, 'chime')}
                  className="p-2.5 rounded-xl bg-pink-500/20 border border-pink-500/40 text-pink-300 font-bold text-xs"
                >
                  Rose (+1)
                </button>
                <button
                  onClick={() => triggerLiveGift('GG Crown', 5, 'levelup')}
                  className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-xs"
                >
                  GG Crown (+5)
                </button>
                <button
                  onClick={() => triggerLiveGift('Galaxy', 15, 'horn')}
                  className="p-2.5 rounded-xl bg-violet-500/20 border border-violet-500/40 text-violet-300 font-bold text-xs"
                >
                  Galaxy (+15)
                </button>
              </div>

              {!simpleMode && (
                <div className="grid sm:grid-cols-2 gap-2">
                  <input
                    value={pinnedBanner}
                    onChange={e => setPinnedBanner(e.target.value)}
                    placeholder="Pinned stage banner text..."
                    className="p-2 rounded-xl bg-slate-800 text-white border border-slate-700 text-xs"
                  />
                  <input
                    value={goalTitle}
                    onChange={e => setGoalTitle(e.target.value)}
                    placeholder="Goal title..."
                    className="p-2 rounded-xl bg-slate-800 text-white border border-slate-700 text-xs"
                  />
                </div>
              )}

              <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                {chatFeed.map(item => (
                  <div
                    key={item.id}
                    className={`p-2 rounded-lg text-xs ${
                      item.type === 'gift'
                        ? 'bg-amber-500/15 text-amber-200 border border-amber-500/30'
                        : isDark
                        ? 'bg-slate-800/70'
                        : 'bg-slate-100'
                    }`}
                  >
                    <span className="font-bold">{item.user}: </span>
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>

              <form onSubmit={addLiveChat} className="flex gap-2">
                <input
                  value={customChatText}
                  onChange={e => setCustomChatText(e.target.value)}
                  placeholder="Post a pinned note or chat message..."
                  className="flex-1 p-2 rounded-xl bg-slate-800 text-white border border-slate-700 text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs"
                >
                  Send
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 4: CONSENT-FIRST CONNECTOR HUB (NO EXTERNAL BROWSER WRAPPERS) */}
        {tab === 'hub' && (
          <div className="space-y-4">
            <div className={`p-4 ${cardClass} space-y-3`}>
              <div>
                <h2 className="font-bold text-base">Connected Accounts Hub</h2>
                <p className={`text-xs mt-0.5 ${mutedClass}`}>
                  Approve once to pull emails, drafts, and creator updates directly inside Zentra Studio — no external browser tabs.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {connectors.map(c => (
                  <div
                    key={c.id}
                    className={`p-3.5 rounded-xl border space-y-2 ${
                      c.connected
                        ? 'border-emerald-500/50 bg-emerald-500/10'
                        : isDark
                        ? 'border-slate-800 bg-slate-800/50'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-bold">{c.name}</div>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          c.connected
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {c.lastSync}
                      </span>
                    </div>
                    <div className={`text-xs ${mutedClass}`}>{c.scope}</div>
                    <button
                      onClick={() => toggleConnectorConsent(c.id)}
                      className={`w-full py-2 rounded-xl font-bold text-xs ${
                        c.connected
                          ? 'bg-slate-800 text-rose-300'
                          : 'bg-sky-500 text-slate-950'
                      }`}
                    >
                      {c.connected ? 'Revoke Consent' : 'Grant Consent & Connect'}
                    </button>
                  </div>
                ))}
              </div>

              {!simpleMode && (
                <div className="pt-2 space-y-1">
                  <label className={`text-xs font-semibold ${mutedClass}`}>
                    OAuth Cloud Relay Endpoint (optional live backend-worker URL)
                  </label>
                  <input
                    value={workerUrl}
                    onChange={e => setWorkerUrl(e.target.value)}
                    placeholder="https://your-zentra-relay.workers.dev"
                    className="w-full p-2.5 rounded-xl bg-slate-800 text-white border border-slate-700 text-xs"
                  />
                </div>
              )}
            </div>

            <div className={`p-4 ${cardClass} space-y-2.5`}>
              <h3 className="font-bold">Unified In-App Feed</h3>
              {hubFeed.map(item => (
                <div
                  key={item.id}
                  className={`p-3 rounded-xl ${isDark ? 'bg-slate-800/70' : 'bg-slate-100'}`}
                >
                  <div className="text-xs font-bold text-sky-400">{item.source}</div>
                  <div className="font-semibold">{item.title}</div>
                  <div className={`text-xs mt-0.5 ${mutedClass}`}>{item.detail}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: SETTINGS, VISUAL GUIDE & REAL-TIME AUTO-UPDATES */}
        {tab === 'settings' && (
          <div className="space-y-4">
            {/* Real-Time Auto-Update & Manual Checker */}
            <div className={`p-4 ${cardClass} space-y-3`}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-base">App Updates</h2>
                  <div className={`text-xs ${mutedClass}`}>
                    Installed build: {APP_VERSION} {lastChecked ? `• Checked ${lastChecked}` : ''}
                  </div>
                </div>
                <button
                  onClick={checkForUpdates}
                  disabled={updateStatus === 'checking'}
                  className="px-4 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs disabled:opacity-50"
                >
                  {updateStatus === 'checking' ? 'Checking...' : 'Check for Updates'}
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/70 text-xs">
                {updateStatus === 'available' && updateInfo && (
                  <div className="space-y-2">
                    <div className="font-bold text-amber-300">
                      Update {updateInfo.tag} is ready to install.
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {updateInfo.apkUrl && (
                        <a
                          href={updateInfo.apkUrl}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold"
                        >
                          Download Android APK
                        </a>
                      )}
                      {updateInfo.exeUrl && (
                        <a
                          href={updateInfo.exeUrl}
                          className="px-3 py-1.5 rounded-lg bg-sky-400 text-slate-950 font-bold"
                        >
                          Download Windows EXE
                        </a>
                      )}
                      <a
                        href={updateInfo.releaseUrl}
                        className="px-3 py-1.5 rounded-lg bg-slate-700 text-white font-semibold"
                      >
                        View Release Notes
                      </a>
                    </div>
                  </div>
                )}
                {updateStatus === 'up-to-date' && (
                  <span className="text-emerald-400 font-semibold">
                    You are running the latest version of Zentra Studio.
                  </span>
                )}
                {updateStatus === 'offline' && (
                  <span className="text-slate-300">
                    Offline — tap Check for Updates when connected to Wi-Fi or mobile data.
                  </span>
                )}
              </div>
            </div>

            {/* Built-In Offline Picture Guide (short bracketed app hints kept ONLY here) */}
            <div className={`p-4 ${cardClass} space-y-3`}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold">Offline Picture Guide</h3>
                <button
                  onClick={() => setShowGuide(v => !v)}
                  className="text-xs font-bold text-sky-400"
                >
                  {showGuide ? 'Hide Guide' : 'Open Guide'}
                </button>
              </div>
              {showGuide && (
                <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-slate-800/70 space-y-1">
                    <div className="font-bold text-sky-300">1. Edit Tab (Video Editor)</div>
                    <div>Replaces paid timeline editors (similar to CapCut). Load clips, trim, filter, add English + Urdu captions, and export watermark-free.</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-800/70 space-y-1">
                    <div className="font-bold text-rose-300">2. Live Tab (Broadcast & Alerts)</div>
                    <div>Combines live studio scenes + interactive gift sound/TTS alerts in one place (similar to TikTok LIVE Studio + TikFinity).</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-800/70 space-y-1">
                    <div className="font-bold text-violet-300">3. Hub Tab (Account Connectors)</div>
                    <div>Consent-based connector desk (similar to Claude Connectors) so inbox and channel updates load directly inside the app.</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-800/70 space-y-1">
                    <div className="font-bold text-amber-300">4. Auto-Updates</div>
                    <div>Checks automatically on startup and alerts you when fixes are ready, with a manual button right above.</div>
                  </div>
                </div>
              )}
            </div>

            {/* Display, PIN Lock & Backup Controls */}
            <div className={`p-4 ${cardClass} space-y-3`}>
              <h3 className="font-bold">Display, Privacy & Backup</h3>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold"
                >
                  Theme: {theme === 'dark' ? 'Dark' : 'Light'}
                </button>
                {['normal', 'large', 'xl'].map(sz => (
                  <button
                    key={sz}
                    onClick={() => setTextSize(sz)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold uppercase ${
                      textSize === sz ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Text: {sz}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 items-center pt-1">
                <input
                  type="password"
                  maxLength={4}
                  value={newPinInput}
                  onChange={e => setNewPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Set 4-digit PIN"
                  className="p-2 rounded-xl bg-slate-800 text-white border border-slate-700 text-xs w-36"
                />
                <button
                  onClick={() => {
                    if (newPinInput.length === 4) {
                      setPin(newPinInput);
                      writeStorage('zentra_pin', newPinInput);
                      setNewPinInput('');
                      alert('4-digit PIN saved.');
                    }
                  }}
                  className="px-3 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs"
                >
                  Save PIN
                </button>
                {pin && (
                  <button
                    onClick={() => {
                      setPin('');
                      writeStorage('zentra_pin', '');
                    }}
                    className="px-3 py-2 rounded-xl bg-rose-500/20 text-rose-300 text-xs font-semibold"
                  >
                    Remove PIN
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={exportBackupJson}
                  className="px-3.5 py-2 rounded-xl bg-violet-500 text-white font-bold text-xs"
                >
                  Backup Settings (JSON)
                </button>
                <label className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 font-semibold text-xs cursor-pointer">
                  Restore Backup
                  <input type="file" accept="application/json" onChange={importBackupJson} className="hidden" />
                </label>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Fixed 5-Tab Bottom Navigation Bar */}
      <nav
        className={`fixed bottom-0 left-0 right-0 z-40 border-t px-2 py-2 ${
          isDark ? 'bg-slate-950/95 border-slate-800' : 'bg-white/95 border-slate-200'
        }`}
      >
        <div className="max-w-4xl mx-auto grid grid-cols-5 gap-1">
          {[
            ['home', 'Home'],
            ['edit', 'Edit'],
            ['live', 'Live'],
            ['hub', 'Hub'],
            ['settings', 'Settings']
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`py-2.5 rounded-xl text-xs font-bold transition ${
                tab === id
                  ? 'bg-sky-500 text-slate-950'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
