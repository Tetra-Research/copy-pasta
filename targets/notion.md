# Notion

Notion accepts both rich HTML paste (preserves blocks beautifully) and
markdown shortcuts — but it does NOT parse pasted markdown source. Pasting
raw `# heading` gives you literal text. So we paste HTML.

```json
{
  "transform": "md-to-html",
  "flavors": ["html", "plain"]
}
```
