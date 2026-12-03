import React, { useEffect, useRef, useState } from 'react';
import { Languages, Mic, Square, Volume2, ArrowLeftRight, Copy, Type, Download } from 'lucide-react';
import { LANGUAGES, translateText, speakText } from '../services/translatorEngine';

const FONTS = [
  { name: 'Noto Nastaliq Urdu', family: '"Noto Nastaliq Urdu", serif', cat: 'Urdu / Arabic', rtl: true },
  { name: 'Gulzar Urdu Display', family: '"Gulzar", serif', cat: 'Urdu / Arabic', rtl: true },
  { name: 'Amiri Classic Arabic', family: '"Amiri", serif', cat: 'Urdu / Arabic', rtl: true },
  { name: 'Noto Naskh Arabic', family: '"Noto Naskh Arabic", serif', cat: 'Urdu / Arabic', rtl: true },
  { name: 'Plus Jakarta Sans', family: '"Plus Jakarta Sans", sans-serif', cat: 'Modern Sans' },
  { name: 'Inter Bold', family: '"Inter", sans-serif', cat: 'Modern Sans' },
  { name: 'Montserrat Black', family: '"Montserrat", sans-serif', cat: 'Modern Sans' },
  { name: 'Poppins Bold', family: '"Poppins", sans-serif', cat: 'Modern Sans' },
  { name: 'Space Grotesk', family: '"Space Grotesk", sans-serif', cat: 'Modern Sans' },
  { name: 'Rubik Bold', family: '"Rubik", sans-serif', cat: 'Modern Sans' },
  { name: 'Raleway Heavy', family: '"Raleway", sans-serif', cat: 'Modern Sans' },
  { name: 'Lato Black', family: '"Lato", sans-serif', cat: 'Modern Sans' },
  { name: 'Bebas Neue', family: '"Bebas Neue", sans-serif', cat: 'Viral Impact' },
  { name: 'Anton Impact', family: '"Anton", sans-serif', cat: 'Viral Impact' },
  { name: 'Oswald Bold', family: '"Oswald", sans-serif', cat: 'Viral Impact' },
  { name: 'Righteous Display', family: '"Righteous", sans-serif', cat: 'Viral Impact' },
  { name: 'Playfair Display', family: '"Playfair Display", serif', cat: 'Editorial Serif' },
  { name: 'Cinzel Luxury', family: '"Cinzel", serif', cat: 'Editorial Serif' },
  { name: 'Cormorant Garamond', family: '"Cormorant Garamond", serif', cat: 'Editorial Serif' },
  { name: 'Merriweather Bold', family: '"Merriweather", serif', cat: 'Editorial Serif' },
  { name: 'Dancing Script', family: '"Dancing Script", cursive', cat: 'Script / Signature' },
  { name: 'Pacifico', family: '"Pacifico", cursive', cat: 'Script / Signature' },
  { name: 'Lobster', family: '"Lobster", cursive', cat: 'Script / Signature' },
  { name: 'Caveat Handwritten', family: '"Caveat", cursive', cat: 'Script / Signature' },
  { name: 'JetBrains Mono', family: '"JetBrains Mono", monospace', cat: 'Tech / Code' }
];

function toUnicodeStyle(str, style) {
  const maps = { bold: [0x1D400, 0x1D41A, 0x1D7CE], italic: [0x1D434, 0x1D44E, null], script: [0x1D4D0, 0x1D4EA, null], mono: [0x1D670, 0x1D68A, 0x1D7F6], sansBold: [0x1D5D4, 0x1D5EE, 0x1D7EC] };
  const m = maps[style];
  if (!m) return str;
  return Array.from(str).map((ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCodePoint(m[0] + (code - 65));
    if (code >= 97 && code <= 122) return String.fromCodePoint(m[1] + (code - 97));
    if (m[2] && code >= 48 && code <= 57) return String.fromCodePoint(m[2] + (code - 48));
    return ch;
  }).join('');
}

export default function TranslatorFonts({ initialSub, onSendToEditor, toast }) {
  const [tab, setTab] = useState(initialSub || 'translator');
  const [fromLang, setFromLang] = useState('en');
  const [toLang, setToLang] = useState('ur');
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [engineLabel, setEngineLabel] = useState('');
  const [creatorMode, setCreatorMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);

  const [fontText, setFontText] = useState('Every Road Tells a Story · ہر سڑک کی ایک کہانی ہے');
  const [selectedFont, setSelectedFont] = useState(FONTS[0]);
  const [fontColor, setFontColor] = useState('#ffffff');
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [fontSize, setFontSize] = useState(50);
  const [bioInput, setBioInput] = useState('AzLan Lens · UK Travel & Food');

  useEffect(() => { if (initialSub) setTab(initialSub); }, [initialSub]);

  async function doTranslate(textOverride = null) {
    const txt = textOverride !== null ? textOverride : inputText;
    if (!txt.trim()) return;
    setBusy(true);
    const res = await translateText({ text: txt, from: fromLang, to: toLang, creatorThreeLine: creatorMode });
    setOutputText(res.translated);
    setEngineLabel(res.engine || '');
    setBusy(false);
    return res.translated;
  }

  function swapLanguages() {
    setFromLang(toLang);
    setToLang(fromLang);
    setInputText(outputText);
    setOutputText(inputText);
  }

  function toggleLiveInterpreter() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) { toast('Live mic requires Chrome, Edge, Android Chrome or iOS Safari'); return; }
    if (listening) { recRef.current?.stop(); setListening(false); return; }
    const rec = new SpeechRec();
    rec.lang = LANGUAGES.find((l) => l.code === fromLang)?.bcp || 'en-GB';
    rec.onresult = async (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript || '';
      setInputText(spoken);
      setListening(false);
      const translated = await doTranslate(spoken);
      if (translated) speakText(translated, toLang);
    };
    rec.onerror = () => { setListening(false); toast('Mic stopped or blocked — check mic permission'); };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  }

  function exportTransparentPNG() {
    const canvas = document.createElement('canvas');
    canvas.width = 1400;
    canvas.height = 420;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${fontSize * 1.3}px ${selectedFont.family}`;
    ctx.lineWidth = 10;
    ctx.strokeStyle = strokeColor;
    ctx.strokeText(fontText, canvas.width / 2, canvas.height / 2);
    ctx.fillStyle = fontColor;
    ctx.fillText(fontText, canvas.width / 2, canvas.height / 2);
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `azlan-title-${selectedFont.name.replace(/\s+/g, '_')}.png`;
    a.click();
    toast('Transparent PNG Title downloaded');
  }

  const isTargetRtl = LANGUAGES.find((l) => l.code === toLang)?.rtl;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink">Full Translator, Live Interpreter &amp; Font Studio</h1>
          <p className="text-xs text-muted">9 languages · Live Mic Interpreter · 25 Writing Fonts · Transparent PNG &amp; Bio Stylers</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setTab('translator')} className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${tab === 'translator' ? 'bg-indigo-600 text-white' : 'bg-card border border-line text-muted'}`}>
            <Languages className="h-4 w-4" /> Translator &amp; Interpreter
          </button>
          <button onClick={() => setTab('fonts')} className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${tab === 'fonts' ? 'bg-indigo-600 text-white' : 'bg-card border border-line text-muted'}`}>
            <Type className="h-4 w-4" /> 25+ Writing Fonts
          </button>
        </div>
      </div>

      {tab === 'translator' ? (
        <div className="rounded-2xl border border-line bg-card p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <select value={fromLang} onChange={(e) => setFromLang(e.target.value)} className="flex-1 min-w-[140px] rounded-xl border border-line bg-elevated p-2.5 text-sm text-ink">
              {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
            <button onClick={swapLanguages} className="rounded-xl bg-elevated border border-line p-2.5 text-ink"><ArrowLeftRight className="h-4 w-4" /></button>
            <select value={toLang} onChange={(e) => setToLang(e.target.value)} className="flex-1 min-w-[140px] rounded-xl border border-line bg-elevated p-2.5 text-sm text-ink">
              {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
            <label className="inline-flex items-center gap-2 rounded-xl border border-line bg-elevated px-3 py-2 text-xs font-bold text-amber-500 cursor-pointer">
              <input type="checkbox" checked={creatorMode} onChange={(e) => setCreatorMode(e.target.checked)} /> 3-Line Creator Mode
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <textarea rows={6} value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="Type or tap Live Mic Interpreter to speak..." className="w-full rounded-2xl border border-line bg-inset p-4 text-sm text-ink outline-none focus:border-indigo-500" />
              <div className="flex flex-wrap gap-2">
                <button onClick={() => doTranslate()} disabled={busy} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white">{busy ? 'Translating...' : 'Translate Now'}</button>
                <button onClick={toggleLiveInterpreter} className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold ${listening ? 'bg-rose-500 text-white animate-pulse' : 'bg-emerald-500/15 text-emerald-500'}`}>
                  {listening ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                  {listening ? 'Listening... Tap to Stop' : 'Live Mic Interpreter'}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className={`min-h-[156px] w-full rounded-2xl border border-line bg-inset p-4 text-base text-ink whitespace-pre-wrap ${isTargetRtl && !creatorMode ? 'urdu-text text-xl text-amber-500' : ''}`}>
                {outputText || <span className="text-xs text-muted font-sans">Translation appears here...</span>}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => speakText(outputText, toLang)} className="inline-flex items-center gap-1.5 rounded-xl bg-elevated border border-line px-3.5 py-2 text-xs font-bold text-ink"><Volume2 className="h-3.5 w-3.5" /> Speak</button>
                <button onClick={() => { navigator.clipboard?.writeText(outputText); toast('Copied'); }} className="inline-flex items-center gap-1.5 rounded-xl bg-elevated border border-line px-3.5 py-2 text-xs font-bold text-ink"><Copy className="h-3.5 w-3.5" /> Copy</button>
                <button onClick={() => onSendToEditor(inputText, outputText)} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-500">To Media Studio</button>
                {engineLabel && <span className="text-[11px] text-muted ml-auto">{engineLabel}</span>}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl border border-line bg-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-ink">25-Font Typography &amp; Transparent PNG Exporter</h2>
              <button onClick={exportTransparentPNG} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950"><Download className="h-4 w-4" /> Export Transparent PNG</button>
            </div>
            <input value={fontText} onChange={(e) => setFontText(e.target.value)} className="w-full rounded-xl border border-line bg-elevated px-4 py-3 text-sm text-ink" />
            <div className="flex flex-wrap items-center gap-4 text-xs text-ink">
              <label className="flex items-center gap-2">Text <input type="color" value={fontColor} onChange={(e) => setFontColor(e.target.value)} /></label>
              <label className="flex items-center gap-2">Outline <input type="color" value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)} /></label>
              <label className="flex items-center gap-2">Size {fontSize}px <input type="range" min="24" max="88" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="accent-indigo-500" /></label>
            </div>
            <div className="rounded-2xl border border-dashed border-line bg-slate-950 p-8 text-center overflow-x-auto">
              <div style={{ fontFamily: selectedFont.family, fontSize: `${fontSize}px`, color: fontColor, direction: selectedFont.rtl ? 'rtl' : 'ltr', lineHeight: selectedFont.rtl ? 2.2 : 1.25, WebkitTextStroke: `1.5px ${strokeColor}` }}>
                {fontText}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {FONTS.map((f) => (
                <button key={f.name} onClick={() => setSelectedFont(f)} className={`rounded-xl border p-2.5 text-left transition ${selectedFont.name === f.name ? 'border-indigo-500 bg-indigo-500/15' : 'border-line bg-elevated'}`}>
                  <div className="text-[10px] text-muted">{f.cat}</div>
                  <div className="text-sm text-ink truncate mt-0.5" style={{ fontFamily: f.family }}>{f.name}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-card p-5 space-y-3">
            <h2 className="font-bold text-ink text-sm">Unicode Social Bio &amp; Caption Styler</h2>
            <input value={bioInput} onChange={(e) => setBioInput(e.target.value)} className="w-full rounded-xl border border-line bg-elevated px-3.5 py-2.5 text-sm text-ink" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {[{ id: 'bold', label: 'Bold Serif' }, { id: 'sansBold', label: 'Clean Bold Sans' }, { id: 'italic', label: 'Italic Editorial' }, { id: 'script', label: 'Signature Script' }, { id: 'mono', label: 'Tech Monospace' }].map((s) => {
                const styled = toUnicodeStyle(bioInput, s.id);
                return (
                  <div key={s.id} className="flex items-center justify-between gap-2 rounded-xl bg-elevated px-3.5 py-2.5">
                    <div className="min-w-0">
                      <div className="text-[10px] text-muted">{s.label}</div>
                      <div className="text-sm text-ink truncate">{styled}</div>
                    </div>
                    <button onClick={() => { navigator.clipboard?.writeText(styled); toast(`${s.label} copied`); }} className="rounded-lg bg-indigo-500/15 px-2.5 py-1 text-xs font-bold text-indigo-500 shrink-0">Copy</button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}