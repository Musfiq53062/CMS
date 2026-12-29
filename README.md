# Portfolio CMS

English research portfolio, content manager and résumé builder for Md. Musfiqur Rahman.

| Page | Purpose |
| --- | --- |
| [Portfolio](https://cms-musfiq53062.vercel.app/) | Selected projects, research and open data |
| [CV](https://cms-musfiq53062.vercel.app/cv) | Current published CV with a print or save-to-PDF option |
| [Owner workspace](https://cms-musfiq53062.vercel.app/admin) | Edit content, preview changes and manage publication status |
| [Résumé builder](https://cms-musfiq53062.vercel.app/resume) | Match reviewed experience to a job posting and prepare application documents |
| [Phone layout](https://cms-musfiq53062.vercel.app/?preview=phone) | Inspect the homepage in a 390-pixel container |

## Editing

Sign in with the verified owner account. Search or filter the content list and select an entry. A new entry starts as a draft. Set the section, display order, summary, details and HTTPS links. Check Published when the record is ready. A featured project also appears on the homepage and CV. Data has its own section.

The editor checks the record timestamp on save. If someone has already changed it, reopen the latest version. Revision history shows up to 100 prior versions. Opening a prior version loads an unpublished form. Check its values and visibility before saving. Recreating a deleted record assigns a new URL.

## Development and release

Use Node.js 22 or newer. Run `npm ci` and `npm test`. The build uses `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. Use only the public client key. Run `npm run build` and serve with Vercel routing. The owner provisions the current schema, policies and revision function separately in Supabase. Earlier migrations and screenshots in this repository describe older releases and cannot reproduce the current service by themselves.

The portfolio and CV read published content. The builder checks reviewed records and requires review when a source changes. Review all exported claims manually. The demo under /demo/admin uses fictional records and a separate legacy interface.

[Release review](docs/english-release-review.md) · [License](LICENSE)
