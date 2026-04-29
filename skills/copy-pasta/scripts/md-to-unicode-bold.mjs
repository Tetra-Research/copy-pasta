// Post-processor: replaces **bold** and *italic* in plain text with Mathematical
// Alphanumeric Symbols (U+1D400 block). Off by default in dispatch.sh — opt-in
// via --unicode-bold. Screen-reader hostile; do not use without explicit ask.
//
// Input: plain text that may still contain **bold**, *italic*, __bold__, _italic_.
// Output: same text with those segments replaced by Unicode-styled characters
// and the markup chars removed.

import { readStdin } from './_lib.mjs';

const A_UPPER = 0x41, A_LOWER = 0x61, ZERO = 0x30;
const BOLD_UPPER = 0x1D400, BOLD_LOWER = 0x1D41A, BOLD_DIGIT = 0x1D7CE;
const ITAL_UPPER = 0x1D434, ITAL_LOWER = 0x1D44E;
// Italic 'h' (U+1D455) is reserved; use Planck constant U+210E instead.
const ITAL_LOWER_H = 0x210E;

function transformChar(c, mode) {
  const code = c.codePointAt(0);
  if (mode === 'bold') {
    if (code >= A_UPPER && code <= A_UPPER + 25) return String.fromCodePoint(BOLD_UPPER + (code - A_UPPER));
    if (code >= A_LOWER && code <= A_LOWER + 25) return String.fromCodePoint(BOLD_LOWER + (code - A_LOWER));
    if (code >= ZERO    && code <= ZERO + 9)     return String.fromCodePoint(BOLD_DIGIT + (code - ZERO));
  } else if (mode === 'italic') {
    if (code >= A_UPPER && code <= A_UPPER + 25) return String.fromCodePoint(ITAL_UPPER + (code - A_UPPER));
    if (code >= A_LOWER && code <= A_LOWER + 25) {
      if (c === 'h') return String.fromCodePoint(ITAL_LOWER_H);
      return String.fromCodePoint(ITAL_LOWER + (code - A_LOWER));
    }
  }
  return c;
}

function transform(s, mode) {
  return [...s].map(c => transformChar(c, mode)).join('');
}

const src = await readStdin();

const out = src
  .replace(/\*\*([^\n*]+?)\*\*/g, (_, t) => transform(t, 'bold'))
  .replace(/__([^\n_]+?)__/g,     (_, t) => transform(t, 'bold'))
  .replace(/(?<!\*)\*([^\n*]+?)\*(?!\*)/g, (_, t) => transform(t, 'italic'))
  .replace(/(?<!_)_([^\n_]+?)_(?!_)/g,     (_, t) => transform(t, 'italic'));

process.stdout.write(out);
