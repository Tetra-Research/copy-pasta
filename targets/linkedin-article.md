# LinkedIn Article

The full LinkedIn article editor (publishing.linkedin.com) accepts HTML paste —
H1/H2/H3, bold, italic, links, lists, images. Drops inline styles and custom
fonts; flattens to LinkedIn's article schema.

For LinkedIn feed posts (the short composer on your profile/feed), use
`linkedin-post` instead — that surface strips ALL formatting.

```json
{
  "transform": "md-to-html",
  "flavors": ["html", "plain"]
}
```
