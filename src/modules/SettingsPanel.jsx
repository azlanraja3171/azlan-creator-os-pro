import React, { useState } from 'react';
import {
  Settings, Zap, Type, Sun, Moon, Smartphone, Monitor, Tablet,
  Lock, Download, Upload, Trash2, BookOpen, RefreshCw, ShieldCheck, Sliders
} from 'lucide-react';
import { kvSet, hashPIN, exportFullBackup, importFullBackup, wipeAllLocalData } from '../store/db';

const REPO_URL = ['https:/', 'github.com', 'azlanraja3171', 'azlan-creator-os-pro'].join('/');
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
  const [defaultAspect, setDefaultAspect] = useState(() => localStorage.getItem('zentra_def_aspect') || '9:16');
  const [defaultQuality, setDefaultQuality] = useState(() => localStorage.getItem('zentra_def_quality') || '720p');
  const [autoSafeZone, setAutoSafeZone] = useState(() => localStorage.getItem('zentra_def_safezone') !== 'off');

  async function saveUiPref(patch) {
    const next = { simpleMode, darkMode, textScale, deviceProfile, ...patch };
    await kvSet('ui_prefs', next);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink flex items-center gap-2">
            <Settings className="h-5 w-5 text-sky-400" /> Studio Settings
          </h1>
          <p className="text-xs text-muted">Configure display, editor defaults, privacy lock, backup, and app updates.</p>
        </div>
        <button
          onClick={onOpenGuide}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950"
        >
          <BookOpen className="h-4 w-4" /> Picture Guide
        </button>
      </div>

      {/* 1. Studio Name, Mode, Theme & Text Size */}
      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5 space-y-4">
        <div className="font-bold text-sm text-ink">Display, Mode &amp; Accessibility</div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-muted mb-1">Studio Name</label>
            <div className="flex gap-2">
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="flex-1 rounded-xl border border-line bg-inset px-3 py-2 text-sm text-ink"
              />
              <button
                onClick={async () => {
                  const clean = nameInput.trim() || 'Zentra Studio';
                  setAppName(clean);
                  await kvSet('app_name', clean);
                  toast(`Saved name: ${clean}`);
                }}
                className="rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-extrabold text-slate-950"
              >
                Save
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-muted mb-1">Studio Experience</label>
            <div className="flex gap-2">
              <button
                onClick={async () => { setSimpleMode(true); await saveUiPref({ simpleMode: true }); toast('Simple Mode active'); }}
                className={`flex-1 py-2 rounded-xl text-xs font-extrabold border ${simpleMode ? 'bg-emerald-500 text-slate-950 border-emerald-500' : 'bg-elevated text-ink border-line'}`}
              >
                <Zap className="h-3.5 w-3.5 inline mr-1" /> Simple
              </button>
              <button
                onClick={async () => { setSimpleMode(false); await saveUiPref({ simpleMode: false }); toast('Full Pro Mode active'); }}
                className={`flex-1 py-2 rounded-xl text-xs font-extrabold border ${!simpleMode ? 'bg-violet-500 text-white border-violet-500' : 'bg-elevated text-ink border-line'}`}
              >
                Pro Studio
              </button>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 text-xs">
          <div className="space-y-1.5">
            <div className="font-bold text-muted">Theme</div>
            <div className="flex gap-2">
              <button
                onClick={async () => { setDarkMode(true); await saveUiPref({ darkMode: true }); }}
                className={`flex-1 py-2 rounded-xl font-bold border flex items-center justify-center gap-1 ${darkMode ? 'bg-sky-500 text-slate-950 border-sky-500' : 'bg-elevated text-ink border-line'}`}
              >
                <Moon className="h-3.5 w-3.5" /> Dark
              </button>
              <button
                onClick={async () => { setDarkMode(false); await saveUiPref({ darkMode: false }); }}
                className={`flex-1 py-2 rounded-xl font-bold border flex items-center justify-center gap-1 ${!darkMode ? 'bg-sky-500 text-slate-950 border-sky-500' : 'bg-elevated text-ink border-line'}`}
              >
                <Sun className="h-3.5 w-3.5" /> Light
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="font-bold text-muted flex items-center gap-1"><Type className="h-3.5 w-3.5" /> Text Size</div>
            <div className="grid grid-cols-3 gap-1.5">
              {[['normal', 'Normal'], ['large', 'Large'], ['xl', 'XL']].map(([id, lbl]) => (
                <button
                  key={id}
                  onClick={async () => { setTextScale(id); await saveUiPref({ textScale: id }); toast(`Text size: ${lbl}`); }}
                  className={`py-2 rounded-xl font-bold border ${textScale === id ? 'bg-sky-500 text-slate-950 border-sky-500' : 'bg-elevated text-ink border-line'}`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="font-bold text-muted">Screen Layout</div>
            <div className="grid grid-cols-4 gap-1">
              {[
                ['auto', 'Auto', Zap],
                ['mobile', 'Phone', Smartphone],
                ['tablet', 'Pad', Tablet],
                ['desktop', 'PC', Monitor]
              ].map(([id, lbl, Icon]) => (
                <button
                  key={id}
                  onClick={async () => { setDeviceProfile(id); await saveUiPref({ deviceProfile: id }); }}
                  className={`py-2 rounded-xl font-bold border flex flex-col items-center gap-0.5 ${deviceProfile === id ? 'bg-sky-500 text-slate-950 border-sky-500' : 'bg-elevated text-ink border-line'}`}
                  title={id === 'auto' ? `Auto (${resolvedDeviceProfile})` : lbl}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="text-[10px]">{lbl}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Editing & Export Defaults */}
      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5 space-y-3 text-xs">
        <div className="font-bold text-sm text-ink flex items-center gap-2">
          <Sliders className="h-4 w-4 text-violet-400" /> Editing &amp; Export Defaults
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-bold text-muted mb-1">Default Canvas Ratio</label>
            <select
              value={defaultAspect}
              onChange={(e) => { setDefaultAspect(e.target.value); localStorage.setItem('zentra_def_aspect', e.target.value); toast('Saved default ratio'); }}
              className="w-full rounded-xl border border-line bg-inset px-3 py-2 text-ink"
            >
              <option value="9:16">9:16 TikTok / Reels / Shorts</option>
              <option value="16:9">16:9 YouTube Landscape</option>
              <option value="1:1">1:1 Square</option>
              <option value="4:5">4:5 Portrait</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-muted mb-1">Default Video Render</label>
            <select
              value={defaultQuality}
              onChange={(e) => { setDefaultQuality(e.target.value); localStorage.setItem('zentra_def_quality', e.target.value); toast('Saved default quality'); }}
              className="w-full rounded-xl border border-line bg-inset px-3 py-2 text-ink"
            >
              <option value="720p">720p Fast (Best on Phone)</option>
              <option value="1080p">1080p Full HD</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-muted mb-1">9:16 Safe-Zone Guide</label>
            <button
              onClick={() => { const next = !autoSafeZone; setAutoSafeZone(next); localStorage.setItem('zentra_def_safezone', next ? 'on' : 'off'); }}
              className={`w-full py-2 rounded-xl font-extrabold border ${autoSafeZone ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-elevated text-muted border-line'}`}
            >
              {autoSafeZone ? 'Safe-Zone Guide: ON' : 'Safe-Zone Guide: OFF'}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Privacy Lock, Backup & Data Vault */}
      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5 space-y-3 text-xs">
        <div className="font-bold text-sm text-ink flex items-center gap-2">
          <Lock className="h-4 w-4 text-amber-400" /> Privacy Lock, Backup &amp; Local Data
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="password"
            maxLength={8}
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="4–8 digit PIN"
            className="w-36 rounded-xl border border-line bg-inset px-3 py-2 text-ink"
          />
          <button
            onClick={async () => {
              if (pinInput.trim().length < 4) { toast('Enter at least 4 digits'); return; }
              const h = await hashPIN(pinInput.trim());
              await kvSet('pin_hash', h);
              setPinInput('');
              toast('App PIN lock enabled');
            }}
            className="rounded-xl bg-sky-500 px-3.5 py-2 font-extrabold text-slate-950"
          >
            Set PIN
          </button>
          <button
            onClick={async () => {
              await kvSet('pin_hash', '');
              toast('App PIN lock removed');
            }}
            className="rounded-xl border border-line bg-elevated px-3.5 py-2 font-bold text-muted"
          >
            Clear PIN
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-line">
          <button
            onClick={async () => {
              const dump = await exportFullBackup();
              const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `zentra-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 2500);
              toast('Backup JSON exported');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 font-extrabold text-slate-950"
          >
            <Download className="h-3.5 w-3.5" /> Export Backup
          </button>

          <label className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-elevated px-3.5 py-2 font-bold text-ink cursor-pointer">
            <Upload className="h-3.5 w-3.5" /> Restore Backup
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const r = new FileReader();
                r.onload = async (ev) => {
                  try {
                    await importFullBackup(JSON.parse(ev.target.result));
                    toast('Backup restored — reloading');
                    setTimeout(() => location.reload(), 800);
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
                toast('Local data erased');
                setTimeout(() => location.reload(), 800);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 border border-rose-500/40 px-3.5 py-2 font-bold text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" /> Reset Local Data
          </button>
        </div>
      </div>

      {/* 4. About & Auto-Updates */}
      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5 space-y-2.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-sm text-ink">
            <ShieldCheck className="h-4 w-4 text-emerald-400" /> About &amp; Auto-Updates
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-500">
              {updateStatus === 'available' ? `Update ${updateInfo?.tag} Ready` : updateStatus === 'offline' ? 'Offline' : 'Up to Date'}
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
        <p className="text-muted">
          Zentra Studio checks automatically for new releases when online{lastChecked ? ` · Last checked: ${lastChecked}` : ''}.
        </p>
        {updateStatus === 'available' && updateInfo?.releaseUrl && (
          <a
            href={updateInfo.releaseUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Open Release {updateInfo.tag} to Install Update
          </a>
        )}
      </div>
    </div>
  );
}
