# GreetKit starter assets

This is an asset and specification pack, not a runnable Next.js app. Extract the contents into your project root. If starting from an empty folder, scaffold Next.js first (with src/ and App Router), then merge these files. Do not overwrite existing work blindly. Open that folder in VS Code and give Codex the contents of CODEX-PROMPT.md.

- public/backgrounds: three original AI-generated text-free 1080 x 1080 WebP assets.
- public/thumbnails: illustrative greeting previews, rendered with approximate serif/sans fonts. The app should regenerate these with its final fonts if needed.
- src/data/templates: three app-level JSON definitions and a simple index. They are NOT native Fabric JSON. Implement an adapter.
- references: visual UI mockups only; do not use as backgrounds or treat every feature shown as a requirement.

Coordinates are canvas pixels, with x/y at the center of each element's bounding box. Text width and height are fitting constraints, not instructions to stretch glyphs. Newlines are intentional. Logo placeholder is hidden until an image is uploaded. Background artwork is raster and cannot be individually recolored; editable foreground colors are independent. Initial format is square only. No fonts are bundled; use browser Georgia/Arial fallbacks for the cards or explicitly load licensed alternatives. Original artwork generated for this project; no third-party stock assets intentionally included. No legal exclusivity or trademark clearance is implied.

The app implementation and browser export have not been tested because this package contains no runnable app.
