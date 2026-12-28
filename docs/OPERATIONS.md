# Portfolio CMS operations

## Environments and credentials

- **Production:** the existing Vercel production alias and dedicated Supabase portfolio. Do not change its URL, data or routing until the approved release window.
- **Isolated staging:** the free-tier mirror is in the same Supabase project with independently named `folio_stage_*` tables, `submit_folio_stage_message` RPC and `folio-stage-files` bucket. The browser and CV storage transport map to stage-specific objects when `PORTFOLIO_STAGE_MODE=1`. The verified owner allowlist/Auth is shared; content, contact records, private CV revisions, audit and media are not. This is logical isolation in one project, not a second database server or independent account. Unauthorized users are denied by RLS in each mirror. For untrusted pull-request previews use fixture-only builds or a genuinely separate disposable project; never use a production owner session.
- **Fixture CI:** the build uses `https://fixture.supabase.co`, a synthetic publishable key and stage mode. Playwright intercepts network requests. No live database, privileged credential, or personal records are required.

Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in the authorized build environment. These browser-facing values are public configuration, not privileged keys. Set `PORTFOLIO_STAGE_MODE=1` for every actual staging build **and function runtime**; Vercel preview/development environments also fail closed to stage mode. The production cutover must use the production target without stage mode. Check generated config, target host and actual request paths before assigning a production alias. Do not add a service-role key to the application.

Keep email confirmation and the private owner allowlist enabled. Use the approved owner account, unique password, and Supabase password recovery rather than publishing or storing credentials in project files. Allow only reviewed Auth redirect URLs. The registration flow requires a separate confirmed-password sign-in; the callback is not an automatic session exchange.

## Repository and CI

```sh
npm ci
PORTFOLIO_STAGE_MODE=1 SUPABASE_URL=https://fixture.supabase.co SUPABASE_PUBLISHABLE_KEY=sb_publishable_fixture npm run build
npx playwright-core install --with-deps chromium
npm run test:browser
npm audit --audit-level=high
```

Node 24 is the tested runtime. A clean build removes stale output, runs all Node tests, generates canonical/archive metadata and stage robots policy, then lazily bundles the studio. Browser CI checks fixture routes and layouts, not live Supabase. The Git workflow runs with repository contents read-only. The staging branch and pull request should pass CI; Vercel deployment and production database migration are not CI actions.

Retain the previously healthy production deployment ID, current schema/migration version and privately stored rollback backup. Verify the exact staged commit and Vercel deployment status before presenting it for approval. Do not enable automatic main-branch deployments until database cutover controls are in place.

## Initialize and review isolated staging

The mirror schema is maintained in `supabase/staging/portfolio_redesign_stage.sql` and `supabase/staging/portfolio_redesign_stage_uniqueness.sql`; `generate-stage.mjs` documents schema projection generation. Apply once in the authorized dedicated Supabase environment after reviewing schema and storage target names. It is **not** part of the production migration chain. Re-running DDL in an initialized database is not a refresh operation.

Import only owner-reviewed content directly into the stage tables using private authorized workflows. No current personal data seed or production export belongs in Git. Keep unknown publication status, unsupported metrics, unapproved personal material and unpublished research private. Verify the resulting approved inventory against the owner's confirmation, review direct detail routes and media, then run `supabase/staging/smoke.sql` with rollback. Do not submit test messages, CV revisions, uploads or account changes that will persist in production.

## Controlled production cutover

**Do not run this section from CI or merely because a preview exists. Explicit release approval and an exclusive maintenance window are required.**

1. Freeze production edits. Confirm the reviewed stage inventory and validated title/status corrections, approved public sections, migration versions, owner role checks, storage references and the exact tested release SHA. Keep old production deployment and private DB recovery access available. Resolve any changes to live inventory made since staging review; do not force the release guards to pass.
2. Assemble **one transaction** in the authorized private SQL runner. For the tested release, the order is:
   - `BEGIN;`
   - `supabase/release/backup-before-redesign.sql` (private snapshot and locks; no external export).
   - `supabase/migrations/20261229000100_portfolio_redesign.sql` **without its standalone BEGIN/COMMIT lines**.
   - `supabase/release/reconcile-from-stage.sql` (copy only approved staged corrections, hide unapproved entries without deleting original rows, verify expected counts and IDs, validate constraints).
   - `supabase/migrations/20261229000200_portfolio_uniqueness.sql`.
   - `COMMIT;`

   The exact composition and failure behavior are tested in `tests/portfolio-release.test.js`. Never run each component as an independently committed production operation.
3. First run the reviewed release verification in a rollback-only transaction or disposable database. For the live transaction, require the intended inventory counts, unique constraints, anonymous/owner policy gates and preservation checks. Abort on any discrepancy. The reconciler intentionally refuses release when an approved attachment requires storage promotion: obtain separate review and copy the approved bytes from the stage bucket to the intended private production bucket, then verify references; do not bypass the guard.
4. After a successful database commit and policy checks, deploy the exact verified build to **production**, without stage mode, and verify the canonical alias points to that deployment/commit. Database commit and Vercel alias assignment are separate operations, not one distributed atomic transaction. Fail closed during the controlled interval and immediately verify the homepage, research/project/dataset routes, CSS/static files, verified public counts, private route noindex, sitemap canonical origin, contact RPC boundary and owner sign-in.
5. Recheck anonymous access, denied private object retrieval, denied nonowner writes and current state preservation. Avoid leaving test data. Keep evidence logs private and redacted. Update the actual release date, SHA, deployment identity and checks in the release record.

## Rollback and recovery

- **Before SQL commit:** issue `ROLLBACK;`. The private transactional snapshot and schema/reconciliation changes roll back together. Do not use `DROP`, `RESET`, table truncation or seed replay as recovery.
- **After SQL commit:** keep the verified private snapshot `folio_private.portfolio_redesign_backup_20261229` restricted to database administrators. This records the pre-cutover production items and profile; it is not a complete database/storage backup. A production database rollback requires a separately reviewed restoration plan for the previous schema/policies and approved data, preserving any subsequent owner writes/contact/CV history, plus actual database and storage backup coverage. There is no automatic destructive inverse migration in the repository. Use a rollback-only recovery test first.
- The Vercel alias can return to the previous healthy deployment independently, but that alone does not restore earlier database policies/schema. Confirm frontend/schema compatibility before restoring an alias. If compatibility cannot be established, keep an explicit maintenance state and ask the owner to review the recovery plan.
- Never download the raw database snapshot to a public repository or include its contents in support logs. Obtain explicit authorization before making irreversible changes. Historical Git versions can retain removed public display material; removal from HEAD does not change old commits.

## Owner password recovery

The editor sign-in provides **Forgot password?**. Before enabling a new protected preview, add its exact HTTPS origin + `/admin/reset-password` to the Portfolio Supabase Auth URL Configuration redirect allowlist; do not add a broad wildcard. Ensure the canonical production reset callback is also listed before production release.

Use the verified owner's email and follow the reset email. Recovery links are single-purpose; the browser immediately removes the token from the URL, never persists it, verifies the owner RPC before updating the password, and ends the recovery session. The owner chooses a unique password and signs in again. Staging and production share the same Auth account, so resetting the password changes the account itself. Never request or record the password in chat or source files.

## Routine CMS use

- Verify source, title, author role, status, date and link before marking a paper/record verified and published. An accepted paper does not become published until publication is documented. Use typed metadata and approved image/PDF media.
- Use unpublish/archive to hide a record; preserve legacy IDs, source notes and audit history. Actual data remains in Supabase and approved media is privately stored with public reference checks.
- Public visitors read only approved records. The owner inbox and audit/CV history are never public. Contact messages are reviewed manually; the app does not send them.
- Keep the owner account private, rotate exposed credentials and review Auth/Supabase/Vercel access if a session may have been compromised. Remove authorization before revoking sessions when necessary. Do not store owner email/password in source.

## Résumé studio

The existing local engine remains independent. Choose a track (research, ML, software or data analyst), review source evidence, select relevant facts, edit the draft, supply contact fields and run rule-based quality checks before export. Outputs are not an ATS success prediction.

Paste text and upload supported text-based PDF/DOCX/TXT locally without authentication. Remote URL imports require verified owner authorization and reject credential-like URLs, redirect downgrades and private address resolution. A small per-instance quota is defense in depth; it is not a distributed rate-limit guarantee. Guest local saves use passphrase-based AES-GCM encryption; losing the passphrase or clearing storage prevents recovery. Owner CV history is stored in the appropriate private database environment.

Optional model assistance is disabled unless configured. `CV_AI_URL`, `CV_AI_KEY` and `CV_AI_MODEL` belong only in the server function environment. The signed-in owner must explicitly opt in before the job and selected evidence are sent to the configured provider; review its retention and never include credentials or sensitive content.

## Verification record

See [Release readiness](RELEASE-READINESS.md) for observed results and remaining limits. The older `docs/*-check.mjs` / `docs/validate.py` files are historical discretionary tools for existing public or synthetic test runs; do not run live owner workflows without explicit release approval. The supported CI verification is the fixture browser suite above.
