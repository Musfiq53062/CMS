# Operations guide

## Production

The Vercel project cms-musfiq53062 was deployed directly. The Supabase project is Portfolio Content Management. The production and preview environments have the Supabase URL and publishable key. No privileged key is needed. The private owner allowlist is set. Complete account onboarding under Supabase Authentication → Users, then sign in at /admin.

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


## Résumé verification

Run `npm test` on Node 24. The test cases cover keyword boundaries, unsupported skills, private drafts and export escaping. For live checks, use the browser test dependencies described above and run `node docs/check-builder.mjs` in a disposable checkout. The script writes test files into the working directory. Review the PDF with a text extractor and open the Word file. Never commit applicant contact data, private drafts or job circulars. Keep curated tags in src/builder/match.js synchronized if repurposing an entry ID.
