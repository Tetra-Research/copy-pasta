# Substack

Substack's editor reads pasted HTML well — headings, bold, italic, links,
lists, blockquotes, code blocks all map cleanly to its block model.

This is the canonical pattern from `mimic/README.md` (pandoc + osascript HTML
on clipboard), generalized.

```json
{
  "transform": "md-to-html",
  "flavors": ["html", "plain"]
}
```
