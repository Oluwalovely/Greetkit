# GreetKit V1

A professional greeting card generator for businesses. Choose from 30 original designs across Christmas, New Year, Season’s Greetings, Customer Appreciation and Happy New Month. Personalize every greeting and branding field, add a logo, and download a 1080 × 1080 PNG or JPEG. No account or server upload is required.

## Run locally

Use Node.js 24 (the version used for validation) and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production server, run `npm run build` followed by `npm start`.

## Routes

- `/`: landing page with editor-rendered featured cards, occasion links, how it works, and FAQs.
- `/templates`: server-rendered cards with client search, URL-synchronised category filters, history navigation, and loading/empty/error states.
- `/editor/[templateId]`: responsive editor; unknown IDs display a helpful not-found page.
- `/privacy`, `/terms`: current data-handling and service notices. Owner-review details are explicit; these pages remain noindex until approved.
- `/sitemap.xml`, `/robots.txt`: public discovery for the homepage, gallery and all 30 editors. Canonical and sharing metadata use `src/lib/site.ts`.

## Editor

The Content tab edits all greeting and business text. Select text on the canvas or in the controls to synchronize the Style and Position tabs. Double-click canvas text to edit it directly. Drag to move, use corners to resize, and use the rotation handle to rotate. Position controls provide a keyboard-accessible alternative to canvas gestures. The logo tab accepts PNG/JPEG/WebP up to 5 MB, validates file signatures and decoded dimensions, preserves proportions, and supports replacement/removal.

Undo/redo includes text, branding, uploads, transforms, and reset. Sequential typing is grouped into a single undo step. The canvas shortcuts are Ctrl/⌘ Z and Ctrl/⌘ Shift Z; text fields retain their native editing shortcuts. Reset asks for confirmation and can itself be undone.

Drafts save automatically per template in IndexedDB, including the local image data. Rapid edits are coalesced for 300 ms and writes are serialized; Save draft flushes immediately. Visibility changes and navigation also request a flush, but browsers cannot guarantee an asynchronous save during abrupt termination. Drafts stay in this browser/device. Clear saved drafts removes all saved GreetKit drafts after confirmation; it keeps the current card in memory, and new edits save again. Close other tabs before clearing. Storage failures/timeouts show recovery advice while editing and exporting remain usable. Incompatible saved drafts open a fresh card with a notice. Business data is never sent to an application server.

## Architecture

The official GK logo masters, transparent exports and usage guide live in `branding/greetkit-logo-v1`. The shared brand component displays an outlined SVG wordmark, with fixed intrinsic dimensions to reserve its space. Run `npm run generate:brand` to publish those masters and rebuild the multi-size favicon, opaque Apple icon and 1200 × 630 Open Graph/Twitter image without touching template artwork. The social image uses a versioned URL; its previous URL remains available with the updated identity.

```text
src/app/                    App Router pages, metadata, loading/not-found states
src/components/             Landing, gallery, navigation
src/components/editor/      Session, controls, canvas lifecycle
src/data/templates/         Supplied JSON and validated registry
src/lib/templates/schema.ts Zod validation, discriminated types, draft versioning
src/lib/editor/engine.ts    Reusable Fabric.js 7 adapter and export
src/lib/editor/text-fit.ts  Renderer-independent fitting algorithm
src/lib/editor/store.ts     Per-session Zustand state and bounded history
src/lib/editor/drafts.ts    IndexedDB persistence
src/lib/editor/draft-writer.ts Debounced, ordered local writes and flushes
src/lib/editor/logo.ts      Local upload validation and decoding
src/lib/site.ts             Canonical site URL and reusable metadata
scripts/generate-assets.mjs Actual editor previews, social image and favicons
tests/unit/                 Validation, text-fitting and history tests
tests/e2e/                  Desktop/mobile user journeys and export checks
```

The JSON is an application-level specification, not Fabric serialization. Zod validates templates on registration and drafts on restoration. Every geometry coordinate represents a box centre. The adapter creates and reconciles Fabric objects by ID, loads the background as a locked image, preserves explicit origins and JSON layer order, and retains selections while form edits update the canvas.

The logical canvas is always 1080 × 1080. ResizeObserver changes only its CSS display dimensions. Fabric performs both text measurement and final rendering. A binary search finds the largest fitting whole-pixel font size down to each element's minimum. Explicit newlines, wrapping, family, weight, style, alignment, color, and line height are retained. Unfittable text and off-card elements produce visible issues and block download until corrected.

Export awaits the current rendering work and font readiness, then creates a 1080 × 1080 raster directly from the same Fabric scene. Fabric excludes selection handles. An opaque canvas/background ensures JPEG has no transparent pixels. Preview and PNG use the same path. The download dialog includes a persistent retry link and an Open image fallback for mobile browsers. Canvas instances, subscriptions, observers, images, and generated URLs are disposed at the end of their lifecycle, including React Strict Mode mounts.

UI fonts (Inter and Plus Jakarta Sans) use local Latin subsets from Fontsource. Cards retain the supplied Georgia/Arial choices with installed browser fallbacks, so card glyphs can vary between platforms. No remote font requests or third-party card templates are used. Fabric loads dynamically inside the editor, while gallery cards render on the server through a small filtering island. Next.js partial prerendering streams query-dependent gallery content with a loading shell. JavaScript is required for filtering and the Fabric editor; a noscript notice explains this. The existing Next.js/Tailwind configuration is preserved.

## Add another template

1. Put an original, text-free 1080 × 1080 WebP background in `public/backgrounds/` and a matching illustrated preview in `public/thumbnails/`.
2. Copy a JSON in `src/data/templates/`, assign a unique lowercase ID/name and asset paths, and adjust its text/image elements. Use an existing category: `christmas`, `new-year`, `seasons-greetings`, `customer-appreciation` or `new-month`. Each element needs a unique ID; use centre coordinates, explicit box dimensions, and sensible preferred/minimum font sizes. Keep the logo initially hidden.
3. Import that JSON and add it to the registry array in `src/data/templates/index.ts`. Validation catches unsupported values immediately. The gallery, route generation, editor design switcher, draft storage, renderer, and exports all use the registry. No template-specific React component is needed. New occasions require extending the category schema and gallery filter configuration as well.
4. With the app running locally, run `npm run generate:assets` to create real default-scene previews in `public/previews` and refresh the social image/icons. The command uses installed Chrome, Playwright and Next.js's included Sharp; `GREETKIT_URL` can point to another running local server. Original backgrounds/thumbnails are never overwritten. Regenerate after changing template text, fonts, geometry, or rendering. The hero retains its original card selection; the six featured cards are curated in `src/data/templates/index.ts`.
5. Run checks below, open the new editor, and inspect default fitting and exports.

## Validation

```sh
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

Browser tests include desktop Chrome, iPhone-sized Chromium touch emulation, Android-profile Chrome touch emulation (`android-chrome`, Pixel 7) and an iPhone-profile WebKit project (`mobile-webkit`). Install its browser with `npx playwright install webkit`. Chrome projects use installed Google Chrome; if unavailable, remove their `channel: "chrome"` settings and run `npx playwright install chromium`. The suite reuses a development server on port 3000 or starts one. Screenshots are saved in `artifacts/`; failed tests retain traces in `test-results/`. Both output dimensions and byte-for-byte equality between preview PNG and downloaded PNG are checked.

WebKit checks native taps/double-taps, preview zoom buttons, reset, focus/scroll restoration and layouts. It is a desktop WebKit build with iPhone emulation, not physical iPhone Safari. Android-profile Chrome tests also cover pinch apart/together, pan and verify that the page itself stays at its original zoom. This is desktop Chrome device emulation. The owner also confirmed that the preview gestures work smoothly on physical Android Chrome on 17 December 2026; no specific device model or Chrome version was supplied. Native multi-touch injection in these tests uses Chromium CDP and is not available in the WebKit project; that coverage limit is recorded in the gesture test. Confirm pinch/pan, on-screen keyboard and Save Image/Share on a real iPhone. The owner reported the preview gesture flow working on their iPhone on 17 December 2026; no specific device/iOS version was supplied.

To test a production build, run `npm run build`, then `npm start -- --port 3001`. In another PowerShell window:

```powershell
$env:PLAYWRIGHT_BASE_URL = 'http://localhost:3001'
npm run test:e2e
Remove-Item Env:PLAYWRIGHT_BASE_URL
```

The expanded suite covers metadata, featured links, FAQs, filter URLs/history, streamed server HTML, missing preview recovery, unavailable storage, draft deletion, long text, keyboard tabs, real synthesized touch dragging, tablet layouts, and a non-square logo measured in the exported raster. See `PRODUCTION-AUDIT.md` for the audit results and release limitations.

## Owner review before release

Supply the legal operator name and public privacy contact, confirm the supplied artwork's commercial-use licence, and review jurisdiction/required legal terms and actual Vercel analytics/log retention settings. These are explicitly unresolved in the policy pages and commercial-use FAQ. Once approved, update the notices, remove their noindex flag, and include them in the sitemap. App code has no analytics integration; hosting settings require separate verification. No legal compliance or artwork exclusivity is claimed.

No authentication, database, payments, cloud image storage, premium designs, or account controls are implemented in V1.

## Original starter asset guidance

See `STARTER-GUIDE.md` and `CODEX-PROMPT.md`, preserved with the project. The supplied backgrounds are original AI-generated, text-free raster artwork; ornaments cannot be individually recolored. Foreground text and logo remain editable. Supplied thumbnails use approximate fonts and remain intact as original assets; the app now displays derived previews from its actual editor renderer. Coordinates are box centres; text box dimensions are fitting constraints, never instructions to stretch glyphs. Only square cards are supported in V1. No fonts were bundled in the original asset pack. No third-party stock assets were intentionally included, and no legal exclusivity or trademark clearance is implied. UI references are inspiration and are never used as card backgrounds.
