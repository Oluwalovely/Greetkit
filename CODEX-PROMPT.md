# Build GreetKit V1

Act as a senior full-stack engineer. Inspect the existing repository and supplied assets before making changes. If no app exists, scaffold a Next.js App Router project with TypeScript, Tailwind CSS, ESLint, src/ and npm. Preserve the supplied files and any existing work. Build a functional MVP, not just a mockup.

## Product
GreetKit lets a guest choose a seasonal greeting card, personalize it for a business, and export a crisp social-ready image without signing in. Use Next.js, TypeScript, Tailwind, shadcn/ui where useful, Fabric.js, Zustand, Lucide React and Zod. No separate Express backend. Check the installed Fabric version and use its matching APIs. Keep code modular and typed. Authentication, PostgreSQL/Prisma, Cloudinary, payments and admin are later phases; do not implement or mock them as working features now.

## Supplied files
- `public/backgrounds/emerald-christmas.webp`
- `public/backgrounds/white-christmas.webp`
- `public/backgrounds/midnight-2027.webp`
- `public/thumbnails/` matching previews
- `src/data/templates/*.json` and `index.ts`
- `references/landing-page.png`, `references/template-gallery.png`, `references/card-editor.png`
Use these exact assets. References are design inspiration only; omit unavailable premium, pricing, account and extra templates. Do not download third-party templates or bake editable text into a background.

## Pages
- `/`: responsive landing page with headline “Good wishes. Great impressions.”, actual card previews, how it works and CTA.
- `/templates`: gallery of all three templates, search and category filters, previews, customize links.
- `/editor/[templateId]`: load selected JSON, handle invalid IDs gracefully, and present live card preview, controls and export. Desktop canvas with side panel; mobile canvas with accessible collapsible or stacked controls.

## Visual system
Primary #6546DB, dark #191825, warm surface #F8F7F4, accent #F2B866. Use Plus Jakarta Sans and Inter for UI when available, with appropriate fallbacks. Refined typography, restrained rounding, subtle borders, responsive layouts. Use the mockups as direction, not a requirement to reproduce fictitious controls.

## Editor implementation
1. Validate the supplied app-level JSON with Zod. Define discriminated types for text and image elements. Build an adapter into Fabric.js; these files are not Fabric serialization. All x/y coordinates represent box centers; use explicit center origins. Preserve the fixed 1080 x 1080 logical canvas and scale the displayed canvas to its container, independently of export resolution.
2. Load the supplied raster background as a non-selectable locked layer; don't offer individual ornament recoloring. Text is editable, wrapping within defined boxes, with font-size fitting down to minFontSize. If text still cannot fit, show a clear warning and block export until corrected. Honor newlines, align, color, font family, font style and line height. Set matching text controls. Provide draggable, resizable, rotatable editable elements and keep them within the logical canvas or provide explicit overflow warnings. Hide absent logo; upload PNG/JPEG/WebP (max 5 MB) via local file, validate type and decoded dimensions, preserve aspect ratio, support removal. Do not upload business data to a server.
3. Implement synchronized form controls and Fabric selection/state. Undo/redo for meaningful edits, reset with confirmation, local guest draft per template (use IndexedDB for image blobs or handle storage limits safely). Restore drafts on reload; avoid stale data on template switches. Use a versioned serializable draft model. Dispose Fabric instances and listeners correctly on unmount, including React Strict Mode. Client-only canvas code; no DOM access on the server.
4. Export PNG and JPEG at exactly 1080 x 1080, regardless of preview zoom or device pixel ratio. Await image decoding and font readiness. Remove selection handles from export, avoid cross-origin canvas issues, preserve user's edits, give a descriptive filename. JPEG should have an opaque background. Handle mobile browser download limitations gracefully.
5. Accessible labels, keyboard focus, contrast, mobile touch controls, loading/error states. Avoid presenting buttons that do not work. No additional aspect ratios in V1 because the supplied backgrounds are square. No payment or sign-in gating.

## Quality and delivery
Add unit tests for template validation and text fitting, and browser tests for selecting a template, changing text, uploading logo, undo/redo, reloading draft and downloading both formats. Test mobile and desktop widths; confirm exported file dimensions. Add scripts for lint, typecheck, tests and build. Run them and fix failures; report actual results and any untested behavior. Document setup, architecture and how to add a fourth template via JSON and assets without a new React component. Keep the existing assets README guidance when writing the project README.
