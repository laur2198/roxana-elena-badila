#!/usr/bin/env python3
"""
Generează public/favicon.svg: „R” din Fraunces italic (fontul site-ului), ca PATH,
pe fundalul --text, cu litera --bg (culorile citite din src/styles/tokens.css).

Litera e contur, nu text: SVG-ul arată identic în orice browser (nu depinde de
fonturile instalate), iar PNG/ICO generate din el (scripts/build-icons.mjs,
`npm run icons`) sunt identice cu SVG-ul.

Rulează o singură dată (sau după schimbarea designului); rezultatul se versionează.
Necesită: pip install fonttools brotli
    python3 scripts/build-favicon-svg.py && npm run icons
"""
import re
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / 'src/assets/fonts/fraunces-latin-italic-500.woff2'
TOKENS = (ROOT / 'src/styles/tokens.css').read_text()
OUT = ROOT / 'public/favicon.svg'

OPSZ = 72      # mărime optică de afișare: contrast moderat, lizibil și la 16–32 px
SIZE = 64      # viewBox 64×64
GLYPH_H = 40   # înălțimea literei în viewBox
RADIUS = 14


def token(name: str) -> str:
    m = re.search(rf'--{name}:\s*(#[0-9A-Fa-f]{{3,8}})', TOKENS)
    if not m:
        raise SystemExit(f'tokenul --{name} lipsește din tokens.css')
    return m.group(1).upper()


bg, fg = token('text'), token('bg')

font = TTFont(str(FONT))
if 'fvar' in font:
    font = instancer.instantiateVariableFont(font, {'opsz': OPSZ})
gs = font.getGlyphSet()
name = font.getBestCmap()[ord('R')]

bp = BoundsPen(gs)
gs[name].draw(bp)
xmin, ymin, xmax, ymax = bp.bounds
scale = GLYPH_H / (ymax - ymin)
w = (xmax - xmin) * scale
dx = (SIZE - w) / 2 - xmin * scale
dy = (SIZE + GLYPH_H) / 2 + ymin * scale  # centrare verticală (y-ul fontului crește în sus)

pen = SVGPathPen(gs, ntos=lambda v: f'{v:.2f}'.rstrip('0').rstrip('.'))
gs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, dx, dy)))

svg = (
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SIZE} {SIZE}" width="{SIZE}" height="{SIZE}">\n'
    f'  <!-- Generat de scripts/build-favicon-svg.py: „R” Fraunces italic 500, opsz {OPSZ}, ca path. -->\n'
    f'  <rect width="{SIZE}" height="{SIZE}" rx="{RADIUS}" fill="{bg}"/>\n'
    f'  <path fill="{fg}" d="{pen.getCommands()}"/>\n'
    f'</svg>\n'
)
OUT.write_text(svg)
print(f'✓ {OUT.relative_to(ROOT)}: {len(svg)} B · fundal {bg} · literă {fg} · opsz {OPSZ}')
