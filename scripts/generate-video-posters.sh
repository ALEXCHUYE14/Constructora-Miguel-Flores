#!/usr/bin/env bash
# Requires ffmpeg installed and available in PATH
# Usage: bash scripts/generate-video-posters.sh img/ "WhatsApp Video 2026-02-16 at 2.34.44 PM.mp4"

IMGDIR=${1:-img}
VIDEOS=("WhatsApp Video 2026-02-16 at 2.34.44 PM.mp4" "WhatsApp Video 2026-02-16 at 2.34.49 PM.mp4")

for v in "${VIDEOS[@]}"; do
  infile="$IMGDIR/$v"
  name=$(basename "$v" | sed 's/\.[^.]*$//')
  out="$IMGDIR/${name}-poster.jpg"
  if [ -f "$infile" ]; then
    ffmpeg -y -i "$infile" -ss 00:00:01.000 -vframes 1 -vf "scale=1200:-1" "$out"
    echo "Generated poster: $out"
  else
    echo "Video not found: $infile"
  fi
done
