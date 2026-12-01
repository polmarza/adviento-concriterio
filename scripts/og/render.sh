#!/usr/bin/env bash
# Genera las imágenes para compartir (public/og/*.png), el icono para móvil y la imagen del
# correo del día (public/email/) con Chrome sin interfaz.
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
# Imagen del correo del día: ficha de ejemplo con la flecha a «Compartir este día», a 2x.
mkdir -p public/email
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$PROFILE" \
  --force-device-scale-factor=2 --window-size=560,300 --virtual-time-budget=8000 \
  --screenshot=public/email/compartir-ficha.png "file://$PWD/scripts/og/email-share.html" >/dev/null 2>&1
ls -la public/og public/apple-touch-icon.png public/email
