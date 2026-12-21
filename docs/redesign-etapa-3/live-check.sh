#!/usr/bin/env bash
# Verificarea preview-ului LIVE după un push pe design/redesign-port (etapa 3).
#   docs/redesign-etapa-3/live-check.sh <sha> [pagini…]
# 1. așteaptă check-run-ul „Cloudflare Pages” al commit-ului (status completed, conclusion success);
# 2. pe https://design-redesign-port.roxana-elena-badila.pages.dev: status HTTP, X-Robots-Tag: noindex,
#    meta robots noindex, canonical pe *.pages.dev (nu pe domeniu), plus o pagină inexistentă (404 + noindex).
# Ieșire 1 la orice abatere: atunci branch-ul se șterge de pe remote (regula din etapa 3).
set -u
SHA="$1"; shift
U=https://design-redesign-port.roxana-elena-badila.pages.dev
PAGES=("$@"); [ ${#PAGES[@]} -eq 0 ] && PAGES=(/ /despre/ /servicii/ /contact/)
for i in $(seq 1 40); do
  s=$(gh api "repos/laur2198/roxana-elena-badila/commits/$SHA/check-runs" --jq '.check_runs[] | select(.name=="Cloudflare Pages") | "\(.status) \(.conclusion)"' 2>/dev/null)
  case "$s" in "completed success") break;; completed*) echo "✗ deploy Cloudflare: $s"; exit 1;; esac
  sleep 15
done
[ "$s" = "completed success" ] || { echo "✗ deploy Cloudflare neterminat: $s"; exit 1; }
echo "✓ deploy Cloudflare: $SHA (aștept 75 s propagarea alias-ului de branch)"; sleep 75
fail=0
for p in "${PAGES[@]}" /pagina-care-nu-exista-$RANDOM/; do
  h=$(curl -sI -m 30 "$U$p"); code=$(echo "$h" | awk '/^HTTP\/2/{print $2}'); xr=$(echo "$h" | grep -ic '^x-robots-tag: noindex')
  b=$(curl -s -m 30 "$U$p"); mr=$(echo "$b" | grep -c '<meta name="robots" content="noindex, nofollow"')
  can=$(echo "$b" | grep -o '<link rel="canonical" href="[^"]*"' | sed 's/.*href="//;s/"$//')
  exp=200; case "$p" in /pagina-care-nu-exista*) exp=404;; esac
  ok=1; [ "$code" = "$exp" ] || ok=0; [ "$xr" -ge 1 ] || ok=0; [ "$mr" -ge 1 ] || ok=0
  case "$can" in ""|https://*.pages.dev/*) ;; *) ok=0;; esac
  printf '%s %-40s %s X-Robots-Tag:%s meta:%s canonical:%s\n' "$([ $ok = 1 ] && echo ✓ || echo ✗)" "$p" "$code" "$xr" "$mr" "${can:-—}"
  [ $ok = 1 ] || fail=1
done
exit $fail
