#!/usr/bin/env bash
#
# Download the self-hosted web fonts.
#
# The site uses three variable fonts, each in the `latin` subset only:
#
#   Fraunces        — the display face (headlines, big numerals)
#   Inter Tight     — the body face
#   JetBrains Mono  — labels, metadata, the diagram text
#
# They are self-hosted rather than pulled from a CDN so there is no
# third-party request at runtime, no layout shift from a late font swap and
# no dependency on someone else's uptime.
#
# Two things about the Google Fonts CSS2 API are easy to get wrong:
#
#   1. The commas in an axis range have to be URL-encoded as %2C. Left
#      as raw commas the API answers 400 "Invalid selector".
#   2. Without a browser User-Agent the API answers with a *static*
#      400-weight file instead of the variable one, so the font silently
#      loses every weight above 400.
#
# Usage:
#   scripts/fetch_fonts.sh
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="$ROOT/public/fonts"
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"

mkdir -p "$OUT"

# fetch <outfile> <family-query>
fetch() {
  local out="$1" query="$2"
  local enc url

  enc="$(printf '%s' "$query" | sed 's/,/%2C/g')"

  local css
  css="$(curl -fsSL -H "User-Agent: $UA" \
    "https://fonts.googleapis.com/css2?family=${enc}&display=swap")"

  # The `latin` subset is the last @font-face block in the response.
  url="$(printf '%s' "$css" | tr '\n' ' ' \
    | grep -o '/\* latin \*/[^}]*' \
    | grep -o 'https://fonts.gstatic.com/[^)]*\.woff2' \
    | tail -1)"

  if [ -z "$url" ]; then
    echo "error: no latin woff2 found for $query" >&2
    return 1
  fi

  curl -fsSL -o "$OUT/$out" "$url"

  # A woff2 file starts with the magic bytes 'wOF2'.
  if [ "$(head -c 4 "$OUT/$out")" != "wOF2" ]; then
    echo "error: $out is not a woff2 file" >&2
    return 1
  fi

  printf '  %-28s %6s KB\n' "$out" "$(( $(wc -c < "$OUT/$out") / 1024 ))"
}

echo "Fetching fonts into public/fonts/"

fetch fraunces-latin.woff2 "Fraunces:opsz,wght@9..144,100..900"
fetch inter-tight-latin.woff2 "Inter+Tight:wght@100..900"
fetch jetbrains-mono-latin.woff2 "JetBrains+Mono:wght@100..800"

echo "Done."
