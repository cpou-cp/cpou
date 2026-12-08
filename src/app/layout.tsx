import type { Metadata } from 'next';
import './design.css';

export const metadata: Metadata = {
  title: 'PouForces',
  description: 'Build a consistent competitive-programming practice rhythm with your team.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
