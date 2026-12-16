#!/bin/sh
# Converts ppt-redesign.pptx to a Google Slides file (name $1, folder $2 optional), fixes the fonts,
# exports it to PDF and rasterises the pages into $OUT (gNN.png). Run from D:/Claude/Everything.
set -e
NAME="$1"; PARENT="$2"
ARGS=""; [ -n "$PARENT" ] && ARGS="--parent $PARENT"
ID=$("$ENOWX_BIN" creds use google-tiyo -- python tools/google/gapi upload dopy-scm/docs/tugas-akhir/ppt-v2/ppt-redesign.pptx --convert slides --name "$NAME" $ARGS | python -c "import sys,json;print(json.load(sys.stdin)['id'])")
echo "slides id: $ID"
"$ENOWX_BIN" creds use google-tiyo -- python dopy-scm/docs/tugas-akhir/ppt-v2/build/gslides_fonts.py "$ID"
mkdir -p "$OUT"
"$ENOWX_BIN" creds use google-tiyo -- python tools/google/gapi get "drive:drive/v3/files/$ID/export" -q mimeType=application/pdf -o "$OUT/gs.pdf" >/dev/null
python -c "
import pymupdf,sys
d=pymupdf.open(sys.argv[1]+'/gs.pdf')
for i,p in enumerate(d,1): p.get_pixmap(dpi=96).save(f'{sys.argv[1]}/g{i:02d}.png')
print(len(d),'pages', sorted(set(f[3].split('+')[-1] for p in d for f in p.get_fonts())))" "$OUT"
