#!/usr/bin/env bash
# Rebuild every image in assets/ from the raw sheets in source/.
# Needs: python3 with pillow, numpy, scipy (pip install -r tools/requirements.txt) and cwebp.
set -euo pipefail
cd "$(dirname "$0")/.."
PY=${PY:-python3}
TMP=$(mktemp -d)
"$PY" tools/cut.py source "$TMP/cut"
"$PY" tools/fix.py "$TMP/cut" "$TMP/fixed"
"$PY" tools/extras.py source/paisley.png "$TMP/fixed" "$TMP/extras"
"$PY" tools/bare.py "$TMP/fixed" "$TMP/bare"
"$PY" tools/uniform.py "$TMP/fixed" "$TMP/extras/tile-blank.png" "$TMP/uniform"
for f in "$TMP"/fixed/*.png "$TMP"/bare/*.png; do
  cwebp -quiet -q 88 -alpha_q 95 -m 6 "$f" -o "public/assets/tiles/$(basename "${f%.png}").webp"
done
mkdir -p public/assets/uniform
for f in "$TMP"/uniform/*.png; do
  cwebp -quiet -q 86 -alpha_q 95 -m 6 "$f" -o "public/assets/uniform/$(basename "${f%.png}").webp"
done
cwebp -quiet -q 62 -m 6 -resize 957 0 "$TMP/extras/paisley-bg.png" -o public/assets/paisley-bg.webp
cwebp -quiet -q 86 -alpha_q 95 -m 6 "$TMP/extras/tile-back.png" -o public/assets/tile-back.webp
cwebp -quiet -q 88 -alpha_q 95 -m 6 "$TMP/extras/tile-blank.png" -o public/assets/tile-blank.webp
rm -rf "$TMP"
echo "assets rebuilt"
"$PY" tools/sizes.py
