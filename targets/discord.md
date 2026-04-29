# Discord

Discord parses markdown live in its composer:
- `**bold**`, `*italic*` (or `_italic_`), `~~strike~~`
- `` `inline code` ``, ```` ```fenced``` ````
- `||spoiler||`
- `> quote`
- `[text](url)` for masked links (recent feature)

So the right thing is to paste the **raw markdown source** as plain text and
let Discord's renderer handle it.

Pasting HTML often gets wrapped in a code block — bad. Avoid.

```json
{
  "transform": "identity",
  "flavors": ["plain"]
}
```
