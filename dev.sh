#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

case "${1:-}" in
  "") ;;
  --seed) go run ./cmd/seeder -mode=dev ;;
  *) echo "usage: $0 [--seed]" >&2; exit 1 ;;
esac

# Kill the whole process group on exit so go run's child binary and Vite don't linger.
cleanup() {
  trap - EXIT INT TERM
  kill 0 2>/dev/null || true
}
trap cleanup EXIT INT TERM

go run ./cmd/server &
(cd web && npm run dev) &

wait -n
