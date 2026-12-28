# Portfolio data and security
The production redesign migration is schema-only, `supabase/migrations/20261229000100_portfolio_redesign.sql`. Do not run it in isolation on a populated database: reconcile verified data and preserve a private rollback snapshot in the same controlled cutover. No private seed is included.

The approved free-tier staging mirror `supabase/staging/portfolio_redesign_stage.sql` is deliberately separate from production migrations. It uses `folio_stage_*`, a separate bucket, contact RPC and CV history, and shares only owner authentication. `PORTFOLIO_STAGE_MODE=1` routes the preview to staging, never to production writes. Stage migration applied as `portfolio_redesign_isolated_stage` on 2026-12-28 UTC. Never expose a service-role secret.

## Verified staging evidence
- Original production: 35 item records, 20 originally public; unchanged.
- Staging: 10 approved items (6 projects, 3 accepted papers, 1 published dataset), 16 approved sections, zero contact messages or CV revisions after rollback checks.
- Anonymous PostgREST returned approved rows and denied direct contact, audit and CV history requests.
- Rolled-back real SQL role test passed: owner insert/update, denied permanent delete; nonowner and anon visibility/write isolation; anonymous contact RPC, honeypot; no test message persisted.
- PGlite independently runs both complete schema migrations and verifies RLS, URL and JSON validation, storage reference restrictions, audit and contact sender/global throttling, stage-only CV history. 31 Node tests passed including this integration test and release transaction checks.
- Run `npm test` for all schema and app tests. `supabase/staging/smoke.sql` runs actual role tests against the initialized isolated stage and rolls all changes back.
- Production backup and release are separate, gated steps. Follow [Operations](OPERATIONS.md) and [Release readiness](RELEASE-READINESS.md). Staging is not a substitute for post-release production checks.
