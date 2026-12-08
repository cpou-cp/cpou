# Security plan — pre-public-release gates

This is a working threat model and release checklist, not a claim of compliance. Keep the web UI and backend-for-frontend in one Next.js deployment; protect server-only data access through the application/repository boundary. A separate backend deployment does not, by itself, prevent attacks.

## Verified current controls

- Passwords are stored as salted scrypt hashes (`N=2^17, r=8, p=1`), not plaintext. The parameters match OWASP's scrypt recommendation.
- Auth.js Credentials manages seven-day sessions and CSRF protection for its auth endpoints.
- Registration validates fields, requires JSON and a same-origin request, limits the accepted payload size, and uses a database uniqueness constraint for usernames.
- The dashboard checks the session server-side. Local secrets and PGlite data are git-ignored.

## Blockers before public registration

1. **Durable production storage (implemented, verify in staging):** configure `DATABASE_URL` and run `npm run db:migrate` before deployment. Production never runs runtime schema creation.
2. **Shared abuse limits (implemented, verify in staging):** PostgreSQL atomically limits registration to five attempts per client/hour and sign-in to 20 per client/15 minutes plus 10 per normalized username/15 minutes, before scrypt. `429` includes `Retry-After`. Only Vercel's overwritten forwarding header is trusted; elsewhere a shared `unknown` bucket is used. Per-username limits can be abused to temporarily block another person's login; review this policy after beta telemetry.
3. **Enumeration and recovery:** keep login errors generic; review timing differences for unknown usernames and the registration `409` response. Decide how a password-only account is recovered without an email address. Until that exists, restrict registration to a small trusted beta and document the manual recovery process.
4. **Authorization and input boundaries:** require server-side ownership checks on every future pet, solve, food, and sync operation. Validate Codeforces API data at the adapter boundary; use parameterized SQL and fixed upstream hosts.
5. **Browser and secret controls:** review production cookie flags, HTTPS, CSRF/origin behavior, security headers/CSP, environment-variable scope, and secret rotation. Never expose `AUTH_SECRET` or database credentials to Client Components or `NEXT_PUBLIC_*` variables.
6. **Operational checks:** test duplicate/invalid/rate-limited requests, session persistence across instances and redeployments, and failure modes. Review dependency advisories and monitor function/database quotas. Arrange backups beyond the provider's short free-tier restore window.

## Implementation order

1. Production PostgreSQL adapter and migrations, with local PGlite retained for development. **Implemented; staging validation pending.**
2. Shared rate limiting and tests. **Implemented; staging validation pending.** Then resolve enumeration and account recovery.
3. Basic browser security headers implemented; CSP, authorization review, integration tests, and a private staging deployment remain.
4. Public signup only after all release gates pass.

## Why not split the backend now?

The MVP has one web client and one database. A second service would add cross-origin configuration, inter-service authentication, deployment coordination, and another operational surface without removing the need for any control above. Keep the domain/application/repository interfaces independent of Next.js so a future worker or API extraction is possible when there is a concrete need.

References: [Next.js Backend for Frontend](https://nextjs.org/docs/app/guides/backend-for-frontend), [Next.js Data Security](https://nextjs.org/docs/app/guides/data-security), [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [OWASP Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html).
