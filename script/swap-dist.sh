#!/usr/bin/env bash
# Puts a finished build (dist-next/) live. The hashed CSS and JS of the last few
# builds are copied in too, so a page that is still open, cached or crawled keeps
# its styles. A failed build never gets here, so the live site stays untouched.
set -euo pipefail

KEEP=5
DIRS="public/assets public/blog/assets"

test -f dist-next/index.cjs

save() { # save <build folder> <name>: keep a copy of that build's own assets
  for d in $DIRS; do
    [ -d "$1/$d" ] || continue
    mkdir -p ".old-assets/$2/$d"
    cp -r "$1/$d/." ".old-assets/$2/$d/"
  done
}

# First run: there is no history yet, so start it from the build that is live.
[ -d .old-assets ] || { [ -d dist ] && save dist 0-first; }
save dist-next "$(date +%Y%m%d%H%M%S)"

# Newest first; drop all but the last KEEP.
ls -1r .old-assets | tail -n +$((KEEP + 1)) | while read -r old; do rm -rf ".old-assets/$old"; done

for old in .old-assets/*/; do
  for d in $DIRS; do
    [ -d "$old$d" ] || continue
    mkdir -p "dist-next/$d"
    # Same name means same content (hashed), so overwriting is harmless.
    cp -r "$old$d/." "dist-next/$d/"
  done
done

rm -rf dist-prev
[ -d dist ] && mv dist dist-prev
mv dist-next dist
