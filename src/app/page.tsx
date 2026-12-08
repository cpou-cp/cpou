import { auth } from '../auth';
import { ActionLink, Brand, SectionLabel } from '../components/ui';

export default async function HomePage() {
  const session = await auth();
  const signedIn = Boolean(session?.user);
  const destination = signedIn ? '/dashboard' : '/sign-up';

  return <main className="site landing-page">
    <header className="site-header">
      <Brand />
      <nav aria-label="Main navigation">
        <ActionLink href={signedIn ? '/dashboard' : '/sign-in'} variant="secondary" compact>
          {signedIn ? 'Dashboard' : 'Sign in'} <span aria-hidden="true">↗</span>
        </ActionLink>
      </nav>
    </header>

    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <SectionLabel>BUILT FOR THE DAILY GRIND</SectionLabel>
        <h1 id="hero-title">Practice together.<br /><span>Get stronger.</span></h1>
        <p>Turn consistent competitive-programming practice into visible progress. Solve problems, keep your rhythm, and prepare with your team.</p>
        <div className="hero-actions">
          <ActionLink href={destination}>{signedIn ? 'Go to dashboard' : 'Start your journey'} <span aria-hidden="true">→</span></ActionLink>
          <span className="hero-aside">ONE TEAM · ONE PROBLEM AT A TIME</span>
        </div>
      </div>

      <div className="console" aria-label="Preview of the PouForces training space">
        <div className="console-topline"><span>POUFORCES / TEAM SPACE</span><span className="status"><span className="status-dot" /> PREVIEW</span></div>
        <div className="console-body">
          <div className="console-identity"><span className="console-id">[ 01 ]</span><span>YOUR PRACTICE, MADE VISIBLE</span></div>
          <div className="console-graphic"><div className="pet" aria-label="Original PouForces pet illustration"><span className="eye"/><span className="eye"/><span className="mouth"/></div><span className="graphic-cross graphic-cross-a">+</span><span className="graphic-cross graphic-cross-b">+</span></div>
          <div className="console-steps"><div><span>01</span><strong>SOLVE</strong><small>Put in the work</small></div><div><span>02</span><strong>TRACK</strong><small>See your progress</small></div><div><span>03</span><strong>TEAM</strong><small>Stay in rhythm</small></div></div>
        </div>
        <div className="console-footer"><span>TRAINING MODE</span><span>● ● ●</span></div>
      </div>
    </section>

    <section className="feature-strip" aria-label="How PouForces works">
      <div><span className="feature-number">01 /</span><span>Connect your Codeforces handle</span></div>
      <div><span className="feature-number">02 /</span><span>Build a daily practice habit</span></div>
      <div><span className="feature-number">03 /</span><span>Prepare with your team</span></div>
    </section>
  </main>;
}
