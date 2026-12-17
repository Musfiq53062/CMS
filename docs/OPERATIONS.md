# Operations guide

## Production

The Vercel project cms-musfiq53062 was deployed directly. The Supabase project is Portfolio Content Management. The production and preview environments have the Supabase URL and publishable key. No privileged key is needed. The private owner allowlist is set. Open /admin/register or select Register owner account on /admin. Use a unique password of at least 12 characters, confirm the email and return to /admin for a separate sign-in.

The owner_registration migration restricts new Auth users to the private owner list across this dedicated project. Keep email confirmations enabled. Configure the production site URL and allow its exact /admin redirect in Supabase Authentication. Check SMTP delivery if confirmation mail fails. The callback never exchanges the code for a session. If the redirect goes to an old site after confirmation, go directly to /admin.

Run node docs/registration-check.mjs with the same browser dependencies as the portfolio checks. Signup responses are intercepted to avoid sending real email or changing accounts.

## Git integration

Source is maintained on [Musfiq53062/CMS](https://github.com/Musfiq53062/CMS). The GitHub connector can push to main. Vercel requires a separate GitHub login connection for native integration. Connect the repository owner from Vercel account settings before enabling native deployments.

In the existing Vercel project's Settings → Git, connect the repository, set main as production and enable preview deployments for pull requests. Use the repository root, Other framework, npm run build and dist. For untrusted previews use a separate seeded Supabase project and never sign in with the production owner account. Keep fork approval enabled. The included Actions workflow checks builds with fixture values. Require a green check before merging. No workflow runs SQL.

Verify integration with a harmless pull request. Inspect the preview, merge after review, then match the main commit SHA to the Ready deployment under Vercel Deployments. Confirm the production alias was updated. A failed build should leave the previous production version serving. This integration was pending during the direct deployment.

Suggested description — Research portfolio with an owner-only CMS and an isolated interactive demo.
Suggested topics — portfolio, cms, supabase, vercel, javascript, postgresql, research.

## Routine changes

- Open Publications or Projects, create or edit a record, attach an optional JPG, PNG, WebP or PDF up to 5 MB, set Published, then save. Check the public detail page in a separate signed-out window. Clear Published to hide an entry. Deletion is permanent.
- Use Edit profile in the dashboard to edit the introduction, biography, teaching, skills and honors. Degree details, social links and name live in src/app.js. Replace src/portrait.webp to change the photo. Replace src/cv.pdf with a public-safe PDF and redeploy. Keep credentials, private contact details and unpublished manuscripts out of Git.
- Back up the database and storage separately. Review migrations in a disposable environment first. Record the applied migration version and check policy coverage after each change. Never reset production or run migrations from an untrusted pull request.
- If a deployment fails, restore the last healthy build in Vercel. Database changes require their own recovery plan. Inspect private storage for orphaned objects after failed uploads or deletions. Compare object names against folio_items.media before considering cleanup.
- Revoke editor access by removing the exact owner entry from folio_private.owners and revoking the user's sessions in Supabase. Check the admin page again. Monitor database health and Auth logs if sign-in fails.

## Verification on 14 December 2026

The public homepage, admin login, sandbox, PDF and XML sitemap returned 200. Chromium rendered the production homepage at 390, 768 and 1440 pixels without horizontal overflow. Both narrow layouts opened their navigation. The two public lists, first detail pages and direct reloads worked. The nested admin route showed a password form. The demo completed create, read, edit, unpublish and delete for both content types. PDF downloads matched the uploaded bytes.

The SQL test ran in a rolled-back transaction with privileged writes, anonymous reads and an authenticated role without an owner identity. It verified draft hiding, published visibility, lack of anonymous insert privileges and prevention of non-owner deletion. The updated site has three conference papers, two manuscripts, three proposals, 25 project records and one dataset. An earlier conference entry with inconsistent author details is retained as a private draft in production. The profile update policy also rejected non-owner writes. This did not exercise an owner JWT.

To repeat the public tests, install playwright-core and @sparticuz/chromium in a disposable Linux checkout with Node 24, NSS and browser fonts. Run node docs/smoke.mjs from a temporary working directory with the script available. The script writes JPEG screenshots to its current directory.

After owner onboarding, test creating a draft in each editor, uploading an image and a PDF, publishing, inspecting from an anonymous session, changing and unpublishing, confirming the attachment is hidden and deleting the test record. Verify storage cleanup. These production checks are outstanding.


## Application studio

The ten responsibilities share structured data through src/builder/pipeline.js. These are cooperating software modules. Most operations are deterministic and run in the browser.

| Responsibility | Inputs and outputs |
| --- | --- |
| Recruitment | engine.js extracts employer, role, seniority, field, quoted requirements and priorities. Unknown requirements need manual review. |
| Benchmarking | benchmarks.js selects the relevant guidance from the [reviewed sources](benchmarks.md) before drafting. Refresh the review when guidance changes. No per-application web crawl runs. |
| Profile audit | evidence.js checks published source records, known content and confirmation status. A is ready, B requires careful wording, C requires confirmation and D is unsupported. |
| Academic selection | The research track separates paper status, authorship, datasets, interests and ongoing work. |
| Engineering selection | engine.js ranks evidence by contribution, task, domain and outcome and rewards complementary coverage. |
| ATS structure | documents.js produces a single ordered stream of ordinary paragraphs and supported skills. |
| Writing | writer.js orders evidence and writes a summary. Optional model suggestions go back through the audit. |
| Design | Three templates share type, margin and grouping rules. A draft can drop secondary bullets when space is short. |
| Independent review | audit.js reports 14 heuristic dimensions and blocks detected critical errors. It cannot establish factual truth or proofread all freeform edits. |
| Export | doc-pdf.js measures embedded fonts, doc-word.js writes styled paragraphs, doc-tex.js escapes input and documents.js serializes text. |

### Owner and privacy

Apply the reviewed migration 20261216000100_cv_revisions.sql once. It also corrects project links. Review those updates against your own seed before running it on a different portfolio. The dashboard's CV profile opens the owner editor. Confirm the source and classification before approving a record. Recheck after changing public titles or descriptions. A private profile revision is a snapshot. Review later public changes against saved overrides. A restored application keeps the earlier evidence, selection and text.

Uploads are parsed locally. URL imports send the URL to the Vercel function. Use only public URLs without tokens. Paste the text from protected, scanned or script-rendered listings. Guest saves use local AES-GCM encryption with a passphrase-derived key. Owner saves use an append-only Postgres table with row-level security. Keep database backups private and handle removal requests through a reviewed administrative database operation. Generated downloads belong to the user and are not uploaded to public storage.

Optional AI requires CV_AI_URL (full HTTPS chat completions endpoint), CV_AI_MODEL and CV_AI_KEY in Vercel server environment variables. Redeploy, sign in as the confirmed owner and explicitly enable assistance. The provider receives the posting and, for writing, selected evidence. Check provider retention terms before use. Do not include sensitive data in postings. Leave these settings empty for local generation. Rotate exposed secrets and never commit environment files.

### Verification

Run `npm ci` and `npm test` with Node 24. In a disposable Linux checkout install playwright-core and @sparticuz/chromium with npm install --no-save. Run `node docs/studio-check.mjs` against production or set STUDIO_HOST to an HTTPS preview. Set OUTPUT_DIR to a private temporary directory. The test uses example contact details. Install Poppler, LibreOffice Writer, python3-docx, TeX Live XeTeX with recommended fonts and TeX Gyre. In the output directory run

```sh
mkdir -p rendered latex
for name in research ml software
do
  for pass in 1 2
  do
    xelatex -output-directory=latex -no-shell-escape -interaction=nonstopmode -halt-on-error "$name.tex" || exit 1
  done
  libreoffice --headless --convert-to pdf --outdir rendered "$name.docx"
done
python3 "$REPO/docs/validate.py"
```

Set REPO to the absolute checkout path. Inspect each page and compilation log after automated validation. Font substitutions in Word and long edits can change pagination. Always review the actual document before applying.
