#!/bin/sh
# Pack Code Harbor into one file for a computer that has Docker but not this code.
#   tools/bundle.sh          both kinds of processor
#   tools/bundle.sh amd64    Windows, Linux and Intel Macs
#   tools/bundle.sh arm64    Apple silicon Macs and ARM Linux
set -eu
here=$(cd "$(dirname "$0")/.." && pwd)
docker info >/dev/null 2>&1 || { echo "Docker isn't running. Start Docker and try again." >&2; exit 1; }
[ $# -gt 0 ] || set -- amd64 arm64
mkdir -p "$here/bundles"
for chip in "$@"; do
  case $chip in amd64|arm64) ;; *) echo "Choose amd64 or arm64." >&2; exit 1;; esac
  file=$here/bundles/code-harbor-$chip.tar
  docker build -q --platform "linux/$chip" -t code-harbor "$here" >/dev/null
  docker save -o "$file" code-harbor:latest
  gzip -f "$file"
  echo "bundles/code-harbor-$chip.tar.gz  $(($(wc -c < "$file.gz") / 1000000)) MB"
done
# Leave this computer with the image for its own processor.
docker build -q -t code-harbor "$here" >/dev/null
echo "Copy the file to the other computer. docs/INSTRUCTIONS.md has the two commands to run there."
