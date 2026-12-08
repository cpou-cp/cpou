# Architecture — first sprint implementation and next steps

## Stack

- Web application: Next.js with React and TypeScript.
- Runtime: Node.js 24.
- Persistence: PGlite (embedded PostgreSQL) for local development; a `pg` Pool and hosted PostgreSQL (Neon candidate) when `DATABASE_URL` is configured.
- Deployment: one web application containing UI and server endpoints. Vercel Hobby is a beta candidate; hosting is not locked in.

Keep one Next.js deployment for the web UI and its backend-for-frontend routes. Separate code boundaries are mandatory; a separate deployed backend is not. If Codeforces imports eventually need a long-running worker, extract that worker without moving account and UI routes out of the app.

## Shape

Use a **modular monolith**: one codebase and deployment, with explicit internal boundaries. This is compatible with both a frontend and backend. Apply a lightweight domain/hexagonal structure, not a full framework of abstract classes:

1. **Domain** — pet hunger, food awards, solve eligibility, and bug counts; pure TypeScript with no Next.js or database imports.
2. **Application** — use cases such as link handle, import page, collect food, and feed pet; coordinates transactions.
3. **Adapters** — Codeforces API, PostgreSQL repositories, authentication, and clock.
4. **Delivery** — React pages/components and thin Next.js route handlers/server actions.

Codeforces is the only judge in the MVP. Normalize its submissions at the adapter boundary; do not build a generic multi-judge framework before a second judge exists.

## Data and import principles

- Separate app users, external accounts, solved-problem keys, import progress/checkpoints, post-link bug counts, food awards, and pet state.
- Use database uniqueness constraints and transactions so retries cannot duplicate food or feeding.
- Keep the full historical import resumable and page-limited. Mark the baseline complete only after all pages are processed; do not keep all historical raw submissions.
- Later imports scan back to the saved checkpoint. Pending verdicts cannot be silently skipped.
- Food expiration is based on the Codeforces AC timestamp; feeding is a separate authenticated action.

## Why this shape

This app is primarily network/database I/O and waits on the Codeforces API limit, not heavy CPU computation. A single Node service is a suitable starting point. PostgreSQL gives durable relational constraints and transactional updates; local SQLite files are a poor fit for free hosts with ephemeral filesystems.

## Tradeoffs to validate

- Next.js simplifies one-deployment UI plus API, but its serverless deployments require short, resumable import requests rather than one long 20k-submission request.
- Neon and Vercel free plans have changing limits. Recheck before deployment; Vercel Hobby is restricted to non-commercial personal use.
- Full DDD ceremony and microservices would add structure without solving an MVP problem. Keep boundaries testable, then refactor based on a second judge or actual load.

## Implemented in sprint 1

- `src/application/accounts.ts`: validation, registration, password hashing, authentication, and a repository port.
- `src/adapters/database.ts` and `src/adapters/users.ts`: portable SQL repository using local PGlite or hosted PostgreSQL. Production rejects a missing `DATABASE_URL`.
- `next.config.ts` keeps PGlite in `serverExternalPackages`, not `transpilePackages`: Turbopack bundling its server code breaks WASM/data file loading with a `URL` path runtime error.
- `src/auth.ts`: Auth.js Credentials session integration. `src/app/` contains thin delivery pages and registration route.
- Account sign-in is case-insensitive; password hashes are salted scrypt. The registration route validates origin, JSON content type, payload size, and input; DB uniqueness prevents duplicate usernames.

## Not public-ready yet

- Complete the [security release gates](security-plan.md) before opening registration publicly.
- Add account recovery and complete abuse/operational controls before public registration. A 0-vulnerability npm audit at scaffold time is not a full security review.
- Run versioned migrations before deployment. PGlite's filesystem persistence remains local-only.
- Authentication provider choice can be revisited; Auth.js Credentials v5 is currently a beta package and requires the application to own registration/password lifecycle.
- Exact free deployment provider, food pricing, pet lifecycle, and judge sync remain open.
