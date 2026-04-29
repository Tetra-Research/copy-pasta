---
name: copy-pasta
description: Use when the user wants to copy LLM output into a specific editor (Slack, Gmail, Notion, Substack, LinkedIn, Twitter/X, Hacker News, Discord, WhatsApp, Telegram, Reddit, iMessage, Google Docs, etc.) with platform-correct formatting instead of raw markdown. Detects the target, applies the right transform, and writes a multi-flavor clipboard payload so paste fidelity matches what the editor actually accepts.
---

# copy-pasta

Most editors don't render markdown on paste. Substack/Gmail/Notion/Google Docs want HTML. Slack wants mrkdwn. Hacker News wants plain text with its own micro-syntax. Twitter strips everything. This skill picks the right payload and writes it to the clipboard.

## When to invoke

Trigger this skill when the user says any of:

- "copy this for Slack" / "paste-ready for Gmail" / "format this for LinkedIn"
- "copy as rich text" / "the formatting breaks when I paste into X"
- "put this on the clipboard for [editor]"
- Any time the user is moving LLM markdown into a destination that isn't a markdown-aware editor.

If the user just says "copy this" with no destination, ask which platform — or default to `default` (HTML + plain text), which works well for most rich-text editors.

## How to invoke

The entry point is `scripts/dispatch.sh`. Pipe the source markdown on stdin:

```bash
echo "$MARKDOWN" | ~/.claude/skills/copy-pasta/scripts/dispatch.sh <target> [--unicode-bold] [--dry-run]
```

Or:

```bash
~/.claude/skills/copy-pasta/scripts/dispatch.sh <target> --from path/to/draft.md
```

Useful flags:
- `--list` — print all available targets.
- `--dry-run` — print the transformed payload to stdout instead of writing the clipboard. Use this to show the user what will be pasted before committing.
- `--unicode-bold` — for plain-text targets (twitter, linkedin-post, imessage), render `**bold**` and `*italic*` via Mathematical Alphanumeric Symbols (𝐀𝐁, 𝘈𝘉). **Off by default** — it's screen-reader hostile and reads as spammy on LinkedIn.

## Workflow

1. **Identify the target.** Match the user's phrasing to a target in `targets/`. Common aliases:
   - "Slack" / "Slack DM" / "Slack channel" → `slack`
   - "LinkedIn" without qualifier → ask: post or article? "LinkedIn post" → `linkedin-post`, "LinkedIn article" → `linkedin-article`
   - "Gmail" / "email" / "send via email" → `gmail`
   - "Twitter" / "X" / "tweet" → `twitter`
   - "Notion" / "Notion page" → `notion`
   - "Substack" / "newsletter draft" → `substack`
   - "HN" / "Hacker News" → `hackernews`
   - "Discord" → `discord`
   - "WhatsApp" / "WA" → `whatsapp`
   - "Telegram" → `telegram`
   - "iMessage" / "Messages" → `imessage`
   - "Reddit" → ask old or new editor; default `reddit-new`
   - "Docs" / "Google Doc" → `google-docs`
   - Unknown / no preference → `default`
2. **Read the recipe.** `cat targets/<target>.md`. The fenced JSON block declares the transform and clipboard flavors; the prose above it explains platform quirks.
3. **Run dispatch.** Pipe the source markdown to `scripts/dispatch.sh <target>`. Pass `--unicode-bold` only if the user explicitly asks for fancy text styling.
4. **Confirm to user.** "Copied to clipboard for <Target> — paste with Cmd+V." If the transform did anything notable (e.g., flattened headings to bold, stripped code blocks because the platform doesn't support them), mention it in one sentence.

## When the user names a platform that doesn't exist

1. Check for the closest existing target by paste behavior, not name (e.g., a new generic blog editor is probably `default`; a new chat app is probably `slack` or `discord`).
2. If nothing fits, scaffold a new target:
   - Copy `targets/default.md` to `targets/<new>.md`.
   - Ask the user: Does the editor render HTML on paste? Does it have its own markup? Plain-text only?
   - Fill in the JSON block (`transform`, `flavors`) and write a short prose note about the platform.
   - Run dispatch with the new target.

The user can also commit the new recipe back to the repo so future sessions have it.

## Dependencies

The dispatch and transform scripts assume:

- `pandoc` (for markdown → HTML)
- `node` ≥ 18 (for the `.mjs` transforms)
- macOS: `osascript` and `pbcopy` (built-in)
- Linux: `xclip` or `wl-copy`

If a script fails because a dep is missing, surface a clear install hint (`brew install pandoc`, `apt install xclip`, etc.) rather than a stack trace.

## Important rules

- **Never enable `--unicode-bold` by default.** Only when the user asks. Mathematical-alphanumeric chars are screen-reader hostile, break substring search, and look spammy on professional platforms.
- **Never invent a transform.** If `targets/<x>.md` doesn't exist, scaffold one explicitly with the user — don't silently fall through to `default`.
- **Don't post for the user.** This skill is clipboard-only by design. If the user asks "post to Slack," reply that v1 is clipboard-only; suggest they paste into the Slack composer themselves.
