# PouForces visual system — v1

## Direction

A focused training workspace, not a sugary pet game. Inspired by the restrained technical feel of whitebox.ac, but with original colors, layout, illustration, and copy. Team preparation is the central language; the pet remains a product feature, not the whole brand identity.

## Tokens

The source of truth is `src/app/design.css`.

- Background: near-black graphite (`--color-bg`).
- Surfaces: layered slate (`--color-surface`, `--color-surface-raised`).
- Text: high-contrast off-white plus muted slate for secondary content.
- Accent: cool cyan (`--color-accent`), reserved for actions, focus, and status.
- Shape: small radii (6–12px), one-pixel borders, no large soft shadows on controls.
- Typography: plain sans-serif for reading, monospace for labels/status/technical metadata.
- Spacing: page max-width 1240px; consistent 16–24px internal gaps, larger section gaps.

## Components

- `Brand`: consistent wordmark and terminal-like mark.
- `ActionLink`: primary and secondary navigation actions; native link semantics.
- `SectionLabel`: small technical label used to introduce a section.
- `.button`, `.panel`, `.status`, `.auth-form`: shared style primitives. Build new variants from tokens instead of page-specific colors.

## Interaction rules

- A signed-in visitor sees Dashboard, not Sign in; the hero CTA targets their dashboard.
- Sign-in and sign-up pages redirect signed-in visitors to the dashboard.
- Keyboard focus stays visible; reduced-motion preference disables decorative movement.
- Never label a Codeforces handle as verified without actual ownership proof.

## Tradeoffs / later work

- Do not copy WhiteBox assets, exact layout, code, or brand marks.
- Visual QA across real desktop/mobile browsers and contrast auditing still need a dedicated pass.
- The pet drawing is an original placeholder; character design needs its own future review.
