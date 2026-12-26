#!/usr/bin/env bash
# Checks for this repo. Run `npm ci` once first.
set -euo pipefail
cd "$(dirname "$0")/.."

quick() {
  npm run check
  npm test
  node scripts/build-english.mjs --translate-only
}

case "${1:-}" in
  quick) quick ;;
  full) quick; node scripts/build-english.mjs ;;
  *) echo "Usage: factory/check.sh quick|full" >&2; exit 2 ;;
esac
