import React, { useState } from 'react';
import { Sparkles, Type, Search, ShieldCheck, Copy, Check, Timer } from 'lucide-react';

const HOOK_PACKS = [
  {
    en: '3 things nobody tells you before starting this',
    ur: 'شروع کرنے سے پہلے کوئی یہ تین باتیں نہیں بتاتا',
    angle: 'Curiosity'
  },
  {
    en: 'Spent under £10 and got this exact result',
    ur: 'دس پاؤنڈ سے کم خرچ میں یہ نتیجہ ملا',
    angle: 'Value'
  },
  {
    en: 'Do not make this mistake on your first try',
    ur: 'پہلی کوشش میں یہ غلطی ہرگز نہ کریں',
    angle: 'Mistake'
  },
  {
    en: 'Watch what happens when you change one setting',
    ur: 'ایک سیٹنگ بدلنے پر دیکھیں کیا ہوتا ہے',
    angle: 'Secret'
  }
];

const AD_FLAGS = ['ad', 'sponsored', 'gifted', 'pr', 'affiliate', 'discount code', 'partner', 'paid'];

export default function BilingualStudio({ profile, onNotify, onSendToEditor }) {
  const [topic, setTopic] = useState('');
  const [scriptEn, setScriptEn] = useState(
    'Start with a clear 3-second claim, show the real result immediately, and end with a practical takeaway.'
  );
  const [scriptUr, setScriptUr] = useState(
    'پہلے تین سیکنڈ میں واضح بات کہیں، فوراً اصل نتیجہ دکھائیں، اور آخر میں ایک مفید نکتہ دیں۔'
  );
  const [searchPhrase, setSearchPhrase] = useState('');
  const [copiedId, setCopiedId] = useState('');

  const words = scriptEn.trim() ? scriptEn.trim().split(/\s+/).length : 0;
  const estSeconds = Math.max(5, Math.round((words / 140) * 60));

  const lower = `${topic} ${scriptEn} ${searchPhrase}`.toLowerCase();
  const adDetected = AD_FLAGS.some((f) => new RegExp(`\b${f}\b`, 'i').test(lower));

  const generateFromTopic = () => {
    const clean = topic.trim() || 'your topic';
    setScriptEn(
      `Hook: Here is the real truth about ${clean} in under 15 seconds.\nMain point: Focus on clear framing, clean audio, and one helpful detail.\nClose: Save this checklist for your next post.`
    );
    setScriptUr(
      `آغاز: ${clean} کے بارے میں اصل بات پندرہ سیکنڈ میں سنیں۔\nاصل نکتہ: صاف آواز، واضح منظر اور ایک کام کی بات پر توجہ دیں۔\nاختتام: اگلی پوسٹ کے لیے یہ فہرست محفوظ رکھیں۔`
    );
    if (!searchPhrase.trim()) {
      setSearchPhrase(`${clean} guide tips UK`);
    }
    onNotify('Bilingual script drafted locally', 'local');
  };

  const copyText = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
    setCopiedId(id);
    onNotify('Copied to clipboard', 'local');
    setTimeout(() => setCopiedId(''), 1400);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <h2 className="font-semibold text-sm">Bilingual Script, Hooks & SEO</h2>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-medium">
            LOCAL ENGINE · NO API KEY
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter a topic (e.g. weekend trip, budget meal, setup)..."
            className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
          />
          <button
            onClick={generateFromTopic}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 text-sm font-medium transition"
          >
            Draft Bilingual Script
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div className="flex items-center justify-between text-xs text-[var(--text-soft)] mb-1">
              <span className="flex items-center gap-1"><Type className="w-3.5 h-3.5" /> English Script</span>
              <span className="flex items-center gap-1"><Timer className="w-3.5 h-3.5" /> ~{words}w · ~{estSeconds}s</span>
            </div>
            <textarea
              rows={4}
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
              rows={4}
              value={scriptUr}
              onChange={(e) => setScriptUr(e.target.value)}
              className="urdu-nastaliq w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-base outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 flex-1">
            <Search className="w-4 h-4 text-[var(--text-soft)] shrink-0" />
            <input
              value={searchPhrase}
              onChange={(e) => setSearchPhrase(e.target.value)}
              placeholder="Primary search phrase for title & caption line 1..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs outline-none focus:border-indigo-500"
            />
          </div>
          <button
            onClick={() => onSendToEditor({ en: scriptEn, ur: scriptUr, label: topic || profile.creatorName || 'Overlay' })}
            className="rounded-xl border border-indigo-500/40 bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20 px-3.5 py-2 text-xs font-medium transition"
          >
            Send Overlay to Studio Edit
          </button>
        </div>

        <div className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 flex items-start gap-2.5 text-xs">
          <ShieldCheck className={`w-4 h-4 mt-0.5 shrink-0 ${adDetected ? 'text-amber-400' : 'text-emerald-400'}`} />
          <div>
            <span className="font-semibold">UK Disclosure Check (Local Rule Check): </span>
            {adDetected
              ? 'Ad/promotion wording detected — place a clear #Ad / Ad label upfront from the start of the video and caption.'
              : 'No paid/gifted/affiliate terms detected. Add #Ad at the start if any item or post is paid, gifted, or discounted.'}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h3 className="font-semibold text-sm mb-2.5">Ready-to-Use Bilingual Hooks</h3>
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
                  onNotify('Hook added to bilingual script', 'local');
                }}
                className="self-start text-xs px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-indigo-500 transition"
              >
                Use Hook
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
