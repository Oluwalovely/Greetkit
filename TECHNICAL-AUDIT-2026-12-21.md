# GreetKit technical audit · 21 December 2026

**Decision.** The local production build passed all 286 automated tests. The deployable changes are in the working tree based on commit 090a95d. Production was checked separately at [greetkit.vercel.app](https://greetkit.vercel.app/). The audit did not push or deploy changes.

## Findings and fixes

| Area | Evidence and action |
| --- | --- |
| Shared gallery links | Repeated q or category keys can reach the server as arrays. The gallery now consistently reads the first value, matching browser history. Searches handle straight and curly apostrophes, extra whitespace, hyphens and case. |
| Editor startup | The client imported the registry of 30 designs for five alternate choices. The server now sends only those five IDs and labels alongside the active design. The editor starts loading its background during draft restoration. Fabric still runs in the browser. |
| Homepage | The hero requested three 640 px previews on the mobile Lighthouse profile. Responsive sizing selected 384 px in the candidate run. Those responses fell from 138,821 to 66,909 bytes. Only the central card has high fetch priority. |
| Gallery stability | Lighthouse attributed desktop CLS of 0.139 to the footer moving as the streamed gallery replaced a short loading state. A viewport-height loading area keeps the footer below the fold. |
| Accessibility | The labelled hero group has an explicit role. The editor keeps its main landmark while the loading message has a separate status role. |
| Browser protections | The live homepage has HSTS. Added same-origin framing, MIME sniffing protection, a strict cross-origin referrer policy and restrictions on camera, microphone and location. CSP restricts base URLs, object embeds and framing. Disabled the framework signature. This limited policy does not restrict scripts or provide complete XSS protection. See [OWASP header guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html). |

## Checks

- npm audit reported zero known vulnerabilities in the dependency tree. No app dependency changes. This was a defensive review of dependencies, request headers and application behaviour, not a penetration test.
- git diff --check, npm run lint, npm run typecheck and npm run build passed. Next.js generated 43 static pages including the editor routes.
- npm test passed 42 tests in three files. The full Playwright suite passed 244 tests in 21.3 minutes with two workers, zero skips, zero flaky results and zero failures. Desktop Chrome, mobile Chromium, Android Chrome emulation and mobile WebKit each passed 61 tests.
- All 30 designs passed default fitting and actual 1080 × 1080 PNG download checks on each profile. Six designs per profile also exercised editing, logo upload, undo/redo, local drafts, PNG byte equality to preview and JPEG dimensions. Additional tests cover touch, zoom, keyboard use, long text, unavailable storage, toolbar sizes, download feedback, retry, history, navigation, metadata and branding.
- Live HTTP crawl checked 40 page URLs, 545 internal link occurrences including fragments, and 96 resources. All 90 template backgrounds, previews and thumbnails decoded. Both external privacy links returned HTTP 200. No broken targets were observed in this sample.
- Live and local Chromium viewport screenshots at 390 × 900 and 1440 × 900 matched on measured element bounds for the home, gallery and Emerald Christmas editor. At a tolerance of 12 per RGB channel, 0 to 0.022% of pixels differed. Both editor comparisons matched exactly at this tolerance.
- Slow mobile check used a fresh Pixel 7 profile per route, 150 ms latency, 1.6 Mbps down, 750 kbps up and 4× CPU slowdown. Time to visible image or enabled export in seconds was 2.44 / 3.15 / 8.35 live and 1.78 / 1.48 / 4.21 local for home / gallery / editor. Both editor checks modified the business name and decoded a 1080 × 1080 JPEG. One artwork request per editor, zero observed HTTP or uncaught page errors and no horizontal overflow. These are single samples.

## Lighthouse 13.9.1

Scores are out of 100. Busy runs overlapped the regression suite. Idle runs used the local production server after the workers finished. The last four columns are idle measurements. LCP measures the largest content paint, TBT measures total blocking time and CLS measures layout shift. A/B/S means accessibility, best practices and SEO.

| Page | Device | Live | Local busy | Local idle | LCP ms | TBT ms | CLS | A/B/S |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| home | mobile | 80 | 88 | 74 | 1670 | 1085 | 0.0995 | 100/100/100 |
| home | desktop | 94 | 98 | 100 | 574 | 7 | 0.0010 | 100/100/100 |
| templates | mobile | 86 | 49 | 72 | 3002 | 1033 | 0.0000 | 100/100/100 |
| templates | desktop | 94 | 89 | 100 | 783 | 19 | 0.0002 | 100/100/100 |
| editor-emerald-christmas | mobile | 70 | 71 | 67 | 3014 | 1630 | 0.0002 | 100/100/100 |
| editor-emerald-christmas | desktop | 89 | 87 | 92 | 778 | 213 | 0.0001 | 100/100/100 |

Live accessibility, best practices and SEO each scored 100 across all six samples. The live mobile performance bottleneck was the editor with 1,670 ms of total blocking time. Its decoded script resources measured 976,294 bytes live and 930,561 bytes in the initial local mobile run. The local gallery mobile score of 49 occurred during simultaneous tests with 5,080 ms of blocking. A mobile homepage font swap produced a shift around 0.10 on throttled connections. All three local idle mobile performance scores were below their live counterparts. Profile main-thread work on a comparable Vercel preview before calling this a performance improvement.

## Scope and release checks

- Different networks, caches, font arrival and shared CPU affect these numbers. They cannot establish a causal speedup. Lab scores cannot establish field [Core Web Vitals](https://web.dev/articles/vitals), particularly INP, or certify accessibility. Native mobile gestures, screen readers and physical low-end phones were not retested.
- Verify the deployed headers, gallery search, layout stability and editor exports after rollout. Recheck real-user performance as traffic grows. No new load test, tracking, legal changes, infrastructure changes or changes to original template assets were made.
- Implementation files are next.config.ts, src/app/globals.css, src/app/page.tsx, src/app/templates/page.tsx, src/app/editor/[templateId]/page.tsx, src/components/editor/editor.tsx, src/components/template-gallery.tsx and tests/e2e/production.spec.ts.
- Local evidence is in the ignored artifacts directory. See final-suite.json, audit-final.json, crawl.json, visual.json, live-slow.json, slow.json and the live-, candidate- and idle- Lighthouse JSON files. Rerun Playwright against a running production build with PLAYWRIGHT_BASE_URL set to its origin and npm run test:e2e -- --workers=2.
