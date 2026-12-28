# Release readiness · Portfolio redesign

**Review date:** 29 December 2026 (Dhaka). Status: release candidate tested; production cutover remains a separate owner-authorized action.

| Gate | Verified evidence |
| --- | --- |
| Dependencies | Reproducible locked install; patched direct dependency `parse5@8.1.1`; npm audit reported **0 vulnerabilities** at check time. |
| Node/build | **31/31 Node tests** passed; clean fixture stage production build completed. Includes PGlite RLS, schema, validation, release composition, ownership and failure/rollback checks, application/model/export policy, SEO and API security tests. |
| Browser | **15/15 fixture viewport/route checkpoints** passed. Seven viewport widths: 320, 375, 390, 768, 1024, 1440 and 1920 CSS px. Verified eight public sections, no horizontal document overflow, keyboard menu close, detail/404-like unavailable states and owner sign-in route. |
| Accessibility | Automated axe checks reported **0 violations** at the tested mobile and desktop layouts. This is not certification or a complete screen-reader usability assessment. |
| Actual isolated database | Stage RLS/access and release transaction tests passed with rollback: verified owner insert/update, denied nonowner writes and permanent delete, anon approved visibility and denied private access, guarded contact RPC, no persisted test messages/records, production source inventory preserved. |
| Private stage inventory | 10 owner-approved verified items: 6 projects, 3 accepted papers, 0 published papers, 1 published dataset; 16 approved portfolio sections. These are the selected stage records, not inferred from labels or claims of publication impact. |
| CV exports | Four-track synthetic fixtures previously generated PDF, DOCX, XeLaTeX and TXT; PDF/DOCX normalized text matched TXT and PDF had embedded fonts. LaTeX source was generated; compilation not independently verified in that run. |
| Routing and SEO | Static archive shells, canonical production origin, verified-only sitemap, noindex on private routes and preview, bounded owner-only remote URL importer; stage sitemap does not query production. |
| Release controls | Atomic **database-only** backup/reconciliation/schema/uniqueness transaction composed and tested; reconciliation preserves original record IDs and aborts on changed inventory/unapproved attachments. Deployment approval remains separate. |

The public source repository contains source, schema and synthetic tests, not a current private portfolio seed or database export. Obsolete real-content seed scripts and screenshots were removed from HEAD; historical Git commits remain unchanged. Applied historical migrations remain preserved.

## Outstanding before calling production live

- Obtain approval and complete the controlled production transaction and Vercel production deployment of the exact tested revision. Verify canonical alias, actual routes, database policy and source inventory in the intended live environment.
- An actual post-cutover production owner login, private storage/media promotion where applicable, recovery drill and end-to-end production smoke are separate checks. Do not infer them from fixture tests.
- No verified Lighthouse score is claimed. Browser performance may vary with connectivity, media, author data and Supabase response time. Measure the final deployed build; do not silently reuse obsolete baseline timings or extrapolate fixture results.
- No formal independent security certification, complete WCAG conformance, physical Safari/iOS testing, hiring prediction or zero future vulnerability guarantee.
- Stage is a logical mirror in the same project, with shared dedicated owner Auth; it is not a fully isolated server or independent security boundary for untrusted contributors.

See [Operations](OPERATIONS.md) for deployment and rollback instructions.

**Recovery update:** During deployed preview smoke testing, the owner reported a forgotten password. Added a dedicated verified-owner password recovery flow with mocked Auth regression tests and browser checks. The real recovery redirect must be allowlisted in Supabase and an actual owner sign-in must succeed before release.
