import React, { useEffect, useState } from 'react';
import {
  Sparkles, Scissors, Plus, Radio, User, Settings, X
} from 'lucide-react';
import { readState, writeState, clearAllState } from './store/db';
import BilingualStudio from './modules/BilingualStudio';
import CapCutNLE from './modules/CapCutNLE';
import TikTokPreview from './modules/TikTokPreview';
import TikFinityLive from './modules/TikFinityLive';
import HubVault from './modules/HubVault';
import SettingsSheet from './components/SettingsSheet';

const DEFAULT_PREFS = { theme: 'dark', fontScale: 'normal', reducedMotion: false, proMode: true };
const DEFAULT_PROFILE = { creatorName: '', currency: 'GBP (£)', setupComplete: false, setupDismissed: false };

export default function App() {
  const [activeTab, setActiveTab] = useState('preview');
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [drafts, setDrafts] = useState([]);
  const [consentGiven, setConsentGiven] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [setupName, setSetupName] = useState('');
  const [toast, setToast] = useState(null);

  // Shared live media & bilingual overlay across TikTok Preview, CapCut NLE, and Creator Studio
  const [mediaState, setMediaState] = useState({ type: 'none', url: '', name: '' });
  const [overlayText, setOverlayText] = useState({
    en: '3 things nobody tells you first',
    ur: 'پہلے کوئی یہ تین باتیں نہیں بتاتا'
  });

  useEffect(() => {
    (async () => {
      const savedPrefs = await readState('prefs', DEFAULT_PREFS);
      const savedProfile = await readState('profile', DEFAULT_PROFILE);
      const savedConsent = await readState('consent', false);
      const savedDrafts = await readState('drafts', []);
      setPrefs({ ...DEFAULT_PREFS, ...savedPrefs });
      setProfile({ ...DEFAULT_PROFILE, ...savedProfile });
      setConsentGiven(Boolean(savedConsent));
      setDrafts(Array.isArray(savedDrafts) ? savedDrafts : []);
    })();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', prefs.theme === 'dark');
    root.classList.remove('font-large', 'font-xl');
    if (prefs.fontScale === 'large') root.classList.add('font-large');
    if (prefs.fontScale === 'xl') root.classList.add('font-xl');
    root.classList.toggle('reduced-motion', Boolean(prefs.reducedMotion));
    writeState('prefs', prefs);
  }, [prefs]);

  const notify = (message, kind = 'local') => {
    setToast({ message, kind });
    setTimeout(() => setToast((p) => (p && p.message === message ? null : p)), 2500);
  };

  const handleSaveProfile = async (next) => {
    setProfile(next);
    await writeState('profile', next);
  };

  const handleGrantConsent = async () => {
    setConsentGiven(true);
    await writeState('consent', true);
    notify('Consent saved locally', 'local');
  };

  const handleSaveDraft = async (draft) => {
    const next = [{ ...draft, id: `d_${Date.now()}`, savedAt: new Date().toLocaleString() }, ...drafts];
    setDrafts(next);
    await writeState('drafts', next);
    notify('Saved to Local Vault', 'local');
  };

  const handleDeleteDraft = async (id) => {
    const next = drafts.filter((d) => d.id !== id);
    setDrafts(next);
    await writeState('drafts', next);
  };

  const handleDuplicateDraft = async (d) => {
    const next = [{ ...d, id: `d_${Date.now()}`, title: `${d.title} (Copy)`, savedAt: new Date().toLocaleString() }, ...drafts];
    setDrafts(next);
    await writeState('drafts', next);
  };

  const handleImportBackup = async (parsed) => {
    if (parsed.profile) await handleSaveProfile({ ...DEFAULT_PROFILE, ...parsed.profile });
    if (typeof parsed.consentGiven === 'boolean') {
      setConsentGiven(parsed.consentGiven);
      await writeState('consent', parsed.consentGiven);
    }
    if (Array.isArray(parsed.drafts)) {
      setDrafts(parsed.drafts);
      await writeState('drafts', parsed.drafts);
    }
  };

  const handleResetFresh = async () => {
    await clearAllState();
    setPrefs(DEFAULT_PREFS);
    setProfile(DEFAULT_PROFILE);
    setDrafts([]);
    setConsentGiven(false);
    setMediaState({ type: 'none', url: '', name: '' });
    setActiveTab('preview');
    notify('Workspace reset to fresh start', 'local');
  };

  const showSetupBanner = !profile.setupComplete && !profile.setupDismissed;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-main)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#fe2c55] to-[#25f4ee] text-black font-black flex items-center justify-center text-sm shrink-0">
            Z
          </div>
          <div className="truncate">
            <h1 className="text-sm font-bold tracking-tight truncate">Zentra Studio</h1>
            <p className="text-[11px] text-[var(--text-soft)] truncate">
              {profile.creatorName ? `${profile.creatorName} · v2.0.0` : 'TikTok · CapCut NLE · TikFinity · v2.0.0'}
            </p>
          </div>
        </div>

        <button
          onClick={() => setSettingsOpen(true)}
          aria-label="Open Settings"
          className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[#fe2c55] transition shrink-0"
        >
          <Settings className="w-4 h-4" />
        </button>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-3.5 pt-3.5 pb-28 space-y-3.5">
        {showSetupBanner && (
          <div className="rounded-2xl border border-[#25f4ee]/35 bg-[#25f4ee]/10 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="text-xs">
              <p className="font-semibold text-[#25f4ee]">Fresh Setup (Optional)</p>
              <p className="text-[var(--text-soft)]">Set a display handle for previews or skip straight in.</p>
            </div>
            <div className="flex items-center gap-1.5">
              <input value={setupName} onChange={(e) => setSetupName(e.target.value)} placeholder="Handle..." className="w-32 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs" />
              <button onClick={() => handleSaveProfile({ ...profile, creatorName: setupName.trim(), setupComplete: true })} className="px-3 py-1.5 rounded-xl bg-[#fe2c55] text-white text-xs font-semibold">Save</button>
              <button onClick={() => handleSaveProfile({ ...profile, setupDismissed: true })} className="p-1.5 rounded-xl bg-[var(--bg-surface)] text-[var(--text-soft)]" aria-label="Skip"><X className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        )}

        {activeTab === 'studio' && (
          <BilingualStudio
            profile={profile}
            proMode={prefs.proMode}
            onNotify={notify}
            onSaveDraft={handleSaveDraft}
            onSendToEditor={(ov) => {
              setOverlayText({ en: ov.en?.split('\n')[0] || '', ur: ov.ur?.split('\n')[0] || '' });
              setActiveTab('nle');
              notify('Sent bilingual overlay to CapCut NLE', 'local');
            }}
          />
        )}

        {activeTab === 'nle' && (
          <CapCutNLE
            mediaState={mediaState}
            setMediaState={setMediaState}
            overlayText={overlayText}
            setOverlayText={setOverlayText}
            onNotify={notify}
          />
        )}

        {activeTab === 'preview' && (
          <TikTokPreview
            profile={profile}
            mediaState={mediaState}
            setMediaState={setMediaState}
            overlayText={overlayText}
            onOpenEditor={() => setActiveTab('nle')}
            onOpenLive={() => setActiveTab('live')}
            onNotify={notify}
          />
        )}

        {activeTab === 'live' && (
          <TikFinityLive profile={profile} onNotify={notify} />
        )}

        {activeTab === 'vault' && (
          <HubVault
            consentGiven={consentGiven}
            onGrantConsent={handleGrantConsent}
            profile={profile}
            onSaveProfile={handleSaveProfile}
            drafts={drafts}
            onDeleteDraft={handleDeleteDraft}
            onDuplicateDraft={handleDuplicateDraft}
            onImportBackup={handleImportBackup}
            onReturnWorkspace={() => setActiveTab('preview')}
            onNotify={notify}
          />
        )}
      </main>

      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 max-w-sm w-[90%] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium shadow-lg text-center">
          {toast.message}
        </div>
      )}

      {/* Authentic TikTok 5-Slot Bottom Tab Bar */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom,0px),10px)]"
      >
        <div className="max-w-4xl mx-auto grid grid-cols-5 items-center gap-1">
          <button onClick={() => setActiveTab('studio')} className={`flex flex-col items-center py-1 rounded-xl text-[10px] font-semibold ${activeTab === 'studio' ? 'text-white' : 'text-[var(--text-soft)]'}`}>
            <Sparkles className="w-4 h-4 mb-0.5" />
            <span>Studio</span>
          </button>

          <button onClick={() => setActiveTab('nle')} className={`flex flex-col items-center py-1 rounded-xl text-[10px] font-semibold ${activeTab === 'nle' ? 'text-[#25f4ee]' : 'text-[var(--text-soft)]'}`}>
            <Scissors className="w-4 h-4 mb-0.5" />
            <span>CapCut</span>
          </button>

          {/* Center TikTok '+' Create / 9:16 Preview Button */}
          <button
            onClick={() => setActiveTab('preview')}
            aria-label="9:16 TikTok Preview and Create"
            className="flex items-center justify-center"
          >
            <div className="relative w-12 h-8 flex items-center justify-center">
              <span className="absolute left-0 w-9 h-8 rounded-xl bg-[#25f4ee]" />
              <span className="absolute right-0 w-9 h-8 rounded-xl bg-[#fe2c55]" />
              <span className="relative w-9 h-8 rounded-xl bg-white text-black flex items-center justify-center shadow">
                <Plus className="w-5 h-5 stroke-[2.8]" />
              </span>
            </div>
          </button>

          <button onClick={() => setActiveTab('live')} className={`flex flex-col items-center py-1 rounded-xl text-[10px] font-semibold ${activeTab === 'live' ? 'text-[#fe2c55]' : 'text-[var(--text-soft)]'}`}>
            <Radio className="w-4 h-4 mb-0.5" />
            <span>TikFinity</span>
          </button>

          <button onClick={() => setActiveTab('vault')} className={`flex flex-col items-center py-1 rounded-xl text-[10px] font-semibold ${activeTab === 'vault' ? 'text-white' : 'text-[var(--text-soft)]'}`}>
            <User className="w-4 h-4 mb-0.5" />
            <span>Vault</span>
          </button>
        </div>
      </nav>

      <SettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        prefs={prefs}
        onUpdatePrefs={setPrefs}
        onResetFresh={handleResetFresh}
      />
    </div>
  );
}
