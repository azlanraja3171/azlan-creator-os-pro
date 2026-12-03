import React, { useEffect, useState } from 'react';
import { Sparkles, Film, Radio, FolderKanban, Settings, X } from 'lucide-react';
import { readState, writeState, clearAllState } from './store/db';
import BilingualStudio from './modules/BilingualStudio';
import StudioEditor from './modules/StudioEditor';
import LiveDesk from './modules/LiveDesk';
import HubVault from './modules/HubVault';
import SettingsSheet from './components/SettingsSheet';

const DEFAULT_PREFS = { theme: 'dark', fontScale: 'normal', reducedMotion: false, proMode: false };
const DEFAULT_PROFILE = { creatorName: '', currency: 'GBP (£)', setupComplete: false, setupDismissed: false };

const TABS = [
  { id: 'create', label: 'Create', icon: Sparkles },
  { id: 'edit', label: 'Studio Edit', icon: Film },
  { id: 'live', label: 'Live Desk', icon: Radio },
  { id: 'hub', label: 'Hub & Vault', icon: FolderKanban }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('edit');
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [drafts, setDrafts] = useState([]);
  const [consentGiven, setConsentGiven] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [incomingOverlay, setIncomingOverlay] = useState(null);
  const [setupName, setSetupName] = useState('');
  const [toast, setToast] = useState(null);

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
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 2600);
  };

  const handleGrantConsent = async () => {
    setConsentGiven(true);
    await writeState('consent', true);
    notify('Consent recorded locally', 'local');
  };

  const handleSaveProfile = async (nextProfile) => {
    setProfile(nextProfile);
    await writeState('profile', nextProfile);
  };

  const handleSaveDraft = async (draft) => {
    const next = [
      { ...draft, id: `d_${Date.now()}`, savedAt: new Date().toLocaleString() },
      ...drafts
    ];
    setDrafts(next);
    await writeState('drafts', next);
    notify('Draft saved to Local Vault', 'local');
  };

  const handleDeleteDraft = async (id) => {
    const next = drafts.filter((d) => d.id !== id);
    setDrafts(next);
    await writeState('drafts', next);
    notify('Draft removed', 'local');
  };

  const handleDuplicateDraft = async (d) => {
    const next = [{ ...d, id: `d_${Date.now()}`, title: `${d.title} (Copy)`, savedAt: new Date().toLocaleString() }, ...drafts];
    setDrafts(next);
    await writeState('drafts', next);
    notify('Draft duplicated', 'local');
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
    setActiveTab('edit');
    notify('Started fresh workspace', 'local');
  };

  const showSetupBanner = !profile.setupComplete && !profile.setupDismissed;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-main)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shrink-0">
            Z
          </div>
          <div className="truncate">
            <h1 className="text-sm font-bold tracking-tight truncate">Zentra Studio</h1>
            <p className="text-[11px] text-[var(--text-soft)] truncate">
              {profile.creatorName ? `${profile.creatorName} · ${prefs.proMode ? 'Pro' : 'Simple'} · v1.0.0` : `Fresh Studio · ${prefs.proMode ? 'Pro' : 'Simple'} · v1.0.0`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setPrefs((p) => ({ ...p, proMode: !p.proMode }))}
            className="px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[11px] font-medium"
          >
            {prefs.proMode ? 'Pro' : 'Simple'}
          </button>
          <button
            onClick={() => setSettingsOpen(true)}
            aria-label="Open Settings"
            className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-indigo-500 transition"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 pt-4 pb-28 space-y-4">
        {showSetupBanner && (
          <div className="rounded-2xl border border-indigo-500/40 bg-indigo-500/10 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="text-xs">
              <p className="font-semibold text-indigo-300">Fresh Studio Setup (Optional)</p>
              <p className="text-[var(--text-soft)]">Add a creator display label or skip to start straight away.</p>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                value={setupName}
                onChange={(e) => setSetupName(e.target.value)}
                placeholder="Display name..."
                className="w-36 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs outline-none"
              />
              <button
                onClick={() => handleSaveProfile({ ...profile, creatorName: setupName.trim(), setupComplete: true })}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-medium"
              >
                Save
              </button>
              <button
                onClick={() => handleSaveProfile({ ...profile, setupDismissed: true })}
                className="p-1.5 rounded-xl bg-[var(--bg-surface)] text-[var(--text-soft)]"
                aria-label="Skip setup"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'create' && (
          <BilingualStudio
            profile={profile}
            proMode={prefs.proMode}
            onNotify={notify}
            onSaveDraft={handleSaveDraft}
            onSendToEditor={(ov) => {
              setIncomingOverlay(ov);
              setActiveTab('edit');
              notify('Overlay sent to Studio Edit', 'local');
            }}
          />
        )}
        {activeTab === 'edit' && (
          <StudioEditor incomingOverlay={incomingOverlay} proMode={prefs.proMode} onNotify={notify} />
        )}
        {activeTab === 'live' && (
          <LiveDesk profile={profile} onNotify={notify} />
        )}
        {activeTab === 'hub' && (
          <HubVault
            consentGiven={consentGiven}
            onGrantConsent={handleGrantConsent}
            profile={profile}
            onSaveProfile={handleSaveProfile}
            drafts={drafts}
            onDeleteDraft={handleDeleteDraft}
            onDuplicateDraft={handleDuplicateDraft}
            onImportBackup={handleImportBackup}
            onReturnWorkspace={() => setActiveTab('edit')}
            onNotify={notify}
          />
        )}
      </main>

      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 max-w-sm w-[90%] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium shadow-lg text-center">
          {toast.message}
        </div>
      )}

      <nav
        aria-label="Primary workspaces"
        className="fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom,0px),10px)]"
      >
        <div className="max-w-4xl mx-auto grid grid-cols-4 gap-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-[var(--text-soft)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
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
