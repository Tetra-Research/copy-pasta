# Gmail

Gmail's compose window has excellent HTML paste — preserves headings, bold,
italic, links, lists, blockquotes, code blocks, even tables.

Drops: `<style>` blocks, scripts, custom fonts.

```json
{
  "transform": "md-to-html",
  "flavors": ["html", "plain"]
}
```
