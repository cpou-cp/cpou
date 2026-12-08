'use client';

import { useState, type FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export function SignInForm({ registered }: { registered: boolean }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try {
      const result = await signIn('credentials', { username: form.get('username'), password: form.get('password'), redirect: false });
      if (result?.status === 429) setError('Too many attempts. Try again later.');
      else if (result?.error) setError('Invalid username or password');
      else { router.replace('/dashboard'); router.refresh(); }
    } catch { setError('Sign-in unavailable. Please try again.'); }
    finally { setBusy(false); }
  }
  return <><div aria-live="polite">{registered && <p className="success">Account created. Sign in to continue.</p>}</div><form onSubmit={submit} className="auth-form"><label>Username<input name="username" autoComplete="username" required/></label><label>Password<input name="password" type="password" autoComplete="current-password" required/></label>{error && <p role="alert" className="error">{error}</p>}<button className="button button-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button></form></>;
}
