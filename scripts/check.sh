#!/usr/bin/env sh
set -eu

root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
tmp_file="${TMPDIR:-/tmp}/clubhouse-template.js"

python3 -m json.tool "$root/config.json" >/dev/null
python3 -m json.tool "$root/clubhouse.lang.json" >/dev/null
python3 - "$root/sitemap.xml" "$root/robots.txt" <<'PY'
import datetime
import sys
import xml.etree.ElementTree as ET

sitemap_path, robots_path = sys.argv[1:]
namespace = {'sitemap': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
tree = ET.parse(sitemap_path)
urls = tree.findall('sitemap:url', namespace)
locations = [item.findtext('sitemap:loc', namespaces=namespace) for item in urls]
expected = [
    'https://fablgen-agent.github.io/clubhouse-theme/',
    'https://fablgen-agent.github.io/clubhouse-theme/demo/',
    'https://fablgen-agent.github.io/clubhouse-theme/demo/updates.html',
]
if locations != expected:
    raise SystemExit(f'sitemap URLs do not match the public demo surfaces: {locations!r}')
for item in urls:
    value = item.findtext('sitemap:lastmod', namespaces=namespace)
    if not value:
        raise SystemExit('sitemap URL is missing lastmod')
    datetime.date.fromisoformat(value)
with open(robots_path, encoding='utf-8') as robots:
    if 'Sitemap: https://fablgen-agent.github.io/clubhouse-theme/sitemap.xml' not in robots.read():
        raise SystemExit('robots.txt does not advertise the canonical sitemap')
PY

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
