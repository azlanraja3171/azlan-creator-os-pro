import React, { useState, useEffect, useRef } from 'react';
import {
  Home, Film, Radio, Plug, Settings, Sparkles, Download, Upload,
  Mic, MicOff, Volume2, VolumeX, Shield, CheckCircle2, AlertTriangle,
  RefreshCw, BookOpen, Lock, Eye, EyeOff, Copy, Check, Languages,
  Trash2, Sun, Moon, RotateCcw, Play, Pause, Plus, ChevronDown, ChevronUp
} from 'lucide-react';

const APP_VERSION = '4.0.0';
const GITHUB_REPO = 'azlanraja3171/azlan-creator-os-pro';
const RELEASES_API = ['https:/', 'api.github.com', 'repos', GITHUB_REPO, 'releases', 'latest'].join('/');
const RELEASES_PAGE = ['https:/', 'github.com', GITHUB_REPO, 'releases'].join('/');

const LOOK_PRESETS = [
  { id: 'orig', name: 'Original', f: { brightness: 100, contrast: 100, saturate: 100, sepia: 0, grayscale: 0, vignette: 0 } },
  { id: 'food', name: 'Vivid Food', f: { brightness: 106, contrast: 112, saturate: 132, sepia: 8, grayscale: 0, vignette: 18 } },
  { id: 'gold', name: 'Golden Travel', f: { brightness: 105, contrast: 108, saturate: 122, sepia: 20, grayscale: 0, vignette: 24 } },
  { id: 'cine', name: 'Cinema Dark', f: { brightness: 94, contrast: 124, saturate: 92, sepia: 10, grayscale: 0, vignette: 45 } },
  { id: 'bw', name: 'Crisp B&W', f: { brightness: 104, contrast: 122, saturate: 0, sepia: 0, grayscale: 100, vignette: 30 } }
];

const URDU_PHRASES = [
  { en: 'Wait until the end!', ur: 'آخر تک ضرور دیکھیں!' },
  { en: 'Honest UK review', ur: 'ایماندارانہ ریویو' },
  { en: 'Hidden gem worth the drive', ur: 'یہ جگہ دیکھنے کے قابل ہے' },
  { en: 'Fresh off the grill', ur: 'تازہ اور مزیدار ذائقہ' },
  { en: 'Welcome to the LIVE!', ur: 'لائیو میں خوش آمدید!' },
  { en: 'Thank you for the support!', ur: 'آپ کی محبت کا شکریہ!' },
  { en: 'Save this for your next trip', ur: 'اگلے سفر کے لیے محفوظ کر لیں' },
  { en: 'Tap & Share with family', ur: 'فیملی اور دوستوں کے ساتھ شیئر کریں' }
];

const DEFAULT_GIFTS = [
  { id: 'rose', name: 'Rose', value: 1, sound: 'chime', color: 'bg-pink-500/20 border-pink-500/40 text-pink-300' },
  { id: 'heart', name: 'Heart Me', value: 3, sound: 'chime', color: 'bg-rose-500/20 border-rose-500/40 text-rose-300' },
  { id: 'crown', name: 'GG Crown', value: 5, sound: 'levelup', color: 'bg-amber-500/20 border-amber-500/40 text-amber-300' },
  { id: 'lion', name: 'Lion', value: 25, sound: 'horn', color: 'bg-orange-500/20 border-orange-500/40 text-orange-300' },
  { id: 'galaxy', name: 'Galaxy', value: 50, sound: 'levelup', color: 'bg-violet-500/20 border-violet-500/40 text-violet-300' }
];

const DEFAULT_WHEEL = [
  'Urdu Shoutout',
  'Follow Back',
  'Next Spot Vote',
  'Pin Comment',
  '5 Min Bonus',
  'Q&A Pick'
];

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
      osc.frequency.linearRampToValueAtTime(440, now + 0.16);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.start(now);
      osc.stop(now + 0.55);
    } else if (type === 'levelup') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.11);
      osc.frequency.setValueAtTime(783.99, now + 0.22);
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
    // Ignore TTS errors on unsupported WebViews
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

function generateCreatorPack(topicInput, niche) {
  const clean = (topicInput || 'UK Hidden Food Gem').trim();
  const slug = clean.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const nicheMeta = {
    food: { ur: 'یہ ذائقہ آپ نے پہلے کبھی نہیں چکھا ہوگا', tags: ['#UKFoodReview', '#HalalFoodUK', '#FoodieUK', '#DesiFood', `#${slug || 'FoodSpot'}`] },
    travel: { ur: 'یہ خوبصورت جگہ سفر کے قابل ہے', tags: ['#UKTravel', '#RoadTripUK', '#HiddenGemsUK', '#FamilyTrip', `#${slug || 'TravelUK'}`] },
    lifestyle: { ur: 'روزمرہ کی اصل کہانی یہاں دیکھیں', tags: ['#UKLifestyle', '#DailyVlogUK', '#RealReview', '#CreatorUK', `#${slug || 'Lifestyle'}`] },
    product: { ur: 'پیسے خرچ کرنے سے پہلے سچ جان لیں', tags: ['#TechReviewUK', '#HonestReview', '#WorthIt', '#UKFinds', `#${slug || 'Review'}`] }
  };
  const m = nicheMeta[niche] || nicheMeta.food;
  return {
    hooks: [
      { score: 96, text: `Stop scrolling — is ${clean} actually worth your money?` },
      { score: 94, text: `Everyone talks about ${clean}, so I tested it properly.` },
      { score: 92, text: `3 things nobody tells you before visiting ${clean}.` },
      { score: 90, text: `Honest 10-second verdict on ${clean} — watch till the end.` },
      { score: 88, text: `Would you drive out for ${clean}? Here is the real truth.` }
    ],
    enOverlay: `${clean} — Honest Verdict`,
    urOverlay: m.ur,
    caption: `Honest look at ${clean}. Full real experience with zero fluff — save this before you go and tell me your rating out of 10 below!`,
    hashtags: m.tags.slice(0, 5),
    script: [
      `Line 1 (0–2s Hook): Everyone keeps asking about ${clean} — here is the honest truth.`,
      `Line 2 (2–7s Proof): Look closely at the quality, service, and real value you actually get.`,
      `Line 3 (7–10s Loop): Save this for later and comment if you would try ${clean} next.`
    ]
  };
}

function runUkAdComplianceScan(text) {
  const t = (text || '').toLowerCase();
  const flags = [];
  if (/(gift|gifted|free meal|freebie|pr invite|invited|complimentary|sample)/.test(t)) {
    flags.push({ level: 'warn', text: 'Gifted / PR item detected: UK ASA & CMA rules require clear upfront "#Ad" (not hidden at the end) if there is any agreement or editorial control, or clear "Gifted" disclosure.' });
  }
  if (/(paid|sponsor|collab|partner|brand deal|commission|affiliate|discount code|use code)/.test(t)) {
    flags.push({ level: 'danger', text: 'Commercial / Affiliate link detected: Place "#Ad" at the very start of your caption and toggle Paid Partnership / Branded Content before posting.' });
  }
  if (/(shisha|hookah|vape|e-cig|tobacco|cigarette|nicotine)/.test(t)) {
    flags.push({ level: 'danger', text: 'Restricted UK product (Shisha / Vape / Tobacco): Paid promotion of tobacco/nicotine products is strictly restricted on UK social platforms and under ASA rules.' });
  }
  if (!flags.length) {
    flags.push({ level: 'ok', text: 'No obvious paid/gifted/restricted ad triggers detected. If you paid 100% yourself with no brand link, no #Ad label is needed.' });
  }
  return flags;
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

  // Home Integrated Creator Toolkit State
  const [showToolkit, setShowToolkit] = useState(false);
  const [toolkitTab, setToolkitTab] = useState('pack');
  const [packTopic, setPackTopic] = useState('');
  const [packNiche, setPackNiche] = useState('food');
  const [packResult, setPackResult] = useState(() => generateCreatorPack('Harrow Karahi Spot', 'food'));
  const [adScanText, setAdScanText] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [voiceNote, setVoiceNote] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  // Saved Projects
  const [projects, setProjects] = useState(() =>
    readStorage('zentra_projects', [
      { id: 1, title: 'Travel Reel Draft (EN + Urdu)', updated: 'Ready to edit', aspect: '9:16', en: 'Hidden UK Gem', ur: 'یہ جگہ دیکھنے کے قابل ہے' }
    ])
  );

  // Built-In Video & Photo Editor State
  const [mediaUrl, setMediaUrl] = useState(null);
  const [mediaType, setMediaType] = useState(null);
  const [mediaName, setMediaName] = useState('');
  const [audioTrackUrl, setAudioTrackUrl] = useState(null);
  const [audioTrackName, setAudioTrackName] = useState('');
  const [duration, setDuration] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [activePreset, setActivePreset] = useState('orig');
  const [filters, setFilters] = useState(LOOK_PRESETS[0].f);
  const [overlayEn, setOverlayEn] = useState('');
  const [overlayUr, setOverlayUr] = useState('');
  const [overlayPos, setOverlayPos] = useState(72);
  const [overlaySize, setOverlaySize] = useState('md');
  const [overlayBackdrop, setOverlayBackdrop] = useState(true);
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [exportStatus, setExportStatus] = useState('');
  const [isRecordingVo, setIsRecordingVo] = useState(false);
  const [voUrl, setVoUrl] = useState(null);
  const videoRef = useRef(null);
  const imgRef = useRef(null);
  const canvasRef = useRef(null);
  const voRecorderRef = useRef(null);
  const voStreamRef = useRef(null);

  // Unified Live Desk State (Broadcast + Interactive Alerts + Spin Wheel)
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
  const [gifts, setGifts] = useState(() => readStorage('zentra_gifts', DEFAULT_GIFTS));
  const [newGiftName, setNewGiftName] = useState('');
  const [newGiftVal, setNewGiftVal] = useState('10');
  const [activeAlert, setActiveAlert] = useState(null);
  const [wheelItems, setWheelItems] = useState(() => readStorage('zentra_wheel', DEFAULT_WHEEL));
  const [wheelAngle, setWheelAngle] = useState(0);
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [wheelWinner, setWheelWinner] = useState('');
  const [chatFeed, setChatFeed] = useState([
    { id: 1, user: 'Viewer_UK', text: 'Salaam! Smooth stream quality today', type: 'chat' },
    { id: 2, user: 'StageBot', text: 'Alerts, Goal Bar & Spin Wheel are linked and ready.', type: 'system' }
  ]);
  const [customChatText, setCustomChatText] = useState('');

  // Consent-First Connector Hub State
  const [workerUrl, setWorkerUrl] = useState(() => readStorage('zentra_worker_url', ''));
  const [relayStatus, setRelayStatus] = useState('');
  const [showRelayHelp, setShowRelayHelp] = useState(false);
  const [connectors, setConnectors] = useState(() =>
    readStorage('zentra_connectors', [
      { id: 'outlook', name: 'Outlook / Hotmail', scope: 'Read brand emails & inbox summaries inside Zentra Studio', connected: false, lastSync: 'Not linked' },
      { id: 'gmail', name: 'Gmail', scope: 'Read collab alerts & creator mail inside Zentra Studio', connected: false, lastSync: 'Not linked' },
      { id: 'youtube', name: 'YouTube Channel', scope: 'Sync channel views, comments, and video drafts', connected: false, lastSync: 'Not linked' },
      { id: 'tiktok', name: 'TikTok Account', scope: 'Sync profile metrics, drafts, and live room triggers', connected: false, lastSync: 'Not linked' }
    ])
  );
  const [hubFeed, setHubFeed] = useState([
    {
      id: 'h1',
      source: 'Zentra Hub',
      title: 'Zero external browser wrappers',
      detail: 'Approve consent on any account above. Connect your Cloudflare OAuth Relay endpoint to stream live inbox & channel stats right here.'
    }
  ]);

  // Apply root theme & text scale classes cleanly
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    root.classList.remove('text-scale-large', 'text-scale-xl');
    if (textSize === 'large') root.classList.add('text-scale-large');
    if (textSize === 'xl') root.classList.add('text-scale-xl');
  }, [theme, textSize]);

  // Persist user preferences
  useEffect(() => writeStorage('zentra_simple', simpleMode), [simpleMode]);
  useEffect(() => writeStorage('zentra_theme', theme), [theme]);
  useEffect(() => writeStorage('zentra_text', textSize), [textSize]);
  useEffect(() => writeStorage('zentra_projects', projects), [projects]);
  useEffect(() => writeStorage('zentra_rtmp_url', rtmpUrl), [rtmpUrl]);
  useEffect(() => writeStorage('zentra_rtmp_key', rtmpKey), [rtmpKey]);
  useEffect(() => writeStorage('zentra_gifts', gifts), [gifts]);
  useEffect(() => writeStorage('zentra_wheel', wheelItems), [wheelItems]);
  useEffect(() => writeStorage('zentra_connectors', connectors), [connectors]);
  useEffect(() => writeStorage('zentra_worker_url', workerUrl), [workerUrl]);

  // Memory cleanup on unmount / media swap
  useEffect(() => () => { if (mediaUrl) URL.revokeObjectURL(mediaUrl); }, [mediaUrl]);
  useEffect(() => () => { if (audioTrackUrl) URL.revokeObjectURL(audioTrackUrl); }, [audioTrackUrl]);
  useEffect(() => () => { if (voUrl) URL.revokeObjectURL(voUrl); }, [voUrl]);
  useEffect(() => {
    return () => {
      if (voStreamRef.current) {
        voStreamRef.current.getTracks().forEach(t => t.stop());
      }
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
    };
  }, []);

  // Battle countdown timer
  useEffect(() => {
    if (!battleRunning) return;
    const timer = setInterval(() => {
      setBattleSeconds(prev => {
        if (prev <= 1) {
          setBattleRunning(false);
          if (soundEnabled) playSynthSound('horn');
          if (ttsEnabled) speakAlert('Battle timer finished!');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [battleRunning, soundEnabled, ttsEnabled]);

  // Real-Time Auto-Update Checker (runs on launch + manual Check for Updates button)
  const checkForUpdates = async () => {
    setUpdateStatus('checking');
    try {
      const res = await fetch(RELEASES_API, {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!res.ok) throw new Error('Unavailable');
      const data = await res.json();
      const assets = Array.isArray(data.assets) ? data.assets : [];
      const apkAsset = assets.find(a => a.name && a.name.toLowerCase().endsWith('.apk'));
      const exeAsset = assets.find(a => a.name && a.name.toLowerCase().endsWith('.exe'));
      const remoteTag = data.tag_name || '';
      const hasNewer = isNewerVersion(remoteTag, APP_VERSION);
      setUpdateInfo({
        tag: remoteTag,
        notes: data.body ? data.body.slice(0, 280) : 'Bug fixes and studio improvements.',
        releaseUrl: data.html_url || RELEASES_PAGE,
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

  // Apply playback speed
  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = speed;
  }, [speed, mediaUrl]);

  const copyText = (text, id) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  // Voice-to-Text Interpreter Helper
  const toggleVoiceDictation = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceNote('Voice dictation is not supported on this WebView — type your phrase directly.');
      return;
    }
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'en-GB';
    rec.interimResults = false;
    rec.onresult = e => {
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      setVoiceNote(prev => (prev ? `${prev} ${transcript}` : transcript));
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const sendOverlaysToEditor = (en, ur) => {
    setOverlayEn(en);
    setOverlayUr(ur);
    setTab('edit');
  };

  // Editor Handlers
  const cssFilterString = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturate}%) sepia(${filters.sepia}%) grayscale(${filters.grayscale}%)`;

  const applyPreset = preset => {
    setActivePreset(preset.id);
    setFilters(preset.f);
  };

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

  const handleAudioUpload = e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (audioTrackUrl) URL.revokeObjectURL(audioTrackUrl);
    setAudioTrackUrl(URL.createObjectURL(file));
    setAudioTrackName(file.name);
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

  // Real Voiceover Mic Recorder with clean stream teardown
  const toggleVoiceoverRecording = async () => {
    if (isRecordingVo && voRecorderRef.current) {
      voRecorderRef.current.stop();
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
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setVoUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach(t => t.stop());
        voStreamRef.current = null;
      };
      voRecorderRef.current = rec;
      rec.start();
      setIsRecordingVo(true);
    } catch {
      setExportStatus('Microphone permission denied or unavailable on this device.');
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

    // Real radial vignette rendered onto pixels
    if (filters.vignette > 0) {
      const grad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, canvas.width * 0.25,
        canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * 0.72
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(0,0,0,${(filters.vignette / 100) * 0.85})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const scaleMult = overlaySize === 'lg' ? 1.25 : overlaySize === 'sm' ? 0.82 : 1;
    const enPx = Math.max(22, Math.round(canvas.width * 0.052 * scaleMult));
    const urPx = Math.max(24, Math.round(canvas.width * 0.058 * scaleMult));
    const yBase = (overlayPos / 100) * canvas.height;

    const hasEn = Boolean(overlayEn.trim());
    const hasUr = Boolean(overlayUr.trim());
    if (overlayBackdrop && (hasEn || hasUr)) {
      const boxH = (hasEn ? enPx * 1.4 : 0) + (hasUr ? urPx * 1.85 : 0) + 26;
      const boxW = canvas.width * 0.86;
      const boxX = (canvas.width - boxW) / 2;
      const boxY = yBase - enPx - 14;
      ctx.fillStyle = 'rgba(7, 9, 14, 0.68)';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(boxX, boxY, boxW, boxH, 18) : ctx.rect(boxX, boxY, boxW, boxH);
      ctx.fill();
    }

    ctx.textAlign = 'center';
    if (hasEn) {
      ctx.font = `800 ${enPx}px Inter, sans-serif`;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(0,0,0,0.88)';
      ctx.strokeText(overlayEn, canvas.width / 2, yBase);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(overlayEn, canvas.width / 2, yBase);
    }
    if (hasUr) {
      const urY = hasEn ? yBase + Math.round(enPx * 1.65) : yBase;
      ctx.font = `700 ${urPx}px "Noto Nastaliq Urdu", serif`;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(0,0,0,0.88)';
      ctx.strokeText(overlayUr, canvas.width / 2, urY);
      ctx.fillStyle = '#fde047';
      ctx.fillText(overlayUr, canvas.width / 2, urY);
    }
    return true;
  };

  const exportImageFrame = () => {
    if (!drawFrameToCanvas()) {
      setExportStatus('Load a photo or video first.');
      return;
    }
    const link = document.createElement('a');
    link.download = `zentra-studio-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    setExportStatus('Watermark-free PNG exported.');
  };

  const exportTrimmedVideo = () => {
    if (mediaType !== 'video' || !videoRef.current || !canvasRef.current) {
      setExportStatus('Load a video file to export video.');
      return;
    }
    if (typeof MediaRecorder === 'undefined') {
      setExportStatus('Video recorder unavailable in this WebView — use PNG export or Chrome/Windows.');
      return;
    }
    const video = videoRef.current;
    const canvas = canvasRef.current;
    video.currentTime = trimStart;
    video.playbackRate = speed;

    drawFrameToCanvas();
    const stream = canvas.captureStream(30);
    const chunks = [];
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType: mime });

    recorder.ondataavailable = ev => { if (ev.data.size > 0) chunks.push(ev.data); };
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

    setExportStatus('Rendering video with filters, vignette & bilingual text...');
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
      {
        id: Date.now(),
        title,
        updated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        aspect: '9:16',
        en: overlayEn,
        ur: overlayUr
      },
      ...prev.slice(0, 9)
    ]);
    setExportStatus('Draft saved to Home.');
  };

  // Interlinked Live Alert Trigger
  const triggerLiveGift = gift => {
    setGoalCurrent(prev => prev + gift.value);
    const msg = `Thank you for the ${gift.name}!`;
    setActiveAlert({ title: `${gift.name} Received (+${gift.value})`, subtitle: msg });
    setChatFeed(prev => [
      { id: Date.now(), user: 'Live Supporter', text: `Sent ${gift.name} (+${gift.value} to goal)`, type: 'gift' },
      ...prev.slice(0, 24)
    ]);
    if (soundEnabled) playSynthSound(gift.sound);
    if (ttsEnabled) speakAlert(msg);
    setTimeout(() => setActiveAlert(null), 4000);
  };

  const addCustomGiftRule = e => {
    e.preventDefault();
    if (!newGiftName.trim()) return;
    const val = Math.max(1, parseInt(newGiftVal, 10) || 1);
    setGifts(prev => [
      ...prev,
      { id: `g-${Date.now()}`, name: newGiftName.trim(), value: val, sound: 'levelup', color: 'bg-sky-500/20 border-sky-500/40 text-sky-300' }
    ]);
    setNewGiftName('');
  };

  // Interactive Spin Wheel
  const spinWheel = () => {
    if (wheelSpinning || !wheelItems.length) return;
    setWheelSpinning(true);
    const winnerIndex = Math.floor(Math.random() * wheelItems.length);
    const slice = 360 / wheelItems.length;
    const nextAngle = wheelAngle + 1440 + (360 - winnerIndex * slice);
    setWheelAngle(nextAngle);
    if (soundEnabled) playSynthSound('chime');
    setTimeout(() => {
      const result = wheelItems[winnerIndex];
      setWheelWinner(result);
      setWheelSpinning(false);
      setActiveAlert({ title: `Wheel Result: ${result}`, subtitle: 'Live Stage Challenge' });
      setChatFeed(prev => [
        { id: Date.now(), user: 'Spin Wheel', text: `Landed on: ${result}`, type: 'gift' },
        ...prev.slice(0, 24)
      ]);
      if (soundEnabled) playSynthSound('levelup');
      if (ttsEnabled) speakAlert(`The wheel landed on ${result}`);
      setTimeout(() => setActiveAlert(null), 4000);
    }, 2400);
  };

  const addLiveChat = e => {
    e.preventDefault();
    if (!customChatText.trim()) return;
    setChatFeed(prev => [
      { id: Date.now(), user: 'You (Host)', text: customChatText.trim(), type: 'chat' },
      ...prev.slice(0, 24)
    ]);
    setCustomChatText('');
  };

  const downloadOverlayHtml = () => {
    const pct = Math.min(100, Math.round((goalCurrent / Math.max(1, goalTarget)) * 100));
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:transparent;font-family:Inter,sans-serif;color:#fff;padding:20px}.box{background:rgba(15,23,42,.88);border:2px solid #38bdf8;border-radius:18px;padding:16px;max-width:440px;box-shadow:0 12px 30px rgba(0,0,0,.45)}.bar{height:14px;background:#1e293b;border-radius:99px;overflow:hidden;margin-top:8px}.fill{height:100%;width:${pct}%;background:linear-gradient(90deg,#38bdf8,#8b5cf6)}</style></head><body><div class="box"><div style="font-size:14px;color:#7dd3fc;font-weight:700">${pinnedBanner}</div><div style="font-weight:800;margin-top:6px;font-size:16px">${goalTitle}: ${goalCurrent} / ${goalTarget} (${pct}%)</div><div class="bar"><div class="fill"></div></div></div></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zentra-live-overlay.html';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  // Hub Consent & Cloud Relay Check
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
                ? `Linked with your Cloud Relay (${workerUrl}). Tap Test / Sync to fetch updates inside Zentra Studio.`
                : 'Consent saved cleanly on device. Add your Cloudflare OAuth Relay URL below when ready to pull live inbox items.'
              : 'Disconnected cleanly. Zero background syncing.'
          },
          ...feed.slice(0, 14)
        ]);
        return { ...c, connected: nextConnected, lastSync: nextConnected ? 'Consent Active' : 'Not linked' };
      })
    );
  };

  const testCloudRelay = async () => {
    if (!workerUrl.trim()) {
      setRelayStatus('Enter your deployed Cloudflare Worker URL first.');
      return;
    }
    setRelayStatus('Testing Cloud Relay...');
    try {
      const clean = workerUrl.trim().replace(/\/+$/, '');
      const resp = await fetch(`${clean}/health`);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const data = await resp.json();
      setRelayStatus(`Connected cleanly (${data.service || 'Gateway Online'}).`);
      setHubFeed(feed => [
        { id: Date.now(), source: 'Cloud Relay', title: 'OAuth Gateway Verified Online', detail: `Service active at ${clean} — ready for direct in-app sync.` },
        ...feed.slice(0, 14)
      ]);
    } catch {
      setRelayStatus('Could not reach relay URL — check internet or Worker deployment.');
    }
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
      gifts,
      wheelItems,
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
        if (data.textSize) setTextSize(data.textSize);
        if (Array.isArray(data.projects)) setProjects(data.projects);
        if (Array.isArray(data.gifts)) setGifts(data.gifts);
        if (Array.isArray(data.wheelItems)) setWheelItems(data.wheelItems);
        if (Array.isArray(data.connectors)) setConnectors(data.connectors);
        alert('Backup restored cleanly.');
      } catch {
        alert('Invalid backup file.');
      }
    };
    reader.readAsText(file);
  };

  const isDark = theme === 'dark';
  const bgClass = isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const cardClass = isDark
    ? 'bg-slate-900/90 border border-slate-800 rounded-2xl'
    : 'bg-white border border-slate-200 rounded-2xl shadow-sm';
  const inputClass = isDark
    ? 'bg-slate-800/90 text-white border border-slate-700 rounded-xl placeholder:text-slate-400'
    : 'bg-slate-100 text-slate-900 border border-slate-300 rounded-xl placeholder:text-slate-500';
  const mutedClass = isDark ? 'text-slate-400' : 'text-slate-600';

  const formatTimer = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const goalPct = Math.min(100, Math.round((goalCurrent / Math.max(1, goalTarget)) * 100));
  const adFlags = runUkAdComplianceScan(adScanText);

  // PIN Lock Screen
  if (isLocked && pin) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-6 ${bgClass}`}>
        <div className={`w-full max-w-sm p-6 text-center space-y-4 ${cardClass}`}>
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-400 to-violet-500 flex items-center justify-center font-black text-2xl text-slate-950">
            Z
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Zentra Studio</h1>
          <p className={mutedClass}>Enter your 4-digit PIN to unlock</p>
          <input
            type="password"
            maxLength={4}
            value={pinEntry}
            onChange={e => setPinEntry(e.target.value.replace(/\D/g, ''))}
            placeholder="••••"
            className={`w-full text-center text-2xl tracking-widest p-3 ${inputClass}`}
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

  return (
    <div className={`min-h-screen pb-24 ${bgClass}`}>
      {/* Clean Top Header — Zero Version Numbers */}
      <header
        className={`sticky top-0 z-30 backdrop-blur px-4 py-3 flex items-center justify-between border-b ${
          isDark ? 'bg-slate-950/90 border-slate-800' : 'bg-white/95 border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-violet-500 flex items-center justify-center font-black text-lg text-slate-950 shadow-sm">
            Z
          </div>
          <div>
            <div className="font-extrabold text-base leading-tight tracking-tight">Zentra Studio</div>
            <div className={`text-xs ${mutedClass}`}>
              {simpleMode ? 'Simple Mode' : 'Pro Studio Mode'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSimpleMode(prev => !prev)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
              simpleMode
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'
                : 'bg-violet-500/15 text-violet-300 border-violet-500/40'
            }`}
          >
            {simpleMode ? 'Simple' : 'Pro'}
          </button>
          <button
            onClick={() => setTab('settings')}
            className={`px-2.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 ${
              updateStatus === 'available'
                ? 'bg-amber-400 text-slate-950 animate-pulse'
                : isDark
                ? 'bg-slate-800 text-slate-300'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{updateStatus === 'available' ? 'Update Ready' : 'Updates'}</span>
          </button>
        </div>
      </header>

      {/* Real-Time Auto-Update Banner */}
      {updateStatus === 'available' && updateInfo && (
        <div className="mx-4 mt-3 p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/20 to-sky-500/20 border border-amber-400/50 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-bold text-amber-300 text-sm">New Update Ready ({updateInfo.tag})</div>
            <div className="text-xs opacity-90">{updateInfo.notes}</div>
          </div>
          <div className="flex gap-2">
            {updateInfo.apkUrl && (
              <a href={updateInfo.apkUrl} className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs">
                Update Android
              </a>
            )}
            {updateInfo.exeUrl && (
              <a href={updateInfo.exeUrl} className="px-3 py-1.5 rounded-xl bg-sky-400 text-slate-950 font-bold text-xs">
                Update Windows
              </a>
            )}
          </div>
        </div>
      )}

      <main className="max-w-4xl mx-auto p-4 space-y-4">
        {/* ================= TAB 1: HOME ================= */}
        {tab === 'home' && (
          <div className="space-y-4">
            <div className={`p-5 ${cardClass} space-y-3`}>
              <h1 className="text-xl font-extrabold tracking-tight">Ready to create</h1>
              <p className={`text-sm ${mutedClass}`}>
                Watermark-free editing, bilingual English &amp; Urdu captions, live scenes with alerts, and connected accounts in one fast studio.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                <button
                  onClick={() => setTab('edit')}
                  className="p-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-left space-y-1"
                >
                  <Film className="w-5 h-5" />
                  <div className="text-sm font-extrabold">New Edit</div>
                  <div className="text-xs opacity-80">Video &amp; Urdu text</div>
                </button>
                <button
                  onClick={() => setTab('live')}
                  className="p-3.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-left space-y-1"
                >
                  <Radio className="w-5 h-5" />
                  <div className="text-sm font-extrabold">Go Live</div>
                  <div className="text-xs opacity-90">RTMP &amp; alerts</div>
                </button>
                <button
                  onClick={() => setShowToolkit(v => !v)}
                  className="p-3.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-bold text-left space-y-1"
                >
                  <Sparkles className="w-5 h-5" />
                  <div className="text-sm font-extrabold">Creator Pack</div>
                  <div className="text-xs opacity-90">Hooks, Urdu &amp; Ad check</div>
                </button>
                <button
                  onClick={() => setTab('hub')}
                  className={`p-3.5 rounded-xl font-bold text-left space-y-1 ${
                    isDark ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-200 hover:bg-slate-300'
                  }`}
                >
                  <Plug className="w-5 h-5 text-emerald-400" />
                  <div className="text-sm font-extrabold">Account Hub</div>
                  <div className="text-xs opacity-75">
                    {connectors.filter(c => c.connected).length} linked
                  </div>
                </button>
              </div>
            </div>

            {/* Integrated Bilingual Creator Toolkit */}
            <div className={`p-4 ${cardClass} space-y-3`}>
              <button
                onClick={() => setShowToolkit(v => !v)}
                className="w-full flex items-center justify-between font-bold text-sm"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-violet-400" />
                  Bilingual Pack, Hooks, UK Ad Check &amp; Urdu Helper
                </span>
                {showToolkit ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showToolkit && (
                <div className="space-y-3 pt-1">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      ['pack', 'Pack & Hooks'],
                      ['ad', 'UK Ad Check'],
                      ['urdu', 'Urdu & Voice']
                    ].map(([id, label]) => (
                      <button
                        key={id}
                        onClick={() => setToolkitTab(id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                          toolkitTab === id ? 'bg-violet-500 text-white' : isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {toolkitTab === 'pack' && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        <input
                          value={packTopic}
                          onChange={e => setPackTopic(e.target.value)}
                          placeholder="Topic or place (e.g. Harrow Karahi, Scotland Drive)..."
                          className={`flex-1 min-w-[200px] p-2.5 text-xs ${inputClass}`}
                        />
                        <select
                          value={packNiche}
                          onChange={e => setPackNiche(e.target.value)}
                          className={`p-2.5 text-xs ${inputClass}`}
                        >
                          <option value="food">Food</option>
                          <option value="travel">Travel</option>
                          <option value="lifestyle">Lifestyle</option>
                          <option value="product">Product</option>
                        </select>
                        <button
                          onClick={() => setPackResult(generateCreatorPack(packTopic || 'UK Hidden Spot', packNiche))}
                          className="px-4 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs"
                        >
                          Generate Pack
                        </button>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className={`p-3 rounded-xl space-y-2 ${isDark ? 'bg-slate-800/70' : 'bg-slate-100'}`}>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-sky-400">On-Screen Bilingual Overlay</span>
                            <button
                              onClick={() => sendOverlaysToEditor(packResult.enOverlay, packResult.urOverlay)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold"
                            >
                              Load into Editor
                            </button>
                          </div>
                          <div className="font-bold">{packResult.enOverlay}</div>
                          <div dir="rtl" className="urdu-text text-amber-300 text-base">{packResult.urOverlay}</div>
                        </div>

                        <div className={`p-3 rounded-xl space-y-1.5 ${isDark ? 'bg-slate-800/70' : 'bg-slate-100'}`}>
                          <div className="font-bold text-violet-400">Top 5 Scored Viral Hooks</div>
                          {packResult.hooks.map((h, i) => (
                            <div key={i} className="flex items-center justify-between gap-2">
                              <span>
                                <strong className="text-emerald-400">{h.score}</strong> · {h.text}
                              </span>
                              <button onClick={() => copyText(h.text, `h-${i}`)} className="text-sky-400">
                                {copiedId === `h-${i}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          ))}
                        </div>

                        <div className={`p-3 rounded-xl space-y-1.5 ${isDark ? 'bg-slate-800/70' : 'bg-slate-100'}`}>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-amber-400">Search SEO Caption + 5 Tags</span>
                            <button
                              onClick={() => copyText(`${packResult.caption}\n\n${packResult.hashtags.join(' ')}`, 'cap')}
                              className="text-sky-400 font-bold flex items-center gap-1"
                            >
                              {copiedId === 'cap' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy
                            </button>
                          </div>
                          <div>{packResult.caption}</div>
                          <div className="text-sky-400 font-semibold">{packResult.hashtags.join(' ')}</div>
                        </div>

                        <div className={`p-3 rounded-xl space-y-1 ${isDark ? 'bg-slate-800/70' : 'bg-slate-100'}`}>
                          <div className="font-bold text-emerald-400">3-Line Short Script</div>
                          {packResult.script.map((line, i) => <div key={i}>{line}</div>)}
                        </div>
                      </div>
                    </div>
                  )}

                  {toolkitTab === 'ad' && (
                    <div className="space-y-2.5 text-xs">
                      <textarea
                        rows={3}
                        value={adScanText}
                        onChange={e => setAdScanText(e.target.value)}
                        placeholder="Paste your caption or deal notes (e.g. 'Gifted dinner at lounge, use code AZLAN10')..."
                        className={`w-full p-2.5 ${inputClass}`}
                      />
                      {adFlags.map((flag, i) => (
                        <div
                          key={i}
                          className={`p-3 rounded-xl flex items-start gap-2 border ${
                            flag.level === 'danger'
                              ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                              : flag.level === 'warn'
                              ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                              : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                          }`}
                        >
                          {flag.level === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
                          <span>{flag.text}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {toolkitTab === 'urdu' && (
                    <div className="space-y-3 text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={toggleVoiceDictation}
                          className={`px-3 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                            isListening ? 'bg-rose-500 text-white animate-pulse' : 'bg-sky-500 text-slate-950'
                          }`}
                        >
                          {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                          {isListening ? 'Stop Mic' : 'Speak Note'}
                        </button>
                        <input
                          value={voiceNote}
                          onChange={e => setVoiceNote(e.target.value)}
                          placeholder="Spoken or typed caption text..."
                          className={`flex-1 p-2 ${inputClass}`}
                        />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-2">
                        {URDU_PHRASES.map((p, idx) => (
                          <div key={idx} className={`p-2.5 rounded-xl flex items-center justify-between gap-2 ${isDark ? 'bg-slate-800/70' : 'bg-slate-100'}`}>
                            <div>
                              <div className="font-semibold">{p.en}</div>
                              <div dir="rtl" className="urdu-text text-amber-300 text-sm">{p.ur}</div>
                            </div>
                            <button
                              onClick={() => sendOverlaysToEditor(p.en, p.ur)}
                              className="px-2 py-1 rounded-lg bg-sky-500/20 text-sky-400 font-bold shrink-0"
                            >
                              Use
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Recent Saved Projects */}
            <div className={`p-4 ${cardClass} space-y-2.5`}>
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-sm">Recent Projects</h2>
                <span className={`text-xs ${mutedClass}`}>{projects.length} saved</span>
              </div>
              <div className="space-y-2">
                {projects.map(p => (
                  <div
                    key={p.id}
                    className={`p-3 rounded-xl flex items-center justify-between ${
                      isDark ? 'bg-slate-800/70' : 'bg-slate-100'
                    }`}
                  >
                    <div
                      onClick={() => {
                        if (p.en) setOverlayEn(p.en);
                        if (p.ur) setOverlayUr(p.ur);
                        setTab('edit');
                      }}
                      className="cursor-pointer flex-1"
                    >
                      <div className="font-semibold text-sm">{p.title}</div>
                      <div className={`text-xs ${mutedClass}`}>
                        {p.aspect} · {p.updated}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          if (p.en) setOverlayEn(p.en);
                          if (p.ur) setOverlayUr(p.ur);
                          setTab('edit');
                        }}
                        className="text-xs font-bold text-sky-400 px-2 py-1"
                      >
                        Open
                      </button>
                      <button
                        onClick={() => setProjects(prev => prev.filter(x => x.id !== p.id))}
                        className="text-rose-400 p-1"
                        title="Remove draft"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: EDIT STUDIO ================= */}
        {tab === 'edit' && (
          <div className="space-y-4">
            <div className={`p-4 ${cardClass} space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-base flex items-center gap-2">
                  <Film className="w-4 h-4 text-sky-400" /> Video &amp; Photo Studio
                </h2>
                <div className="flex flex-wrap gap-2">
                  <label className="px-3.5 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs cursor-pointer flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" /> Load Video / Photo
                    <input type="file" accept="video/*,image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                  <button
                    onClick={() => setShowSafeZone(v => !v)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold ${
                      showSafeZone ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    9:16 Safe Zone
                  </button>
                </div>
              </div>

              {/* Top 9:16 Stage Preview */}
              <div className="relative mx-auto max-w-xs aspect-[9/16] bg-black rounded-2xl overflow-hidden flex items-center justify-center border border-slate-700">
                {!mediaUrl && (
                  <div className="text-center p-6 text-slate-400 text-xs space-y-2">
                    <Film className="w-8 h-8 mx-auto text-sky-400 opacity-80" />
                    <div className="text-base font-bold text-slate-200">Tap Load Video / Photo</div>
                    <div>Runs 100% locally on your device — zero watermarks, zero subscriptions.</div>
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
                    alt="Studio preview"
                    style={{ filter: cssFilterString }}
                    className="w-full h-full object-contain"
                  />
                )}

                {/* Vignette Visual Preview */}
                {filters.vignette > 0 && (
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: `radial-gradient(circle, rgba(0,0,0,0) 35%, rgba(0,0,0,${(filters.vignette / 100) * 0.85}) 100%)`
                    }}
                  />
                )}

                {/* Bilingual Live Overlay Preview */}
                {(overlayEn || overlayUr) && (
                  <div
                    style={{ top: `${overlayPos}%` }}
                    className={`pointer-events-none absolute left-3 right-3 -translate-y-1/2 text-center rounded-xl px-2.5 py-1.5 ${
                      overlayBackdrop ? 'bg-slate-950/70 backdrop-blur-sm' : ''
                    }`}
                  >
                    {overlayEn && (
                      <div className={`text-white font-extrabold drop-shadow ${overlaySize === 'lg' ? 'text-lg' : overlaySize === 'sm' ? 'text-xs' : 'text-sm'}`}>
                        {overlayEn}
                      </div>
                    )}
                    {overlayUr && (
                      <div
                        dir="rtl"
                        className={`urdu-text text-yellow-300 font-bold ${overlaySize === 'lg' ? 'text-xl' : overlaySize === 'sm' ? 'text-sm' : 'text-base'}`}
                      >
                        {overlayUr}
                      </div>
                    )}
                  </div>
                )}

                {/* 9:16 Safe Zone Guide */}
                {showSafeZone && (
                  <div className="pointer-events-none absolute inset-x-3 top-12 bottom-24 border border-dashed border-sky-400/55 rounded-xl" />
                )}
              </div>
              <canvas ref={canvasRef} className="hidden" />
            </div>

            {/* Bottom Timeline, Filters, Bilingual Text & Voiceover */}
            <div className={`p-4 ${cardClass} space-y-4`}>
              {mediaType === 'video' && duration > 0 && (
                <div className="space-y-2.5 p-3 rounded-xl bg-slate-800/50 border border-slate-700/60">
                  <div className="flex justify-between text-xs font-bold">
                    <span>Timeline Trim ({trimStart}s → {trimEnd}s)</span>
                    <span className="text-sky-400">Speed {speed}x</span>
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
                  <div className="flex flex-wrap gap-1.5">
                    {[0.5, 0.75, 1, 1.25, 1.5, 2].map(s => (
                      <button
                        key={s}
                        onClick={() => setSpeed(s)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                          speed === s ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Bilingual Overlays */}
              <div className="space-y-2">
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <input
                    value={overlayEn}
                    onChange={e => setOverlayEn(e.target.value)}
                    placeholder="English on-screen text..."
                    className={`p-2.5 text-sm ${inputClass}`}
                  />
                  <input
                    dir="rtl"
                    value={overlayUr}
                    onChange={e => setOverlayUr(e.target.value)}
                    placeholder="اردو کیپشن یہاں لکھیں..."
                    className={`p-2.5 text-sm ${inputClass}`}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <div className="flex-1 min-w-[140px]">
                    <span className={mutedClass}>Position ({overlayPos}%)</span>
                    <input type="range" min={15} max={85} value={overlayPos} onChange={e => setOverlayPos(Number(e.target.value))} className="w-full" />
                  </div>
                  <div className="flex gap-1">
                    {['sm', 'md', 'lg'].map(sz => (
                      <button
                        key={sz}
                        onClick={() => setOverlaySize(sz)}
                        className={`px-2.5 py-1 rounded-lg font-bold uppercase ${overlaySize === sz ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300'}`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setOverlayBackdrop(v => !v)}
                    className={`px-2.5 py-1 rounded-lg font-bold ${overlayBackdrop ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}
                  >
                    Text Pill: {overlayBackdrop ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              {/* Look Presets + Pixel Sliders */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {LOOK_PRESETS.map(p => (
                    <button
                      key={p.id}
                      onClick={() => applyPreset(p)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                        activePreset === p.id ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  {[
                    ['brightness', 'Brightness', 50, 160],
                    ['contrast', 'Contrast', 50, 160],
                    ['saturate', 'Color Pop', 0, 200],
                    ...(!simpleMode
                      ? [
                          ['sepia', 'Warmth', 0, 100],
                          ['grayscale', 'B&W', 0, 100],
                          ['vignette', 'Vignette', 0, 100]
                        ]
                      : [['vignette', 'Vignette', 0, 100]])
                  ].map(([key, label, min, max]) => (
                    <div key={key}>
                      <div className="flex justify-between">
                        <span>{label}</span>
                        <span>{filters[key]}%</span>
                      </div>
                      <input
                        type="range"
                        min={min}
                        max={max}
                        value={filters[key]}
                        onChange={e => {
                          setActivePreset('custom');
                          setFilters(prev => ({ ...prev, [key]: Number(e.target.value) }));
                        }}
                        className="w-full"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Voiceover Mic & Background Audio */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <button
                  onClick={toggleVoiceoverRecording}
                  className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 ${
                    isRecordingVo ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-800 text-slate-200'
                  }`}
                >
                  {isRecordingVo ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  {isRecordingVo ? 'Stop Voiceover' : 'Record Voiceover'}
                </button>
                <label className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 font-semibold cursor-pointer">
                  {audioTrackName ? `Audio: ${audioTrackName.slice(0, 16)}` : 'Add Audio Track'}
                  <input type="file" accept="audio/*" onChange={handleAudioUpload} className="hidden" />
                </label>
                {voUrl && <audio controls src={voUrl} className="h-8 max-w-[200px]" />}
                {audioTrackUrl && <audio controls src={audioTrackUrl} className="h-8 max-w-[200px]" />}
              </div>

              {/* Watermark-Free Export Row */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800">
                <button onClick={exportImageFrame} className="px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5" /> Export PNG
                </button>
                <button onClick={exportTrimmedVideo} className="px-4 py-2.5 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5" /> Export Video (Free)
                </button>
                <button onClick={exportSrtCaptions} className="px-4 py-2.5 rounded-xl bg-violet-500 text-white font-bold text-xs">
                  Export SRT Captions
                </button>
                <button onClick={saveCurrentProject} className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-200 font-semibold text-xs">
                  Save Draft
                </button>
              </div>
              {exportStatus && <div className="text-xs text-emerald-400 font-semibold">{exportStatus}</div>}
            </div>
          </div>
        )}

        {/* ================= TAB 3: UNIFIED LIVE DESK ================= */}
        {tab === 'live' && (
          <div className="space-y-4">
            <div className={`p-4 ${cardClass} space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-base flex items-center gap-2">
                  <Radio className="w-4 h-4 text-rose-400" /> Unified Live Desk
                </h2>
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

              {/* Live Stage Monitor */}
              <div className="rounded-2xl p-4 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-slate-700 space-y-3 text-white">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-rose-500/25 text-rose-200 font-bold">
                    SCENE: {activeScene}
                  </span>
                  <span className="font-mono font-extrabold text-amber-300 text-sm">
                    BATTLE {formatTimer(battleSeconds)}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-black/50 text-center font-bold text-sky-300 text-sm">
                  {pinnedBanner}
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{goalTitle}</span>
                    <span>{goalCurrent} / {goalTarget} ({goalPct}%)</span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${goalPct}%` }}
                      className="h-full bg-gradient-to-r from-sky-400 to-violet-500 transition-all duration-300"
                    />
                  </div>
                </div>

                {activeAlert && (
                  <div className="p-3 rounded-xl bg-amber-400 text-slate-950 text-center font-extrabold animate-bounce">
                    <div>{activeAlert.title}</div>
                    <div className="text-xs font-semibold">{activeAlert.subtitle}</div>
                  </div>
                )}
              </div>

              {/* Scenes & Battle Controls */}
              <div className="flex flex-wrap gap-2">
                {['Main Camera', 'Split Guest', 'Close-Up', 'Be Right Back'].map(scene => (
                  <button
                    key={scene}
                    onClick={() => setActiveScene(scene)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                      activeScene === scene ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {scene}
                  </button>
                ))}
                <button
                  onClick={() => setBattleRunning(r => !r)}
                  className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1"
                >
                  {battleRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {battleRunning ? 'Pause' : 'Start Battle'}
                </button>
                <button
                  onClick={() => { setBattleRunning(false); setBattleSeconds(300); }}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> 5m
                </button>
                <button
                  onClick={() => { setBattleRunning(false); setBattleSeconds(180); }}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs"
                >
                  3m
                </button>
              </div>
            </div>

            {/* RTMP Setup or Overlay HTML Export */}
            <div className={`p-4 ${cardClass} space-y-3`}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm">
                  {liveMode === 'rtmp' ? 'Direct RTMP Broadcast Setup' : 'Transparent Overlay Export'}
                </h3>
                <button onClick={() => setShowRtmpGuide(v => !v)} className="text-xs text-sky-400 font-bold">
                  {showRtmpGuide ? 'Hide Guide' : 'How to get RTMP Key?'}
                </button>
              </div>

              {showRtmpGuide && (
                <div className={`p-3 rounded-xl text-xs space-y-1.5 ${isDark ? 'bg-slate-800/80' : 'bg-slate-100'}`}>
                  <div className="font-bold text-amber-400">Safe RTMP Steps (Never share your Stream Key):</div>
                  <div>1. Sign in to your TikTok LIVE dashboard on a desktop browser (or Desktop Site mode).</div>
                  <div>2. Open Go LIVE → Stream Settings to copy your Server URL and private Stream Key.</div>
                  <div>3. If Custom RTMP is not unlocked yet, request it inside TikTok Profile → Settings → Report a problem → LIVE → Hosting LIVE, or use Overlay Mode right now.</div>
                </div>
              )}

              {liveMode === 'rtmp' ? (
                <div className="space-y-2.5">
                  <input
                    value={rtmpUrl}
                    onChange={e => setRtmpUrl(e.target.value)}
                    placeholder="RTMP Server URL (stored locally on your device only)"
                    className={`w-full p-2.5 text-xs ${inputClass}`}
                  />
                  <div className="flex gap-2">
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={rtmpKey}
                      onChange={e => setRtmpKey(e.target.value)}
                      placeholder="Paste private Stream Key"
                      className={`flex-1 p-2.5 text-xs ${inputClass}`}
                    />
                    <button onClick={() => setShowKey(v => !v)} className="px-3 rounded-xl bg-slate-800 text-slate-200 text-xs">
                      {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`text-xs ${mutedClass}`}>
                    Download your live Goal Bar &amp; Pinned Banner as a transparent browser-source HTML file.
                  </span>
                  <button onClick={downloadOverlayHtml} className="px-4 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs flex items-center gap-1.5">
                    <Download className="w-3.5 h-3.5" /> Download Overlay HTML
                  </button>
                </div>
              )}
            </div>

            {/* Gift Soundboard, TTS Alerts & Interactive Spin Wheel */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className={`p-4 ${cardClass} space-y-3`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-sm">Gift Sound &amp; Voice Alerts</h3>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => setSoundEnabled(v => !v)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${
                        soundEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />} Sound
                    </button>
                    <button
                      onClick={() => setTtsEnabled(v => !v)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        ttsEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      TTS: {ttsEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {gifts.map(g => (
                    <button
                      key={g.id}
                      onClick={() => triggerLiveGift(g)}
                      className={`p-2.5 rounded-xl border font-bold text-xs ${g.color}`}
                    >
                      {g.name} (+{g.value})
                    </button>
                  ))}
                </div>

                {!simpleMode && (
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <form onSubmit={addCustomGiftRule} className="flex gap-2">
                      <input
                        value={newGiftName}
                        onChange={e => setNewGiftName(e.target.value)}
                        placeholder="Custom gift name..."
                        className={`flex-1 p-2 text-xs ${inputClass}`}
                      />
                      <input
                        type="number"
                        min={1}
                        value={newGiftVal}
                        onChange={e => setNewGiftVal(e.target.value)}
                        className={`w-16 p-2 text-xs ${inputClass}`}
                      />
                      <button type="submit" className="px-3 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs">
                        <Plus className="w-4 h-4" />
                      </button>
                    </form>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={pinnedBanner}
                        onChange={e => setPinnedBanner(e.target.value)}
                        placeholder="Pinned banner..."
                        className={`p-2 text-xs ${inputClass}`}
                      />
                      <input
                        value={goalTitle}
                        onChange={e => setGoalTitle(e.target.value)}
                        placeholder="Goal title..."
                        className={`p-2 text-xs ${inputClass}`}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Interactive Spin Wheel */}
              <div className={`p-4 ${cardClass} space-y-3 flex flex-col items-center justify-between`}>
                <div className="w-full flex items-center justify-between">
                  <h3 className="font-bold text-sm">Live Spin Wheel</h3>
                  {wheelWinner && <span className="text-xs font-bold text-amber-400">Winner: {wheelWinner}</span>}
                </div>
                <div className="relative flex items-center justify-center my-1">
                  <div className="absolute -top-2 z-10 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[14px] border-l-transparent border-r-transparent border-t-amber-400" />
                  <div
                    style={{ transform: `rotate(${wheelAngle}deg)`, transition: 'transform 2.3s cubic-bezier(0.16, 1, 0.3, 1)' }}
                    className="w-36 h-36 rounded-full border-4 border-sky-400 bg-gradient-to-tr from-indigo-900 via-violet-800 to-sky-700 flex items-center justify-center shadow-lg"
                  >
                    <div className="w-12 h-12 rounded-full bg-slate-950 text-sky-400 font-black text-xs flex items-center justify-center border border-sky-400/50">
                      SPIN
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap justify-center gap-1 text-[11px]">
                  {wheelItems.map((item, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      {item}
                    </span>
                  ))}
                </div>
                <button
                  onClick={spinWheel}
                  disabled={wheelSpinning}
                  className="w-full py-2.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-bold text-xs disabled:opacity-50"
                >
                  {wheelSpinning ? 'Spinning...' : 'Spin Live Wheel'}
                </button>
              </div>
            </div>

            {/* Live Chat Feed */}
            <div className={`p-4 ${cardClass} space-y-2.5`}>
              <h3 className="font-bold text-sm">Live Feed &amp; Host Notes</h3>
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
                  placeholder="Write a host reminder or chat message..."
                  className={`flex-1 p-2 text-xs ${inputClass}`}
                />
                <button type="submit" className="px-4 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs">
                  Send
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ================= TAB 4: CONSENT-FIRST HUB ================= */}
        {tab === 'hub' && (
          <div className="space-y-4">
            <div className={`p-4 ${cardClass} space-y-3`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-bold text-base flex items-center gap-2">
                    <Plug className="w-4 h-4 text-emerald-400" /> Connected Accounts Hub
                  </h2>
                  <p className={`text-xs mt-0.5 ${mutedClass}`}>
                    Consent-first account sync directly inside Zentra Studio — zero lazy browser-link wrappers.
                  </p>
                </div>
                <button
                  onClick={() => setShowRelayHelp(v => !v)}
                  className="text-xs font-bold text-sky-400"
                >
                  {showRelayHelp ? 'Hide Relay Setup' : 'Cloud Relay Setup'}
                </button>
              </div>

              {showRelayHelp && (
                <div className={`p-3 rounded-xl text-xs space-y-1.5 ${isDark ? 'bg-slate-800/80' : 'bg-slate-100'}`}>
                  <div className="font-bold text-sky-400">One-Time OAuth Cloud Relay Setup (Honest Note):</div>
                  <div>Email &amp; social providers require an OAuth server so passwords never touch your phone. Your repository already includes the ready-to-deploy <code>backend-worker</code> Cloudflare Worker.</div>
                  <div>1. Deploy <code>backend-worker</code> on a free Cloudflare account and add your OAuth Client ID/Secret keys.</div>
                  <div>2. Paste your deployed Worker URL below and tap <strong>Test Cloud Relay</strong>.</div>
                  <div>3. Once verified online, approved accounts stream inbox messages and stats straight into the feed below.</div>
                </div>
              )}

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
                      <div className="font-bold text-sm">{c.name}</div>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          c.connected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {c.lastSync}
                      </span>
                    </div>
                    <div className={`text-xs ${mutedClass}`}>{c.scope}</div>
                    <button
                      onClick={() => toggleConnectorConsent(c.id)}
                      className={`w-full py-2 rounded-xl font-bold text-xs ${
                        c.connected ? 'bg-slate-800 text-rose-300' : 'bg-sky-500 text-slate-950'
                      }`}
                    >
                      {c.connected ? 'Revoke Consent' : 'Grant Consent & Connect'}
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-2 space-y-2">
                <label className={`text-xs font-semibold ${mutedClass}`}>
                  OAuth Cloud Relay URL (optional Cloudflare Worker endpoint)
                </label>
                <div className="flex gap-2">
                  <input
                    value={workerUrl}
                    onChange={e => setWorkerUrl(e.target.value)}
                    placeholder="Paste your deployed Worker endpoint..."
                    className={`flex-1 p-2.5 text-xs ${inputClass}`}
                  />
                  <button onClick={testCloudRelay} className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs">
                    Test Relay
                  </button>
                </div>
                {relayStatus && <div className="text-xs text-sky-400 font-semibold">{relayStatus}</div>}
              </div>
            </div>

            <div className={`p-4 ${cardClass} space-y-2.5`}>
              <h3 className="font-bold text-sm">Unified In-App Feed</h3>
              {hubFeed.map(item => (
                <div key={item.id} className={`p-3 rounded-xl ${isDark ? 'bg-slate-800/70' : 'bg-slate-100'}`}>
                  <div className="text-xs font-bold text-sky-400">{item.source}</div>
                  <div className="font-semibold text-sm">{item.title}</div>
                  <div className={`text-xs mt-0.5 ${mutedClass}`}>{item.detail}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 5: SETTINGS & UPDATES ================= */}
        {tab === 'settings' && (
          <div className="space-y-4">
            {/* Real-Time Auto-Updater + Manual Check */}
            <div className={`p-4 ${cardClass} space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold text-base flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-sky-400" /> App Updates
                  </h2>
                  <div className={`text-xs ${mutedClass}`}>
                    Installed build: {APP_VERSION} {lastChecked ? `· Checked ${lastChecked}` : ''}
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

              <div className={`p-3 rounded-xl text-xs space-y-2 ${isDark ? 'bg-slate-800/70' : 'bg-slate-100'}`}>
                {updateStatus === 'available' && updateInfo && (
                  <div className="font-bold text-amber-400">New update {updateInfo.tag} is available to download now.</div>
                )}
                {updateStatus === 'up-to-date' && (
                  <div className="text-emerald-400 font-bold">You are running the latest version of Zentra Studio.</div>
                )}
                {updateStatus === 'offline' && (
                  <div className={mutedClass}>Offline — tap Check for Updates when connected.</div>
                )}
                {updateInfo && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {updateInfo.apkUrl && (
                      <a href={updateInfo.apkUrl} className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold">
                        Download Android APK
                      </a>
                    )}
                    {updateInfo.exeUrl && (
                      <a href={updateInfo.exeUrl} className="px-3 py-1.5 rounded-lg bg-sky-400 text-slate-950 font-bold">
                        Download Windows EXE
                      </a>
                    )}
                    <a href={updateInfo.releaseUrl} className="px-3 py-1.5 rounded-lg bg-slate-700 text-white font-semibold">
                      View All Releases
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Built-In Offline Picture Guide (short bracketed app hints ONLY here) */}
            <div className={`p-4 ${cardClass} space-y-3`}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-violet-400" /> Offline Picture Guide
                </h3>
                <button onClick={() => setShowGuide(v => !v)} className="text-xs font-bold text-sky-400">
                  {showGuide ? 'Hide Guide' : 'Open Guide'}
                </button>
              </div>
              {showGuide && (
                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className={`p-3.5 rounded-xl space-y-1.5 border ${isDark ? 'bg-slate-800/70 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
                    <div className="font-extrabold text-sky-400">1. Edit Tab (Video &amp; Photo Studio)</div>
                    <div className="p-2 rounded-lg bg-black/40 font-mono text-[11px] text-center text-sky-200">[ 9:16 Video Preview ] → [ Trim · Filters · Urdu ] → [ Free Export ]</div>
                    <div>Replaces paid mobile editors (similar to CapCut). Trim clips, record voiceover, apply look presets, add English &amp; Urdu captions, and export with zero watermark.</div>
                  </div>
                  <div className={`p-3.5 rounded-xl space-y-1.5 border ${isDark ? 'bg-slate-800/70 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
                    <div className="font-extrabold text-rose-400">2. Live Tab (Broadcast &amp; Alerts)</div>
                    <div className="p-2 rounded-lg bg-black/40 font-mono text-[11px] text-center text-rose-200">[ Scene + Timer ] + [ Gift Sound/TTS + Wheel ]</div>
                    <div>Merges live scenes, RTMP setup, Spin Wheel, Goal Bars, and gift voice/sound triggers in one screen (similar to TikTok LIVE Studio + TikFinity).</div>
                  </div>
                  <div className={`p-3.5 rounded-xl space-y-1.5 border ${isDark ? 'bg-slate-800/70 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
                    <div className="font-extrabold text-emerald-400">3. Hub Tab (Connected Accounts)</div>
                    <div className="p-2 rounded-lg bg-black/40 font-mono text-[11px] text-center text-emerald-200">[ Grant Consent ] → [ OAuth Relay ] → [ In-App Feed ]</div>
                    <div>Consent-first connectors (similar to Claude Connectors) so inbox and channel updates appear inside Zentra Studio without opening messy browser tabs.</div>
                  </div>
                  <div className={`p-3.5 rounded-xl space-y-1.5 border ${isDark ? 'bg-slate-800/70 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
                    <div className="font-extrabold text-amber-400">4. Creator Pack &amp; Auto-Updates</div>
                    <div className="p-2 rounded-lg bg-black/40 font-mono text-[11px] text-center text-amber-200">[ Home Pack ] → [ Load into Editor ] | [ Auto-Check ]</div>
                    <div>Generate scored hooks, Urdu Nastaliq overlays, and UK Ad compliance checks from Home, and get automatic alerts right here whenever a new build ships.</div>
                  </div>
                </div>
              )}
            </div>

            {/* Accessibility, Theme, PIN Lock & Backup */}
            <div className={`p-4 ${cardClass} space-y-3`}>
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" /> Display, Privacy &amp; Backup
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  {theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                  Theme: {theme === 'dark' ? 'Dark' : 'Light'}
                </button>
                {['normal', 'large', 'xl'].map(sz => (
                  <button
                    key={sz}
                    onClick={() => setTextSize(sz)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold uppercase ${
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
                  className={`p-2 text-xs w-36 ${inputClass}`}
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
                  className="px-3.5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1"
                >
                  <Lock className="w-3.5 h-3.5" /> Save PIN
                </button>
                {pin && (
                  <button
                    onClick={() => {
                      setPin('');
                      writeStorage('zentra_pin', '');
                    }}
                    className="px-3 py-2 rounded-xl bg-rose-500/20 text-rose-300 text-xs font-bold"
                  >
                    Remove PIN
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button onClick={exportBackupJson} className="px-3.5 py-2 rounded-xl bg-violet-500 text-white font-bold text-xs">
                  Backup Settings (JSON)
                </button>
                <label className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs cursor-pointer">
                  Restore Backup
                  <input type="file" accept="application/json" onChange={importBackupJson} className="hidden" />
                </label>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Clean Fixed 5-Tab Bottom Bar */}
      <nav
        className={`fixed bottom-0 left-0 right-0 z-40 border-t px-2 py-2 ${
          isDark ? 'bg-slate-950/95 border-slate-800' : 'bg-white/95 border-slate-200'
        }`}
      >
        <div className="max-w-4xl mx-auto grid grid-cols-5 gap-1">
          {[
            ['home', 'Home', Home],
            ['edit', 'Edit', Film],
            ['live', 'Live', Radio],
            ['hub', 'Hub', Plug],
            ['settings', 'Settings', Settings]
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`py-2 rounded-xl text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition ${
                tab === id
                  ? 'bg-sky-500 text-slate-950'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
