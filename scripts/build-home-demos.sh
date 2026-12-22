#!/bin/sh
# Build full-screen backgrounds and compact Research previews from source recordings.
set -eu
cd "$(dirname "$0")/.."
ffmpeg=${FFMPEG:-ffmpeg}
src=static/media/research/demos
masters=working-assets/research-masters
out=static/media/home
stills=static/images/hero
mkdir -p "$out" "$stills"

preview() {
  source=$1
  name=${source%.*}
  input="$src/$source"
  if [ -f "$masters/$source" ]; then input="$masters/$source"; fi
  start=$2
  duration=$3
  poster=$4
  filter=$5
  if [ "$filter" = copy ]; then
    # Whole recording, already web-ready. Strip audio without another encode.
    set -- -map 0:v:0 -c:v copy
  else
    set -- -filter_complex "$filter,setsar=1[v]" -map '[v]' -c:v libx264 -pix_fmt yuv420p
    if [ "$suffix" = "-background" ]; then
      # Keep the capped bitrate reproducible across repeated background exports.
      set -- "$@" -threads:v 1 -crf 20 -preset slow -maxrate 4200k -bufsize 7200k
    else
      set -- "$@" -crf 21 -preset medium
    fi
  fi
  "$ffmpeg" -v error -y -ss "$start" -i "$input" -t "$duration" \
    "$@" -an -movflags +faststart "$out/$name$suffix.mp4"
  "$ffmpeg" -v error -y -ss "$poster" -i "$out/$name$suffix.mp4" -frames:v 1 -q:v 2 "$stills/$name$suffix.jpg"
}

# Keep a single view at its native size. The page handles responsive framing.
suffix=-background
preview guide-navigation.mp4 2.8 10 2.8 '[0:v]crop=1456:1080:464:0'
preview palm-progress.mp4 0 13 3.7 copy
preview thermohands-pose.mp4 0 9 6.8 '[0:v]fps=30,crop=960:530:46:80'
preview scene-real-to-sim.mp4 0 10 4.3 '[0:v]crop=1280:658:2560:60'
if [ "${1:-}" = "--backgrounds-only" ]; then exit 0; fi

suffix=
# Perception and navigation. Compare synchronized panels at their native speed.
preview guide-navigation.mp4 1 9 1.5 '[0:v]scale=854:480'
preview radarocc-snow.mp4 0 8 4 \
  '[0:v]fps=15,split[a][b];[a]crop=488:408:138:8,scale=640:536[left];[b]crop=740:436:748:0,scale=640:-2,pad=640:536:0:(oh-ih)/2:white[right];[left][right]hstack'
preview hidden-gems-scene-flow.mp4 0 8.8 3.6 \
  '[0:v]split[a][b];[a]crop=388:216:4:46[left];[b]crop=388:216:404:46[right];[left][right]hstack'
preview hidden-gems-motion-seg.mp4 0 8 3.5 \
  '[0:v]split[a][b];[a]crop=320:234:48:38[left];[b]crop=320:234:434:38[right];[left][right]hstack'
preview hidden-gems-ego-motion.mp4 2 10 7 '[0:v]null'
preview firenav.mp4 2 10 2 '[0:v]crop=836:320:0:68'

# Manipulation. Retain the final release in each task.
preview palm-progress.mp4 0 13 3.7 '[0:v]crop=736:414:110:96'
preview agentic-lego-assembly.mp4 0 5.8 3.6 '[0:v]crop=720:404:0:254'
preview single-arm-block-stacking.mp4 4 13.6 8 '[0:v]crop=864:486:290:36'

# Motion and interaction. Use one synchronized comparison from each recording.
preview wrist-semg-collection.mp4 4 10 5.8 \
  '[0:v]split[a][b];[a]crop=496:272:0:128[left];[b]crop=544:272:640:72[right];[left][right]hstack'
preview m4human-capture.mp4 0 10 2.5 \
  '[0:v]split[a][b];[a]crop=462:346:76:130[left];[b]crop=462:346:1276:130[right];[left][right]hstack'
preview thermohands-conditions.mp4 0 10 6 '[0:v]crop=952:358:964:96'
preview thermohands-pose.mp4 0 9 6.8 \
  '[0:v]fps=30,split[a][b];[a]crop=960:530:46:80[left];[b]crop=960:530:1152:140[right];[left][right]hstack,scale=1280:-2'

# Simulation and learning. Keep the original 2 Hz observations in the radar demo.
preview seeking-physics.m4v 0 10 2 '[0:v]split[a][b];[a]crop=224:192:700:466[left];[b]crop=224:192:1000:466[right];[left][right]hstack'
preview radargen.mp4 2 8 2 \
  '[0:v]split=3[a][b][c];[a]crop=512:286:80:66,scale=640:358[top];[b]crop=512:286:80:384,scale=640:358,pad=640:362:0:4:white[bottom];[top][bottom]vstack[left];[c]crop=1010:954:1086:118,scale=640:-2,pad=640:720:0:(oh-ih)/2:white[right];[left][right]hstack'
# TacFoundry switches from a grasp comparison to a gallery of digital cousins.
preview tactile-real-to-sim.mp4 0 16.46 11.67 '[0:v]scale=960:-2:flags=lanczos'
preview scene-real-to-sim.mp4 0 12 3 \
  '[0:v]split[a][b];[a]crop=1088:650:96:64[left];[b]crop=1088:650:2656:64[right];[left][right]hstack,scale=1280:-2'
