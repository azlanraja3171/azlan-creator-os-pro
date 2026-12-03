import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles, Type, Search, ShieldCheck, Copy, Check, Timer, Calendar,
  Play, Pause, BarChart3, CheckSquare, Plus, Trash2
} from 'lucide-react';

const HOOK_PACKS = [
  { en: '3 things nobody tells you before starting this', ur: 'شروع کرنے سے پہلے کوئی یہ تین باتیں نہیں بتاتا', angle: 'Curiosity' },
  { en: 'Spent under £10 and got this exact result', ur: 'دس پاؤنڈ سے کم خرچ میں یہ نتیجہ ملا', angle: 'Value' },
  { en: 'Do not make this mistake on your first try', ur: 'پہلی کوشش میں یہ غلطی ہرگز نہ کریں', angle: 'Mistake' },
  { en: 'Watch what happens when you change one setting', ur: 'ایک سیٹنگ بدلنے پر دیکھیں کیا ہوتا ہے', angle: 'Secret' },
  { en: 'I tested this for 7 days so you do not have to', ur: 'میں نے سات دن آزمایا تاکہ آپ کا وقت بچے', angle: 'Challenge' },
  { en: 'The quiet detail that changed everything', ur: 'وہ چھوٹی سی بات جس نے سب کچھ بدل دیا', angle: 'Story' }
];

const AD_FLAGS = ['ad', 'sponsored', 'gifted', 'pr', 'affiliate', 'discount code', 'partner', 'paid'];

export default function BilingualStudio({ profile, proMode, onNotify, onSendToEditor, onSaveDraft }) {
  const [subTab, setSubTab] = useState('script');
  const [topic, setTopic] = useState('');
  const [hookVisual, setHookVisual] = useState('Strongest visual reveal in 0–0.5s');
  const [scriptEn, setScriptEn] = useState(
    'Start with a clear 3-second claim, show the real result immediately, and end with one useful takeaway.'
  );
  const [scriptUr, setScriptUr] = useState(
    'پہلے تین سیکنڈ میں واضح بات کہیں، فوراً اصل نتیجہ دکھائیں، اور آخر میں ایک مفید نکتہ دیں۔'
  );
  const [searchPhrase, setSearchPhrase] = useState('');
  const [hashtags, setHashtags] = useState('#creator #workflow #studio #tips');
  const [copiedId, setCopiedId] = useState('');

  // Teleprompter state
  const [prompterOn, setPrompterOn] = useState(false);
  const [prompterSpeed, setPrompterSpeed] = useState(2);
  const prompterRef = useRef(null);

  // Studio Scheduler & Pre-Flight state
  const [scheduleItems, setScheduleItems] = useState([
    { id: 's1', title: 'Short-form clip #1', date: new Date(Date.now() + 86400000).toISOString().slice(0, 10), status: 'Scheduled' }
  ]);
  const [newSchedTitle, setNewSchedTitle] = useState('');
  const [newSchedDate, setNewSchedDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [checks, setChecks] = useState({
    safeZone: true, audioClean: true, searchLine1: false, copyrightClear: true, adChecked: true
  });

  useEffect(() => {
    if (!prompterOn) return;
    const id = setInterval(() => {
      if (prompterRef.current) {
        prompterRef.current.scrollTop += prompterSpeed;
      }
    }, 60);
    return () => clearInterval(id);
  }, [prompterOn, prompterSpeed]);

  const words = scriptEn.trim() ? scriptEn.trim().split(/\s+/).length : 0;
  const estSeconds = Math.max(5, Math.round((words / 140) * 60));
  const tagList = hashtags.trim().split(/\s+/).filter(Boolean);
  const lower = `${topic} ${scriptEn} ${searchPhrase}`.toLowerCase();
  const adDetected = AD_FLAGS.some((f) => new RegExp(`\\b${f}\\b`, 'i').test(lower));

  const generateFromTopic = () => {
    const clean = topic.trim() || 'your topic';
    setHookVisual(`Show the finished ${clean} result in the first 0.5s`);
    setScriptEn(
      `Hook (0-3s): Here is the real truth about ${clean} in under 15 seconds.\nBody (3-9s): Focus on clean framing, crisp audio, and one specific detail viewers can use today.\nLoop Close (9-12s): Save this so you do not miss it next time.`
    );
    setScriptUr(
      `آغاز: ${clean} کے بارے میں اصل بات پندرہ سیکنڈ میں سنیں۔\nاصل نکتہ: صاف آواز، واضح منظر اور ایک کام کی بات پر توجہ دیں۔\nاختتام: اگلی بار کے لیے اسے محفوظ کر لیں۔`
    );
    setSearchPhrase(`${clean} honest guide UK`);
    setHashtags(`#${clean.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'topic'} #ukcreator #tips #guide`);
    onNotify('Bilingual script & SEO drafted locally', 'local');
  };

  const copyText = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
    setCopiedId(id);
    onNotify('Copied to clipboard', 'local');
    setTimeout(() => setCopiedId(''), 1400);
  };

  const addSchedule = () => {
    if (!newSchedTitle.trim()) return;
    setScheduleItems((prev) => [
      ...prev,
      { id: `s_${Date.now()}`, title: newSchedTitle.trim(), date: newSchedDate, status: 'Scheduled' }
    ]);
    setNewSchedTitle('');
    onNotify('Added to local 10-day planner', 'local');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5 bg-[var(--bg-surface)] p-1 rounded-xl border border-[var(--border-subtle)]">
          {[
            { id: 'script', label: 'Script & Urdu' },
            { id: 'prompter', label: 'Teleprompter' },
            { id: 'studio', label: 'Planner & Health' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                subTab === t.id ? 'bg-indigo-600 text-white' : 'text-[var(--text-soft)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 font-medium">
          LOCAL ENGINE · ZERO API KEY
        </span>
      </div>

      {subTab === 'script' && (
        <>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter video topic (e.g. weekend trip, desk setup, recipe)..."
                className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
              <button
                onClick={generateFromTopic}
                className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 text-sm font-medium transition"
              >
                Draft Bilingual Pack
              </button>
            </div>

            {proMode && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                <label className="block text-[11px] font-medium text-indigo-400 mb-1">0–3s Visual Hook Trigger</label>
                <input
                  value={hookVisual}
                  onChange={(e) => setHookVisual(e.target.value)}
                  className="w-full bg-transparent text-xs outline-none"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between text-xs text-[var(--text-soft)] mb-1">
                  <span className="flex items-center gap-1"><Type className="w-3.5 h-3.5" /> English Script</span>
                  <span className="flex items-center gap-1"><Timer className="w-3.5 h-3.5" /> ~{words}w · ~{estSeconds}s</span>
                </div>
                <textarea
                  rows={5}
                  value={scriptEn}
                  onChange={(e) => setScriptEn(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-[var(--text-soft)] mb-1">
                  <span>اردو نستعلیق اسکرپٹ (Urdu Nastaliq)</span>
                  <button
                    onClick={() => copyText('ur-script', scriptUr)}
                    className="inline-flex items-center gap-1 text-indigo-400 hover:underline"
                  >
                    {copiedId === 'ur-script' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === 'ur-script' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <textarea
                  rows={5}
                  value={scriptUr}
                  onChange={(e) => setScriptUr(e.target.value)}
                  className="urdu-nastaliq w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-base outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2">
                <Search className="w-4 h-4 text-[var(--text-soft)] shrink-0" />
                <input
                  value={searchPhrase}
                  onChange={(e) => setSearchPhrase(e.target.value)}
                  placeholder="Search SEO phrase (line 1 + spoken 0-5s)..."
                  className="w-full bg-transparent text-xs outline-none"
                />
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2">
                <input
                  value={hashtags}
                  onChange={(e) => setHashtags(e.target.value)}
                  placeholder="Up to 5 niche hashtags..."
                  className="w-full bg-transparent text-xs outline-none"
                />
                <span className={`text-[10px] shrink-0 font-semibold ${tagList.length > 5 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {tagList.length}/5
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                onClick={() => onSaveDraft({ title: topic || 'Untitled Script', scriptEn, scriptUr, searchPhrase, hashtags })}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-indigo-500 px-3.5 py-2 text-xs font-medium transition"
              >
                Save to Local Vault
              </button>
              <button
                onClick={() => onSendToEditor({ en: scriptEn, ur: scriptUr, label: topic || profile.creatorName || 'Overlay' })}
                className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-medium transition"
              >
                Send Bilingual Overlay to Studio Edit
              </button>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 flex items-start gap-2.5 text-xs">
              <ShieldCheck className={`w-4 h-4 mt-0.5 shrink-0 ${adDetected ? 'text-amber-400' : 'text-emerald-400'}`} />
              <div>
                <span className="font-semibold">UK ASA/CMA Disclosure Check: </span>
                {adDetected
                  ? 'Promotional wording detected — place a clear #Ad / Ad label upfront from 0s on screen and at the start of the caption.'
                  : 'No paid, gifted, or affiliate keywords detected. Add #Ad upfront if any item or venue is paid, gifted, or discounted.'}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h3 className="font-semibold text-sm mb-2.5 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" /> Bilingual Hook Library
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {HOOK_PACKS.map((h, i) => (
                <div key={i} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 flex flex-col justify-between gap-2">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-indigo-400 font-semibold">{h.angle}</span>
                    <p className="text-xs font-medium mt-0.5">{h.en}</p>
                    <p className="urdu-nastaliq text-sm text-[var(--text-soft)] mt-1">{h.ur}</p>
                  </div>
                  <button
                    onClick={() => {
                      setScriptEn((prev) => `${h.en}\n${prev}`);
                      setScriptUr((prev) => `${h.ur}\n${prev}`);
                      onNotify('Hook inserted into script', 'local');
                    }}
                    className="self-start text-xs px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-indigo-500 transition"
                  >
                    Insert Hook
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {subTab === 'prompter' && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold text-sm">On-Screen Teleprompter</h2>
            <div className="flex items-center gap-2">
              <label className="text-xs text-[var(--text-soft)]">Speed</label>
              <input
                type="range" min="1" max="6" value={prompterSpeed}
                onChange={(e) => setPrompterSpeed(Number(e.target.value))}
                className="w-20 accent-indigo-500"
              />
              <button
                onClick={() => setPrompterOn((v) => !v)}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-medium flex items-center gap-1.5"
              >
                {prompterOn ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {prompterOn ? 'Pause' : 'Start Scroll'}
              </button>
            </div>
          </div>
          <div
            ref={prompterRef}
            className="h-64 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 space-y-6"
          >
            <p className="text-lg font-medium leading-relaxed whitespace-pre-line">{scriptEn}</p>
            <p className="urdu-nastaliq text-xl text-indigo-300 whitespace-pre-line">{scriptUr}</p>
            <div className="h-32" />
          </div>
        </div>
      )}

      {subTab === 'studio' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" /> 10-Day Publishing Queue
            </h3>
            <div className="flex gap-2">
              <input
                value={newSchedTitle}
                onChange={(e) => setNewSchedTitle(e.target.value)}
                placeholder="Post title..."
                className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
              <input
                type="date"
                value={newSchedDate}
                onChange={(e) => setNewSchedDate(e.target.value)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-2 text-xs"
              />
              <button onClick={addSchedule} className="p-2 rounded-xl bg-indigo-600 text-white" aria-label="Add scheduled post">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {scheduleItems.map((it) => (
                <div key={it.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-medium">{it.title}</p>
                    <p className="text-[11px] text-[var(--text-soft)]">{it.date} · {it.status}</p>
                  </div>
                  <button
                    onClick={() => setScheduleItems((p) => p.filter((x) => x.id !== it.id))}
                    className="p-1.5 text-[var(--text-soft)] hover:text-rose-400"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-indigo-400" /> Pre-Publish Account Health Check
            </h3>
            <div className="space-y-2 text-xs">
              {[
                ['safeZone', 'Text sits inside 9:16 safe zone (clear of right rail & captions)'],
                ['audioClean', 'Audio levels balanced & commercial/licensed sound cleared'],
                ['searchLine1', 'Long-tail search phrase spoken in 0–5s & placed in caption line 1'],
                ['copyrightClear', 'No watermarks or unlicensed third-party clips'],
                ['adChecked', 'UK ASA/CMA #Ad disclosure checked']
              ].map(([key, label]) => (
                <label key={key} className="flex items-start gap-2.5 rounded-xl bg-[var(--bg-elevated)] p-2.5 border border-[var(--border-subtle)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checks[key]}
                    onChange={() => setChecks((c) => ({ ...c, [key]: !c[key] }))}
                    className="mt-0.5 accent-indigo-600"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[var(--text-soft)] pt-1">
              <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
              <span>{Object.values(checks).filter(Boolean).length}/5 pre-flight checks ready</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
