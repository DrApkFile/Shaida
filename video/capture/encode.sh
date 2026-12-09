#!/usr/bin/env bash
# Encodes the screencast frames from capture-live.mjs into constant-30-fps MP4 clips in video/assets/live/, each
# frame held until the next one arrived (Chromium sends a frame only when the page changes), and copies the click
# marks (positions in CSS px, times in s from the start of the recording) next to each clip.
# Usage: video/capture/encode.sh <frames-dir>
set -euo pipefail
FRAMES="$1"
OUT="$(cd "$(dirname "$0")/.." && pwd)/assets/live"
mkdir -p "$OUT"
for shot in s5-prove s6-verify s8-bot; do
  node -e '
    const fs = require("fs"); const d = JSON.parse(fs.readFileSync(process.argv[1] + "/frames.json", "utf8"));
    const f = d.frames; const lines = [];
    for (let i = 0; i < f.length; i++) {
      const start = i === 0 ? 0 : f[i].t; const end = i + 1 < f.length ? f[i + 1].t : d.seconds * 1000;
      lines.push(`file ${process.argv[1]}/${f[i].file}`, `duration ${Math.max(0.001, (end - start) / 1000).toFixed(3)}`);
    }
    lines.push(`file ${process.argv[1]}/${f[f.length - 1].file}`);
    fs.writeFileSync(process.argv[1] + "/concat.txt", lines.join("\n") + "\n");
    fs.writeFileSync(process.argv[2], JSON.stringify({ seconds: d.seconds, marks: d.marks }, null, 1));
  ' "$FRAMES/$shot" "$OUT/$shot.marks.json"
  ffmpeg -loglevel error -y -f concat -safe 0 -i "$FRAMES/$shot/concat.txt" -vf "fps=30,format=yuv420p" -c:v libx264 -preset slow -crf 14 -movflags +faststart "$OUT/$shot.mp4"
  echo "$shot: $(ffprobe -v error -show_entries stream=width,height:format=duration -of csv=p=0 "$OUT/$shot.mp4" | tr '\n' ' ')"
done
