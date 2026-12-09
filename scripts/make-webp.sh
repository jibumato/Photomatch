#!/usr/bin/env bash
# assets/ の JPEG から、表示用の WebP（同じ名前で拡張子だけ .webp）を作る。
# コラムの挿し絵（column-<id>.jpg）からは、カード用の小さいサムネイル column-<id>-thumb.webp（480px）も作る。
# シェア用の画像（*-og.jpg・og-image.jpg）は、SNS の対応のため JPEG のまま使うので変換しない。
# 何度実行してもよい（WebP が元の JPEG より新しければ作り直さない）。ImageMagick（convert）が必要。
#
#   bash scripts/make-webp.sh
set -euo pipefail
cd "$(dirname "$0")/../assets"
n=0
for f in *.jpg; do
  case "$f" in *-og.jpg|og-image.jpg) continue ;; esac
  base="${f%.jpg}"
  if [ ! -e "$base.webp" ] || [ "$f" -nt "$base.webp" ]; then
    case "$f" in
      location-*) convert "$f" -resize '900x>' -quality 72 -define webp:method=6 "$base.webp" ;;
      *)          convert "$f" -quality 75 -define webp:method=6 "$base.webp" ;;
    esac
    n=$((n + 1))
  fi
  case "$f" in
    column-*)
      if [ ! -e "$base-thumb.webp" ] || [ "$f" -nt "$base-thumb.webp" ]; then
        convert "$f" -resize 480x480 -quality 72 -define webp:method=6 "$base-thumb.webp"
        n=$((n + 1))
      fi ;;
  esac
done
echo "WebP を ${n} 枚作りました。"
