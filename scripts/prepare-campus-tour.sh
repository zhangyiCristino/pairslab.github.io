#!/bin/sh
# Keep the downloadable archive as the single source for the online tour.
set -eu
cd "$(dirname "$0")/.."
tour=hkust-gz-lab-hd
output="static/media/$tour.html"
temp=$(mktemp "$output.XXXXXX")
trap 'rm -f "$temp"' EXIT
unzip -p "static/media/$tour.zip" "$tour.html" > "$temp"
test -s "$temp"
chmod 644 "$temp"
mv "$temp" "$output"
