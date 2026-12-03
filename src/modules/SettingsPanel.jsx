import React, { useState } from 'react';
import {
  Settings, Zap, Type, Sun, Moon, Smartphone, Monitor, Tablet,
  Lock, Download, Upload, Trash2, BookOpen, ExternalLink, CheckCircle2
} from 'lucide-react';
import { kvSet, hashPIN, exportFullBackup, importFullBackup, wipeAllLocalData } from '../store/db';

const REPO_URL = ['https:/', 'github.com', 'azlanraja3171', 'azlan-creator-os-pro'].join('/');
const APK_URL = `${REPO_URL}/releases/download/v5.0.0/Zentra-Studio-v5.0.0-Android.apk`;
const EXE_URL = `${REPO_URL}/releases/download/v5.0.0/Zentra.Studio.5.0.0.exe`;
const RELEASES_URL = `${REPO_URL}/releases/latest`;

export default function SettingsPanel({
  appName, setAppName,
  simpleMode, setSimpleMode,
  darkMode, setDarkMode,
  textScale, setTextScale,
  deviceProfile, resolvedDeviceProfile, setDeviceProfile,
  onOpenGuide, updateStatus, updateInfo, lastChecked, onCheckUpdates, toast
}) {
  const [nameInput, setNameInput] = useState(appName);
  const [pinInput, setPinInput] = useState('');

  async function saveUiPref(patch) {
    const next = {
      simpleMode,
      darkMode,
      textScale,
      deviceProfile,
      ...patch
    };
    await kvSet('ui_prefs', next);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink flex items-center gap-2">
            <Settings className="h-5 w-5 text-indigo-500" /> Settings &amp; Direct Downloads
          </h1>
          <p className="text-xs text-muted">Everything in plain English — change text size, Simple/Pro mode, security, or download the app.</p>
        </div>
        <button
          onClick={onOpenGuide}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950"
        >
          <BookOpen className="h-4 w-4" /> Open Picture Guide
        </button>
      </div>

      {/* Direct Download & Install Tab */}
      <div className="rounded-2xl border border-indigo-500/40 bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-ink text-sm">Auto-Updates &amp; Direct Installers</h2>
            <p className="text-xs text-muted">One-tap installers for Android phones (Samsung S26 Ultra) and Windows PC.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-500">
              {updateStatus === 'available' ? `New ${updateInfo?.tag} Ready` : updateStatus === 'offline' ? 'Offline' : 'v5.0.0 Installed'}
            </span>
            {onCheckUpdates && (
              <button
                onClick={onCheckUpdates}
                disabled={updateStatus === 'checking'}
                className="rounded-xl bg-sky-500 px-3 py-1.5 text-xs font-extrabold text-slate-950 disabled:opacity-50"
              >
                {updateStatus === 'checking' ? 'Checking...' : 'Check for Updates'}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <a
            href={updateInfo?.apkUrl || APK_URL}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col justify-between rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 hover:bg-emerald-500/15 transition"
          >
            <div>
              <div className="flex items-center gap-2 font-bold text-sm text-ink">
                <Smartphone className="h-4 w-4 text-emerald-500" /> Android Phone (.APK)
              </div>
              <p className="text-xs text-muted mt-1">Tap to download, open the file, allow install if asked, and tap Install.</p>
            </div>
            <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-500">
              Download Android APK <ExternalLink className="h-3.5 w-3.5" />
            </div>
          </a>

          <a
            href={updateInfo?.exeUrl || EXE_URL}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col justify-between rounded-2xl border border-indigo-500/40 bg-indigo-500/10 p-4 hover:bg-indigo-500/15 transition"
          >
            <div>
              <div className="flex items-center gap-2 font-bold text-sm text-ink">
                <Monitor className="h-4 w-4 text-indigo-500" /> Windows PC (.EXE)
              </div>
              <p className="text-xs text-muted mt-1">Portable Windows app — double-click to run with zero setup.</p>
            </div>
            <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-indigo-500">
              Download Windows EXE <ExternalLink className="h-3.5 w-3.5" />
            </div>
          </a>

          <a
            href={RELEASES_URL}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col justify-between rounded-2xl border border-line bg-elevated p-4 hover:border-indigo-500/50 transition"
          >
            <div>
              <div className="flex items-center gap-2 font-bold text-sm text-ink">
                <Download className="h-4 w-4 text-muted" /> All Releases Page
              </div>
              <p className="text-xs text-muted mt-1">Backup link to see every release file and update note.</p>
            </div>
            <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-ink">
              Open Releases Tab <ExternalLink className="h-3.5 w-3.5" />
            </div>
          </a>
        </div>
      </div>

      {/* Simplicity, Text Size & Theme */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-line bg-card p-5 space-y-4">
          <h2 className="font-bold text-ink text-sm flex items-center gap-2">
            <Zap className="h-4 w-4 text-emerald-500" /> Easy Screen &amp; Text Size
          </h2>

          <div className="flex items-center justify-between gap-3 rounded-xl bg-elevated p-3.5">
            <div>
              <div className="text-xs font-bold text-ink">Simple Mode (Recommended)</div>
              <div className="text-[11px] text-muted">Hides clutter and technical boxes so only easy tools show.</div>
            </div>
            <button
              onClick={() => {
                const next = !simpleMode;
                setSimpleMode(next);
                saveUiPref({ simpleMode: next });
                toast(next ? 'Simple Mode turned ON' : 'Full Pro Mode turned ON');
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                simpleMode ? 'bg-emerald-500 text-slate-950' : 'bg-indigo-600 text-white'
              }`}
            >
              {simpleMode ? 'Simple ON' : 'Pro ON'}
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-muted flex items-center gap-1.5">
              <Type className="h-3.5 w-3.5" /> Text Size
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'normal', label: 'Normal' },
                { id: 'large', label: 'Large' },
                { id: 'xl', label: 'Extra Large' }
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setTextScale(t.id);
                    saveUiPref({ textScale: t.id });
                    toast(`Text size set to ${t.label}`);
                  }}
                  className={`rounded-xl py-2.5 text-xs font-bold border transition ${
                    textScale === t.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-elevated border-line text-ink hover:border-indigo-500/50'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl bg-elevated p-3.5">
            <div>
              <div className="text-xs font-bold text-ink">Screen Colour Theme</div>
              <div className="text-[11px] text-muted">Switch between Dark Mode and bright Light Mode.</div>
            </div>
            <button
              onClick={() => {
                const next = !darkMode;
                setDarkMode(next);
                saveUiPref({ darkMode: next });
                toast(next ? 'Dark Theme ON' : 'Light Theme ON');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-card px-3.5 py-2 text-xs font-bold text-ink"
            >
              {darkMode ? <><Moon className="h-3.5 w-3.5" /> Dark</> : <><Sun className="h-3.5 w-3.5" /> Light</>}
            </button>
          </div>
        </div>

        {/* Device Layout & Studio Name */}
        <div className="rounded-2xl border border-line bg-card p-5 space-y-4">
          <h2 className="font-bold text-ink text-sm flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-indigo-500" /> Device Layout &amp; App Name
          </h2>

          <div className="space-y-2">
            <div className="text-xs font-bold text-muted">
              Device Mode (Detected: <span className="text-ink">{resolvedDeviceProfile}</span>)
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'auto', label: 'Auto Detect', icon: CheckCircle2 },
                { id: 'android-mobile', label: 'Android Phone', icon: Smartphone },
                { id: 'tablet', label: 'Tablet', icon: Tablet },
                { id: 'desktop', label: 'Windows / PC', icon: Monitor }
              ].map((d) => {
                const Icon = d.icon;
                return (
                  <button
                    key={d.id}
                    onClick={() => {
                      setDeviceProfile(d.id);
                      saveUiPref({ deviceProfile: d.id });
                      toast(`Device mode: ${d.label}`);
                    }}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold border transition ${
                      deviceProfile === d.id
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-elevated border-line text-ink'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" /> {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-line">
            <label className="text-xs font-bold text-muted">Rename Your Studio</label>
            <div className="flex gap-2">
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="flex-1 rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink"
              />
              <button
                onClick={async () => {
                  const clean = nameInput.trim() || 'Zentra Studio';
                  setAppName(clean);
                  await kvSet('settings', { appName: clean });
                  toast('Studio name saved');
                }}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Security & Backup */}
      <div className="rounded-2xl border border-line bg-card p-5 space-y-4">
        <h2 className="font-bold text-ink text-sm flex items-center gap-2">
          <Lock className="h-4 w-4 text-amber-500" /> Privacy PIN &amp; Backup
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-xs font-bold text-muted">4-Digit App PIN Lock (Optional)</label>
            <div className="flex gap-2">
              <input
                type="password"
                maxLength={4}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 4 digits"
                className="flex-1 rounded-xl border border-line bg-elevated px-3 py-2 text-xs text-ink"
              />
              <button
                onClick={async () => {
                  if (pinInput.length !== 4) { toast('Enter 4 digits'); return; }
                  await kvSet('pin_hash', await hashPIN(pinInput));
                  setPinInput('');
                  toast('PIN lock turned ON');
                }}
                className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950"
              >
                Set PIN
              </button>
              <button
                onClick={async () => { await kvSet('pin_hash', ''); toast('PIN removed'); }}
                className="rounded-xl bg-elevated border border-line px-3.5 py-2 text-xs font-bold text-ink"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={async () => {
                const dump = await exportFullBackup();
                const a = document.createElement('a');
                a.href = URL.createObjectURL(new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' }));
                a.download = `azlan-creator-os-backup-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                toast('Backup file saved to your device');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-elevated border border-line px-3.5 py-2 text-xs font-bold text-ink"
            >
              <Download className="h-3.5 w-3.5" /> Save Backup
            </button>

            <label className="inline-flex items-center gap-1.5 rounded-xl bg-elevated border border-line px-3.5 py-2 text-xs font-bold text-ink cursor-pointer">
              <Upload className="h-3.5 w-3.5" /> Restore Backup
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const r = new FileReader();
                  r.onload = async (ev) => {
                    try {
                      await importFullBackup(JSON.parse(ev.target.result));
                      toast('Backup restored — reloading');
                      setTimeout(() => location.reload(), 900);
                    } catch {
                      toast('Invalid backup file');
                    }
                  };
                  r.readAsText(f);
                }}
              />
            </label>

            <button
              onClick={async () => {
                if (window.confirm('Erase ALL saved local data, notes, and settings on this device?')) {
                  await wipeAllLocalData();
                  toast('All local data erased');
                  setTimeout(() => location.reload(), 900);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 border border-rose-500/40 px-3.5 py-2 text-xs font-bold text-rose-500"
            >
              <Trash2 className="h-3.5 w-3.5" /> Reset App
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
