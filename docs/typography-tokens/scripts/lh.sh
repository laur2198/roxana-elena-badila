#!/bin/bash
# Lighthouse 12, preset mobil implicit (simulated throttling), 3 rulări pe URL.
S=/tmp/claude-0/s/874188714435/scratchpad
CHROME=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
for v in "d8867b1:4400" "develop:4401" "branch:4402"; do
  name=${v%%:*}; port=${v##*:}
  for page in "home:/" "articol:/blog/ce-este-terapia-cognitiv-comportamentala/"; do
    pn=${page%%:*}; path=${page#*:}
    for i in 1 2 3; do
      CHROME_PATH=$CHROME $S/lh/node_modules/.bin/lighthouse "http://localhost:$port/roxana-elena-badila$path" \
        --only-categories=performance --output=json --output-path="$S/lh/$name-$pn-$i.json" \
        --chrome-flags="--headless=new --no-sandbox" --quiet || echo "FAIL $name $pn $i"
    done
  done
done
