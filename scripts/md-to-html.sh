#!/usr/bin/env bash
# Markdown → HTML via pandoc. Reads stdin, writes stdout.
# --wrap=none keeps long paragraphs on one line so paste targets handle their own wrapping.

set -euo pipefail

if ! command -v pandoc >/dev/null 2>&1; then
  echo "pandoc not found. install: brew install pandoc" >&2
  exit 1
fi

pandoc --from=gfm --to=html --wrap=none --no-highlight
