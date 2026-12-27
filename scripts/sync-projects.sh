#!/bin/bash
# Copies Mr. Popular and Song Decoder from their own repos (next to this one) into public/. Edit them there, then run this.
set -euo pipefail
cd "$(dirname "$0")/.."
rsync -a --delete --exclude '.*' --exclude '*.md' ../mrpopular/ public/mrpopular/
rsync -a --delete --exclude '.*' --exclude 'room-original.png' --exclude 'room.py' --exclude '*.test.mjs' ../extra-pages/song-decoder/ public/song-decoder/
