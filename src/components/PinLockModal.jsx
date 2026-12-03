import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { hashPIN } from '../store/db';

export default function PinLockModal({ storedHash, onUnlock }) {
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');

  async function handleChange(val) {
    const clean = val.replace(/\D/g, '').slice(0, 4);
    setPin(clean);
    setErr('');
    if (clean.length === 4) {
      const h = await hashPIN(clean);
      if (h === storedHash) onUnlock();
      else {
        setErr('Incorrect PIN — try again');
        setPin('');
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-app/95 backdrop-blur-xl p-4">
      <div className="w-full max-w-sm rounded-3xl border border-line bg-card p-8 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-500">
          <Lock className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold text-ink">Studio Locked</h2>
        <p className="mt-1 text-sm text-muted">Enter your 4-digit PIN to unlock</p>
        <input
          type="password"
          inputMode="numeric"
          autoFocus
          value={pin}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="••••"
          className="mt-6 w-44 rounded-2xl border border-line bg-elevated px-4 py-3 text-center text-3xl tracking-[0.5em] text-ink outline-none focus:border-indigo-500"
        />
        {err && <p className="mt-3 text-sm font-medium text-rose-500">{err}</p>}
      </div>
    </div>
  );
}