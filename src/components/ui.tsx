import Link from 'next/link';
import type { ReactNode } from 'react';

export function Brand() {
  return <Link className="brand" href="/" aria-label="PouForces home"><span className="brand-mark" aria-hidden="true">&gt;_</span><span>PouForces<span className="brand-dot">.</span></span></Link>;
}

type ActionLinkProps = {
  href: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary';
  compact?: boolean;
};

export function ActionLink({ href, children, variant = 'primary', compact = false }: ActionLinkProps) {
  return <Link className={`button button-${variant}${compact ? ' button-compact' : ''}`} href={href}>{children}</Link>;
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="section-label"><span className="section-label-mark" aria-hidden="true">//</span>{children}</p>;
}
