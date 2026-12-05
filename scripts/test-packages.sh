#!/usr/bin/env bash
# Run each package's own tests. A missing toolchain is reported as BLOCKED, never as a pass.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
status=0
for dir in packages/*/; do
  name="$(basename "$dir")"
  if [ -f "$dir/package.json" ]; then
    if command -v pnpm >/dev/null; then
      (cd "$dir" && pnpm install --silent && pnpm test) || status=1
    else
      echo "BLOCKED $name: pnpm not installed"; status=1
    fi
  elif [ -f "$dir/pyproject.toml" ]; then
    (cd "$dir" && PYTHONPATH=src python3 -m unittest discover -s tests -t . ) || status=1
  elif [ -f "$dir/pubspec.yaml" ]; then
    if grep -q "sdk: flutter" "$dir/pubspec.yaml"; then tool=flutter; else tool=dart; fi
    if command -v "$tool" >/dev/null; then
      (cd "$dir" && "$tool" pub get && "$tool" test) || status=1
    else
      echo "BLOCKED $name: $tool not installed"; status=1
    fi
  fi
done
exit "$status"
