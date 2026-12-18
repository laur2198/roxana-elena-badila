#!/usr/bin/env python3
"""
Fonturile SISTEMULUI NOU (redesign, src/styles/site/), self-hosted. Decizia de font din
18.12.2026: Instrument Sans (corp), Fraunces (titluri), Caveat (doar semnătura „Roxana”).

Separat de scripts/build-fonts.py, care generează fonturile paginilor existente: acela
nu se rulează din nou, ca fonturile paginilor vechi să rămână byte cu byte la fel.

Sursa: pachetele @fontsource (devDependencies, versiuni fixe; licență OFL-1.1).
Rezultatul se commitează în src/assets/fonts/site/, deci build-ul Astro NU depinde de Python.

    python3 -m venv .venv-fonts
    .venv-fonts/bin/pip install "fonttools[woff]>=4.50" brotli
    .venv-fonts/bin/python scripts/build-fonts-site.py

Ce produce:

  Instrument Sans   variabil wght 400–700, latin + latin-ext REDUS — copiat
                    (@fontsource-variable/instrument-sans, fișierele „wght”: fără axa wdth)
  Caveat 600        subset DOAR la glifele din „Roxana” (semnătura), static
  Fraunces          NU se generează aici: se refolosesc fișierele existente din
                    src/assets/fonts/ (opsz + wght, italic 500), aceleași ca pe paginile vechi.

latin-ext REDUS, ca în build-fonts.py: Ă ă Ș ș Ț ț + variantele cu sedilă Ş ş Ţ ţ, câte există
în font (Instrument Sans nu are Ţ ţ; sedilele sunt oricum respinse de gardă în dist/).

Verificări (scriptul se oprește cu eroare):
  - Ș ș Ț ț (U+0218–U+021B) există și sunt construite cu VIRGULĂ dedesubt (componenta
    U+0326, „commaaccentcomb”), nu cu sedilă (U+0327);
  - Ă ă Â â Î î există; cmap-ul latin-ext redus = exact codepoint-urile păstrate;
  - unicode-range din src/styles/site/fonts.css corespunde fișierelor;
  - Caveat conține toate glifele din „Roxana”.
Scrie src/assets/fonts/site/coverage.json (cmap ∩ unicode-range, pe familie).
"""
from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

from fontTools import subset as ftsubset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
NMV = ROOT / "node_modules" / "@fontsource-variable"
NMS = ROOT / "node_modules" / "@fontsource"
OUT = ROOT / "src" / "assets" / "fonts" / "site"
OLD = ROOT / "src" / "assets" / "fonts"
SITE_CSS = ROOT / "src" / "styles" / "site" / "fonts.css"
COVERAGE = OUT / "coverage.json"

COMMA = {0x0218: "Ș", 0x0219: "ș", 0x021A: "Ț", 0x021B: "ț"}
RO_LATIN = [0x00C2, 0x00E2, 0x00CE, 0x00EE]   # Â â Î î
RO_EXT = [0x0102, 0x0103, *COMMA]             # Ă ă Ș ș Ț ț
CEDILLA = [0x015E, 0x015F, 0x0162, 0x0163]    # Ş ş Ţ ţ (păstrate dacă există)
EXT_RANGE = "U+0102-0103, U+015E-015F, U+0162-0163, U+0218-021B"
LATIN_RANGE = ("U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, "
               "U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD")

INSTRUMENT = [
    ("instrument-sans", f"instrument-sans-{s}-wght-normal.woff2", f"instrument-sans-{s}-normal.woff2", s)
    for s in ("latin", "latin-ext")
]
CAVEAT = ("caveat", "caveat-latin-600-normal.woff2", "caveat-600-roxana.woff2", "Roxana")
FRAUNCES = {  # refolosite, nu copiate
    "Fraunces normal": ["fraunces-latin-normal.woff2", "fraunces-latin-ext-normal.woff2"],
    "Fraunces italic": ["fraunces-latin-italic-500.woff2", "fraunces-latin-ext-italic-500.woff2"],
}


def parse_range(r: str) -> set[int]:
    out: set[int] = set()
    for part in r.replace(" ", "").split(","):
        a, _, b = part[2:].partition("-")
        out.update(range(int(a, 16), int(b or a, 16) + 1))
    return out


def subset_to(path: Path, *, unicodes: list[int] | None = None, text: str | None = None) -> None:
    opts = ftsubset.Options()
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.name_languages = ["*"]
    opts.notdef_outline = True
    opts.flavor = "woff2"
    font = ftsubset.load_font(str(path), opts)
    font.recalcTimestamp = False  # determinism
    sub = ftsubset.Subsetter(options=opts)
    sub.populate(unicodes=unicodes or [], text=text or "")
    sub.subset(font)
    ftsubset.save_font(font, str(path), opts)


def comma_check(path: Path) -> list[str]:
    """Ș ș Ț ț trebuie să existe și să folosească virgula dedesubt (U+0326), nu sedila."""
    font = TTFont(path)
    cmap = font.getBestCmap()
    comma_glyph = cmap.get(0x0326)
    errors = []
    for cp, ch in COMMA.items():
        g = cmap.get(cp)
        if not g:
            errors.append(f"{path.name}: lipsește {ch} U+{cp:04X}")
            continue
        comps = [c.glyphName for c in font["glyf"][g].components] if font["glyf"][g].isComposite() else []
        names = {comps_name.lower() for comps_name in comps}
        if comps and not ({"uni0326", "commaaccentcomb", "commaaccent"} & names or (comma_glyph and comma_glyph in comps)):
            errors.append(f"{path.name}: {ch} U+{cp:04X} = {comps}: nu conține virgula de dedesubt (U+0326)")
        if {"cedilla", "uni0327", "cedillacomb"} & names:
            errors.append(f"{path.name}: {ch} U+{cp:04X} e construit cu SEDILĂ: {comps}")
        print(f"    {ch} U+{cp:04X}  glifă {g:<10} componente {comps or '(contur propriu)'}")
    return errors


def main() -> int:
    if not (NMV / "instrument-sans").exists() or not (NMS / "caveat").exists():
        print("Lipsesc @fontsource-variable/instrument-sans sau @fontsource/caveat. Rulează `npm ci`.", file=sys.stderr)
        return 1
    OUT.mkdir(parents=True, exist_ok=True)
    errors: list[str] = []

    # ── Instrument Sans: copiat, latin-ext redus (verificarea virgulei se face pe SURSĂ, cu nume de glife)
    print("Instrument Sans — sursa (@fontsource-variable/instrument-sans):")
    errors += comma_check(NMV / "instrument-sans" / "files" / "instrument-sans-latin-ext-wght-normal.woff2")
    for pkg, src, dst, sub in INSTRUMENT:
        shutil.copyfile(NMV / pkg / "files" / src, OUT / dst)
        if sub == "latin-ext":
            keep_src = set(TTFont(OUT / dst).getBestCmap())
            keep = [cp for cp in RO_EXT + CEDILLA if cp in keep_src]
            subset_to(OUT / dst, unicodes=keep)
            cmap = set(TTFont(OUT / dst).getBestCmap())
            if cmap != set(keep):
                errors.append(f"{dst}: cmap ≠ codepoint-urile păstrate ({sorted(hex(c) for c in cmap ^ set(keep))})")
            missing = [f"U+{cp:04X}" for cp in RO_EXT if cp not in cmap]
            if missing:
                errors.append(f"{dst}: lipsesc {' '.join(missing)}")
            print(f"  {dst:<38} {(OUT / dst).stat().st_size:>6} B  cmap: {' '.join(chr(c) for c in sorted(cmap))}")
        else:
            cmap = set(TTFont(OUT / dst).getBestCmap())
            missing = [f"U+{cp:04X}" for cp in RO_LATIN if cp not in cmap]
            if missing:
                errors.append(f"{dst}: lipsesc {' '.join(missing)}")
            axes = ", ".join(f"{a.axisTag} {a.minValue:g}–{a.maxValue:g}" for a in TTFont(OUT / dst)["fvar"].axes)
            print(f"  {dst:<38} {(OUT / dst).stat().st_size:>6} B  axe: {axes}  Â â Î î: {'da' if not missing else 'NU'}")

    # ── Caveat: doar „Roxana”
    pkg, src, dst, text = CAVEAT
    print("Caveat 600 — sursa (@fontsource/caveat), latin-ext, pentru verificarea virgulei:")
    errors += comma_check(NMS / pkg / "files" / "caveat-latin-ext-600-normal.woff2")
    shutil.copyfile(NMS / pkg / "files" / src, OUT / dst)
    subset_to(OUT / dst, text=text)
    cav = TTFont(OUT / dst).getBestCmap()
    lipsa = [c for c in text if ord(c) not in cav]
    if lipsa:
        errors.append(f"{dst}: lipsesc glifele {''.join(lipsa)}")
    print(f"  {dst:<38} {(OUT / dst).stat().st_size:>6} B  static, glife: {''.join(sorted(set(chr(c) for c in cav if c > 32)))}"
          f" (pentru „{text}”: {'toate' if not lipsa else 'LIPSESC ' + ''.join(lipsa)})")

    # ── Fraunces: refolosit; doar verificarea virgulei pe fișierul existent (componentele n-au nume aici)
    print("Fraunces — fișierele existente din src/assets/fonts/ (refolosite):")
    fr = TTFont(OLD / "fraunces-latin-ext-normal.woff2").getBestCmap()
    lipsa_fr = [f"U+{cp:04X}" for cp in RO_EXT if cp not in fr]
    if lipsa_fr:
        errors.append(f"fraunces-latin-ext-normal.woff2: lipsesc {' '.join(lipsa_fr)}")
    print(f"  fraunces-latin-ext-normal.woff2        Ș ș Ț ț Ă ă: {'da' if not lipsa_fr else 'NU'}")

    # ── unicode-range din src/styles/site/fonts.css
    css = SITE_CSS.read_text(encoding="utf-8")
    for needle, n in ((f"unicode-range: {EXT_RANGE};", 3), (f"unicode-range: {LATIN_RANGE};", 3)):
        got = css.count(needle)
        if got != n:
            errors.append(f"src/styles/site/fonts.css: „{needle[:40]}…” apare de {got} ori (trebuie {n})")

    # ── coverage.json (citit de check-font-coverage când paginile trec pe sistemul nou)
    rng = {"latin": parse_range(LATIN_RANGE), "latin-ext": parse_range(EXT_RANGE)}
    fams = {"Instrument Sans normal": [OUT / d for _, _, d, _ in INSTRUMENT]}
    fams.update({k: [OLD / f for f in v] for k, v in FRAUNCES.items()})
    coverage = {}
    for fam, files in fams.items():
        cps: set[int] = set()
        for f in files:
            cps |= set(TTFont(f).getBestCmap()) & rng["latin-ext" if "latin-ext" in f.name else "latin"]
        coverage[fam] = sorted(cps)
    COVERAGE.write_text(json.dumps({
        "_": "Generat de scripts/build-fonts-site.py. Sistemul nou (src/styles/site/). Codepoint-uri servite (cmap ∩ unicode-range).",
        "families": coverage,
    }, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("  coverage.json: " + " · ".join(f"{k} {len(v)}" for k, v in coverage.items()) + " codepoint-uri")

    total = sum((OUT / d).stat().st_size for _, _, d, _ in INSTRUMENT) + (OUT / CAVEAT[2]).stat().st_size
    print(f"Total fișiere noi: {total} B")
    if errors:
        print("\nEROARE:\n  " + "\n  ".join(errors), file=sys.stderr)
        return 1
    print("Diacritice românești: prezente, Ș ș Ț ț cu virgulă dedesubt.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
