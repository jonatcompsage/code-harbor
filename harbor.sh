#!/bin/sh
# Open a project in Code Harbor with Docker. Node.js isn't needed.
#   ./harbor.sh /path/to/your/project [--history 5] [--timelapse 5] [--max-files 1500]
#   PORT=8000 ./harbor.sh /path/to/your/project     use another port
set -eu
here=$(cd "$(dirname "$0")" && pwd)
if [ $# -lt 1 ] || [ ! -d "$1" ]; then echo "Usage: ./harbor.sh /path/to/your/project [--history 5] [--timelapse 5] [--snapshot] [--max-files 1500]" >&2; exit 1; fi
docker info >/dev/null 2>&1 || { echo "Docker isn't running. Start Docker and try again." >&2; exit 1; }

folder=$(cd "$1" && pwd -P); shift
port=${PORT:-7070}
# Mount the whole Git checkout, so history and ignore rules work for a subfolder too.
root=$(git -C "$folder" rev-parse --show-toplevel 2>/dev/null || printf '%s' "$folder")
name=$(basename "$root")

if [ -n "$(docker ps -q --filter "publish=$port")" ]; then
  echo "Port $port is already in use, perhaps by another map. Stop it, or choose another port: PORT=$((port + 1)) ./harbor.sh ..." >&2; exit 1
fi

echo "Preparing Code Harbor (the first time takes a minute)..."
docker build -q -t code-harbor "$here" >/dev/null

# The project is mounted read-only, and only this computer can open the map.
docker run --rm --init --user "$(id -u):$(id -g)" --cap-drop ALL --security-opt no-new-privileges \
  -p "127.0.0.1:$port:$port" -e "CODE_HARBOR_PORT=$port" \
  --mount "type=bind,src=$root,dst=/projects/$name,readonly" \
  code-harbor "/projects/$name${folder#"$root"}" "$@" |
while IFS= read -r line; do
  printf '%s\n' "$line"
  case $line in
    "Open http"*)
      url=${line#Open }
      if [ "${NO_OPEN:-}" != 1 ]; then
        if command -v open >/dev/null 2>&1; then open "$url"
        elif command -v xdg-open >/dev/null 2>&1; then xdg-open "$url" >/dev/null 2>&1 || true
        fi
      fi ;;
  esac
done
