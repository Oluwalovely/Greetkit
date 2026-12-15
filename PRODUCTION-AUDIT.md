# GreetKit V1 production-readiness audit

Audit date: 15 December 2026. Baseline: deployed `https://greetkit.vercel.app/` and repository commit `cf3959931ac8562ececd182d1ca05c6cf5055d2e`. Refinements are local changes; this audit does not imply that Vercel has deployed them.

## Result and release gates

Implementation integrity: **pass**. The application retains its purple/cream palette, Inter/Plus Jakarta UI, Georgia display headings, gift branding, original card artwork, three templates and existing editor capabilities. The work extends the existing product instead of replacing its visual system or renderer. No authentication, payments, database service, analytics package, new application dependency or placeholder template was added.

Technical checks pass. Public legal details still need owner approval, and physical iOS/Android device checks remain outstanding. These are release limitations, not claims that a legal review or a cross-browser certification has been completed.

| Dimension                |          Score / 4 | Evidence and limits                                                                                                                                                                                                                                     |
| ------------------------ | -----------------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accessibility            |                  3 | Native controls/dialogs, labelled inputs, keyboard tabs, focus indicators, readable mobile labels and stronger input borders. Sampled DOM text contrast checks pass; no full screen-reader certification.                                               |
| Performance              |                  3 | Server-rendered gallery cards, image dimensions/sizes/lazy loading, Latin font subsets, editor-only Fabric, reduced editor prefetch, coalesced draft writes and unchanged-element render caching. No field Core Web Vitals or Lighthouse score claimed. |
| Theming                  |                  3 | Existing light theme and brand preserved. Shared colour/type tokens remain, with some inherited component-specific literals; dark mode is outside this scope.                                                                                           |
| Responsive design        |                  4 | Phone/tablet/desktop layout checks, real synthesized Chromium touch drag, larger touch controls and mobile download action. Physical devices remain a separate verification step.                                                                       |
| Implementation integrity |                  4 | All three real templates share one renderer; no invented accounts, premium gates, testimonials or non-functional product controls.                                                                                                                      |
| **Total**                | **17 / 20 — Good** | Qualitative engineering rubric, not a security, legal or WCAG certification.                                                                                                                                                                            |

## Scope and evidence

Five audited steps: (1) discover a design on the homepage, (2) filter/select a template, (3) add business branding, (4) edit the canvas and recover drafts, (5) preview/download the card. Reviewed the existing project instructions, dependencies, configuration, supplied template JSON, original assets, UI references and design documentation.

Fresh screenshots were captured from production before changes at 1440 and 390 CSS pixels, and from the local production build after changes at the same widths. Editor captures wait for canvas/font/image readiness. Layout tests additionally exercise 320, 768, 834 and 1024 pixel widths. Screenshots are evidence of layout; touch claims below come from dispatched touch events, not screenshots alone.

- Before: `artifacts/audit-before-01-home-1440.png`, `audit-before-02-gallery-1440.png`, `audit-before-03-editor-1440.png`, and corresponding `390` captures.
- After: `artifacts/audit-final-home-1440.png`, `audit-final-gallery-1440.png`, `audit-final-editor-1440.png`, and corresponding `390` captures.
- Detector evidence: `artifacts/impeccable-source.json`, `artifacts/impeccable-home-mobile.json`.
- Playwright captures: `artifacts/landing-{desktop,mobile}.png`, `gallery-{desktop,mobile}.png`, and editor captures for each template.

Artifacts are intentionally git-ignored. Tests and the generation command are committed-source candidates; screenshots/traces are local evidence.

## Findings and implemented corrections

| Severity | Finding / impact                                                                                                           | Correction and location                                                                                                                                                                                                                                                                                                                                                        |
| -------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P1       | Mobile canvas gestures could select without dragging; expanded control hit areas could intercept a neighbouring text line. | `engine.ts`: canvas consumes artwork gestures while the surrounding page scrolls; control sizes account for CSS scaling; rotation handle moved away from text; coarse-pointer text controls avoid overlapping top/bottom targets. Corner/width controls and numeric positioning remain available. A real touch drag moves the business name from x=540 to approximately x=637. |
| P1       | Storage opening could leave an unusable loading state, and a render failure could leave stale export controls available.   | `drafts.ts`: handle denied/unavailable/blocked storage and a four-second open timeout. `card-canvas.tsx`/`editor.tsx`: remove engine readiness after rendering failure; disable export until ready and expose reload/error feedback.                                                                                                                                           |
| P2       | Homepage lacked featured cards, answers and legal navigation.                                                              | Exact requested supporting copy, all three featured cards between occasion categories and How it works, seven native FAQ disclosures, shared useful footer. Every featured card opens its own editor.                                                                                                                                                                          |
| P2       | Original illustrative thumbnails used approximate typography and could misrepresent the editor.                            | New `public/previews/*.webp` are generated from each default Fabric scene. Original `public/thumbnails` and `public/backgrounds` are preserved. Responsive Next Image sources retain square layout space and meaningful alt text.                                                                                                                                              |
| P2       | Gallery filtering did not fully track URL state/history and its content depended on a larger client boundary.              | `templates/page.tsx` server-renders cards; a small filtering island receives React nodes. Category/search URLs survive reload and back/forward, searches normalise hyphens, counts derive from the registry, empty reset works, missing previews retain editor access, and a loading/error/no-JavaScript explanation is available.                                             |
| P2       | Every edit could queue unnecessary storage/render work.                                                                    | `DraftWriter` coalesces typing for 300 ms, serializes writes, flushes explicit saves and requests navigation/visibility flushes, and prevents an older write announcing a newer draft as saved. The engine skips unchanged element references and repeated resize dimensions.                                                                                                  |
| P2       | Long unbroken text could exceed its box; draft deletion was unavailable.                                                   | Renderer falls back to grapheme wrapping where a word cannot fit, retains minimum-size overflow warnings and blocks invalid exports. Clear saved drafts removes all per-template stored drafts after confirmation while keeping the open card in memory.                                                                                                                       |
| P2       | Mobile download access, small labels and subtle field boundaries reduced usability.                                        | Added a bottom download action; enlarged touch buttons; raised small functional captions, strengthened field borders/focus using the existing purple palette, and balanced section headings. Native keyboard-accessible alternatives remain available for all canvas edits.                                                                                                    |
| P2       | Canonical, social/crawler metadata and a brand favicon were incomplete.                                                    | Shared metadata helper, page titles/descriptions/canonicals, Open Graph/Twitter cards, real 1200×630 social artwork, sitemap/robots, purple gift ICO and Apple icon. Legal notices remain noindex pending approval.                                                                                                                                                            |
| P2       | Link prefetch could load editor client modules before a design was chosen.                                                 | Disabled automatic editor prefetch on template cards and hero card links. Fabric remains a dynamic client-only import; fonts use only the required local Latin subsets.                                                                                                                                                                                                        |
| P3       | Lint included vendored tool code and generated evidence.                                                                   | ESLint ignores `.agents`, `.impeccable`, artifacts and browser reports, while application source remains fully checked.                                                                                                                                                                                                                                                        |

Positive findings retained: reusable schema-driven rendering, local-only logos/drafts, validated decoded uploads, immutable per-session state/history, actual original artwork, native accessible controls, and a single preview/export raster path.

## Editor and export verification

- All three templates: business name, title, message/contact, logo upload, undo/redo, save/reload, independent per-template drafts, PNG and JPEG downloads.
- Direct canvas selection, text editing, drag, resize, rotation/numeric positioning, font family/size, emphasis/alignment and colour controls.
- Valid wide PNG logo at 3:1 aspect ratio: actual exported raster retains its proportions after scaling. Invalid raster contents produce a helpful error; WebP upload is covered by the complete template journeys.
- Long business names/messages either fit within their boxes or produce an explicit warning that disables invalid preview/download. No silent clipping is introduced.
- Exports decode to **1080×1080 pixels** on desktop and high-DPR mobile emulation. Fixed original raster assets do not become 4K/print-resolution files.
- PNG downloads are byte-for-byte equal to the full-resolution preview PNG. File signatures and descriptive filename extensions distinguish real PNG/JPEG output. JPEG uses the same scene with an opaque background; it is intentionally lossy and is not expected to equal PNG bytes.
- Selection controls are excluded from export. Current font readiness and pending rendering are awaited.
- Mobile download retry/Open image fallback is retained and explained in the FAQ. Actual Safari Save Image/Share behavior still requires physical-device testing.

## SEO, accessibility and performance

Homepage, gallery, editors and legal notices have appropriate metadata. Five indexable URLs appear in the sitemap; Privacy/Terms are excluded until approved. No imaginary social handle or legal business identity is inserted.

The gallery returns real card `<article>` markup and editor links in the server response. Query-dependent content streams under the existing Next.js cache-components/Suspense configuration. JavaScript is required for interactive filtering and Fabric editing; a no-JavaScript explanation is present rather than a claim of a JavaScript-free editor.

Observed DOM text contrast samples on homepage/gallery/editor did not return ratios below 4.5:1 against their solid ancestor backgrounds. This sample excludes canvas artwork, disabled controls, image backgrounds and a complete WCAG conformance assessment. Input borders/focus were strengthened; native details/dialog keyboard behavior and editor tab arrow-key navigation are tested. Reduced-motion support and the skip link are retained.

Production bundle observations use fresh Chrome contexts and decoded script response bodies after network idle, including automatic prefetch; they are **not** compressed transfer sizes or Core Web Vitals. Fabric's approximately 288 KB decoded chunk appears only in the editor. Limiting editor-link prefetch reduced the gallery sample from 711,937 to 540,983 decoded script bytes (about 24%), and the homepage from 711,937 to 530,588 (about 25%). Next.js/React still account for substantial shared JavaScript. No unsupported performance score or complete bundle-elimination claim is made.

Derived source previews are 1080×1080 WebP at quality 94 (approximately 230–246 KB each); responsive Next Image variants serve smaller on-screen sizes. Social artwork is 1200×630 (approximately 253 KB). Original backgrounds remain at their supplied quality. The original `.ico` was replaced with the actual branded 32-pixel icon, and a 180-pixel Apple icon was added.

Impeccable source scan: 57 findings, comprising one primary heuristic and 56 colour advisories. The primary rounded-border finding is the existing curved purple headline underline, not a rounded content card; it is retained to preserve the requested identity. Literal-colour advisories include inherited shades; no blanket suppression was added. The rendered scan also recommended replacing Inter, which conflicts with the explicit typography-preservation requirement and is deliberately rejected. Verified 9-pixel functional labels were enlarged. Some compact 11-pixel captions remain; their size is a legibility judgement, not a WCAG absolute font-size violation. Detector output is not presented as a clean automated accessibility certification.

## Test results

| Check                          | Result                                                                                                                                   |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`                 | Pass, zero application errors/warnings                                                                                                   |
| `npx tsc --noEmit`             | Pass                                                                                                                                     |
| `npm test`                     | 14 tests pass in 2 files                                                                                                                 |
| `npm run build`                | Pass; static homepage, policies, metadata assets and three editor shells, partially prerendered gallery                                  |
| Production Playwright          | 32/32 passed against the local production server in 3.9 minutes, including desktop/mobile crawler, asset and format checks                 |
| `npm audit --omit=dev --json`  | 0 known production dependency vulnerabilities reported                                                                                   |
| `git diff --check`             | Pass                                                                                                                                     |
| Original assets/configurations | No changes to original backgrounds, thumbnails, references, template JSON, Next/Tailwind/TypeScript configuration or dependency versions |

The first development run found hidden kept-alive DOM pages affecting broad test selectors, a missing-preview assertion that matched the wrong text node, and an unsupported assumption about JavaScript-disabled streamed filtering. These were corrected by targeting visible cards, checking the actual error component, testing server-rendered HTML, and providing an explicit no-JavaScript explanation. The run also directly exposed the real touch-handle collision, which was corrected and retested. No failing result is silently counted as a pass. After the final homepage-only prefetch adjustment, the production build, lint and TypeScript checks passed, and six targeted desktop/mobile landing, featured-link and responsive regression checks passed in 43 seconds. The final rendered mobile detector has two remaining heuristic warnings: an intentional compact 11-pixel caption and the preserved Inter font.

## Modified and added files

Existing files modified:

- `README.md`, `eslint.config.mjs`, `package.json`, `playwright.config.ts`.
- `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/favicon.ico`, `src/app/templates/page.tsx`, `src/app/editor/[templateId]/page.tsx`.
- `src/components/template-card.tsx`, `src/components/template-gallery.tsx`.
- `src/components/editor/card-canvas.tsx`, `editor.tsx`, `editor-controls.tsx`.
- `src/lib/editor/drafts.ts`, `src/lib/editor/engine.ts`.
- `tests/e2e/greetkit.spec.ts`.

New files:

- `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`, `src/app/error.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/apple-icon.png`.
- `src/components/faq.tsx`, `site-footer.tsx`, `legal-layout.tsx`, `gallery-loading.tsx`, `template-image.tsx`.
- `src/lib/site.ts`, `src/lib/templates/preview.ts`, `src/lib/editor/draft-writer.ts`.
- `public/previews/emerald-christmas.webp`, `white-christmas.webp`, `midnight-2027.webp`; `public/social/greetkit-og.png`.
- `scripts/generate-assets.mjs`, `tests/e2e/production.spec.ts`, `tests/unit/draft-writer.test.ts`, `PRODUCTION-AUDIT.md`.

## Outstanding limitations and owner actions

1. **P1 — Legal/artwork approval before commercial release.** Confirm operator name, public privacy contact, artwork commercial-use licence, applicable jurisdiction/terms and required legal rights/processes. These are explicitly marked in Privacy, Terms and the commercial-use FAQ. The starter pack does not establish exclusivity, trademark clearance or an approved legal licence. No facts were invented. After approval, update notices, remove their noindex flags and add them to the sitemap.
2. **P2 — Physical-device/cross-browser verification gap.** Chromium desktop/mobile touch emulation and tablet widths pass. Real Safari/iOS, Android device behavior, Firefox, screen-reader journeys and Safari download/share UI are not certified by these tests. This is a scope limitation, not an observed failure. Recommended next verification: `$impeccable audit` on those devices, followed by `$impeccable polish` for verified issues.
3. Hosting account settings were not available: confirm Vercel log retention/access and any platform analytics. Source code includes no analytics integration or uploaded-card endpoint. Hosting request processing is described with a link to [Vercel’s Privacy Notice](https://vercel.com/legal/privacy-notice), without guessing retention periods.
4. Card fonts remain installed Georgia/Arial/fallback fonts as supplied. Cross-platform glyphs can vary; same-session preview/export matching is verified. New previews must be regenerated after changing template text, geometry, fonts or renderer. The generation command never alters original assets.
5. IndexedDB is local browser storage, not a backup. Quota/private-mode limits, clearing site data, closing a tab abruptly or losing the device can lose drafts. Debouncing/flush requests cannot guarantee a save during browser termination. Explicit Save draft and downloads remain the recommended way to retain work.
6. No deployment, production settings change, Git commit or push was performed as part of this refinement. Recheck the deployed URL after the owner approves and publishes the changes.
