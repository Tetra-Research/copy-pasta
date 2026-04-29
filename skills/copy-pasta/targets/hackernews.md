# Hacker News

HN comments use a tiny custom syntax:
- `*italic*` — single asterisks for italic. **No bold.**
- Blank line = paragraph break.
- Two-space indent = code block (preformatted).
- Bare URLs autolink.
- No headings. No strikethrough. No inline code formatting.

The transform strips bold and headings (renders headings as plain
paragraphs), preserves italics, indents code blocks 2 spaces, and renders
links as `text (url)`.

Per the mimic HN playbook: titles do ~80% of the work. This skill handles
the body; you write the title yourself.

```json
{
  "transform": "md-to-hn",
  "flavors": ["plain"]
}
```
