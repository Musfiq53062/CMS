# CV benchmark report

**Review date** 14 December 2026. Scope includes five institutional guides and seven publicly readable sample documents. The candidate's own verified portfolio remains the source for all claims. These examples inform selection, writing and layout. They do not establish hiring outcomes or ATS pass rates.

## Decisions for the builder

- **Research internship.** Lead with academic preparation and the research contribution most relevant to the lab. Give a paper its complete title, authorship role, venue, date when known and exact status. Distinguish accepted talks, presented work, published datasets and manuscripts. Label research interests separately.
- **Applied ML.** Tie a method to a specific prediction or classification task. Include the dataset scope, evaluation measure and experimental setting where documented. Keep a random-split score distinct from deployment performance. Prioritize implementation over listing papers without an engineering connection.
- **Software engineering.** Show a feature, user workflow, stack and tested behavior. Give specific evidence such as a deployed application or a working database flow. Keep research only where it demonstrates the requested engineering work.
- **Summary.** Several student examples start with education. If a summary adds value, use one or two concise sentences anchored in a concrete project or result. Remove generic self-description and unsupported seniority.
- **Document design.** MIT's checklist supports 10–12 pt body text, consistent margins of 0.5–1 inch and one page for undergraduates. Start with about 11 pt and 18 mm margins. Use one flow of text with standard section labels, short bullets and visible contact information. Keep each heading with its first item. Cut weak examples before shrinking text. A second academic page is an explicit choice when substantial relevant work justifies it.
- **Parser review.** Confirm that the name, contact details, headings, dates, projects and publications survive plain-text extraction in order. A competent parser, a recruiter and an academic reviewer have different goals. No benchmark can certify a particular ATS decision.

## Institutional guidance

| Source | Implication for this candidate | Scope |
| --- | --- | --- |
| [Harvard • Undergraduate résumé guide](https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/) | Use active, factual language and lead with a contribution a reviewer can verify. Remove personal adjectives that add no evidence. | Apply the language and AI-editing guidance to the summary and each bullet. |
| [MIT • Résumé checklist](https://capd.mit.edu/resources/resume-checklist/) | Use 10–12 pt body type, consistent 0.5–1 inch margins and clear dates. Prioritize a one-page undergraduate résumé. | Use the published ranges as design limits and check education, contact fields and hierarchy. |
| [Princeton • Converting a CV for industry](https://careerdevelopment.princeton.edu/advanced-degree-resume-guide/sample-resumes) | Translate the job’s priorities into relevant section headings. Explain the tools and decisions behind an accomplishment. | Translate academic activities into methods and results for industry readers. |
| [UC Berkeley • Research and technical examples](https://www.career.berkeley.edu/prepare-for-success/resumes/sample-resumes/) | Name the applicant’s contribution to each class or lab project. Show the work and outcome separately from the team’s scope. | Differentiate technical work, research participation and independent contributions. |
| [Europass • Profile and CV guidance](https://europass.europa.eu/en/create-europass-cv) | Maintain a complete evidence profile and select a focused subset for each vacancy. Check the final wording against the posting. | Choose a subset for each application. Omit photographs under this project’s single-column specification. |

## Sample-level observations

The first three examples come from MIT Career Advising. Three personal examples are hosted on university domains. Hosting does not imply institutional endorsement. The final example is an undergraduate CV in a university sample collection. The extraction notes below flag risks, without treating them as conclusive ATS results.

### [MIT • Mathematics and computer science undergraduate](https://cdn.uconnectlabs.com/wp-content/uploads/sites/123/2025/05/MITCAPD-UndergraduateII.pdf)

One résumé page follows a cover sheet. Education and coursework precede experience, leadership and grouped skills. No profile paragraph. The research bullets explain a change in procedure and the time it saved. Achievements sit inside the work description. The extracted name trails the skills, an important reason to test reading order even when the visual layout looks conventional.

**Application rule.** Connect coursework to a small number of demonstrations. Describe an implemented method before grouping languages and tools.

### [MIT • Computer science and software internship](https://cdn.uconnectlabs.com/wp-content/uploads/sites/123/2025/05/MITCAPD-MastersII.pdf)

One content page follows a cover sheet. The education block includes a thesis and coursework. Research, leadership, an engineering internship and a final skills block follow. The internship connects a user interface to a cloud setup task. Avoid reusing decorative contact separators or dense course lists. Use explicit bullets for each distinct contribution.

**Application rule.** State the feature, intended user and workflow improved. Keep a degree or thesis short enough for the implementation to remain visible.

### [MIT • Undergraduate robotics and ML projects](https://cdn.uconnectlabs.com/wp-content/uploads/sites/123/2025/05/UG-Resume-with-Projects-1.pdf)

One compact page. Education and technical tools come first, followed by multiple engineering and research roles, then selected builds. The project bullets connect tools to an operational goal. Several lines wrap. Keep the method and output together and avoid packing unrelated technologies into one long bullet.

**Application rule.** Place technical tools near the top. Tie each selected method to an application, artifact or observable evaluation.

### [UC Berkeley hosted • ML engineer résumé](https://www.ocf.berkeley.edu/~asai/resume/resume_tech.pdf)

Education, applied work, projects and skills form the main sequence. The ML engineering entries link model choice to evaluation and serving performance. The example uses numerous emphasized terms and tightly packed numerical comparisons. Prefer fewer bold spans and explain any comparison in a way the candidate can defend.

**Application rule.** Name the model, baseline, evaluation measure and system context only if supported. Distinguish accuracy from runtime.

### [Boston University hosted • ML research internship](https://cs-people.bu.edu/mqraitem/assets/CV_grad_school.pdf)

Education leads into a publication list with distinct submission and venue labels. Research experience, tools and awards follow. The internship entry identifies the task, a model change and the comparison. Dense author and venue text merits careful breaks. A symbol did not survive text extraction, so retain plain contact labels.

**Application rule.** List venues and status beside individual titles. Identify the research method and comparison underlying an experimental result.

### [University of Washington hosted • Academic ML CV](https://homes.cs.washington.edu/~cyulin/pdf/chienyu_cv.pdf)

A research statement introduces a specialized focus. Education and experience precede separate publication and preprint lists, then teaching. Short role bullets identify the technical question and the output. This is a long academic record. Reuse the distinction between work and interests, while limiting a student application to relevant evidence.

**Application rule.** Separate research direction from demonstrated work. Support a short statement with relevant research appointments and scholarly outputs.

### [CSU Dominguez Hills • Undergraduate research assistant CV](https://www.csudh.edu/Assets/csudh-sites/gsr/docs/OUR/2024-fall/CV%20Samples%20Combined%20-10-.pdf?Sample+CV=#page=11)

The two-page Alicia Pérez example introduces education and a thesis before research and teaching. Research assistant responsibilities include distinct literature, data and presentation tasks. Grants and presentations are separated on the second page, with skills later. The text includes large gaps and page labels. Check pagination after editing, especially for a short student CV.

**Application rule.** Identify the exact research tasks, then distinguish grants, conference presentations and publications. Keep the relevant undergraduate evidence.

## Interpretation and repeatability

The review used publicly accessible guidance and the PDFs’ extracted text, section order, available page markers and typography cues. Exact font metrics, margins and line spacing cannot be inferred reliably from plain text. Numerical design defaults above come from the published checklist or the product specification. They should not be interpreted as individual measurements of every source.

The application stores a dated, curated set of findings in `src/builder/benchmarks.js`. Review the general guidance and the applicable category examples before assembling a document. The benchmark set is a research snapshot. Revisit the linked originals when refreshing it. Do not send personal contact details or private job circulars to these sites.
