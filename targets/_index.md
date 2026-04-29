# Target Index

| Target | Surface | Transform | Flavors |
|---|---|---|---|
| `default` | unknown / generic rich-text editor | `md-to-html` | html + plain |
| `gmail` | Gmail compose | `md-to-html` | html + plain |
| `google-docs` | Google Docs body | `md-to-html` | html + plain |
| `notion` | Notion page | `md-to-html` | html + plain |
| `substack` | Substack post editor | `md-to-html` | html + plain |
| `linkedin-article` | LinkedIn long-form article | `md-to-html` | html + plain |
| `linkedin-post` | LinkedIn feed composer | `md-to-plain` | plain |
| `twitter` | X / Twitter composer | `md-to-plain` | plain |
| `hackernews` | HN comment / submission body | `md-to-hn` | plain |
| `slack` | Slack message composer | `md-to-mrkdwn` | plain |
| `discord` | Discord message composer | `identity` | plain |
| `whatsapp` | WhatsApp Web / Desktop | `md-to-whatsapp` | plain |
| `telegram` | Telegram Desktop | `md-to-telegram` | plain |
| `reddit-new` | Reddit Fancy Pants editor | `md-to-html` | html + plain |
| `reddit-old` | Old Reddit / Markdown mode | `identity` | plain |
| `imessage` | macOS Messages.app | `md-to-plain` | plain |

## Adding a new target

1. Drop a file at `targets/<your-name>.md`.
2. Write a short prose note about the platform's paste behavior.
3. Add a fenced ` ```json ` block with `transform` and `flavors` fields.
4. If the platform needs a transform that doesn't exist, write a new
   `scripts/md-to-<your-transform>.mjs` and reference it. Add the case to
   `scripts/dispatch.sh`'s `run_transform` switch.
5. Update this index.

Available transforms: `identity`, `md-to-html`, `md-to-plain`, `md-to-mrkdwn`,
`md-to-hn`, `md-to-whatsapp`, `md-to-telegram`.

Available flavors: `html`, `plain`. Multi-flavor is fine — the OS clipboard
holds them simultaneously and the receiving editor picks the richest one it
understands.
