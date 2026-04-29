# Default (HTML + plain)

Use when no specific target is requested. Writes both HTML (from pandoc) and
plain markdown source to the clipboard. Most rich-text editors will pick up
the HTML; plain-text targets will fall back to the markdown source.

```json
{
  "transform": "md-to-html",
  "flavors": ["html", "plain"]
}
```
