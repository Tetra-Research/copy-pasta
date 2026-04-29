# copy-pasta

A Claude Code / OpenAI-Agents skill that takes LLM markdown output and writes the *right* clipboard payload for the editor you're pasting into.

Claude's built-in `/copy` only writes Markdown. Most rich-text editors don't render it on paste — Substack/Gmail/Notion want HTML, Slack wants mrkdwn, Hacker News has its own micro-syntax, Twitter strips everything. `copy-pasta` picks the right format per target so paste fidelity isn't a lossy guess.

## Install

```bash
git clone https://github.com/Tetra-Research/copy-pasta ~/.claude/skills/copy-pasta
cd ~/.claude/skills/copy-pasta
npm install
```

Dependencies you need on your machine:
- `pandoc` (markdown → HTML): `brew install pandoc`
- `node` ≥ 18
- macOS: `osascript`/`pbcopy` (built-in)
- Linux: `xclip` or `wl-copy`

## Usage

Through Claude (or any agent that loads the skill): just say "copy this for Slack" / "format this for Gmail" / "paste-ready for LinkedIn." Claude reads `SKILL.md`, picks a target, and runs `scripts/dispatch.sh`.

Direct CLI:

```bash
echo "$MARKDOWN" | scripts/dispatch.sh slack
scripts/dispatch.sh gmail --from draft.md
scripts/dispatch.sh twitter --unicode-bold     # 𝐛𝐨𝐥𝐝 / 𝑖𝑡𝑎𝑙𝑖𝑐 (opt-in)
scripts/dispatch.sh slack --dry-run            # print payload, don't write clipboard
scripts/dispatch.sh --list                     # show all targets
```

## Targets

| Target | Surface | Strategy |
|---|---|---|
| `default` | unknown editor | HTML + plain markdown |
| `gmail`, `google-docs`, `notion`, `substack`, `linkedin-article`, `reddit-new` | rich-text editors | HTML + plain |
| `slack` | Slack | mrkdwn (`*bold*`, `_italic_`, `<url\|text>`) |
| `hackernews` | HN | flat text with HN micro-syntax (2-space code, `*italic*` only) |
| `twitter`, `linkedin-post`, `imessage` | plain-text composers | strip all markup |
| `discord` | Discord | raw markdown (Discord parses it live) |
| `whatsapp`, `telegram` | chat apps | platform markup |
| `reddit-old` | old Reddit | raw markdown |

See `targets/_index.md` for the full table and `targets/<name>.md` for per-target notes.

## Adding a new target

1. Drop a file at `targets/<your-name>.md` with a fenced ` ```json ` block:
   ```markdown
   # Bluesky

   Notes about how Bluesky's composer treats paste.

   ```json
   { "transform": "md-to-plain", "flavors": ["plain"] }
   ```
   ```
2. If you need a transform that doesn't exist, add `scripts/md-to-<name>.mjs` and wire it into the `run_transform` switch in `scripts/dispatch.sh`.
3. Add the target to `tests/run.mjs` by re-running `node tests/run.mjs --update` to snapshot expected output.
4. Update `targets/_index.md`.

Available transforms: `identity`, `md-to-html`, `md-to-plain`, `md-to-mrkdwn`, `md-to-hn`, `md-to-whatsapp`, `md-to-telegram`. Available flavors: `html`, `plain`.

## Tests / evals

```bash
node tests/run.mjs               # compare every target against expected output
node tests/run.mjs --show        # print actual output for visual review
node tests/run.mjs --update      # regenerate expected/ snapshots
node tests/run.mjs slack         # one target only
```

Each target runs twice — once normally, once with `--unicode-bold` (when it writes a plain flavor) — for 32 total fixtures from `tests/fixtures/sample.md`.

## Why opt-in for `--unicode-bold`?

Mathematical Alphanumeric Symbols (𝐛𝐨𝐥𝐝, 𝑖𝑡𝑎𝑙𝑖𝑐) work as a bold/italic shim on plain-text platforms, but:
- Screen readers read them as "mathematical bold capital A" — accessibility regression.
- Substring search ("hello") won't match the styled form.
- LinkedIn's algorithm has been observed to deprioritize posts heavy on fancy text.

So it's a flag, not a default.

## Out of scope (for now)

- Direct posting APIs (Slack webhooks, Twitter API, etc.) — clipboard-only.
- Windows clipboard support.
- Streaming input (whole markdown in memory; fine for any normal paste).
