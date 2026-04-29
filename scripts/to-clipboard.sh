#!/usr/bin/env bash
# Multi-flavor clipboard writer.
#
# Usage:
#   to-clipboard.sh [--html FILE] [--plain FILE]
#
# At least one of --html or --plain must be provided.
# - macOS: writes via osascript (NSPasteboard) — both flavors atomically when both given.
# - Linux: writes via wl-copy (preferred) or xclip.

set -euo pipefail

HTMLFILE=""
PLAINFILE=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --html)  HTMLFILE="$2"; shift 2 ;;
    --plain) PLAINFILE="$2"; shift 2 ;;
    *)       echo "unknown flag: $1" >&2; exit 1 ;;
  esac
done

if [[ -z "$HTMLFILE" && -z "$PLAINFILE" ]]; then
  echo "to-clipboard: must provide --html and/or --plain" >&2
  exit 1
fi

case "$(uname -s)" in
  Darwin) PLATFORM=macos ;;
  Linux)  PLATFORM=linux ;;
  *)      echo "unsupported platform: $(uname -s)" >&2; exit 1 ;;
esac

write_macos() {
  local html plain
  if [[ -n "$HTMLFILE" ]]; then html="$(cat "$HTMLFILE")"; fi
  if [[ -n "$PLAINFILE" ]]; then plain="$(cat "$PLAINFILE")"; fi

  if [[ -n "$HTMLFILE" && -n "$PLAINFILE" ]]; then
    local html_hex
    html_hex="$(printf '%s' "$html" | hexdump -ve '1/1 "%02x"')"
    # Escape plain for AppleScript string literal: backslash and double-quote.
    local plain_esc="${plain//\\/\\\\}"
    plain_esc="${plain_esc//\"/\\\"}"
    osascript >/dev/null <<EOF
set the clipboard to {«class HTML»:«data HTML${html_hex}», string:"${plain_esc}"}
EOF
  elif [[ -n "$HTMLFILE" ]]; then
    local html_hex
    html_hex="$(printf '%s' "$html" | hexdump -ve '1/1 "%02x"')"
    osascript -e "set the clipboard to «data HTML${html_hex}»" >/dev/null
  else
    printf "%s" "$plain" | pbcopy
  fi
}

write_linux() {
  if command -v wl-copy >/dev/null 2>&1; then
    if [[ -n "$HTMLFILE" ]]; then wl-copy --type text/html  <"$HTMLFILE"; fi
    if [[ -n "$PLAINFILE" ]]; then wl-copy --type text/plain <"$PLAINFILE"; fi
  elif command -v xclip >/dev/null 2>&1; then
    if [[ -n "$HTMLFILE" ]]; then xclip -selection clipboard -t text/html  <"$HTMLFILE"; fi
    if [[ -n "$PLAINFILE" ]]; then xclip -selection clipboard -t text/plain <"$PLAINFILE"; fi
  else
    echo "neither wl-copy nor xclip found. install one (apt install xclip)." >&2
    exit 1
  fi
}

case "$PLATFORM" in
  macos) write_macos ;;
  linux) write_linux ;;
esac
