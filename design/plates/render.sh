#!/usr/bin/env bash
# Renders every plate HTML in this folder to src/imports/plates/<name>.webp (1600x1000).
# Usage: bash design/plates/render.sh [name ...]
set -e
cd "$(dirname "$0")"
WD="$(pwd -W 2>/dev/null || pwd)"
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
OUT=../../src/imports/plates
PROFILE="${TMPDIR:-/tmp}/plate-chrome-profile"
names=("$@"); [ ${#names[@]} -eq 0 ] && names=($(ls *.html | sed 's/\.html$//'))
for n in "${names[@]}"; do
  timeout 60 "$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --user-data-dir="$PROFILE-$n-$RANDOM" --force-device-scale-factor=1 --run-all-compositor-stages-before-draw --timeout=6000 \
    --window-size=1600,1000 --screenshot="$WD/_$n.png" "file:///$WD/$n.html" 2>/dev/null
  python -I -c "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=86,method=6)" "_$n.png" "$OUT/$n.webp"
  rm "_$n.png"; echo "rendered $n"
done
