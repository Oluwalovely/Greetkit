# GreetKit official logo — version 1

The selected GK monogram combines a bold G and K with the open fold of a greeting card. These SVG masters are a geometric vector redraw of the selected concept, with the wordmark converted to paths. They contain no embedded raster images, external fonts or linked resources.

## Files

- `greetkit-logo-primary.svg` / `.png`: violet symbol with dark wordmark, for light backgrounds.
- `greetkit-logo-black.svg` / `.png`: single-colour dark version.
- `greetkit-logo-white.svg` / `.png`: single-colour white version, for dark backgrounds.
- `greetkit-icon-purple`, `greetkit-icon-black`, `greetkit-icon-white`: standalone transparent GK symbol, each in SVG and PNG.
- `greetkit-avatar.svg` / `.png`: white symbol on a violet rounded square.
- `greetkit-avatar-{size}.png`: 16, 32, 48, 180, 192 and 512 pixel avatar/icon exports.
- `greetkit-brand-preview.png` / `.svg`: presentation sheet, not a logo asset.

Horizontal PNG logos are 2400 pixels wide. Standalone icons and the main avatar PNG are 1024 × 1024. All logo and standalone icon PNGs have transparent backgrounds; the avatar has a violet tile with transparent corners. Use SVG for large print or web placement that needs to scale without quality loss.

## Identity

| Element                    | Value                                                                        |
| -------------------------- | ---------------------------------------------------------------------------- |
| Brand name                 | GreetKit — capital G and K                                                   |
| Violet                     | `#6546DB`                                                                    |
| Ink                        | `#191825`                                                                    |
| Light presentation surface | `#F8F7F4`                                                                    |
| Wordmark source            | Plus Jakarta Sans Bold (700), converted to vector paths with optical spacing |

Use the primary horizontal logo by default. Use the standalone mark where space is limited, and the avatar for square profile images. Use the white version on dark surfaces. Preserve proportions, the folded-card aperture and the spacing between mark and wordmark. Keep the supplied viewBox padding as minimum clear space. Do not stretch, add gradients/shadows, close the aperture or rearrange the letters.

For general use, keep the horizontal logo at least 160 CSS pixels wide and the standalone mark at least 24 CSS pixels wide. The supplied 16/32 pixel avatar exports are intended for favicons; inspect them in their actual browser context before choosing an integration size.

## Rebuilding

`build-logo.py` is the editable geometry/lettering source. It reads the existing brand font from this project's `node_modules/@fontsource/plus-jakarta-sans` package and requires the design-time Python utility `fontTools`. No application dependency was added.

1. Run `python build-logo.py` with fontTools available.
2. Run `node build-previews.mjs` to render the PNG exports and presentation using the project's existing Sharp dependency.

The font's SIL Open Font License is included in `FONT-LICENSE.txt`. The delivered SVGs use outlined lettering, so viewers do not need the font installed.

The website uses the primary SVG in its shared brand component. Run `npm run generate:brand` from the project root to copy the approved masters into the public assets and regenerate the favicon, Apple icon and social images. This command preserves all template artwork and previews. The versioned social image URL is configured in `src/lib/site.ts`; the previous image URL remains supported.
