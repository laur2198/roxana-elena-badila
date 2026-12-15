import sys
from fontTools.ttLib import TTFont
CPS=[0x218,0x219,0x21A,0x21B,0x102,0x103,0xC2,0xE2,0xCE,0xEE]
D='src/assets/fonts/'
for fam in ['fraunces-{}-normal','fraunces-{}-italic-500','inter-{}-normal']:
    files=[D+fam.format(s)+'.woff2' for s in ('latin','latin-ext')]
    cm={}
    for f in files:
        for cp in TTFont(f).getBestCmap(): cm.setdefault(cp,[]).append('latin-ext' if 'latin-ext' in f else 'latin')
    print(fam.format('*'), ' '.join(f"U+{c:04X}:{'+'.join(cm.get(c,['LIPSĂ']))}" for c in CPS))
