#!/usr/bin/env bash
# Mixes the music bed under a render: the track looped to the video's length with a 4 s crossfade, at volume 0.12
# (about -18 dB), a 2 s fade-in and a 3 s fade-out. The video stream is copied untouched.
# Usage: video/capture/mix-music.sh <in.mp4> <music.mp3> <out.mp4>
set -euo pipefail
IN="$1"; MUSIC="$2"; OUT="$3"
LEN=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
FADE_AT=$(awk -v l="$LEN" 'BEGIN { printf "%.3f", l - 3 }')
ffmpeg -loglevel error -y -i "$IN" -i "$MUSIC" -i "$MUSIC" -filter_complex \
  "[1:a][2:a]acrossfade=d=4:c1=tri:c2=tri,atrim=0:${LEN},asetpts=N/SR/TB,aformat=sample_rates=48000:channel_layouts=stereo,volume=0.12,afade=t=in:st=0:d=2,afade=t=out:st=${FADE_AT}:d=3[m];[0:a]aformat=sample_rates=48000:channel_layouts=stereo[c];[c][m]amix=inputs=2:duration=first:normalize=0[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart "$OUT"
