#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
command -v pdftotext >/dev/null
command -v pdfinfo >/dev/null
shopt -s nullglob
files=(output/*.pdf)
((${#files[@]})) || { echo '缺少 PDF' >&2; exit 1; }
for file in "${files[@]}"; do
  pdftotext -layout "$file" "$file.txt"
  pdftotext -raw "$file" "$file.raw.txt"
  pdftotext -bbox "$file" "$file.bbox.html"
  pdfinfo "$file" > "$file.info.txt"
done
node verify.js
if grep -Ein '身分證|ID Number|https?://|QR|驗證碼|查驗網址' output/*.pdf.txt output/students-import.json; then
  echo 'FAIL 輸出含禁止欄位或查驗內容' >&2
  exit 1
fi
echo 'PASS 輸出敏感欄位／查驗內容 grep 0 命中'
