# WhatsApp

WhatsApp uses its own minimal markup:
- `*bold*` (single asterisk)
- `_italic_`
- `~strike~`
- ```` ```mono``` ```` for monospace
- No headings, no inline code, no links-as-text (URLs autolink as bare URLs)

```json
{
  "transform": "md-to-whatsapp",
  "flavors": ["plain"]
}
```
