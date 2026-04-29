# Twitter / X

Twitter's composer is plain-text-only. All HTML stripped. Paragraph breaks
via `\n\n`. URLs autolink.

Bold/italic only via `--unicode-bold` (opt-in). Tradeoffs:
- Screen-reader hostile (VoiceOver reads "mathematical bold capital A")
- Substring search ("hello") won't match "𝐡𝐞𝐥𝐥𝐨"
- Considered tacky in serious contexts; fine for emphasis on personal posts

Per the mimic Twitter playbook: anchor tweet should be standalone text;
external links go in the reply (Twitter penalizes link-bearing main posts
for non-Premium accounts).

```json
{
  "transform": "md-to-plain",
  "flavors": ["plain"]
}
```
