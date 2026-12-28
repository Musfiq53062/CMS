# Portfolio redesign reference
Source: musfiqurrahmanse-hash/musfiqur-rahman-portfolio, revision 46cdf96a8b212abd18e8fb281c683bafad0384c0. Live captures inspected at 1440px, 768px and 390px. The reference's portrait failed to load in the captured desktop hero; reuse the existing CMS portrait, not that failure.
 
## Design system
- Canvas: dark navy `oklch(.17 .025 255)`; raised card `oklch(.21 .028 255)`; foreground ivory `oklch(.94 .012 85)`; muted `oklch(.73 .018 245)`.
- Gold: `oklch(.76 .12 75)`; teal `oklch(.76 .11 175)`; border `oklch(.34 .025 255)`; 12–16px corners. Dark subtle radial gradient, thin 40px grid in hero.
- Instrument Sans body; Fraunces headlines, italic gold surname; JetBrains Mono small teal section labels. Target 72px desktop hero, 48px mobile, 48px desktop section headings, 30px mobile. Self-host fonts.
- Sticky 64px navigation: MR. brand + Home, About, Skills, Projects, Research, Experience, Education, Contact. Desktop links; mobile disclosure with keyboard dismissal.
- 1152px maximum content width, 20px gutters; hero 1.35:0.85 two-column layout with 48px gap and 96/80px desktop padding. Portrait 4:5, max 320px, teal dashed outline and floating academic badge; stack on mobile. Gold primary button and navy secondary outlined button.
- Section rhythm: alternating dark surfaces, 80–112px spacing. Cards 3 desktop / 2 tablet / 1 mobile; grouped skill tags and filter pills. Research uses two-column cards and separate dataset block; experience and education use timeline/cards. Contact two-column social/form; simple footer.
- Reveal animations 0.7s/16px; respect reduced motion and preserve visibility without JS. Semantic headings, keyboard focus, readable contrast, no horizontal scrolling.
- Do not copy reference's stale achievements, contact details, project claims or placeholder text. Source design only. Existing CMS content and approved database records govern public text.
