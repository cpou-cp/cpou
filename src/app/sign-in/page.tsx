import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '../../auth';
import { Brand, SectionLabel } from '../../components/ui';
import { SignInForm } from './sign-in-form';

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ registered?: string }> }) {
  if ((await auth())?.user) redirect('/dashboard');
  const registered = (await searchParams).registered === '1';
  return <main className="auth-page">
    <header className="auth-header"><Brand /><Link className="back-link" href="/">← Back to home</Link></header>
    <section className="auth-card">
      <SectionLabel>ACCOUNT ACCESS</SectionLabel>
      <h1>Welcome back<span className="accent">.</span></h1>
      <p className="auth-description">Sign in and get back to training.</p>
      <SignInForm registered={registered}/>
      <p className="auth-switch">New to the team? <Link href="/sign-up">Create an account</Link></p>
    </section>
    <p className="auth-footnote">POUFORCES / TRAIN WITH INTENTION</p>
  </main>;
}
