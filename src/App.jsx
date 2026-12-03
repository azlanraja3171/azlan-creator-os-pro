import React, { useEffect, useState } from 'react';
import { Sparkles, Film, Radio, FolderKanban, Settings } from 'lucide-react';
import { readState, writeState, clearAllState } from './store/db';
import BilingualStudio from './modules/BilingualStudio';
import StudioEditor from './modules/StudioEditor';
import LiveDesk from './modules/LiveDesk';
import HubVault from './modules/HubVault';
import SettingsSheet from './components/SettingsSheet';

const DEFAULT_PREFS = { theme: 'dark', fontScale: 'normal', reducedMotion: false };
const DEFAULT_PROFILE = { creatorName: '', setupComplete: false };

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
  const [consentGiven, setConsentGiven] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [incomingOverlay, setIncomingOverlay] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    (async () => {
      const savedPrefs = await readState('prefs', DEFAULT_PREFS);
      const savedProfile = await readState('profile', DEFAULT_PROFILE);
      const savedConsent = await readState('consent', false);
      setPrefs({ ...DEFAULT_PREFS, ...savedPrefs });
      setProfile({ ...DEFAULT_PROFILE, ...savedProfile });
      setConsentGiven(Boolean(savedConsent));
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

  const handleResetFresh = async () => {
    await clearAllState();
    setPrefs(DEFAULT_PREFS);
    setProfile(DEFAULT_PROFILE);
    setConsentGiven(false);
    setActiveTab('edit');
    notify('Started fresh workspace', 'local');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-main)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shrink-0">
            Z
          </div>
          <div className="truncate">
            <h1 className="text-sm font-bold tracking-tight truncate">Zentra Studio</h1>
            <p className="text-[11px] text-[var(--text-soft)] truncate">
              {profile.creatorName ? `${profile.creatorName} · Fresh v1.0.0` : 'Fresh Studio · Ready to Configure'}
            </p>
          </div>
        </div>

        <button
          onClick={() => setSettingsOpen(true)}
          aria-label="Open Settings"
          className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-indigo-500 transition shrink-0"
        >
          <Settings className="w-4 h-4" />
        </button>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 pt-4 pb-28">
        {activeTab === 'create' && (
          <BilingualStudio
            profile={profile}
            onNotify={notify}
            onSendToEditor={(ov) => {
              setIncomingOverlay(ov);
              setActiveTab('edit');
              notify('Overlay sent to Studio Edit', 'local');
            }}
          />
        )}
        {activeTab === 'edit' && (
          <StudioEditor incomingOverlay={incomingOverlay} onNotify={notify} />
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
        className="fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom,0px),10px)]"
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
