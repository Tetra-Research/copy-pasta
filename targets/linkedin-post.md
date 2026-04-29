# LinkedIn Post (feed)

The LinkedIn feed composer is plain-text-only. All HTML and markdown markup
is stripped. Paragraph breaks are preserved (`\n\n`).

Per the LinkedIn algorithm playbook:
- Don't use unicode-bold by default — LinkedIn's 360Brew model has been
  observed to deprioritize posts with heavy fancy-text formatting (reads as
  AI-generated / spammy).
- Don't include links in the body for Tier A reach posts; put them in the
  first comment instead. This skill won't enforce that — it's a content
  decision, not a clipboard one.

```json
{
  "transform": "md-to-plain",
  "flavors": ["plain"]
}
```
