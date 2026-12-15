# GreetKit V1

A professional greeting card generator for businesses. Choose one of three original seasonal designs, personalize every greeting and branding field, add a logo, and download a 1080 × 1080 PNG or JPEG. No account or server upload is required.

## Run locally

Use Node.js 24 (the version used for validation) and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production server, run `npm run build` followed by `npm start`.

## Routes

- `/`: landing page with the actual supplied card previews and links to the two available occasions.
- `/templates`: searchable gallery with All, Christmas, and New Year filters.
- `/editor/[templateId]`: responsive editor; unknown IDs display a helpful not-found page.

## Editor

The Content tab edits all greeting and business text. Select text on the canvas or in the controls to synchronize the Style and Position tabs. Double-click canvas text to edit it directly. Drag to move, use corners to resize, and use the rotation handle to rotate. Position controls provide a keyboard-accessible alternative to canvas gestures. The logo tab accepts PNG/JPEG/WebP up to 5 MB, validates file signatures and decoded dimensions, preserves proportions, and supports replacement/removal.

Undo/redo includes text, branding, uploads, transforms, and reset. Sequential typing is grouped into a single undo step. The canvas shortcuts are Ctrl/⌘ Z and Ctrl/⌘ Shift Z; text fields retain their native editing shortcuts. Reset asks for confirmation and can itself be undone.

Drafts save automatically per template in IndexedDB, including the local image data. Save draft explicitly queues a save. Drafts stay in this browser/device and are lost if browser storage is cleared. Storage failures are shown with recovery advice; the editor and image export remain usable. Incompatible saved drafts open a fresh card with a notice. Business data is never sent to an application server.

## Architecture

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
src/lib/editor/logo.ts      Local upload validation and decoding
tests/unit/                 Validation, text-fitting and history tests
tests/e2e/                  Desktop/mobile user journeys and export checks
```

The JSON is an application-level specification, not Fabric serialization. Zod validates templates on registration and drafts on restoration. Every geometry coordinate represents a box centre. The adapter creates and reconciles Fabric objects by ID, loads the background as a locked image, preserves explicit origins and JSON layer order, and retains selections while form edits update the canvas.

The logical canvas is always 1080 × 1080. ResizeObserver changes only its CSS display dimensions. Fabric performs both text measurement and final rendering. A binary search finds the largest fitting whole-pixel font size down to each element's minimum. Explicit newlines, wrapping, family, weight, style, alignment, color, and line height are retained. Unfittable text and off-card elements produce visible issues and block download until corrected.

Export awaits the current rendering work and font readiness, then creates a 1080 × 1080 raster directly from the same Fabric scene. Fabric excludes selection handles. An opaque canvas/background ensures JPEG has no transparent pixels. Preview and PNG use the same path. The download dialog includes a persistent retry link and an Open image fallback for mobile browsers. Canvas instances, subscriptions, observers, images, and generated URLs are disposed at the end of their lifecycle, including React Strict Mode mounts.

UI fonts (Inter and Plus Jakarta Sans) are served locally from Fontsource. Cards use the supplied Georgia/Arial font choices with installed browser font fallbacks. No remote font requests or third-party card templates are used. The existing Next.js/Tailwind setup is preserved; the alias was updated to resolve the supplied `src/` structure. shadcn/ui was unnecessary for these native, accessible controls, so it was not added.

## Add a fourth template

1. Put an original, text-free 1080 × 1080 WebP background in `public/backgrounds/` and a matching illustrated preview in `public/thumbnails/`.
2. Copy a JSON in `src/data/templates/`, assign a unique lowercase ID/name and asset paths, and adjust its text/image elements. Use the existing `christmas` or `new-year` category. Each element needs a unique ID; use centre coordinates, explicit box dimensions, and sensible preferred/minimum font sizes. Keep the logo initially hidden.
3. Import that JSON and add it to the registry array in `src/data/templates/index.ts`. Validation catches unsupported values immediately. The gallery, route generation, editor design switcher, draft storage, renderer, and exports all use the registry. No template-specific React component is needed. New occasions require extending the category schema and gallery filter configuration as well.
4. Run checks below, open the new editor, and inspect default fitting and exports. The landing page's three-card composition is intentionally limited to the first three registry entries.

## Validation

```sh
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

Browser tests use installed Google Chrome, with desktop and iPhone-sized Chromium touch emulation. If Chrome is unavailable, install it or remove `channel: "chrome"` from `playwright.config.ts` and run `npx playwright install chromium`. The suite reuses a development server on port 3000 or starts one. Screenshots are saved in `artifacts/`; failed tests retain traces in `test-results/`. Both output dimensions and byte-for-byte equality between preview PNG and downloaded PNG are checked. Real iOS Safari download/share behavior needs device testing; the Open image fallback is included for it.

No authentication, database, payments, cloud image storage, premium designs, or account controls are implemented in V1.

## Original starter asset guidance

See `STARTER-GUIDE.md` and `CODEX-PROMPT.md`, preserved with the project. The supplied backgrounds are original AI-generated, text-free raster artwork; ornaments cannot be individually recolored. Foreground text and logo remain editable. Supplied thumbnails use approximate fonts and are illustrative; the editor renders its own text. Coordinates are box centres; text box dimensions are fitting constraints, never instructions to stretch glyphs. Only square cards are supported in V1. No fonts were bundled in the original asset pack. No third-party stock assets were intentionally included, and no legal exclusivity or trademark clearance is implied. UI references are inspiration and are never used as card backgrounds.
