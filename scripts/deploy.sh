#!/bin/sh
# Publish dist/ to the gh-pages branch, which GitHub Pages serves at
# https://harshitcv808.github.io/. Older hashed assets are kept, so a page cached
# for a few minutes can still find the script it points at.
set -e
REPO=https://github.com/HarshitCV808/HarshitCV808.github.io.git
cd "$(dirname "$0")/.."
npm test
npm run build
TMP=$(mktemp -d)
if git ls-remote --exit-code --heads "$REPO" gh-pages >/dev/null 2>&1; then
  git clone -q --depth 1 --branch gh-pages "$REPO" "$TMP"
else
  git init -q -b gh-pages "$TMP" && git -C "$TMP" remote add origin "$REPO"
fi
cp -R dist/. "$TMP"/
touch "$TMP/.nojekyll"
cd "$TMP"
git add -A
git commit -q -m "Deploy build

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" || echo "Nothing new to deploy"
git push -q origin gh-pages
cd - >/dev/null
rm -rf "$TMP"
echo "Deployed: https://harshitcv808.github.io/"
