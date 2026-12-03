import React, { useEffect, useState, useCallback } from 'react';
import AppShell from './components/AppShell';
import CommandPalette from './components/CommandPalette';
import PinLockModal from './components/PinLockModal';
import VisualGuideModal from './components/VisualGuideModal';
import HomeDeck from './modules/HomeDeck';
import CreateStudio from './modules/CreateStudio';
import MediaEditor from './modules/MediaEditor';
import TranslatorFonts from './modules/TranslatorFonts';
import LiveCommand from './modules/LiveCommand';
import HubConnectors from './modules/HubConnectors';
import SettingsPanel from './modules/SettingsPanel';
import { kvGet, kvSet } from './store/db';
import { getConnectorConfig } from './services/aiHub';
import { completeOAuthCallbackIfPresent } from './services/socialConnectors';

const APP_VERSION = '5.0.0';
const GITHUB_REPO = 'azlanraja3171/azlan-creator-os-pro';
const RELEASES_API = ['https:/', 'api.github.com', 'repos', GITHUB_REPO, 'releases', 'latest'].join('/');
const RELEASES_PAGE = ['https:/', 'github.com', GITHUB_REPO, 'releases'].join('/');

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

export default function App() {
  const [appName, setAppName] = useState('Zentra Studio');
  const [activeSpace, setActiveSpace] = useState('home');
  const [subTarget, setSubTarget] = useState(null);
  const [prefillTopic, setPrefillTopic] = useState('');
  const [incomingOverlay, setIncomingOverlay] = useState(null);

  const [simpleMode, setSimpleMode] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [textScale, setTextScale] = useState('normal');
  const [deviceProfile, setDeviceProfile] = useState('auto');
  const [collapsed, setCollapsed] = useState(false);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [pinHash, setPinHash] = useState('');
  const [locked, setLocked] = useState(false);
  const [aiStatus, setAiStatus] = useState({ mode: 'offline', label: 'Offline + Live Ready' });
  const [toastMsg, setToastMsg] = useState('');

  const [updateStatus, setUpdateStatus] = useState('idle');
  const [updateInfo, setUpdateInfo] = useState(null);
  const [lastChecked, setLastChecked] = useState('');

  const resolvedDeviceProfile = deviceProfile === 'auto'
    ? (typeof window !== 'undefined' && window.innerWidth >= 1024 ? 'desktop' : 'mobile')
    : deviceProfile;

  const toast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((curr) => (curr === msg ? '' : curr)), 2600);
  }, []);

  const refreshAIStatus = useCallback(async () => {
    try {
      const cfg = await getConnectorConfig();
      const hasKeys = cfg?.keys && Object.values(cfg.keys).some(Boolean);
      const hasWorker = Boolean(cfg?.workerUrl);
      setAiStatus({ mode: hasKeys || hasWorker ? 'live' : 'offline', label: hasKeys || hasWorker ? 'Cloud AI Connected' : 'Local Studio Ready' });
    } catch {
      setAiStatus({ mode: 'offline', label: 'Local Studio Ready' });
    }
  }, []);

  const checkForUpdates = useCallback(async (manual = false) => {
    setUpdateStatus('checking');
    try {
      const res = await fetch(RELEASES_API, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) throw new Error('Release API unavailable');
      const data = await res.json();
      const assets = Array.isArray(data.assets) ? data.assets : [];
      const apkAsset = assets.find(a => a.name && a.name.toLowerCase().endsWith('.apk'));
      const exeAsset = assets.find(a => a.name && a.name.toLowerCase().endsWith('.exe'));
      const remoteTag = data.tag_name || '';
      const hasNewer = isNewerVersion(remoteTag, APP_VERSION);
      setUpdateInfo({
        tag: remoteTag,
        notes: data.body ? data.body.slice(0, 240) : 'Bug fixes and studio upgrades.',
        releaseUrl: data.html_url || RELEASES_PAGE,
        apkUrl: apkAsset ? apkAsset.browser_download_url : null,
        exeUrl: exeAsset ? exeAsset.browser_download_url : null
      });
      setUpdateStatus(hasNewer ? 'available' : 'up-to-date');
      setLastChecked(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      if (manual) toast(hasNewer ? `Update ${remoteTag} ready!` : 'You have the latest Zentra Studio');
    } catch {
      setUpdateStatus('offline');
      setLastChecked(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      if (manual) toast('Offline — tap Check for Updates when connected');
    }
  }, [toast]);

  useEffect(() => {
    (async () => {
      const [savedName, prefs, savedPin] = await Promise.all([
        kvGet('app_name', 'Zentra Studio'),
        kvGet('ui_prefs', null),
        kvGet('pin_hash', '')
      ]);
      if (savedName && savedName !== 'AzLan Creator OS' && savedName !== 'AzLan Creator OS Pro') {
        setAppName(savedName);
      } else {
        setAppName('Zentra Studio');
        await kvSet('app_name', 'Zentra Studio');
      }
      if (prefs) {
        if (typeof prefs.simpleMode === 'boolean') setSimpleMode(prefs.simpleMode);
        if (typeof prefs.darkMode === 'boolean') setDarkMode(prefs.darkMode);
        if (prefs.textScale) setTextScale(prefs.textScale);
        if (prefs.deviceProfile) setDeviceProfile(prefs.deviceProfile);
      }
      if (savedPin) { setPinHash(savedPin); setLocked(true); }
      await refreshAIStatus();
      try {
        const oauthDone = await completeOAuthCallbackIfPresent();
        if (oauthDone?.platform) toast(`Connected ${oauthDone.platform} cleanly`);
      } catch {}
      checkForUpdates(false);
    })();
  }, [refreshAIStatus, checkForUpdates, toast]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    root.classList.remove('text-scale-large', 'text-scale-xl');
    if (textScale === 'large') root.classList.add('text-scale-large');
    if (textScale === 'xl') root.classList.add('text-scale-xl');
  }, [darkMode, textScale]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPaletteOpen((v) => !v); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleJump = (space, sub = null, topic = '') => {
    setActiveSpace(space);
    setSubTarget(sub);
    if (topic) setPrefillTopic(topic);
  };

  const handleSendToEditor = (overlay) => {
    setIncomingOverlay({ ...overlay, ts: Date.now() });
    setActiveSpace('media');
    toast('Loaded English + Urdu captions into Edit Studio');
  };

  const toggleSimpleMode = async (nextVal) => {
    setSimpleMode(nextVal);
    await kvSet('ui_prefs', { simpleMode: nextVal, darkMode, textScale, deviceProfile });
  };

  const toggleDarkMode = async (nextVal) => {
    setDarkMode(nextVal);
    await kvSet('ui_prefs', { simpleMode, darkMode: nextVal, textScale, deviceProfile });
  };

  if (locked && pinHash) {
    return <PinLockModal storedHash={pinHash} onUnlock={() => setLocked(false)} />;
  }

  return (
    <>
      <AppShell
        appName={appName}
        activeSpace={activeSpace}
        onSelectSpace={(sp) => { setActiveSpace(sp); setSubTarget(null); }}
        simpleMode={simpleMode}
        setSimpleMode={toggleSimpleMode}
        darkMode={darkMode}
        setDarkMode={toggleDarkMode}
        aiStatus={aiStatus}
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenGuide={() => setGuideOpen(true)}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        updateStatus={updateStatus}
        updateInfo={updateInfo}
      >
        {activeSpace === 'home' && <HomeDeck onJump={handleJump} onOpenGuide={() => setGuideOpen(true)} simpleMode={simpleMode} />}
        {activeSpace === 'create' && <CreateStudio initialSub={subTarget} prefillTopic={prefillTopic} onSendToEditor={handleSendToEditor} toast={toast} />}
        {activeSpace === 'media' && <MediaEditor initialSub={subTarget} incomingOverlay={incomingOverlay} toast={toast} />}
        {activeSpace === 'translate' && <TranslatorFonts initialSub={subTarget} onSendToEditor={handleSendToEditor} toast={toast} />}
        {activeSpace === 'live' && <LiveCommand toast={toast} />}
        {activeSpace === 'hub' && <HubConnectors initialSub={subTarget} appName={appName} onRefreshAIStatus={refreshAIStatus} toast={toast} />}
        {activeSpace === 'settings' && (
          <SettingsPanel
            appName={appName} setAppName={setAppName}
            simpleMode={simpleMode} setSimpleMode={toggleSimpleMode}
            darkMode={darkMode} setDarkMode={toggleDarkMode}
            textScale={textScale} setTextScale={setTextScale}
            deviceProfile={deviceProfile} resolvedDeviceProfile={resolvedDeviceProfile} setDeviceProfile={setDeviceProfile}
            onOpenGuide={() => setGuideOpen(true)}
            updateStatus={updateStatus} updateInfo={updateInfo} lastChecked={lastChecked} onCheckUpdates={() => checkForUpdates(true)}
            toast={toast}
          />
        )}
      </AppShell>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onJump={handleJump} />
      <VisualGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} onJump={handleJump} />

      {toastMsg && (
        <div className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-slate-900 border border-sky-400/50 px-4 py-2 text-xs font-extrabold text-white shadow-xl">
          {toastMsg}
        </div>
      )}
    </>
  );
}
