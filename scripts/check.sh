#!/usr/bin/env sh
set -eu

root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
tmp_file="${TMPDIR:-/tmp}/clubhouse-template.js"

python3 -m json.tool "$root/config.json" >/dev/null
python3 -m json.tool "$root/clubhouse.lang.json" >/dev/null

find "$root" -name '*.hbs' -type f | while IFS= read -r template; do
  npx --yes handlebars@4.7.8 "$template" -f "$tmp_file" >/dev/null
  node --check "$tmp_file" >/dev/null
done

node --check "$root/assets/js/scripts.js" >/dev/null
node --check "$root/theme-variables.js" >/dev/null
node --check "$root/visual-override.js" >/dev/null

if grep -ERn "(src|href)=[\"']https?://" "$root" \
  --include='*.hbs' --include='*.css' --include='*.js'; then
  echo 'Runtime file contains an external asset request.' >&2
  exit 1
fi

echo "Clubhouse checks passed."
