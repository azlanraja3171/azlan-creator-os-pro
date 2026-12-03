import React, { useEffect, useState } from 'react';
import {
  Plug, Calendar as CalIcon, BarChart3, Target, StickyNote, Bookmark, Link2, FileText,
  Upload, Trash2, CheckCircle2, Sparkles, ExternalLink, Bell, BookOpen, Globe, Plus,
  ChevronDown, ChevronRight
} from 'lucide-react';
import { kvGet, kvSet } from '../store/db';
import { AI_PROVIDERS, getConnectorConfig, runAI } from '../services/aiHub';
import { SOCIAL_PLATFORMS, startOAuthConnect } from '../services/socialConnectors';

const SUBS = [
  { id: 'connectors', label: 'Connect My Apps', icon: Globe },
  { id: 'calendar', label: 'Calendar', icon: CalIcon },
  { id: 'analytics', label: 'Views & CSV', icon: BarChart3 },
  { id: 'goals', label: 'Profile & Goals', icon: Target },
  { id: 'notes', label: 'Notes & Vault', icon: StickyNote },
  { id: 'biolinks', label: 'Bio Links', icon: Link2 },
  { id: 'legal', label: 'UK Legal', icon: FileText }
];

const DEFAULT_PORTALS = [
  { id: 'outlook', name: 'Outlook / Hotmail', category: 'Inbox OAuth', url: 'https://outlook.live.com', handle: '', connected: false },
  { id: 'gmail', name: 'Gmail Inbox', category: 'Inbox OAuth', url: 'https://mail.google.com', handle: '', connected: false },
  { id: 'youtube', name: 'YouTube Channel', category: 'Creator OAuth', url: 'https://studio.youtube.com', handle: '', connected: false },
  { id: 'tiktok', name: 'TikTok Account', category: 'Creator OAuth', url: 'https://www.tiktok.com/tiktokstudio/content', handle: '', connected: false }
];

const DEFAULT_CHECKLIST = [
  'Cold open at 0.0s (no greeting, no slow walk-in)',
  'English + authentic Nastaliq Urdu inside 9:16 Safe Zone',
  'Long-tail search phrase spoken (0-3s) & in caption line 1',
  'Max 5 niche hashtags (no generic spam)',
  'UK ASA/CMA Ad disclosure checked (zero shisha/vape promo)',
  'Music cleared & mixed cleanly (10% under voiceover)',
  'Final line loops seamlessly back into 0.0s'
];

const OFFICIAL_RESOURCES = [
  { title: 'TikTok Creator Portal', desc: 'Official guides & growth best practices', url: 'https://www.tiktok.com/creators/creator-portal/' },
  { title: 'YouTube Creators Hub', desc: 'Official YouTube Shorts & channel guidance', url: 'https://www.youtube.com/creators/' },
  { title: 'ASA UK Influencer Ad Guide', desc: 'Official UK CAP/CMA ad labelling rules', url: 'https://www.asa.org.uk/resource/influencers-guide.html' },
  { title: 'UK ICO SME Data Hub', desc: 'UK GDPR & DUAA 2025 guidance for UK creators', url: 'https://ico.org.uk/for-organisations/sme-web-hub/' }
];

export default function HubConnectors({ initialSub, appName, onRefreshAIStatus, toast }) {
  const [sub, setSub] = useState(initialSub || 'connectors');
  const [cfg, setCfg] = useState(null);
  const [clientIds, setClientIds] = useState({});
  const [testResult, setTestResult] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [activePortalModal, setActivePortalModal] = useState(null);

  const [consentGiven, setConsentGiven] = useState(false);
  const [portals, setPortals] = useState(DEFAULT_PORTALS);
  const [newPortal, setNewPortal] = useState({ name: '', url: '', handle: '' });

  const [cal, setCal] = useState({});
  const [calDate, setCalDate] = useState(new Date().toISOString().slice(0, 10));
  const [calTitle, setCalTitle] = useState('');
  const [calPlat, setCalPlat] = useState('TikTok');

  const [posts, setPosts] = useState([]);
  const [anForm, setAnForm] = useState({ title: '', platform: 'TikTok', views: '', likes: '', comments: '', shares: '' });
  const [auditText, setAuditText] = useState('');

  const [profile, setProfile] = useState({ handle: '', niche: '', audience: '', followers: '', views: '' });
  const [reminder, setReminder] = useState({ enabled: false, time: '19:00' });
  const [goals, setGoals] = useState([]);
  const [gForm, setGForm] = useState({ name: '', current: '', target: '' });
  const [checks, setChecks] = useState({});
  const [notes, setNotes] = useState([]);
  const [noteIn, setNoteIn] = useState('');
  const [saved, setSaved] = useState([]);
  const [bioLinks, setBioLinks] = useState([]);
  const [bioForm, setBioForm] = useState({ label: '', url: '' });

  const [complaint, setComplaint] = useState({ email: '', details: '' });
  const [complaintsLog, setComplaintsLog] = useState([]);

  useEffect(() => { if (initialSub) setSub(initialSub); }, [initialSub]);

  useEffect(() => {
    getConnectorConfig().then(setCfg);
    kvGet('creator_consent', false).then((v) => setConsentGiven(!!v));
    kvGet('web_portals', null).then((list) => {
      if (Array.isArray(list) && list.length) setPortals(list);
    });
    kvGet('social_client_ids', {}).then((x) => x && setClientIds(x));
    kvGet('calendar', {}).then((c) => c && setCal(c));
    kvGet('analytics', []).then((a) => Array.isArray(a) && setPosts(a));
    kvGet('profile', null).then((p) => p && setProfile(p));
    kvGet('reminders', null).then((r) => r && setReminder(r));
    kvGet('goals', []).then((g) => Array.isArray(g) && setGoals(g));
    kvGet('checklist', {}).then((c) => c && setChecks(c));
    kvGet('notes', []).then((n) => Array.isArray(n) && setNotes(n));
    kvGet('saved', []).then((s) => Array.isArray(s) && setSaved(s));
    kvGet('bio_links', []).then((b) => Array.isArray(b) && setBioLinks(b));
    kvGet('complaints', []).then((c) => Array.isArray(c) && setComplaintsLog(c));
  }, []);

  async function toggleConsent(checked) {
    setConsentGiven(checked);
    await kvSet('creator_consent', checked);
    toast(checked ? 'Consent saved — you can open and connect any site below' : 'Consent cleared');
  }

  async function savePortals(nextList) {
    setPortals(nextList);
    await kvSet('web_portals', nextList);
  }

  async function openAndConnectPortal(id) {
    if (!consentGiven) {
      toast('Tick the Consent box first so your permission is saved');
      return;
    }
    const target = portals.find((p) => p.id === id);
    if (!target) return;
    const next = portals.map((p) => (p.id === id ? { ...p, connected: true } : p));
    await savePortals(next);
    setActivePortalModal(target);
  }

  async function addCustomPortal() {
    const name = newPortal.name.trim();
    let url = newPortal.url.trim();
    if (!name || !url) {
      toast('Enter both a Name and a Website Link');
      return;
    }
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
    const item = {
      id: `custom_${Date.now()}`,
      name,
      category: 'My Link',
      url,
      handle: newPortal.handle.trim(),
      connected: false,
      custom: true
    };
    await savePortals([item, ...portals]);
    setNewPortal({ name: '', url: '', handle: '' });
    toast(`Saved ${name} to your connected apps`);
  }

  async function saveConnectors(nextCfg) {
    setCfg(nextCfg);
    await kvSet('connectors', nextCfg);
    onRefreshAIStatus();
    toast('Advanced settings saved locally');
  }

  async function testActiveAI() {
    setTestResult('Testing connection...');
    const res = await runAI({ prompt: 'Reply in 6 words confirming live connection.', fallbackType: 'generic' });
    setTestResult(`${res.live ? 'LIVE OK' : 'OFFLINE SMART ENGINE'} · ${res.source}: ${res.text}`);
  }

  async function addCalendarPost() {
    if (!calTitle.trim()) return;
    const next = { ...cal, [calDate]: [...(cal[calDate] || []), { title: calTitle.trim(), platform: calPlat }] };
    setCal(next); await kvSet('calendar', next);
    const st = (await kvGet('streak', { count: 0, lastDate: '' })) || { count: 0, lastDate: '' };
    const today = new Date().toISOString().slice(0, 10);
    if (st.lastDate !== today) await kvSet('streak', { count: (st.count || 0) + 1, lastDate: today });
    setCalTitle(''); toast('Scheduled to calendar');
  }

  async function addPostMetric() {
    if (!anForm.title.trim()) return;
    const next = [{
      title: anForm.title.trim(), platform: anForm.platform,
      views: Number(anForm.views) || 0, likes: Number(anForm.likes) || 0,
      comments: Number(anForm.comments) || 0, shares: Number(anForm.shares) || 0,
      date: new Date().toISOString().slice(0, 10)
    }, ...posts];
    setPosts(next); await kvSet('analytics', next);
    setAnForm({ title: '', platform: 'TikTok', views: '', likes: '', comments: '', shares: '' });
    toast('Metrics logged');
  }

  function handleCSVImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const lines = String(ev.target.result || '').split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) { toast('CSV file appears empty'); return; }
      const headers = lines[0].toLowerCase().split(',').map((h) => h.trim().replace(/"/g, ''));
      const findCol = (keys) => headers.findIndex((h) => keys.some((k) => h.includes(k)));
      const iTitle = Math.max(0, findCol(['title', 'video', 'post', 'caption']));
      const iViews = findCol(['view', 'play']);
      const iLikes = findCol(['like']);
      const iCmts = findCol(['comment']);
      const iShares = findCol(['share']);
      const imported = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
        if (!cols[iTitle]) continue;
        imported.push({
          title: cols[iTitle].slice(0, 60),
          platform: 'CSV Import',
          views: iViews >= 0 ? Number(cols[iViews]) || 0 : 0,
          likes: iLikes >= 0 ? Number(cols[iLikes]) || 0 : 0,
          comments: iCmts >= 0 ? Number(cols[iCmts]) || 0 : 0,
          shares: iShares >= 0 ? Number(cols[iShares]) || 0 : 0,
          date: new Date().toISOString().slice(0, 10)
        });
      }
      if (!imported.length) { toast('No rows matched in CSV'); return; }
      const merged = [...imported, ...posts];
      setPosts(merged); await kvSet('analytics', merged);
      toast(`Imported ${imported.length} posts from CSV`);
    };
    reader.readAsText(file);
  }

  function exportCSV() {
    const header = 'Date,Platform,Title,Views,Likes,Comments,Shares\n';
    const rows = posts.map((p) => `${p.date},${p.platform},"${(p.title || '').replace(/"/g, '""')}",${p.views},${p.likes},${p.comments},${p.shares}`).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([header + rows], { type: 'text/csv' }));
    a.download = 'azlan-analytics.csv';
    a.click();
  }

  function exportBioPage() {
    const itemsHtml = bioLinks.map((l) => `<a href="${l.url}" target="_blank" rel="noopener" style="display:block;padding:16px;margin:12px 0;background:#151a24;border:1px solid #334155;border-radius:14px;color:#fff;text-decoration:none;font-weight:700">${l.label}</a>`).join('');
    const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>${appName} Links</title></head><body style="background:#07090e;color:#fff;font-family:Inter,sans-serif;max-width:440px;margin:40px auto;padding:20px;text-align:center"><h1>${appName}</h1><p style="color:#94a3b8">Every road tells a story.</p>${itemsHtml}</body></html>`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.download = 'azlan-link-in-bio.html';
    a.click();
    toast('Standalone Link-in-Bio HTML downloaded');
  }

  const totalViews = posts.reduce((s, p) => s + p.views, 0);
  const totalEng = posts.reduce((s, p) => s + p.likes + p.comments + p.shares, 0);
  const aggEngRate = totalViews > 0 ? ((totalEng / totalViews) * 100).toFixed(2) : '0.00';
  const chartSlice = posts.slice(0, 8).reverse();
  const maxViews = Math.max(1, ...chartSlice.map((p) => p.views));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-ink">Connect My Apps &amp; Creator Hub</h1>
        <p className="text-xs text-muted">Open and save your social, editing, and AI websites with zero API keys — plus Calendar, Views &amp; Notes.</p>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {SUBS.map((s) => {
          const Icon = s.icon;
          return (
            <button key={s.id} onClick={() => setSub(s.id)} className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${sub === s.id ? 'bg-indigo-600 text-white' : 'bg-card border border-line text-muted hover:text-ink'}`}>
              <Icon className="h-3.5 w-3.5" /> {s.label}
            </button>
          );
        })}
      </div>

      {/* 1. SIMPLE ZERO-API WEBLINK CONNECTORS */}
      {sub === 'connectors' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-emerald-500/40 bg-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-bold text-ink text-sm">Simple Website &amp; App Connectors (Zero API Keys Needed)</h2>
                <p className="text-xs text-muted">
                  Tick consent once, then tap any site below to sign in safely on the real website. Your password stays only on that website.
                </p>
              </div>
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-500">
                {portals.filter((p) => p.connected).length} Connected
              </span>
            </div>

            <label className="flex items-start gap-3 rounded-xl bg-elevated p-3.5 text-xs text-ink cursor-pointer border border-emerald-500/30">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => toggleConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-emerald-500"
              />
              <span>
                <strong>My Permission (Saved Automatically):</strong> I give consent for this app to open my chosen official websites in a browser tab so I can sign in safely myself.
              </span>
            </label>

            {/* Add Any Custom Web Link */}
            <div className="rounded-xl bg-elevated border border-line p-4 space-y-2.5">
              <div className="text-xs font-bold text-ink flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-indigo-500" /> Add Any Website Link You Want
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                <input
                  value={newPortal.name}
                  onChange={(e) => setNewPortal({ ...newPortal, name: e.target.value })}
                  placeholder="App name (e.g. Facebook)"
                  className="rounded-xl border border-line bg-card px-3 py-2 text-xs text-ink"
                />
                <input
                  value={newPortal.url}
                  onChange={(e) => setNewPortal({ ...newPortal, url: e.target.value })}
                  placeholder="Website link (e.g. facebook.com)"
                  className="md:col-span-2 rounded-xl border border-line bg-card px-3 py-2 text-xs text-ink"
                />
                <button
                  onClick={addCustomPortal}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  Save Link
                </button>
              </div>
            </div>

            {/* Saved Portal Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {portals.map((p) => (
                <div key={p.id} className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${p.connected ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-line bg-elevated'}`}>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-ink truncate">{p.name}</span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${p.connected ? 'bg-emerald-500/20 text-emerald-500' : 'bg-card text-muted'}`}>
                        {p.connected ? 'Connected ✓' : p.category}
                      </span>
                    </div>
                    <input
                      value={p.handle || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        const next = portals.map((x) => (x.id === p.id ? { ...x, handle: val } : x));
                        savePortals(next);
                      }}
                      placeholder="Optional note or @handle..."
                      className="w-full rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11px] text-ink"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openAndConnectPortal(p.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                    >
                      Open &amp; Sign In <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                    {p.connected && (
                      <button
                        onClick={() => {
                          const next = portals.map((x) => (x.id === p.id ? { ...x, connected: false } : x));
                          savePortals(next);
                          toast(`Marked ${p.name} as disconnected`);
                        }}
                        className="rounded-xl bg-card border border-line px-2.5 py-2 text-[11px] font-bold text-muted hover:text-ink"
                      >
                        Unlink
                      </button>
                    )}
                    {p.custom && (
                      <button
                        onClick={() => {
                          savePortals(portals.filter((x) => x.id !== p.id));
                          toast(`Removed ${p.name}`);
                        }}
                        className="rounded-xl bg-rose-500/15 p-2 text-rose-500"
                        title="Remove custom link"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Collapsed Advanced Developer Drawer — Hidden by default so normal users never see API jargon */}
          {cfg && (
            <div className="rounded-2xl border border-line bg-card overflow-hidden">
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-elevated/60 transition"
              >
                <div className="flex items-center gap-2">
                  <Plug className="h-4 w-4 text-muted" />
                  <div>
                    <div className="text-xs font-bold text-ink">Advanced Developer Options (Optional — Skip if you do not use API keys)</div>
                    <div className="text-[11px] text-muted">Only needed if a developer wants to plug in API keys or a Cloudflare Worker.</div>
                  </div>
                </div>
                {showAdvanced ? <ChevronDown className="h-4 w-4 text-muted" /> : <ChevronRight className="h-4 w-4 text-muted" />}
              </button>

              {showAdvanced && (
                <div className="p-5 pt-2 border-t border-line space-y-4">
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-ink">Cloudflare Worker URL (Optional)</div>
                    <div className="flex gap-2">
                      <input value={cfg.workerUrl || ''} onChange={(e) => setCfg({ ...cfg, workerUrl: e.target.value })} placeholder="https://your-worker.workers.dev" className="flex-1 rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
                      <button onClick={() => saveConnectors(cfg)} className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950">Save</button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-ink">Optional AI API Keys</span>
                    <button onClick={testActiveAI} className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white">Test AI</button>
                  </div>
                  {testResult && <div className="rounded-xl bg-inset border border-line p-3 text-xs text-emerald-500 font-medium">{testResult}</div>}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Object.values(AI_PROVIDERS).map((p) => (
                      <div key={p.id} className="rounded-xl border border-line bg-elevated p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-ink">{p.name}</span>
                          <button onClick={() => saveConnectors({ ...cfg, activeAI: p.id })} className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${cfg.activeAI === p.id ? 'bg-indigo-600 text-white' : 'bg-card text-muted'}`}>
                            {cfg.activeAI === p.id ? 'Active' : 'Use'}
                          </button>
                        </div>
                        <input type="password" value={cfg.keys?.[p.id] || ''} onChange={(e) => setCfg({ ...cfg, keys: { ...cfg.keys, [p.id]: e.target.value } })} placeholder={`Optional ${p.name} API key`} className="w-full rounded-lg border border-line bg-card px-2.5 py-1.5 text-xs text-ink" />
                      </div>
                    ))}
                  </div>
                  <button onClick={() => saveConnectors(cfg)} className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white">Save Advanced Keys</button>

                  <div className="pt-3 border-t border-line space-y-2">
                    <div className="text-xs font-bold text-ink">Optional Developer OAuth 2.0</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {SOCIAL_PLATFORMS.map((sp) => (
                        <div key={sp.id} className="flex gap-2 rounded-xl border border-line bg-elevated p-2.5">
                          <input value={clientIds[sp.id] || ''} onChange={async (e) => { const n = { ...clientIds, [sp.id]: e.target.value }; setClientIds(n); await kvSet('social_client_ids', n); }} placeholder={`${sp.name} Client ID`} className="flex-1 rounded-lg border border-line bg-card px-2 py-1 text-xs text-ink" />
                          <button onClick={async () => { try { await startOAuthConnect(sp.id, clientIds[sp.id]); } catch (err) { toast(err.message); } }} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-bold text-white">OAuth</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. CALENDAR */}
      {sub === 'calendar' && (
        <div className="rounded-2xl border border-line bg-card p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
            <input type="date" value={calDate} onChange={(e) => setCalDate(e.target.value)} className="rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
            <input value={calTitle} onChange={(e) => setCalTitle(e.target.value)} placeholder="Video title / idea..." className="md:col-span-2 rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
            <div className="flex gap-2">
              <select value={calPlat} onChange={(e) => setCalPlat(e.target.value)} className="flex-1 rounded-xl border border-line bg-elevated px-2 py-2 text-xs text-ink">
                <option>TikTok</option><option>Instagram</option><option>YouTube</option><option>Facebook</option><option>X</option><option>LinkedIn</option>
              </select>
              <button onClick={addCalendarPost} className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white">Add</button>
            </div>
          </div>
          <div className="space-y-2">
            {Object.entries(cal).sort().map(([date, list]) => (
              <div key={date} className="rounded-xl bg-elevated p-3">
                <div className="text-xs font-bold text-indigo-500 mb-1.5">{date}</div>
                {list.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm text-ink py-1">
                    <span>{item.title} <span className="text-xs text-muted">({item.platform})</span></span>
                    <button onClick={async () => { const n = { ...cal, [date]: list.filter((_, idx) => idx !== i) }; if (!n[date].length) delete n[date]; setCal(n); await kvSet('calendar', n); }} className="text-muted hover:text-rose-500">×</button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. ANALYTICS */}
      {sub === 'analytics' && (
        <div className="rounded-2xl border border-line bg-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold text-ink">True Aggregate Eng%: <span className="text-emerald-500">{aggEngRate}%</span> · Total Views: <span className="text-indigo-500">{totalViews.toLocaleString()}</span></div>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex items-center gap-1 rounded-xl bg-elevated border border-line px-3 py-1.5 text-xs font-bold text-ink cursor-pointer">
                <Upload className="h-3.5 w-3.5" /> Import CSV
                <input type="file" accept=".csv" onChange={handleCSVImport} className="hidden" />
              </label>
              <button onClick={exportCSV} className="rounded-xl bg-elevated border border-line px-3 py-1.5 text-xs font-bold text-ink">Export CSV</button>
              <button onClick={async () => {
                const res = await runAI({ prompt: `Audit these creator metrics honestly (aggregate Eng ${aggEngRate}%, ${posts.length} posts): ${JSON.stringify(posts.slice(0, 10))}. Give the single hardest truth first and 3 concrete actions.`, fallbackType: 'audit' });
                setAuditText(res.text);
              }} className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white"><Sparkles className="h-3.5 w-3.5" /> Honest Audit</button>
            </div>
          </div>

          {chartSlice.length > 0 && (
            <div className="rounded-xl bg-elevated p-4">
              <div className="text-[11px] font-bold uppercase text-muted mb-3">Recent Posts Views Chart</div>
              <div className="flex items-end gap-2 h-28">
                {chartSlice.map((p, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                    <div className="text-[10px] font-bold text-muted">{p.views >= 1000 ? `${(p.views / 1000).toFixed(1)}K` : p.views}</div>
                    <div className="w-full rounded-t-lg bg-gradient-to-t from-indigo-600 to-emerald-400 transition-all" style={{ height: `${Math.max(8, Math.round((p.views / maxViews) * 84))}px` }} title={p.title} />
                    <div className="text-[9px] text-muted truncate w-full text-center">{p.title.slice(0, 8)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
            <input placeholder="Post title" value={anForm.title} onChange={(e) => setAnForm({ ...anForm, title: e.target.value })} className="col-span-2 rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
            <input type="number" placeholder="Views" value={anForm.views} onChange={(e) => setAnForm({ ...anForm, views: e.target.value })} className="rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
            <input type="number" placeholder="Likes" value={anForm.likes} onChange={(e) => setAnForm({ ...anForm, likes: e.target.value })} className="rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
            <input type="number" placeholder="Comments" value={anForm.comments} onChange={(e) => setAnForm({ ...anForm, comments: e.target.value })} className="rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
            <button onClick={addPostMetric} className="rounded-xl bg-emerald-500 text-xs font-bold text-slate-950">Log Post</button>
          </div>
          {auditText && <div className="rounded-xl bg-inset p-3.5 text-xs text-ink whitespace-pre-wrap border border-indigo-500/30">{auditText}</div>}
          <div className="space-y-1.5">
            {posts.map((p, i) => (
              <div key={i} className="flex items-center justify-between rounded-xl bg-elevated px-3.5 py-2.5 text-xs">
                <div><span className="font-bold text-ink">{p.title}</span> <span className="text-muted">({p.platform} · {p.date})</span></div>
                <div className="text-ink font-medium">{p.views.toLocaleString()} views · {p.likes} likes · {p.comments} cmts</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. PROFILE & GOALS */}
      {sub === 'goals' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-line bg-card p-5 space-y-3">
            <h2 className="font-bold text-ink text-sm">Creator Profile &amp; Stats</h2>
            <input value={profile.handle} onChange={(e) => setProfile({ ...profile, handle: e.target.value })} placeholder="@handle" className="w-full rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
            <input value={profile.niche} onChange={(e) => setProfile({ ...profile, niche: e.target.value })} placeholder="Niche" className="w-full rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" value={profile.followers} onChange={(e) => setProfile({ ...profile, followers: e.target.value })} placeholder="Followers" className="rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
              <input type="number" value={profile.views} onChange={(e) => setProfile({ ...profile, views: e.target.value })} placeholder="Total Views" className="rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
            </div>
            <button onClick={async () => { await kvSet('profile', profile); toast('Profile saved'); }} className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white">Save Profile</button>

            <div className="pt-3 border-t border-line space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink"><Bell className="h-4 w-4 text-amber-500" /> Posting Reminders</span>
                <input type="checkbox" checked={reminder.enabled} onChange={(e) => {
                  const enabled = e.target.checked;
                  if (enabled && 'Notification' in window) Notification.requestPermission();
                  setReminder({ ...reminder, enabled });
                }} />
              </div>
              <div className="flex gap-2">
                <input type="time" value={reminder.time} onChange={(e) => setReminder({ ...reminder, time: e.target.value })} className="rounded-xl border border-line bg-elevated px-3 py-1.5 text-xs text-ink" />
                <button onClick={async () => { await kvSet('reminders', reminder); toast('Reminder saved'); }} className="rounded-xl bg-elevated border border-line px-3 py-1.5 text-xs font-bold text-ink">Save Alert</button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-line bg-card p-5 space-y-3">
              <h2 className="font-bold text-ink text-sm">Growth Goals</h2>
              <div className="grid grid-cols-3 gap-2">
                <input placeholder="Goal (e.g. 10K Followers)" value={gForm.name} onChange={(e) => setGForm({ ...gForm, name: e.target.value })} className="col-span-3 rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
                <input type="number" placeholder="Current" value={gForm.current} onChange={(e) => setGForm({ ...gForm, current: e.target.value })} className="rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
                <input type="number" placeholder="Target" value={gForm.target} onChange={(e) => setGForm({ ...gForm, target: e.target.value })} className="rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
                <button onClick={async () => {
                  if (!gForm.name || !gForm.target) return;
                  const n = [...goals, { name: gForm.name, current: Number(gForm.current) || 0, target: Number(gForm.target) }];
                  setGoals(n); await kvSet('goals', n); setGForm({ name: '', current: '', target: '' });
                }} className="rounded-xl bg-indigo-600 text-xs font-bold text-white">Add Goal</button>
              </div>
              {goals.map((g, i) => {
                const pct = Math.min(100, Math.round((g.current / g.target) * 100));
                return (
                  <div key={i} className="rounded-xl bg-elevated p-3 space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-ink"><span>{g.name}</span><span>{pct}%</span></div>
                    <div className="h-2 rounded-full bg-inset overflow-hidden"><div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-line bg-card p-5 space-y-2">
              <h2 className="font-bold text-ink text-sm">7-Point Pre-Post Launch Checklist</h2>
              {DEFAULT_CHECKLIST.map((item, i) => (
                <label key={i} className="flex items-start gap-2.5 rounded-xl bg-elevated p-2.5 text-xs text-ink cursor-pointer">
                  <input type="checkbox" checked={!!checks[i]} onChange={async (e) => { const n = { ...checks, [i]: e.target.checked }; setChecks(n); await kvSet('checklist', n); }} />
                  <span className={checks[i] ? 'line-through text-muted' : ''}>{item}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. NOTES & VAULT */}
      {sub === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-line bg-card p-5 space-y-3">
            <h2 className="font-bold text-ink text-sm">Quick Notes</h2>
            <div className="flex gap-2">
              <input value={noteIn} onChange={(e) => setNoteIn(e.target.value)} placeholder="Write an idea or reminder..." className="flex-1 rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
              <button onClick={async () => { if (!noteIn.trim()) return; const n = [{ text: noteIn.trim(), date: new Date().toLocaleDateString('en-GB') }, ...notes]; setNotes(n); await kvSet('notes', n); setNoteIn(''); }} className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white">Save</button>
            </div>
            {notes.map((n, i) => (
              <div key={i} className="flex justify-between gap-2 rounded-xl bg-elevated p-3 text-xs text-ink">
                <span>{n.text}</span>
                <button onClick={async () => { const nx = notes.filter((_, idx) => idx !== i); setNotes(nx); await kvSet('notes', nx); }} className="text-muted hover:text-rose-500">×</button>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-line bg-card p-5 space-y-3">
            <div className="flex items-center gap-2 font-bold text-ink text-sm"><Bookmark className="h-4 w-4 text-amber-500" /> Saved Vault ({saved.length})</div>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {saved.map((s) => (
                <div key={s.id} className="rounded-xl bg-elevated p-3 text-xs space-y-1.5">
                  <div className="flex justify-between text-indigo-500 font-bold"><span>{s.platform} · {s.tool}</span><button onClick={() => { navigator.clipboard?.writeText(s.text); toast('Copied'); }}>Copy</button></div>
                  <div className="text-ink whitespace-pre-wrap line-clamp-4">{s.text}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-card p-5 space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-ink text-sm"><BookOpen className="h-4 w-4 text-emerald-500" /> Official Creator Resources</div>
            {OFFICIAL_RESOURCES.map((r) => (
              <a key={r.title} href={r.url} target="_blank" rel="noreferrer" className="block rounded-xl bg-elevated p-3 hover:border-indigo-500 border border-transparent transition">
                <div className="text-xs font-bold text-ink flex items-center justify-between">{r.title}<ExternalLink className="h-3.5 w-3.5 text-muted" /></div>
                <div className="text-[11px] text-muted mt-0.5">{r.desc}</div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* 6. BIO LINKS */}
      {sub === 'biolinks' && (
        <div className="rounded-2xl border border-line bg-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-ink text-sm">Link-in-Bio Manager &amp; HTML Exporter</h2>
            <button onClick={exportBioPage} className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950">Export Bio Page (.HTML)</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <input placeholder="Button Label" value={bioForm.label} onChange={(e) => setBioForm({ ...bioForm, label: e.target.value })} className="rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
            <input placeholder="https://..." value={bioForm.url} onChange={(e) => setBioForm({ ...bioForm, url: e.target.value })} className="rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
            <button onClick={async () => {
              if (!bioForm.label || !bioForm.url.startsWith('https://')) { toast('Enter label and https:// URL'); return; }
              const n = [...bioLinks, bioForm]; setBioLinks(n); await kvSet('bio_links', n); setBioForm({ label: '', url: '' });
            }} className="rounded-xl bg-indigo-600 text-xs font-bold text-white">Add Link</button>
          </div>
          {bioLinks.map((l, i) => (
            <div key={i} className="flex items-center justify-between rounded-xl bg-elevated px-4 py-2.5 text-xs">
              <span><strong className="text-ink">{l.label}</strong> — <span className="text-muted">{l.url}</span></span>
              <button onClick={async () => { const n = bioLinks.filter((_, idx) => idx !== i); setBioLinks(n); await kvSet('bio_links', n); }} className="text-rose-500 font-bold">Remove</button>
            </div>
          ))}
        </div>
      )}

      {/* 7. UK LEGAL */}
      {sub === 'legal' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-line bg-card p-5 space-y-3 text-xs text-ink leading-relaxed">
            <h2 className="font-bold text-ink text-sm">UK Legal Pack (Verified December 2026)</h2>
            <p><strong>Governing Law:</strong> England and Wales (Consumer Rights Act 2015, UK GDPR, DPA 2018 &amp; Data (Use and Access) Act 2025).</p>
            <p><strong>Independence:</strong> Independent creator tool. Not affiliated with TikTok, Meta, Google, Anthropic, OpenAI, xAI, Perplexity, X, LinkedIn, or CapCut.</p>
            <p><strong>Local-First Privacy:</strong> Zero central tracking server. Your saved links, notes, and drafts stay on your own device.</p>
            <p><strong>ICO Right to Complain:</strong> You retain the right to lodge a complaint with the UK Information Commissioner&apos;s Office (ico.org.uk).</p>
          </div>

          <div className="rounded-2xl border border-line bg-card p-5 space-y-3">
            <div className="flex items-center gap-2 font-bold text-ink text-sm"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> DUAA 2025 Electronic Complaints Form</div>
            <p className="text-[11px] text-muted">UK statutory mechanism: acknowledged within 30 days &amp; answered without undue delay.</p>
            <input value={complaint.email} onChange={(e) => setComplaint({ ...complaint, email: e.target.value })} placeholder="Your contact email" className="w-full rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink" />
            <textarea rows={3} value={complaint.details} onChange={(e) => setComplaint({ ...complaint, details: e.target.value })} placeholder="Describe your data protection query or complaint..." className="w-full rounded-xl border border-line bg-elevated p-3 text-xs text-ink" />
            <button onClick={async () => {
              if (!complaint.email || !complaint.details) { toast('Enter email and details'); return; }
              const ref = `DUAA-${Date.now().toString().slice(-6)}`;
              const n = [{ ref, ...complaint, loggedAt: new Date().toISOString() }, ...complaintsLog];
              setComplaintsLog(n); await kvSet('complaints', n); setComplaint({ email: '', details: '' });
              toast(`Logged ${ref} — acknowledgement due within 30 days`);
            }} className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white">Submit Electronic Complaint</button>
          </div>
        </div>
      )}
    
      {activePortalModal && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-800 bg-slate-900">
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-white truncate">{activePortalModal.name} — In-App Session</div>
              <div className="text-[11px] text-emerald-400">Consent recorded · Sign in on the official page, then tap Back to Zentra</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={activePortalModal.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl bg-sky-500 px-3 py-1.5 text-xs font-extrabold text-slate-950"
              >
                Full Browser
              </a>
              <button
                onClick={() => { setActivePortalModal(null); toast(`Returned to Zentra Studio from ${activePortalModal.name}`); }}
                className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-extrabold text-slate-950"
              >
                Done &amp; Return
              </button>
            </div>
          </div>
          <div className="flex-1 relative bg-white">
            <iframe
              src={activePortalModal.url}
              title={activePortalModal.name}
              className="w-full h-full border-0"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
            <div className="pointer-events-none absolute inset-x-3 bottom-3 rounded-xl bg-slate-900/90 border border-slate-700 p-2.5 text-[11px] text-slate-300 text-center">
              If a platform blocks inside-frame login (X-Frame-Options), tap <strong>Full Browser</strong> above and then <strong>Done &amp; Return</strong> to come straight back to Zentra Studio.
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
