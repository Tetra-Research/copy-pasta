# Telegram

Telegram desktop accepts a paste-into-composer that handles `*bold*`,
`_italic_`, `` `code` ``, ```` ```pre``` ````, and `[text](url)`. The mobile
clients are stricter; this transform targets desktop paste fidelity.

For programmatic bot messages you'd want strict MarkdownV2 with full escape
handling — out of scope for v1.

```json
{
  "transform": "md-to-telegram",
  "flavors": ["plain"]
}
```
