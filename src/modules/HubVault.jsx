import React, { useState } from 'react';
import { ShieldCheck, FolderKanban, Link2, ArrowLeft, Download } from 'lucide-react';

const CONNECTORS = [
  { id: 'local-vault', name: 'Local Vault & Drafts', scope: 'LOCAL', detail: 'Saved directly on this device via IndexedDB.' },
  { id: 'social-auth', name: 'External Creator Accounts', scope: 'EXTERNAL', detail: 'Requires external platform account & approval.' },
  { id: 'mail-cal', name: 'Email & Calendar Link', scope: 'EXTERNAL', detail: 'Requires external provider permission when enabled.' }
];

export default function HubVault({ consentGiven, onGrantConsent, profile, onSaveProfile, onReturnWorkspace, onNotify }) {
  const [nameInput, setNameInput] = useState(profile.creatorName || '');
  const [connectedMap, setConnectedMap] = useState({ 'local-vault': true });

  const exportBackupJson = () => {
    const payload = JSON.stringify({
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      consentGiven,
      profile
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

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className={`w-4 h-4 ${consentGiven ? 'text-emerald-400' : 'text-amber-400'}`} />
          <span className="text-xs font-medium">
            {consentGiven ? 'One-time consent recorded locally' : 'Consent required before connecting external services'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {!consentGiven && (
            <button
              onClick={onGrantConsent}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-medium"
            >
              Approve Consent Once
            </button>
          )}
          <button
            onClick={onReturnWorkspace}
            className="px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Studio
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <h2 className="font-semibold text-sm flex items-center gap-2">
          <FolderKanban className="w-4 h-4 text-indigo-400" /> Fresh Setup & Local Vault
        </h2>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Optional display label (leave blank for fresh start)..."
            className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs outline-none focus:border-indigo-500"
          />
          <button
            onClick={() => {
              onSaveProfile({ ...profile, creatorName: nameInput.trim(), setupComplete: true });
              onNotify('Saved local profile preferences', 'local');
            }}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-medium"
          >
            Save Setup
          </button>
        </div>
        <button
          onClick={exportBackupJson}
          className="px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5 text-indigo-400" /> Download Local Vault Backup (JSON)
        </button>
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
