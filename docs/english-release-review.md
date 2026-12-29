# Portfolio release review · 30 December 2026

## Scope

Review of the English public site, owner editor, content migration, browser navigation, printable CV, résumé integration and release process. This is a functional review. It does not certify accessibility, security or hiring outcomes.

## Evidence

| Area | Result | Check |
| --- | --- | --- |
| Presentation | Passed in the reviewed browser | Desktop and 390-pixel homepage preview, loaded portrait and navigation |
| Content | Passed with editorial follow-up | Research separates conference presentation from acceptance. Source datasets are distinguished from authored releases. |
| Discovery | Passed | Case-insensitive search returned one matching project. Research, projects, data, biography, CV and sign-in pages loaded in English. |
| Visibility | Passed in database role checks | Anonymous queries exposed published records only. Non-owner role checks returned no private revisions or draft entries and changed no profile rows. |
| Editing | Partial | Test doubles cover the owner gate, safe rendering and stale changes. A real owner session is required for final signoff. |
| Résumé | Partial | Evidence checks gate changed entries. The public CV and the application builder have separate formatting and selection logic. |
| Release | Partial | Production responds on the intended domain. A file-based deployment required separate source verification. |

## Before the next release

1. In an authenticated owner session, create a disposable draft and check it from a signed-out window. Publish, edit, unpublish, delete and restore the record. Confirm that no private revision appears to visitors.
2. Rehearse a database restoration on an isolated copy. Include policies, revision history and owner configuration. Version rollback is separate from disaster recovery.
3. Verify the connection between the production project and the repository. Require a preview tied to a commit before promotion. Ensure the CI run and the production build use the same runtime and dependencies.
4. Test a physical phone, keyboard-only navigation, screen-reader announcements and 200% zoom. Measure layout shift, interaction latency and initial render before setting performance targets.
5. Verify a printed CV and each exported format against the latest published records. Check page breaks, source links, heading order, dates and contact details.

## Editorial work

Add one case study per featured project with the problem, the author's role, a screenshot or figure, evaluation conditions and limitations. Label experimental results with the split or evaluation protocol. Link accepted papers to their official proceedings once published. Use a dedicated public contact channel if the owner elects to provide one.

## Engineering work

Generate route-specific metadata and return actual HTTP 404s for missing entries. Replace legacy demo screenshots and browser checks. Add end-to-end tests against a disposable database, including conflicting saves and expired sessions. Review the static CV and fixed résumé qualifications whenever academic details change.
