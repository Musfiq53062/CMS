# Portfolio CMS and résumé builder

A research portfolio for Md. Musfiqur Rahman. Visitors can read conference presentations, explore engineering projects and download a CV. The editor manages publication and project entries and can update the homepage introduction, biography, teaching, skills and honors. The dataset is managed from Projects.

## Live demo

| Destination | Access |
| --- | --- |
| [Public portfolio](https://cms-musfiq53062.vercel.app/) | Public |
| [Résumé builder](https://cms-musfiq53062.vercel.app/resume) | Match a circular to the public portfolio. No sign-in required. |
| [Editor dashboard](https://cms-musfiq53062.vercel.app/admin) | Verified owner only. [Register owner account](https://cms-musfiq53062.vercel.app/admin/register). |
| [Interactive sandbox](https://cms-musfiq53062.vercel.app/demo/admin) | Select **Sign in as demo editor**. No password or production privileges. |

Create a publication with a short description and attach a small PDF. Check **Published**, save, then choose **View site** and open the new title. Return through **Demo login**, edit a project and clear **Published**. The project disappears from the sample site. Reset demo clears the tab's data. Demo attachments are limited to 2 MB each and share the browser's session storage quota.

## Exploring and editing the portfolio

The project archive lists published projects with GitHub repository links, using live text search and category filters. Repository-less projects remain editable in the owner dashboard but are omitted from public routes, related work, the résumé selection, and the sitemap. The separately published electricity dataset remains visible. Open a paper or project to read its scope, approach and documented result or current status. Related work connects papers with implementations and data. The line patterns are decorative. Counts are drawn from the published collection.

In the owner editor, use the first line of the description for the archive preview. Leave a blank line between paragraphs. A standalone line beginning with `## ` creates a section heading. Text is escaped before display. A changed source requires a new review for automatic CV selection.

For a fresh installation, apply `supabase/portfolio-descriptions.sql` after the directory seed. It only updates matching originals. Run `node docs/portfolio-check.mjs` with the browser dependencies in the operations guide to check the seeded portfolio on three screen sizes.

## Build a targeted résumé

[Open the studio](https://cms-musfiq53062.vercel.app/resume) and try a sample vacancy. For an application, paste the posting, enter a public HTTPS URL or upload a text-based PDF, DOCX or TXT. Review the extracted role, responsibilities and mandatory and preferred qualifications. Check eligibility, deadlines and any terms that the parser missed.

![Résumé studio](docs/builder.webp)

1. Choose research, AI/ML, software engineering or data analysis, or let the vacancy determine the track. See the [benchmark review](docs/benchmarks.md) for the reasoning behind the templates.
2. Compare the supporting records and gaps. Adjust the project and publication selection. Academic interests do not establish technical skills. Proposals and unconfirmed claims are excluded.
3. Choose Modern Academic, Technical Professional or Minimal ATS. Review the summary, edit bullets, reorder sections and check the page budget. Supply your contact details. ResearchGate is excluded from documents.
4. Check the independent rule-based audit before downloading PDF, Word, XeLaTeX or TXT. Scores describe automated checks. Verify every edited claim, spelling, reading order and final pagination yourself. No score predicts acceptance.
5. Save an encrypted snapshot in the current browser with a unique passphrase. Losing the passphrase or clearing site data prevents recovery. The signed-in owner can instead save private revisions to Supabase and edit the master CV profile from the dashboard.

## Screenshots

Captured in Chromium on the live deployment. Editor views use the fictional demo account.

![Public homepage](docs/home.webp)

| Publications | Projects |
| --- | --- |
| ![Publications](docs/publications.webp) | ![Projects](docs/projects.webp) |
| ![Publication management](docs/manage-publications.webp) | ![Project management](docs/manage-projects.webp) |

![Dataset detail](docs/dataset.webp)

![Demo dashboard](docs/dashboard.webp)

<details><summary>Mobile and tablet layouts</summary>

<img src="docs/mobile.webp" width="290" alt="Phone homepage">
<img src="docs/tablet.webp" width="480" alt="Tablet homepage">

</details>

## Stack and architecture

HTML, responsive CSS, JavaScript and Canvas run in the browser. Node.js and esbuild bundle the studio. Vercel functions handle the sitemap, public URL imports and optional owner-only AI. PDF.js extracts text. pdf-lib, fontkit and docx generate downloads. Supabase supplies PostgreSQL, PostgREST, Auth and private object storage.

```mermaid
flowchart TD
  Visitor[Visitor] --> App[Vercel portfolio]
  Owner[Editor] --> Login[Supabase Auth]
  Login -->|Session| UI[CMS]
  UI -->|Owner check and CRUD| DB[Postgres with RLS]
  App -->|Published entries| DB
  App -->|Published files| Files[Private storage]
  UI -->|PDF and images| Files
  Files -->|Visibility policy| DB
  Map[Sitemap function] -->|Published URLs| DB
  Demo[Demo editor] --> Tab[Session storage]
  Tab --> Preview[Demo portfolio]
  DB -->|Published entries| Matcher[Evidence and vacancy analysis]
  Circular[Job circular] --> Matcher
  Matcher --> Writer[Track-specific writer]
  Writer --> Audit[Evidence and layout checks]
  Audit --> Exports[Local résumé exports]
```

The frontend requests a fresh list on page load. Published entries have permanent UUID routes. The database checks the signed-in user's confirmed email against a private allowlist. Only the publishable key is embedded in the build. Sign out when finished. Expired sessions require a fresh login.

## Installation and database setup

1. Use Node.js 24 and npm. Run `git clone https://github.com/Musfiq53062/CMS.git` then `cd CMS` and `npm ci`. Run `npm test` for the local matching and export tests.
2. For a new Supabase project, run all files in `supabase/migrations/` in filename order once in the SQL editor. Run `supabase/seed.sql` followed by `supabase/directory.sql` for the portfolio records. Use the seed only on a new project. It updates several fixed portfolio entries. The deployed project already has this data. Never rerun the schema on that project.
3. Use a dedicated Supabase Auth project with email confirmation enabled. The owner registration trigger rejects other signup addresses. Before opening /admin/register, set the owner in the SQL editor using the email you control. This is already configured for the original production owner.

```sql
insert into folio_private.owners(email) values (lower('owner@example.org'))
on conflict do nothing;
```

4. Copy `.env.example` to `.env.local`. Enter the project URL without a trailing slash and its current sb_publishable_ key. Never use a secret or service-role key. Build with `node --env-file=.env.local build.js`. With variables exported into the shell, `npm run build` also performs syntax checks.
5. Run `npx vercel dev` from the project root with the local variables configured. Use the address printed by the CLI. Check public browsing, refresh a detail page and sign in through /admin. For an isolated demo, open /demo/admin.

## Deployment and maintenance

See [Operations](docs/OPERATIONS.md) for Vercel integration, release checks, backups and rollback. [Release notes](CHANGELOG.md) track outstanding gates.

## License

All rights reserved. The source is intended for review. The personal CV and research summaries are included for display on the owner's site. Linked data retains its original licensing. See [LICENSE](LICENSE).
