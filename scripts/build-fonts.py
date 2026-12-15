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

Plus semnătura provizorie (Mrs Saint Delafield, latin), verificată pentru
glifele din „Roxana”.

Scriptul se oprește cu eroare dacă un fișier final nu conține diacriticele
românești pe care subsetul lui le declară.
"""
from __future__ import annotations

import shutil
import sys
from pathlib import Path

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

    sig_pkg, sig_src, sig_dst, sig_text = SIGNATURE
    shutil.copyfile(NM_STATIC / sig_pkg / "files" / sig_src, OUT / sig_dst)

    print(f"Fișiere în {OUT.relative_to(ROOT)}:")
    errors = []
    for _, _, dst, subset in COPY + INSTANCE:
        missing = check(OUT / dst, subset)
        if missing:
            errors.append(f"{dst}: lipsesc {' '.join(missing)}")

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
