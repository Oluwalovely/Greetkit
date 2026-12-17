# GreetKit template expansion package

This additive package contains 27 new original programmatically illustrated vector designs, not stock templates or AI-photorealistic mockups. The existing 3 templates are not duplicated. Adding these 27 to the current registry gives 30.

| Category | New | Total with existing |
|---|---:|---:|
| Christmas | 8 | 10 |
| New Year | 7 | 8 |
| Season’s Greetings | 6 | 6 |
| Customer Appreciation | 3 | 3 |
| Happy New Month | 3 | 3 |
| Total | 27 | 30 |

## Setup
Extract the ZIP. Merge `public/backgrounds/`, `public/thumbnails/`, and `src/data/templates/` into the corresponding folders in the existing GreetKit repository. Copy `TEMPLATE-EXPANSION-PROMPT.md`, `TEMPLATE-EXPANSION-GUIDE.md`, and `expansion-manifest.json` to the project root. Do not replace entire directories or the existing template registry. The package intentionally contains no `index.ts`, package.json, or existing application files. Optional: keep `design-sources/` and `review/` outside the runtime public directory, for future design work and inspection. Ask Codex to read the expansion prompt and integrate the assets.

## What is included
- 27 locked 1080 × 1080 WebP background images, with no embedded text, branding, or watermark.
- 27 schemaVersion 1 JSON configurations with original greeting copy, editable logo and text fields, default colours and geometry.
- 27 illustrative 540 × 540 WebP thumbnails, and a collection review sheet. Their fonts are approximations, not the application's exact Fabric output. Regenerate actual gallery previews with the existing app workflow before deploying.
- 27 original SVG artwork source files, intended for offline editing. Background art remains locked in the customer-facing editor.

## Verification and limitations
The source files were generated using the original starter package's configuration as a basis. All 27 raster backgrounds have been decoded and checked for dimensions, and illustrative previews checked for legibility. The actual current application repository was not available, so compatibility with its current schema, font fitting, route generation, Fabric previews and export tests must be verified by Codex. Proposed new category slugs must be reconciled with the current registry. No third-party artwork was downloaded; legal/operator/licensing review is still outstanding and is not completed by this package. The library remains all free, and the art direction intentionally mixes minimalist, decorative, botanical, geometric and festive vector styles with the existing photographic cards.
