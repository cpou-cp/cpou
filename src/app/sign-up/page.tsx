import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '../../auth';
import { Brand, SectionLabel } from '../../components/ui';
import { RegisterForm } from './register-form';

export default async function SignUpPage() {
  if ((await auth())?.user) redirect('/dashboard');
  return <main className="auth-page">
    <header className="auth-header"><Brand /><Link className="back-link" href="/">← Back to home</Link></header>
    <section className="auth-card">
      <SectionLabel>JOIN THE TEAM</SectionLabel>
      <h1>Start training<span className="accent">.</span></h1>
      <p className="auth-description">Create an account and link your Codeforces handle.</p>
      <RegisterForm/>
      <p className="auth-switch">Already have an account? <Link href="/sign-in">Sign in</Link></p>
    </section>
    <p className="auth-footnote">POUFORCES / TRAIN WITH INTENTION</p>
  </main>;
}
