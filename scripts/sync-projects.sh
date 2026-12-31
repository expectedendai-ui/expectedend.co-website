#!/bin/bash
# Copies Mr. Popular and Song Decoder from their own repos (next to this one) into public/. Edit them there, then run this.
set -euo pipefail
cd "$(dirname "$0")/.."
# The test hill's page and the map-baking scripts stay home; the games need the rest of test-hill/.
rsync -a --delete --exclude '.*' --exclude '*.md' --exclude 'source/' --exclude '/test-hill/index.html' --exclude '/showroom/' --exclude '*.py' ../mrpopular/ public/mrpopular/
# Browsers kept the first version's shared/ files for hours, which broke the new games. A new folder name gets past that.
mv public/mrpopular/shared public/mrpopular/shared-2
grep -rlE 'shared/' public/mrpopular --include='*.html' --include='*.js' --include='*.css' | xargs perl -pi -e 's#\bshared/#shared-2/#g'
rsync -a --delete --exclude '.*' --exclude 'room-original.png' --exclude 'room.py' --exclude '*.test.mjs' ../extra-pages/song-decoder/ public/song-decoder/
