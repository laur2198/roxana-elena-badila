# Capturi — migrarea spațierii pe grila de 8px

Verificarea vizuală pentru COMMIT D. Aici echivalența CSS **nu** e criteriu:
scopul migrării e chiar deplasarea valorilor. Criteriul e „ce s-a mutat și
arată bine", nu „nimic nu s-a mutat".

## Cum au fost făcute

Capturi reale, nu descrieri. Chrome headless (browser de sistem — nicio
dependență nouă) peste `astro preview`:

```
chrome --headless --hide-scrollbars --force-prefers-reduced-motion \
       --window-size=<L>,<Î> --virtual-time-budget=6000 \
       --screenshot=<fișier> http://localhost:4321/roxana-elena-badila<cale>
```

`--force-prefers-reduced-motion` face vizibile elementele `.reveal`, care
altfel rămân la `opacity: 0` până la scroll. Efect secundar util: confirmă
că regula de mișcare redusă din COMMIT A funcționează.

PNG-urile (7.41 MB) au fost convertite în WebP q82 cu `sharp` — dependență
deja existentă în proiect — și tunse de spațiul gol de jos. Rezultat: 3.40 MB,
cu 54% mai puțin.

## Fișiere

8 tipuri de pagină × 2 lățimi × 2 stări = **32 de capturi**.

| Prefix | Ce e |
| --- | --- |
| `inainte-*` | după COMMIT C, înainte de migrarea grilei |
| `dupa-*` | după migrare |
| `*-desktop.webp` | 1280px lățime |
| `*-mobil.webp` | 390px lățime |

Pagini: `acasa`, `despre`, `contact`, `servicii`, `serviciu`, `blog`,
`articol`, `404`.

Capturile `inainte-` includ deja efectele COMMIT A (contrast, focus) și
COMMIT C (scala tipografică), ca diferența să izoleze **doar** spațierea.

## Ce s-a schimbat

120 de declarații migrate. Deplasările vizibile, în ordinea amplitudinii:

| Unde | Vechi → Nou | Efect |
| --- | --- | --- |
| `.hero` padding vertical | 80 → 96px | hero-ul respiră mai mult sus și jos |
| `.sec` padding vertical | 84 → 96px | ritmul principal al paginii, cel mai vizibil |
| `.sec` @860 | 68 → 64px | secțiunile se strâng ușor pe tabletă |
| `.hero` @560 | 42/70 → 48/64px | |
| `padding-top` de pagină internă | 40 → 48px | pe 5 pagini |
| `.article-cta` padding | 36/34 → 32px | |
| `.foot-grid` gap | 40 → 48px | coloanele de footer se distanțează |
| `.btn` padding | 14/28 → 16/24px | butoanele devin mai înalte și mai înguste |
| `.card` padding | 32/30 → 32px | cardurile devin simetrice |
| `.faq summary` padding | 22/26 → 24px | idem |

Cele mai multe dintre cele 120 sunt sub 4px diferență și nu se disting
individual; efectul cumulat e un ritm vertical regulat.

## Ce nu s-a atins

| Valoare | Motiv |
| --- | --- |
| `56px` (5 apariții) | gutiera `.wrap` și cele 3 gap-uri de grilă care o oglindesc, plus `.page-head`. Decizie separată — vezi mai jos |
| `76px`, `88px` | derivate din înălțimea navului (`--layout-nav-h`), nu din grilă. Aliniate la 64/96 ar rupe ancorele de scroll |
| `top: -16px` | puntea de hover a dropdownului — poziționare funcțională, nu spațiere |
| valorile în `em` din `.prose` | `0.2em`, `0.4em`, `1.1em`, `1.4em`, `1.8em`, `2em` — se scalează cu textul; pe grila de px ar rupe ritmul articolelor |

### Rămâne deschis: cele 5 apariții de 56px

Decizia ta a acoperit explicit **gutiera `.wrap`**, care rămâne excepție
documentată. Celelalte 5 apariții de 56px nu au fost decise:

- `.hero-grid`, `.about-grid`, `.contact-grid` — gap-uri de grilă
- `.page-head` — padding-top
- `.sec` @560 — padding vertical

Le-am păstrat pe toate, ca familie unitară: cele 3 gap-uri oglindesc vizual
gutiera, iar despărțirea lor ar fi însemnat o decizie pe care nu mi-ai
delegat-o. Dacă vrei ca cele două paddinguri verticale (care nu au legătură
cu gutiera) să treacă la 48px, e o schimbare de două linii.
