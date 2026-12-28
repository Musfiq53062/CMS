# Portfolio CMS · Research & engineering

An evidence-led academic and engineering portfolio with a verified-owner CMS, an isolated fictional demo and a browser-based résumé studio. The redesign uses native ES modules, CSS, Vercel and Supabase rather than replacing the existing stack.

**Production:** [Public portfolio](https://cms-musfiq53062.vercel.app/) · [Résumé studio](https://cms-musfiq53062.vercel.app/resume) · [Owner sign-in](https://cms-musfiq53062.vercel.app/admin) · [Fictional CMS demo](https://cms-musfiq53062.vercel.app/demo/admin).

The redesign is tested for release from an isolated staging deployment. Production cutover is a separately authorized operation; this repository does not imply that the production alias has moved to the redesigned build or that its production migration has been executed.

## Product

- Eight responsive homepage sections: overview, about, skills, projects, research, experience, education and contact.
- Approved project and research archives with complete UUID detail routes, published dataset details and evidence links. Accepted papers and published papers are different categories; drafts, proposals and unverified entries are not public evidence.
- Verified-owner editor for items, typed portfolio sections, approved media, contact inbox and audit history. Archive/unpublish an item rather than permanently deleting it.
- Public contact form inserts only through a validated and throttled database RPC. The owner reviews messages privately; the application does not send email automatically.
- Résumé studio: research, AI/ML, software engineering and data analyst tracks; evidence-backed drafting, manual review, three layouts, and PDF/DOCX/XeLaTeX/TXT export. Local paste and text-based file uploads work without a sign-in; bounded remote URL import and optional AI assistance require verified-owner authorization.
- Fictional, tab-local CMS demo. It neither reads nor writes the production or staging portfolio database.

## Architecture

```mermaid
flowchart LR
 Visitor[Public visitor] --> Static[Vercel static UI]
 Owner[Verified owner] --> Auth[Supabase Auth]
 Auth --> Admin[Owner editor]
 Static --> Approved[Approved public projection]
 Admin --> RLS[PostgreSQL RLS and guarded RPCs]
 RLS --> Private[Records, contact inbox, audit, CV history]
 Approved --> RLS
 Static -->|Contact RPC only| RLS
 RLS --> Objects[Private object storage]
 Studio[Résumé studio] --> Local[Local evidence review and exports]
 Studio -->|Owner-only optional| API[Bounded import and AI functions]
 Preview[Isolated preview] --> Mirror[Stage-only tables, RPC and storage]
```

- **Public:** `src/portfolio-model.js`, `src/portfolio-redesign.js`, responsive styles and public-safe routes.
- **Owner:** `src/portfolio-admin.js`, shared authenticated transport, validated structured record editors.
- **Studio:** `src/builder/`, lazy-loaded layout/export engines and local document extraction; optional server endpoints under `api/`.
- **Data:** `supabase/migrations/` preserves schema chronology; `supabase/staging/` defines the independently named staging mirror; `supabase/release/` contains the reviewed private-backup and reconciliation SQL. No current personal-data seed drives the site.
- **Verification:** `tests/` runs Node and isolated PGlite schema checks; `scripts/browser-smoke.mjs` exercises the fixture build across seven widths. CI has no live credentials or production database writes.

## Develop and test safely

Use Node.js 24 and npm.

```sh
npm ci
npm test
PORTFOLIO_STAGE_MODE=1 SUPABASE_URL=https://fixture.supabase.co SUPABASE_PUBLISHABLE_KEY=sb_publishable_fixture npm run build
npx playwright-core install --with-deps chromium
npm run test:browser
npm audit --audit-level=high
```

The fixture values are deliberately nonfunctional. The browser test intercepts requests to the fixture domain and uses synthetic records. It refuses non-fixture builds. For an actual authorized preview, configure the publishable frontend credentials and set `PORTFOLIO_STAGE_MODE=1` in both the build and function environment; use the initialized isolated mirror, not production tables. The clean build output is `dist/`.

Do **not** run legacy seed scripts, replay prior migrations against live production, or sign an owner into an untrusted preview. Stage and production share only the dedicated owner authentication; item/section/profile/contact/audit/CV tables, write RPC and storage bucket are separate. Preview crawling is disabled. See the [Operations guide](docs/OPERATIONS.md) for the exact release transaction and rollback boundaries.

## Database and privacy

The public projection requires both approved verification and publication. Database grants, RLS, owner checks, metadata validation and storage references enforce this boundary independently of the browser. Profile/contact details, author-confirmation records, approved publication material, attachments, private application versions and current workspace state live in Supabase, not a source seed. The public demo uses synthetic data.

Never commit credentials, personal backups, raw production exports, contact messages or applicant documents. Scoped published links and source-confirmed public summaries may appear in public display code; private records must not. Historical versions of the repository can contain old public display material and removed seed/screenshot files. Removing those files from HEAD does not erase earlier Git commits; no history rewrite has been performed. Existing migration files remain intact for reproducible schema history.

## Documentation

- [Operations and release controls](docs/OPERATIONS.md)
- [Release readiness and limits](docs/RELEASE-READINESS.md)
- [Architecture](docs/PORTFOLIO-ARCHITECTURE.md)
- [Database and staging](docs/PORTFOLIO-DATABASE.md)
- [Design](docs/PORTFOLIO-DESIGN.md)
- [Baseline inspection](docs/PORTFOLIO-BASELINE-AUDIT.md)
- [Résumé benchmark review](docs/benchmarks.md)
- [Historical changes](CHANGELOG.md)

A readiness check is not a security certification, an ATS acceptance prediction or a production deployment confirmation. Live release checks must be repeated after the separately approved cutover.

## License

All rights reserved. See [LICENSE](LICENSE). Linked datasets retain their own licensing terms.
