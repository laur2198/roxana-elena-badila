#!/usr/bin/env python3
"""
Verificarea D36 („conținutul = exact v3”): fiecare șir de text din sursele v3 ale unei pagini apare VERBATIM în textul
vizibil al paginii generate. Sursele v3 se CITESC ca text (șirurile dintre ghilimele), nu se execută.

  python3 -I docs/redesign-etapa-3/v3-text-check.py <dist> <v3-src-content> <pagina=fișier[:început-obiect]> …

Exemplu: /servicii/consiliere-parinti/=services-familie.ts:export const consiliereParinti
Șirurile ignorate: căi (/…), ID-uri (fără spații), `kind`, comentarii; meta title/description (verificate de page-compare).
Excepțiile deliberate (D37 etc.) se dau cu --except="text".
"""
import html as H, re, sys

dist, src = sys.argv[1], sys.argv[2]
excepts = [a.split('=', 1)[1] for a in sys.argv[3:] if a.startswith('--except=')]
CARDS = '--cards' in sys.argv  # pagina /servicii/: textele cardurilor fac parte din pagină
ONLY = next((a.split('=', 1)[1].split(',') for a in sys.argv if a.startswith('--only=')), None)
specs = [a for a in sys.argv[3:] if not a.startswith('--')]

def block(text, start):
    if not start:
        return text
    i = text.index(start)
    if start.startswith('slug:'):
        # Obiect dintr-un array: acolada care îl deschide e ÎNAINTEA lui `slug:`.
        d = 0
        for j in range(i, -1, -1):
            d += text[j] == '}'; d -= text[j] == '{'
            if d < 0: break
    else:
        j = text.index('{', i)
    d = 0
    for k in range(j, len(text)):
        d += text[k] == '{'; d -= text[k] == '}'
        if d == 0: return text[j:k + 1]

def strings(code):
    code = re.sub(r'^\s*//.*$', '', code, flags=re.M)
    code = re.sub(r'/\*[\s\S]*?\*/', '', code)
    code = re.sub(r"(?:title|description):\s*\n?\s*'[^']*',?\s*(?=\n\s*\})", '', code) if 'meta:' in code else code
    code = re.sub(r"meta:\s*\{[\s\S]*?\},", '', code)
    out = []
    for m in re.finditer(r"(\w+)?:?\s*'((?:[^'\\]|\\.)*)'", code):
        key, s = m.group(1), m.group(2).replace("\\'", "'").replace('\\u00a0', '\u00a0')
        if ONLY is not None and key not in ONLY: continue
        if key in ('cardText', 'shortName') and not CARDS: continue
        if key in ('kind', 'slug', 'id', 'to', 'src', 'href') or ' ' not in s.strip() and len(s) < 12 and key not in ('label', 'title', 'number', 'term', 'value'):
            if key not in ('label', 'title', 'value', 'term', 'number', 'shortName', 'eyebrow'): continue
        if s.startswith('/') or s.startswith('http') or not s.strip(): continue
        out.append(s)
    return out

def visible(path):
    t = open(path, encoding='utf8').read()
    t = re.sub(r'<(script|style|template)[\s\S]*?</\1>', ' ', t)
    t = re.sub(r'<!--[\s\S]*?-->', ' ', t)
    # Atributele citite de cititoarele de ecran fac parte din conținut.
    attrs = ' '.join(re.findall(r'\s(?:alt|aria-label|title)="([^"]*)"', t))
    t = re.sub(r'<[^>]+>', ' ', t) + ' ' + attrs
    t = H.unescape(t).replace('\u00a0', ' ')
    return re.sub(r'\s+', ' ', t)

fail = 0
for spec in specs:
    page, rest = spec.split('=', 1)
    fname, _, start = rest.partition(':')
    code = block(open(f'{src}/{fname}', encoding='utf8').read(), start)
    # Întrebările FAQ referite (faqItems.cheie) se verifică din faq.ts.
    faq = open(f'{src}/faq.ts', encoding='utf8').read()
    for key in ([] if ONLY else sorted(set(re.findall(r'faqItems\.(\w+)', code)))):
        code += block(faq, f'  {key}: {{')
    text = visible(f"{dist}{page}index.html" if page.endswith('/') else f'{dist}{page}')
    missing = []
    for s in strings(code):
        n = re.sub(r'\s+', ' ', s.replace('\u00a0', ' ')).strip()
        if n and n not in text and n not in excepts: missing.append(n)
    print(f"{'✓' if not missing else '✗'} {page}: {len(strings(code)) - len(missing)}/{len(strings(code))} șiruri v3 prezente verbatim")
    for m_ in missing: print(f'    lipsește: „{m_[:150]}”')
    fail += bool(missing)
sys.exit(1 if fail else 0)
