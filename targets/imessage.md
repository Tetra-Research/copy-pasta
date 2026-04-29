# iMessage / Messages.app

Plain text + emoji. macOS 14+ supports some bold/italic via paste of styled
text, but the most reliable behavior is plain text with paragraph breaks.

For emphasis: use `--unicode-bold` opt-in if you want 𝐛𝐨𝐥𝐝 to come through.

```json
{
  "transform": "md-to-plain",
  "flavors": ["plain"]
}
```
