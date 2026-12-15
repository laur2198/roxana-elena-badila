#!/usr/bin/env python3
"""
Generează fonturile self-hosted din src/assets/fonts/.

Sursa e `@fontsource-variable/*` (devDependencies, instalate cu `npm ci`).
Rezultatul se commitează, deci build-ul Astro NU depinde de Python. Scriptul
se rulează din nou doar când se schimbă versiunea fontsource sau greutatea
instanței italice.

    python3 -m venv .venv-fonts
    .venv-fonts/bin/pip install "fonttools[woff]>=4.50" brotli
    .venv-fonts/bin/python scripts/build-fonts.py

Ce produce (6 fișiere, câte unul pe subset, fiecare cu propriul @font-face
și unicode-range în src/styles/fonts.css):

  Fraunces drept   standard (opsz + wght), latin + latin-ext — copiat
  Fraunces italic  INSTANȚĂ la wght 500, opsz păstrat, latin + latin-ext —
                   generată cu fontTools.varLib.instancer din standard-italic
  Inter            wght, latin + latin-ext — copiat

De ce ambele subseturi: ș ț Ș Ț și ă Ă sunt în latin-ext; â î Â Î sunt în
latin. Fără unul dintre ele, o parte din diacritice cad pe fontul de rezervă.

latin-ext REDUS (docs/perf-hero-lcp.md, corecția 1): după copiere/instanțiere,
cele 3 fișiere latin-ext se reduc la EXACT 10 codepoint-uri — Ă ă Ș ș Ț ț și
variantele cu sedilă Ş ş Ţ ţ (texte copiate din Word / tastaturi vechi). Site-ul
nu folosește alte caractere latin-ext. `unicode-range` din src/styles/fonts.css
trebuie să fie identic cu EXT_RANGE de mai jos — scriptul verifică.

Scriptul scrie și src/assets/fonts/coverage.json: codepoint-urile servite efectiv
de fiecare familie (cmap ∩ unicode-range). Îl citește scripts/check-font-coverage.mjs
după build, ca să listeze caracterele din dist/ fără glifă în fonturile web.

Plus semnătura provizorie (Mrs Saint Delafield, latin), verificată pentru
glifele din „Roxana”.

Scriptul se oprește cu eroare dacă un fișier final nu conține diacriticele
românești pe care subsetul lui le declară.
"""
from __future__ import annotations

import shutil
import sys
from pathlib import Path

import json

from fontTools import subset as ftsubset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
NM = ROOT / "node_modules" / "@fontsource-variable"
NM_STATIC = ROOT / "node_modules" / "@fontsource"
OUT = ROOT / "src" / "assets" / "fonts"

ITALIC_WGHT = 500

# Diacriticele românești, pe subsetul care le conține.
RO = {
    "latin": [0x00C2, 0x00E2, 0x00CE, 0x00EE],                          # Â â Î î
    "latin-ext": [0x0218, 0x0219, 0x021A, 0x021B, 0x0102, 0x0103],      # Ș ș Ț ț Ă ă
}
SUBSETS = ("latin", "latin-ext")

# Codepoint-urile păstrate în latin-ext redus: Ă ă Ş ş Ţ ţ Ș ș Ț ț
EXT_KEEP = [0x0102, 0x0103, 0x015E, 0x015F, 0x0162, 0x0163, 0x0218, 0x0219, 0x021A, 0x021B]
# unicode-range-urile din src/styles/fonts.css (sincron cu fișierul — verificat mai jos)
EXT_RANGE = "U+0102-0103, U+015E-015F, U+0162-0163, U+0218-021B"
LATIN_RANGE = ("U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, "
               "U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD")
FONTS_CSS = ROOT / "src" / "styles" / "fonts.css"
COVERAGE = OUT / "coverage.json"

COPY = [
    # (pachet, fișier sursă, fișier țintă, subset)
    *[("fraunces", f"fraunces-{s}-standard-normal.woff2", f"fraunces-{s}-normal.woff2", s) for s in SUBSETS],
    *[("inter", f"inter-{s}-wght-normal.woff2", f"inter-{s}-normal.woff2", s) for s in SUBSETS],
]
# Semnătura provizorie de pe homepage (components/home/Semnatura.astro).
# Doar subsetul latin: textul e „Roxana”. Se înlocuiește cu SVG-ul semnăturii reale.
SIGNATURE = ("mrs-saint-delafield", "mrs-saint-delafield-latin-400-normal.woff2", "signature-latin.woff2", "Roxana")

INSTANCE = [
    ("fraunces", f"fraunces-{s}-standard-italic.woff2", f"fraunces-{s}-italic-{ITALIC_WGHT}.woff2", s)
    for s in SUBSETS
]


def parse_range(r: str) -> set[int]:
    out: set[int] = set()
    for part in r.replace(" ", "").split(","):
        a, _, b = part[2:].partition("-")
        out.update(range(int(a, 16), int(b or a, 16) + 1))
    return out


def reduce_ext(path: Path) -> None:
    """Reduce un fișier latin-ext la EXT_KEEP, păstrând axele, layout-ul și hinting-ul."""
    opts = ftsubset.Options()
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.name_languages = ["*"]
    opts.notdef_outline = True
    opts.flavor = "woff2"
    font = ftsubset.load_font(str(path), opts, dontLoadGlyphNames=True)
    font.recalcTimestamp = False  # determinism, ca la instanța italică
    sub = ftsubset.Subsetter(options=opts)
    sub.populate(unicodes=EXT_KEEP)
    sub.subset(font)
    ftsubset.save_font(font, str(path), opts)


def axes(font: TTFont) -> str:
    if "fvar" not in font:
        return "static"
    return ", ".join(f"{a.axisTag} {a.minValue:g}–{a.maxValue:g}" for a in font["fvar"].axes)


def check(path: Path, subset: str) -> list[str]:
    font = TTFont(path)
    cmap = font.getBestCmap()
    missing = [f"U+{cp:04X}" for cp in RO[subset] if cp not in cmap]
    present = [f"U+{cp:04X}" for cp in RO[subset] if cp in cmap]
    print(f"  {path.name:<36} {path.stat().st_size:>7} B  axe: {axes(font):<22} {' '.join(present)}")
    return missing


def main() -> int:
    if not NM.exists():
        print(f"Lipsește {NM}. Rulează întâi `npm ci`.", file=sys.stderr)
        return 1
    OUT.mkdir(parents=True, exist_ok=True)

    for pkg, src, dst, _ in COPY:
        shutil.copyfile(NM / pkg / "files" / src, OUT / dst)

    for pkg, src, dst, _ in INSTANCE:
        font = TTFont(NM / pkg / "files" / src)
        # wght fixat, opsz lăsat liber (None = axa rămâne variabilă)
        inst = instantiateVariableFont(font, {"wght": ITALIC_WGHT}, inplace=False)
        # Determinism: aceeași dată de modificare ca sursa, altfel fiecare
        # rulare produce un fișier diferit (head.modified = momentul rulării).
        inst["head"].modified = font["head"].modified
        inst.recalcTimestamp = False  # altfel save() rescrie head.modified
        inst.flavor = "woff2"
        inst.save(OUT / dst)

    # latin-ext redus: doar diacriticele românești (+ variantele cu sedilă)
    for _, _, dst, subset_name in COPY + INSTANCE:
        if subset_name == "latin-ext":
            reduce_ext(OUT / dst)

    sig_pkg, sig_src, sig_dst, sig_text = SIGNATURE
    shutil.copyfile(NM_STATIC / sig_pkg / "files" / sig_src, OUT / sig_dst)

    print(f"Fișiere în {OUT.relative_to(ROOT)}:")
    errors = []
    for _, _, dst, subset in COPY + INSTANCE:
        missing = check(OUT / dst, subset)
        if missing:
            errors.append(f"{dst}: lipsesc {' '.join(missing)}")

    # latin-ext redus: cmap EXACT = cele 10 codepoint-uri
    for _, _, dst, subset_name in COPY + INSTANCE:
        if subset_name != "latin-ext":
            continue
        cmap = set(TTFont(OUT / dst).getBestCmap())
        if cmap != set(EXT_KEEP):
            extra = sorted(cmap - set(EXT_KEEP)); lipsa = sorted(set(EXT_KEEP) - cmap)
            errors.append(f"{dst}: cmap ≠ cele 10 codepoint-uri (în plus: {[hex(c) for c in extra]}, lipsă: {[hex(c) for c in lipsa]})")
        else:
            print(f"  {dst:<36} cmap = exact cele {len(EXT_KEEP)} codepoint-uri: {' '.join(chr(c) for c in EXT_KEEP)}")

    # unicode-range din fonts.css trebuie să corespundă glifelor
    css = FONTS_CSS.read_text(encoding="utf-8")
    n_ext = css.count(f"unicode-range: {EXT_RANGE};")
    if n_ext != 3:
        errors.append(f"fonts.css: unicode-range latin-ext redus apare de {n_ext} ori (trebuie 3): „{EXT_RANGE}”")

    # manifestul de acoperire: ce servește efectiv fiecare familie (cmap ∩ unicode-range)
    fams = {
        "Inter normal": ["inter-latin-normal.woff2", "inter-latin-ext-normal.woff2"],
        "Fraunces normal": ["fraunces-latin-normal.woff2", "fraunces-latin-ext-normal.woff2"],
        "Fraunces italic": [f"fraunces-latin-italic-{ITALIC_WGHT}.woff2", f"fraunces-latin-ext-italic-{ITALIC_WGHT}.woff2"],
    }
    rng = {"latin": parse_range(LATIN_RANGE), "latin-ext": parse_range(EXT_RANGE)}
    coverage = {}
    for fam, files in fams.items():
        cps: set[int] = set()
        for f in files:
            sub_name = "latin-ext" if "latin-ext" in f else "latin"
            cps |= set(TTFont(OUT / f).getBestCmap()) & rng[sub_name]
        coverage[fam] = sorted(cps)
    COVERAGE.write_text(json.dumps({
        "_": "Generat de scripts/build-fonts.py. Codepoint-uri servite efectiv (cmap ∩ unicode-range). Citit de scripts/check-font-coverage.mjs.",
        "families": coverage,
    }, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"  coverage.json: " + " · ".join(f"{k} {len(v)}" for k, v in coverage.items()) + " codepoint-uri")

    sig = TTFont(OUT / sig_dst)
    sig_missing = [c for c in sig_text if ord(c) not in sig.getBestCmap()]
    status = 'toate' if not sig_missing else 'LIPSESC ' + ''.join(sig_missing)
    print(f"  {sig_dst:<36} {(OUT / sig_dst).stat().st_size:>7} B  static  glife pentru „{sig_text}”: {status}")
    if sig_missing:
        errors.append(f"{sig_dst}: lipsesc glifele {''.join(sig_missing)}")

    total = sum((OUT / dst).stat().st_size for _, _, dst, _ in COPY + INSTANCE)
    italic = sum((OUT / dst).stat().st_size for _, _, dst, _ in INSTANCE)
    print(f"Total: {total} B · italic {ITALIC_WGHT}: {italic} B")

    if errors:
        print("\nEROARE — diacritice lipsă:\n  " + "\n  ".join(errors), file=sys.stderr)
        return 1
    print("Diacritice românești: toate prezente.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
