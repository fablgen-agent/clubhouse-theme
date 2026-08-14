#!/usr/bin/env sh
set -eu

root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
build_dir="$root/build"
package_dir="$build_dir/Clubhouse"

rm -rf "$package_dir"
rm -f "$build_dir/clubhouse.zip"
mkdir -p "$package_dir/assets/css" "$package_dir/assets/js" "$package_dir/partials"

cp "$root"/*.hbs "$package_dir/"
cp "$root/config.json" "$root/clubhouse.lang.json" "$package_dir/"
cp "$root"/*.js "$package_dir/"
cp "$root/LICENSE" "$root/README.md" "$root/CHANGELOG.md" "$root/thumbnail.png" "$package_dir/"
cp "$root/assets/css/main.css" "$root/assets/css/style.css" "$package_dir/assets/css/"
cp "$root/assets/js/scripts.js" "$package_dir/assets/js/"
cp "$root/partials"/*.hbs "$package_dir/partials/"

(cd "$build_dir" && zip -qr clubhouse.zip Clubhouse)
echo "$build_dir/clubhouse.zip"
