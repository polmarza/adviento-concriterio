#!/usr/bin/env bash
# Genera las imágenes para compartir (public/og/*.png) y el icono para móvil
# a partir de scripts/og/og.html con Chrome sin interfaz.
set -euo pipefail
cd "$(dirname "$0")/../.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
PROFILE="$(mktemp -d)"
trap 'rm -rf "$PROFILE"' EXIT
SRC="file://$PWD/scripts/og/og.html"
mkdir -p public/og
shot() { # variante, ancho, alto, salida
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$PROFILE" \
    --window-size="$2,$3" --virtual-time-budget=8000 --screenshot="$4" "$SRC?v=$1" >/dev/null 2>&1
}
shot home 1200 630 public/og/home.png
shot comparte 1200 630 public/og/comparte.png
shot icon 180 180 public/apple-touch-icon.png
ls -la public/og public/apple-touch-icon.png
