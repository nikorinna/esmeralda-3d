#!/usr/bin/env sh
# Joins the rendered segments (part_<start>.mp4, in frame order) and adds the audio track.
# Usage: sh scripts/join.sh AUDIO.wav OUTPUT.mp4
# Run it in the folder where render.mjs wrote the part_*.mp4 files.
set -e
AUDIO="$1"
OUT="$2"
[ -n "$AUDIO" ] && [ -n "$OUT" ] || { echo "Usage: sh scripts/join.sh AUDIO.wav OUTPUT.mp4"; exit 1; }
ls part_*.mp4 | sort -t_ -k2 -n | sed "s/.*/file '&'/" > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy joined.mp4
ffmpeg -v error -y -i joined.mp4 -i "$AUDIO" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest "$OUT"
rm -f list.txt joined.mp4
echo "Written: $OUT"
