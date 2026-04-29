# Slack

Slack uses **mrkdwn** — similar to but distinct from Markdown:
- `*bold*` (single asterisk, NOT double)
- `_italic_`
- `~strike~`
- `` `inline code` ``
- ```` ```fenced code``` ````
- `<url|text>` for links (NOT `[text](url)`)
- No headings — flatten to `*bold line*`

The transform converts `**md bold**` → `*slack bold*`, `*md italic*` →
`_slack italic_`, links → `<url|text>`, headings → `*bold*`.

HTML paste from Apple Mail-like sources works in some Slack clients but
mangles in others (especially desktop on Windows). Mrkdwn-as-plain is the
reliable path.

```json
{
  "transform": "md-to-mrkdwn",
  "flavors": ["plain"]
}
```
