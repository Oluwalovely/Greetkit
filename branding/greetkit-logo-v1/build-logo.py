"""Build the GreetKit logo vectors from geometry and outlined brand lettering.

Requires fontTools (a design-time utility, not an application dependency).
Run from any directory: python build-logo.py
"""

from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[1]
PURPLE = "#6546DB"
INK = "#191825"
MARK = (
    "M57 20 113 5C117 4 121 6 121 11V53L154 18H192L146 72"
    " 192 126H155L121 88V125C121 130 118 133 114 135L84 149H57"
    "C23 149 2 126 2 91C2 57 24 29 57 20Z"
    "M108 23 72 48H58C40 48 28 63 28 82C28 100 40 112 57 112"
    "H60V89H47V71H84V132L108 120Z"
)

font_path = ROOT / "node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff"
font = TTFont(font_path)
glyphs = font.getGlyphSet()
cmap = font.getBestCmap()
scale = 118 / font["head"].unitsPerEm
paths = []
cursor = 0
y_min = float("inf")
y_max = float("-inf")
for letter in "GreetKit":
    name = cmap[ord(letter)]
    glyph = glyphs[name]
    bounds = BoundsPen(glyphs)
    glyph.draw(bounds)
    _, low, _, high = bounds.bounds
    y_min, y_max = min(y_min, low), max(y_max, high)
    pen = SVGPathPen(glyphs)
    glyph.draw(TransformPen(pen, (scale, 0, 0, -scale, cursor, 0)))
    paths.append(pen.getCommands())
    cursor += font["hmtx"][name][0] * scale - 2

word_y = 107 + (y_min + y_max) * scale / 2
width = round(258 + cursor + 32)

def svg(body, w, h, title):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
        f'width="{w}" height="{h}" role="img" aria-labelledby="title">'
        f'<title id="title">{title}</title>{body}</svg>\n'
    )

def mark(fill, transform):
    return f'<path fill="{fill}" fill-rule="evenodd" transform="{transform}" d="{MARK}"/>'

for suffix, mark_fill, word_fill in [
    ("primary", PURPLE, INK),
    ("black", INK, INK),
    ("white", "#FFFFFF", "#FFFFFF"),
]:
    body = mark(mark_fill, "translate(32 32)")
    body += f'<g fill="{word_fill}" transform="translate(258 {word_y:.4f})">'
    body += "".join(f'<path d="{p}"/>' for p in paths) + "</g>"
    (OUT / f"greetkit-logo-{suffix}.svg").write_text(
        svg(body, width, 214, "GreetKit"), encoding="utf-8"
    )

for suffix, fill in [("purple", PURPLE), ("black", INK), ("white", "#FFFFFF")]:
    (OUT / f"greetkit-icon-{suffix}.svg").write_text(
        svg(mark(fill, "translate(15 37)"), 224, 224, "GreetKit GK monogram"),
        encoding="utf-8",
    )

avatar = f'<rect width="224" height="224" rx="48" fill="{PURPLE}"/>'
avatar += mark("#FFFFFF", "translate(25.6 44.5) scale(.9)")
(OUT / "greetkit-avatar.svg").write_text(
    svg(avatar, 224, 224, "GreetKit"), encoding="utf-8"
)
print(f"Created 7 SVG assets; horizontal logo viewBox: {width} x 214")
