import React, { useEffect, useState } from 'react';
import AppShell from './components/AppShell';
import CommandPalette from './components/CommandPalette';
import PinLockModal from './components/PinLockModal';
import HomeDeck from './modules/HomeDeck';
import CreateStudio from './modules/CreateStudio';
import MediaEditor from './modules/MediaEditor';
import TranslatorFonts from './modules/TranslatorFonts';
import LiveCommand from './modules/LiveCommand';
import HubConnectors from './modules/HubConnectors';
import { kvGet } from './store/db';
import { getConnectorConfig, AI_PROVIDERS } from './services/aiHub';
import { completeOAuthCallbackIfPresent } from './services/socialConnectors';

export default function App() {
  const [appName, setAppName] = useState('AzLan Creator OS');
  const [activeSpace, setActiveSpace] = useState('home');
  const [subTarget, setSubTarget] = useState(null);
  const [prefillTopic, setPrefillTopic] = useState('');
  const [incomingOverlay, setIncomingOverlay] = useState(null);

  const [simpleMode, setSimpleMode] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const [pinHash, setPinHash] = useState('');
  const [locked, setLocked] = useState(false);
  const [aiStatus, setAiStatus] = useState({ live: true, label: 'Zero-API Studio Ready' });
  const [deviceProfile, setDeviceProfile] = useState('auto');

  function detectDeviceProfile() {
    if (typeof navigator === 'undefined') return 'desktop';
    const ua = navigator.userAgent || '';
    if (/android/i.test(ua)) return 'android-mobile';
    if (/ipad|tablet/i.test(ua)) return 'tablet';
    if (/iphone|ipod/i.test(ua)) return 'ios-mobile';
    return 'desktop';
  }
  const resolvedDeviceProfile = deviceProfile === 'auto' ? detectDeviceProfile() : deviceProfile;
  const [toastMsg, setToastMsg] = useState('');

  const toast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((curr) => (curr === msg ? '' : curr)), 2600);
  };

  async function refreshAIStatus() {
    const cfg = await getConnectorConfig();
    const prov = cfg.activeAI || 'gemini';
    if (cfg.workerUrl || cfg.keys?.[prov]) {
      setAiStatus({ live: true, label: `${AI_PROVIDERS[prov]?.name || prov} Ready` });
    } else {
      setAiStatus({ live: false, label: 'Offline Engine (Add Key)' });
    }
  }

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    kvGet('settings', {}).then((s) => s?.appName && setAppName(s.appName));
    kvGet('pin_hash', '').then((h) => { if (h) { setPinHash(h); setLocked(true); } });
    refreshAIStatus();
    completeOAuthCallbackIfPresent().then((res) => {
      if (res?.ok) toast(`Connected ${res.platform} via OAuth 2.0!`);
      if (res?.error) toast(res.error);
    });
  }, []);

  function handleJump(space, sub = null, topic = '') {
    if (space === '__toggle__') { setPaletteOpen((v) => !v); return; }
    setActiveSpace(space);
    setSubTarget(sub);
    if (topic) setPrefillTopic(topic);
  }

  function handleSendToEditor(en, ur) {
    setIncomingOverlay({ en, ur });
    setActiveSpace('media');
    toast('Sent text overlay straight into Media Studio');
  }

  return (
    <>
      {locked && pinHash && <PinLockModal storedHash={pinHash} onUnlock={() => setLocked(false)} />}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onJump={handleJump} />
      {toastMsg && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 rounded-full border border-indigo-500/40 bg-card/95 px-5 py-2.5 text-xs font-bold text-ink shadow-2xl backdrop-blur">
          {toastMsg}
        </div>
      )}

      <AppShell
        appName={appName}
        activeSpace={activeSpace}
        onSelectSpace={(s) => { setActiveSpace(s); setSubTarget(null); }}
        simpleMode={simpleMode}
        setSimpleMode={setSimpleMode}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        aiStatus={aiStatus}
        onOpenPalette={() => setPaletteOpen(true)}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      >
        {activeSpace === 'home' && <HomeDeck onJump={handleJump} simpleMode={simpleMode} aiStatus={aiStatus} toast={toast} />}
        {activeSpace === 'create' && <CreateStudio initialSub={subTarget} prefillTopic={prefillTopic} onSendToEditor={handleSendToEditor} toast={toast} />}
        {activeSpace === 'media' && <MediaEditor initialSub={subTarget} incomingOverlay={incomingOverlay} toast={toast} />}
        {activeSpace === 'translate' && <TranslatorFonts initialSub={subTarget} onSendToEditor={handleSendToEditor} toast={toast} />}
        {activeSpace === 'live' && <LiveCommand toast={toast} />}
        {activeSpace === 'hub' && <HubConnectors initialSub={subTarget} appName={appName} setAppName={setAppName} deviceProfile={deviceProfile} resolvedDeviceProfile={resolvedDeviceProfile} setDeviceProfile={setDeviceProfile} onRefreshAIStatus={refreshAIStatus} toast={toast} />}
      </AppShell>
    </>
  );
}