'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(form)) });
      if (!response.ok) {
        const body = await response.json() as { error?: string };
        setError(body.error ?? 'Could not create account');
        return;
      }
      router.push('/sign-in?registered=1');
    } catch {
      setError('Could not reach the server. Please try again.');
    } finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="auth-form"><label>Username<input name="username" autoComplete="username" minLength={3} maxLength={32} required/></label><label>Password<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required/><small>At least 12 characters.</small></label><label>Codeforces handle<input name="codeforcesHandle" autoComplete="off" maxLength={24} required/></label>{error && <p role="alert" className="error">{error}</p>}<button className="button button-primary" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button></form>;
}
