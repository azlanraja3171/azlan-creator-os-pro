import React, { useState } from 'react';
import { X, Moon, Sun, Type, Zap, RotateCcw, SlidersHorizontal } from 'lucide-react';

export default function SettingsSheet({ open, onClose, prefs, onUpdatePrefs, onResetFresh }) {
  const [confirmReset, setConfirmReset] = useState(false);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2 className="font-semibold text-base">Settings</h2>
            <p className="text-xs text-[var(--text-soft)]">Interface mode, theme, readability & workspace reset</p>
          </div>
          <button onClick={onClose} aria-label="Close settings" className="p-2 rounded-xl bg-[var(--bg-elevated)]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] p-3 border border-[var(--border-subtle)]">
            <span className="font-medium flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-indigo-400" /> Interface Density
            </span>
            <button
              onClick={() => onUpdatePrefs({ ...prefs, proMode: !prefs.proMode })}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-medium"
            >
              {prefs.proMode ? 'Pro Studio' : 'Simple Mode'}
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] p-3 border border-[var(--border-subtle)]">
            <span className="font-medium flex items-center gap-2">
              {prefs.theme === 'dark' ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-indigo-400" />}
              Theme Mode
            </span>
            <button
              onClick={() => onUpdatePrefs({ ...prefs, theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-medium"
            >
              {prefs.theme === 'dark' ? 'Dark' : 'Light'}
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] p-3 border border-[var(--border-subtle)]">
            <span className="font-medium flex items-center gap-2">
              <Type className="w-4 h-4 text-indigo-400" /> Text Scale
            </span>
            <div className="flex gap-1">
              {['normal', 'large', 'xl'].map((sz) => (
                <button
                  key={sz}
                  onClick={() => onUpdatePrefs({ ...prefs, fontScale: sz })}
                  className={`px-2.5 py-1 rounded-lg uppercase font-medium ${
                    prefs.fontScale === sz ? 'bg-indigo-600 text-white' : 'bg-[var(--bg-surface)]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] p-3 border border-[var(--border-subtle)]">
            <span className="font-medium flex items-center gap-2">
              <Zap className="w-4 h-4 text-indigo-400" /> Reduced Motion
            </span>
            <button
              onClick={() => onUpdatePrefs({ ...prefs, reducedMotion: !prefs.reducedMotion })}
              className={`px-3 py-1.5 rounded-lg font-medium ${
                prefs.reducedMotion ? 'bg-indigo-600 text-white' : 'bg-[var(--bg-surface)]'
              }`}
            >
              {prefs.reducedMotion ? 'On' : 'Off'}
            </button>
          </div>

          <div className="rounded-xl bg-[var(--bg-elevated)] p-3 border border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-medium flex items-center gap-2 text-rose-400">
                <RotateCcw className="w-4 h-4" /> Start Fresh / Reset Data
              </span>
              {!confirmReset ? (
                <button onClick={() => setConfirmReset(true)} className="px-3 py-1.5 rounded-lg border border-rose-500/40 text-rose-300 font-medium">
                  Reset
                </button>
              ) : (
                <div className="flex gap-1.5">
                  <button
                    onClick={() => { setConfirmReset(false); onResetFresh(); onClose(); }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-medium"
                  >
                    Confirm Reset
                  </button>
                  <button onClick={() => setConfirmReset(false)} className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)]">
                    Cancel
                  </button>
                </div>
              )}
            </div>
            <p className="text-[11px] text-[var(--text-soft)]">
              Clears local workspace preferences, drafts, and consent on this device.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
