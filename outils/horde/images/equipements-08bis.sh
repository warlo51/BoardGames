#!/usr/bin/env bash
# Depuis la racine du dépôt avec ImageMagick 7.1. Les originaux sont les WebP 167 à 178.
set -euo pipefail
src=${1:?Indiquer le dossier des douze originaux}
dest=public/horde/eteints
mkdir -p "$dest"/{armes,objets}
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
n=166
for id in fouet-meches tisonnier-crochets coupe-verre corde-suie dard-ruches diapason-fendu; do
  ((++n))
  # Garder la face à gauche. Le gris à l'intérieur de la corde est plus sombre.
  mask=(-fuzz 4% -transparent '#d0d0d0')
  if [[ $n == 170 ]]; then mask+=(-fuzz 6% -fill none -floodfill +440+380 '#acacac'); fi
  convert "$src/$n.webp" -crop 768x1480+0+28 +repage -alpha set "${mask[@]}" -trim +repage "$tmp/front.png"
  convert "$tmp/front.png" -resize x720 -quality 86 "$dest/armes/$id.webp"
  convert "$tmp/front.png" -background none -rotate 45 -trim +repage -resize 150x150 -gravity center -extent 160x160 -quality 89 "$dest/armes/$id-mini.webp"
done
for id in broche-veille tablier-fonte lunettes-recuit pochon-feutre voilette-cire gants-sonneur; do
  ((++n))
  convert "$src/$n.webp" -resize 640x640 -quality 85 "$dest/objets/$id.webp"
  convert "$src/$n.webp" -resize 160x160 -quality 86 "$dest/objets/$id-mini.webp"
done
