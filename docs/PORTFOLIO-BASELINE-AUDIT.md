# Existing CMS baseline audit
Baseline branch: main / staging/portfolio-redesign, both 33fc0394e8facf4086d838da89156e50c0c17d23. Existing production returned HTTP 200. Clean npm install, 13/13 automated tests, production build successful. Synthetic résumé exports: four tracks, PDF/DOCX/LaTeX/TXT, 16 files; PDF/DOCX text consistent with TXT; LaTeX not compiled.

| Priority | Finding | Affected area | Planned remediation |
|---|---|---|---|
| High | Public drafts and proposals included among research; acceptance and publication conflated | folio_items, app.js | Separate academic status from visibility, verified-only public projection, preserve nonpublic legacy rows |
| High | parse5 7.3.0 denial-of-service vulnerability (GHSA-wp8c-jm64-5g84) | api/circular.js, package-lock.json | Pin fixed version and regression-test |
| High | New public-schema tables/functions inherit broad default grants | Supabase | Explicit REVOKE / least-privilege grants on every new object |
| Medium | Remote circular fetch available to guests without rate limiting | api/circular.js | Reduce proxy abuse, bound input and reject unsafe URLs |
| Medium | Existing profile universally readable; no draft/public boundary | folio_profile | New structured public-approved projection, private admin records |
| Medium | Deleted records unrecoverable, upload/database operations non-atomic | app.js, storage | Archive instead of delete, history, acknowledged writes and compensating cleanup |
| Medium | Public detail metadata and sitemap fragile, crawler depends on JS | src/index.html, api/sitemap.js, vercel.json | Canonical and social metadata, approved sitemap, robots and HTTP header |
| Medium | Expired admin session handling rudimentary | app.js | Clear expired token and require sign-in |
| Medium | Weak URL/description constraints and no evidence metadata | DB source | Structured verification and validated length/URL fields |
| Medium | Browser responsiveness and accessibility coverage absent from CI | docs, workflows | Test seven viewports, keyboard, contrast, reduced motion, route/form/CRUD |
| Low | Public CV outdated academic title; duplicate dataset route | src/cv.pdf, app.js | Reconcile confirmed title and public routes |

## Boundaries and baseline security
Read-only role tests: anonymous and non-owner authenticated visitors could read no private item; the confirmed admin could read all. RLS enabled on the three existing public tables; owner-only write policy, private storage, no anonymous direct inserts. No storage objects or CV revision rows at baseline. No production changes made during audit. No private database contents are included here.
