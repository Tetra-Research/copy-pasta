#!/usr/bin/env bash
# copy-pasta dispatcher.
#
# Usage:
#   echo "$MD" | dispatch.sh <target> [--unicode-bold] [--dry-run]
#   dispatch.sh <target> --from path/to/file.md
#   dispatch.sh --list

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
TARGETS_DIR="$SKILL_DIR/targets"

ensure_deps() {
  if ! command -v node >/dev/null 2>&1; then
    echo "copy-pasta: 'node' not found (need ≥18). Install via brew install node or nvm." >&2
    exit 1
  fi
  if ! command -v pandoc >/dev/null 2>&1; then
    echo "copy-pasta: 'pandoc' not found. Install via brew install pandoc (macOS) or apt install pandoc (Linux)." >&2
    exit 1
  fi
  if [[ ! -d "$SKILL_DIR/node_modules" ]]; then
    echo "copy-pasta: first-run setup, installing npm deps..." >&2
    (cd "$SKILL_DIR" && npm install --silent --no-audit --no-fund) >&2
  fi
}

usage() {
  cat <<EOF
Usage:
  echo "<markdown>" | $0 <target> [--unicode-bold] [--dry-run]
  $0 <target> --from <file.md> [--unicode-bold] [--dry-run]
  $0 --list
  $0 --help

Targets are markdown files in $TARGETS_DIR/.
EOF
}

list_targets() {
  for f in "$TARGETS_DIR"/*.md; do
    name="$(basename "$f" .md)"
    [[ "$name" == "_index" ]] && continue
    printf "  %-22s" "$name"
    # First non-empty line of the file = the H1, used as a label.
    label="$(awk 'NR>0 && /^# / { sub(/^# /, ""); print; exit }' "$f")"
    printf "%s\n" "$label"
  done
}

if [[ $# -eq 0 ]]; then
  usage
  exit 1
fi

case "$1" in
  --help|-h) usage; exit 0 ;;
  --list)    list_targets; exit 0 ;;
esac

ensure_deps

TARGET="$1"; shift
DRY_RUN=0
UNICODE_BOLD=0
FROM_FILE=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run)      DRY_RUN=1; shift ;;
    --unicode-bold) UNICODE_BOLD=1; shift ;;
    --from)         FROM_FILE="$2"; shift 2 ;;
    *)              echo "unknown flag: $1" >&2; usage; exit 1 ;;
  esac
done

RECIPE="$TARGETS_DIR/$TARGET.md"
if [[ ! -f "$RECIPE" ]]; then
  echo "no recipe for target '$TARGET'" >&2
  echo "available targets:" >&2
  list_targets >&2
  exit 1
fi

# Extract the JSON block from the recipe. We look for a fenced ```json block.
RECIPE_JSON="$(awk '
  /^```json$/ { in_json=1; next }
  /^```$/    { if (in_json) { in_json=0; exit } }
  in_json    { print }
' "$RECIPE")"

if [[ -z "$RECIPE_JSON" ]]; then
  echo "recipe $RECIPE has no \`\`\`json block" >&2
  exit 1
fi

# Parse with node (always available; we already need it for transforms).
read_field() {
  node -e "
    const r = JSON.parse(process.argv[1]);
    const v = r['$1'];
    if (Array.isArray(v)) console.log(v.join(','));
    else if (v == null) console.log('');
    else console.log(v);
  " "$RECIPE_JSON"
}

TRANSFORM="$(read_field transform)"
FLAVORS="$(read_field flavors)"
HTML_FROM="$(read_field html_from)"   # optional: 'pandoc' (default) or 'none'
PLAIN_FROM="$(read_field plain_from)" # optional: 'transform' (default), 'raw', 'transform-html-to-text'

if [[ -z "$TRANSFORM" ]]; then
  echo "recipe $RECIPE missing 'transform' field" >&2
  exit 1
fi
if [[ -z "$FLAVORS" ]]; then
  echo "recipe $RECIPE missing 'flavors' field" >&2
  exit 1
fi

# Read source markdown
if [[ -n "$FROM_FILE" ]]; then
  SOURCE="$(cat "$FROM_FILE")"
else
  SOURCE="$(cat)"
fi

# If --unicode-bold is set, pre-process the source so **bold** / *italic* become
# Mathematical Alphanumeric chars BEFORE the transform strips markup.
if [[ "$UNICODE_BOLD" -eq 1 ]] && [[ ",$FLAVORS," == *",plain,"* ]]; then
  SOURCE="$(printf "%s" "$SOURCE" | node "$SCRIPT_DIR/md-to-unicode-bold.mjs")"
fi

run_transform() {
  local name="$1"
  case "$name" in
    identity)
      printf "%s" "$SOURCE"
      ;;
    md-to-html)
      printf "%s" "$SOURCE" | "$SCRIPT_DIR/md-to-html.sh"
      ;;
    md-to-mrkdwn)
      printf "%s" "$SOURCE" | node "$SCRIPT_DIR/md-to-mrkdwn.mjs"
      ;;
    md-to-hn)
      printf "%s" "$SOURCE" | node "$SCRIPT_DIR/md-to-hn.mjs"
      ;;
    md-to-plain)
      printf "%s" "$SOURCE" | node "$SCRIPT_DIR/md-to-plain.mjs"
      ;;
    md-to-whatsapp)
      printf "%s" "$SOURCE" | node "$SCRIPT_DIR/md-to-whatsapp.mjs"
      ;;
    md-to-telegram)
      printf "%s" "$SOURCE" | node "$SCRIPT_DIR/md-to-telegram.mjs"
      ;;
    *)
      echo "unknown transform: $name" >&2
      exit 1
      ;;
  esac
}

PRIMARY="$(run_transform "$TRANSFORM")"

# Build clipboard inputs
HTML_PAYLOAD=""
PLAIN_PAYLOAD=""

if [[ ",$FLAVORS," == *",html,"* ]]; then
  if [[ "$HTML_FROM" == "none" ]]; then
    HTML_PAYLOAD=""
  elif [[ "$TRANSFORM" == "md-to-html" ]]; then
    HTML_PAYLOAD="$PRIMARY"
  else
    HTML_PAYLOAD="$(printf "%s" "$SOURCE" | "$SCRIPT_DIR/md-to-html.sh")"
  fi
fi

if [[ ",$FLAVORS," == *",plain,"* ]]; then
  if [[ "$TRANSFORM" == "md-to-html" ]]; then
    # Plain fallback for HTML targets is the raw markdown source.
    PLAIN_PAYLOAD="$SOURCE"
  else
    PLAIN_PAYLOAD="$PRIMARY"
  fi
fi

if [[ "$DRY_RUN" -eq 1 ]]; then
  if [[ -n "$HTML_PAYLOAD" ]]; then
    echo "=== HTML flavor ==="
    printf "%s\n" "$HTML_PAYLOAD"
  fi
  if [[ -n "$PLAIN_PAYLOAD" ]]; then
    echo "=== plain flavor ==="
    printf "%s\n" "$PLAIN_PAYLOAD"
  fi
  exit 0
fi

# Write payloads to temp files and hand them to the clipboard writer.
TMPDIR_CP="$(mktemp -d)"
trap 'rm -rf "$TMPDIR_CP"' EXIT
HTMLFILE=""
PLAINFILE=""
if [[ -n "$HTML_PAYLOAD" ]]; then
  HTMLFILE="$TMPDIR_CP/payload.html"
  printf "%s" "$HTML_PAYLOAD" >"$HTMLFILE"
fi
if [[ -n "$PLAIN_PAYLOAD" ]]; then
  PLAINFILE="$TMPDIR_CP/payload.txt"
  printf "%s" "$PLAIN_PAYLOAD" >"$PLAINFILE"
fi

"$SCRIPT_DIR/to-clipboard.sh" \
  ${HTMLFILE:+--html "$HTMLFILE"} \
  ${PLAINFILE:+--plain "$PLAINFILE"}

echo "copied to clipboard for $TARGET"
