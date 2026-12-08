import { redirect } from 'next/navigation';
import { auth, signOut } from '../../auth';
import { users } from '../../adapters/users';
import { Brand, SectionLabel } from '../../components/ui';

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.name) redirect('/sign-in');
  const user = await users.findByUsername(session.user.name.toLowerCase());
  if (!user) redirect('/sign-in');
  return <main className="site dashboard-page">
    <header className="site-header">
      <Brand />
      <form action={async () => { 'use server'; await signOut({ redirectTo: '/' }); }}>
        <button className="button button-secondary button-compact" type="submit">Sign out <span aria-hidden="true">↗</span></button>
      </form>
    </header>
    <section className="dashboard" aria-labelledby="dashboard-title">
      <SectionLabel>YOUR TRAINING SPACE</SectionLabel>
      <h1 id="dashboard-title">Good to see you, <span>{user.username}</span>.</h1>
      <div className="dashboard-grid">
        <div className="panel account-panel">
          <div className="panel-heading"><span>ACCOUNT / 01</span><span className="status"><span className="status-dot" /> ACTIVE</span></div>
          <h2>Ready for the next problem.</h2>
          <p>Keep your team’s preparation moving, one session at a time.</p>
          <div className="account-detail"><span>CODEFORCES HANDLE</span><strong>{user.codeforcesHandle}</strong></div>
          <p className="detail-note">Handle ownership has not been verified.</p>
        </div>
        <div className="panel pet-panel">
          <div className="panel-heading"><span>PET / PREVIEW</span><span>01</span></div>
          <div className="pet pet-small" aria-label="Original PouForces pet illustration"><span className="eye"/><span className="eye"/><span className="mouth"/></div>
          <h2>Your pet is ready.</h2>
          <p>Submission sync, daily ACs, and feeding arrive in the next iterations.</p>
        </div>
      </div>
    </section>
  </main>;
}
