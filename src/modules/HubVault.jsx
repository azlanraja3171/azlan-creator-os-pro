import React, { useRef, useState } from 'react';
import {
  ShieldCheck, FolderKanban, Link2, ArrowLeft, Download, Upload, Trash2, Copy
} from 'lucide-react';

const CONNECTORS = [
  { id: 'local-vault', name: 'Local Vault & Projects', scope: 'LOCAL', detail: 'Auto-saved on this device via IndexedDB.' },
  { id: 'obs-bridge', name: 'OBS / LIVE Studio Overlay Export', scope: 'LOCAL', detail: 'Generates local PNG & HTML Browser Source files.' },
  { id: 'social-auth', name: 'External Creator Accounts', scope: 'EXTERNAL', detail: 'Requires external platform account & approval.' },
  { id: 'cloud-sync', name: 'External Cloud Backup', scope: 'EXTERNAL', detail: 'Requires external storage provider login.' }
];

export default function HubVault({
  consentGiven, onGrantConsent, profile, onSaveProfile,
  drafts, onDeleteDraft, onDuplicateDraft, onImportBackup,
  onReturnWorkspace, onNotify
}) {
  const [nameInput, setNameInput] = useState(profile.creatorName || '');
  const [currencyInput, setCurrencyInput] = useState(profile.currency || 'GBP (£)');
  const [connectedMap, setConnectedMap] = useState({ 'local-vault': true, 'obs-bridge': true });
  const importRef = useRef(null);

  const exportBackupJson = () => {
    const payload = JSON.stringify({
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      consentGiven,
      profile,
      drafts
    }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zentra-studio-vault-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Vault backup exported locally', 'local');
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        onImportBackup(parsed);
        onNotify('Vault backup restored locally', 'local');
      } catch {
        onNotify('Invalid backup JSON file', 'warn');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4">
      <input ref={importRef} type="file" accept="application/json" onChange={handleImportFile} className="hidden" />

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className={`w-4 h-4 ${consentGiven ? 'text-emerald-400' : 'text-amber-400'}`} />
          <span className="text-xs font-medium">
            {consentGiven ? 'One-time consent recorded locally' : 'Consent required before connecting external services'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {!consentGiven && (
            <button onClick={onGrantConsent} className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-medium">
              Approve Consent Once
            </button>
          )}
          <button onClick={onReturnWorkspace} className="px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Studio
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <h2 className="font-semibold text-sm flex items-center gap-2">
          <FolderKanban className="w-4 h-4 text-indigo-400" /> Workspace Setup & Local Vault
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Creator display name (optional)..."
            className="sm:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs outline-none focus:border-indigo-500"
          />
          <select
            value={currencyInput}
            onChange={(e) => setCurrencyInput(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
          >
            <option>GBP (£)</option>
            <option>USD ($)</option>
            <option>EUR (€)</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              onSaveProfile({ ...profile, creatorName: nameInput.trim(), currency: currencyInput, setupComplete: true });
              onNotify('Saved local workspace profile', 'local');
            }}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-medium"
          >
            Save Setup
          </button>
          <button onClick={exportBackupJson} className="px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5 text-indigo-400" /> Export Backup (JSON)
          </button>
          <button onClick={() => importRef.current?.click()} className="px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5 text-indigo-400" /> Restore Backup
          </button>
        </div>

        <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
          <p className="text-xs font-semibold text-[var(--text-soft)]">Saved Local Drafts ({drafts.length})</p>
          {drafts.length === 0 ? (
            <p className="text-xs text-[var(--text-soft)]">No drafts saved yet. Save scripts from the Create tab to keep them here.</p>
          ) : (
            drafts.map((d) => (
              <div key={d.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-medium truncate">{d.title}</p>
                  <p className="text-[11px] text-[var(--text-soft)] truncate">{d.savedAt}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button onClick={() => onDuplicateDraft(d)} className="p-1.5 rounded-lg bg-[var(--bg-surface)]" aria-label="Duplicate draft">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => onDeleteDraft(d.id)} className="p-1.5 rounded-lg bg-[var(--bg-surface)] hover:text-rose-400" aria-label="Delete draft">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <Link2 className="w-4 h-4 text-indigo-400" /> Connectors & Storage Scope
        </h3>
        {CONNECTORS.map((c) => {
          const active = !!connectedMap[c.id];
          return (
            <div key={c.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold">{c.name}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    c.scope === 'LOCAL' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-300'
                  }`}>
                    {c.scope}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-soft)] mt-0.5">{c.detail}</p>
              </div>
              <button
                onClick={() => {
                  if (c.scope === 'EXTERNAL' && !consentGiven) {
                    onNotify('Approve one-time consent above first', 'warn');
                    return;
                  }
                  setConnectedMap((m) => ({ ...m, [c.id]: !active }));
                  onNotify(`${c.name}: ${!active ? 'Enabled' : 'Paused'}`, c.scope === 'LOCAL' ? 'local' : 'warn');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                  active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                }`}
              >
                {active ? 'Active' : 'Enable'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
