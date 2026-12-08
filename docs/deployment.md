# First private deployment: Vercel + Neon

## Current local setup

The Neon CLI linked the `PouForces` project (`shy-violet-68363959`) in
organization `org-polished-art-76306068`, AWS US East (N. Virginia). It placed
pooled and direct connection URLs in the ignored `.env.local` file. The initial
schema migration has been applied and verified against Neon. Do not commit or
paste those URLs. The remaining Vercel environment setup is not done yet.

Keep **one Vercel project** for the Next.js UI and its server routes. Neon hosts
PostgreSQL separately; there is no second backend project. Deploy privately to
your team first: public account recovery, enumeration review, and operations are
still release gates in [security-plan.md](security-plan.md).

1. Create a Neon project/database. Copy its **pooled** PostgreSQL connection
   string into local `.env.local` as `DATABASE_URL`. `neon init` also supplies the
   **direct** string as `DATABASE_URL_UNPOOLED` for schema changes. Never put either URL in
   Git, client code, or a `NEXT_PUBLIC_*` variable.
2. Set `AUTH_SECRET` in `.env.local` to a cryptographically random value of at
   least 32 characters. Use one stable value across redeployments; rotating it
   invalidates existing sessions. Do not share it in chat.
3. Run `npm run db:migrate` **before** deploying application code. The script
   tracks SQL file checksums, serializes concurrent migration runs, and rejects
   edits to migrations that were already applied. Do not edit an applied SQL
   file; add the next numbered migration.
4. Link the GitHub repository to a single Vercel project. In Vercel's project
   environment variables, set `DATABASE_URL` (pooled Neon URL) and `AUTH_SECRET`
   for Production and Preview as needed. Do **not** set
   `DATABASE_URL_UNPOOLED` in the Vercel application environment; run schema
   migrations intentionally from a trusted local/CI environment instead.
5. Deploy a private preview. Verify registration, duplicate username handling,
   sign-in, sign-out, session persistence after redeploy, and 429 responses.
   Check function logs for database failures without printing secrets. Test
   with a second browser before inviting teammates.

Local development without `DATABASE_URL` continues to use git-ignored PGlite
data. Hosted PostgreSQL requires `sslmode=require` in the connection URL. Keep
database credentials and the Auth.js secret different between staging and
production. Never rely on local `data/pglite/` surviving a Vercel deployment.

Free-plan limits and terms can change; check Neon and Vercel's current quotas
before relying on a year of service. Set usage alerts where offered, and
periodically test backup/restore rather than assuming a free-tier restore window.
