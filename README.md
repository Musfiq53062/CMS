# Portfolio CMS and résumé builder

A research portfolio for Md. Musfiqur Rahman. Visitors can read conference presentations, explore engineering projects and download a CV. The editor manages publication and project entries and can update the homepage introduction, biography, teaching, skills and honors. The dataset is managed from Projects.

## Live demo

| Destination | Access |
| --- | --- |
| [Public portfolio](https://cms-musfiq53062.vercel.app/) | Public |
| [Résumé builder](https://cms-musfiq53062.vercel.app/resume) | Match a circular to the public portfolio. No sign-in required. |
| [Editor dashboard](https://cms-musfiq53062.vercel.app/admin) | Verified owner only. Owner onboarding pending at initial release. |
| [Interactive sandbox](https://cms-musfiq53062.vercel.app/demo/admin) | Select **Sign in as demo editor**. No password or production privileges. |

Create a publication with a short description and attach a small PDF. Check **Published**, save, then choose **View site** and open the new title. Return through **Demo login**, edit a project and clear **Published**. The project disappears from the sample site. Reset demo clears the tab's data. Demo attachments are limited to 2 MB each and share the browser's session storage quota.

## Build a targeted résumé

[Open the builder](https://cms-musfiq53062.vercel.app/resume), enter the target role, paste the circular or import a TXT or Markdown file. Select **Match experience**, check the suggested evidence and add a contact email for the export. The application does not save the circular or contact fields to the CMS. They stay in the current page unless you export or print.

![Résumé builder](docs/builder.webp)

- A local dictionary matches role terms, skills and related fields against published records, curated evidence tags and the public profile. Drafts are excluded. Review the highest-ranked four entries and change the selection when needed.
- Review unrecognized qualifications manually, including years of experience, location and eligibility. Matching is rule-based and does not predict hiring decisions.
- Export a single-column DOCX, UTF-8 text or XeLaTeX source. Choose **Print / Save PDF** and disable browser headers and footers for a searchable PDF. Verify the page breaks before applying.
- The exported documents exclude ResearchGate. The public portfolio retains its professional links.

## Screenshots

Captured in Chromium on the live deployment. Editor views use the fictional demo account.

![Public homepage](docs/home.webp)

| Publications | Projects |
| --- | --- |
| ![Publications](docs/publications.webp) | ![Projects](docs/projects.webp) |
| ![Publication management](docs/manage-publications.webp) | ![Project management](docs/manage-projects.webp) |

![Demo dashboard](docs/dashboard.webp)

<details><summary>Mobile and tablet layouts</summary>

<img src="docs/mobile.webp" width="290" alt="Phone homepage">
<img src="docs/tablet.webp" width="480" alt="Tablet homepage">

</details>

## Stack and architecture

HTML, responsive CSS, JavaScript and Canvas run in the browser. Node.js builds static files and serves a dynamic XML sitemap on Vercel. Supabase supplies PostgreSQL, PostgREST, Auth and private object storage.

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
  DB -->|Published entries| Matcher[Browser matcher]
  Circular[Job circular] --> Matcher
  Matcher --> Exports[Local résumé exports]
```

The frontend requests a fresh list on page load. Published entries have permanent UUID routes. The database checks the signed-in user's confirmed email against a private allowlist. Only the publishable key is embedded in the build. Sign out when finished. Expired sessions require a fresh login.

## Installation and database setup

1. Use Node.js 24 and npm. There are no runtime packages to install. Run `git clone https://github.com/Musfiq53062/CMS.git` then `cd CMS`. Run `npm test` for the local matching and export tests.
2. For a new Supabase project, run both files in `supabase/migrations/` in filename order once in the SQL editor. Run `supabase/seed.sql` followed by `supabase/directory.sql` for the portfolio records. Use the seed only on a new project. It updates several fixed portfolio entries. The deployed project already has this data. Never rerun the schema on that project.
3. In Supabase Authentication → Users, create the owner using the verified address you control and a unique private password. Confirm the address. In the SQL editor run the following with the owner's actual email. This is already configured for the original production owner.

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
