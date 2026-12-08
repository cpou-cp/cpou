# PouForces

A web-first virtual pet for consistent competitive-programming practice. The
first judge is Codeforces. See [the MVP requirements](docs/requirements.md).

## Current status

The first web sprint has a landing page, username/password/Codeforces-handle
registration, persistent sign-in, and a protected dashboard. Signed-in visitors
go straight to their dashboard instead of registration. The original pet shown
on the site is a placeholder design, not Pou artwork. The [visual system](docs/design-system.md)
uses team-focused language and restrained technical styling. Codeforces submissions,
food, and pet state are **not connected yet**. The separate domain module and
tests establish historical AC/checkpoint behavior for that later sprint.

## Local checks

Use Node.js 24.12 or newer.

```sh
npm ci
npm run dev
npm run typecheck
npm test
```

Open `http://localhost:3000`. Before running the app, copy `.env.example` to
`.env.local` and replace `AUTH_SECRET` with a random value (the example file
contains a command to generate one). The app stores local users in
`data/pglite/`, which is git-ignored. No Docker daemon is required locally.

PGlite is **local-development-only**. Production requires `DATABASE_URL` and a
separately migrated PostgreSQL database. See the [deployment checklist](docs/deployment.md).
Registration and sign-in now use a shared PostgreSQL-backed rate limiter; account
recovery and other [security release gates](docs/security-plan.md) still need work
before public registration. A Codeforces handle is recorded but not verified or synced yet.
Auth.js Credentials provides seven-day sessions; password hashing uses salted scrypt.

No build command is configured. Node.js runs TypeScript tests via built-in type
stripping; `typecheck` performs the separate static check.
