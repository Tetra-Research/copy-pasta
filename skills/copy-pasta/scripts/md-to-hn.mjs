// Markdown → Hacker News flat text.
// HN supports *italic* (single asterisks). No bold, no strikethrough, no headings,
// no inline code formatting. Code blocks: 2-space indent. Paragraphs: blank line.
// Links: bare URL (HN autolinks).

import { readStdin, parseBlocks, renderInline } from './_lib.mjs';

const tags = {
  strong: ['', ''],            // HN has no bold; drop the markers
  em: ['*', '*'],              // single asterisk italic
  s: ['', ''],                 // no strikethrough
  code: ['', ''],              // no inline code formatting; show raw content
  link: (href, text) => text && text !== href ? `${text} (${href})` : href,
  strip: { strong: true, s: true },
};

function render(blocks, depth = 0) {
  let out = '';
  for (const b of blocks) {
    switch (b.type) {
      case 'heading':
        // No headings on HN — just render as a paragraph, no special weight.
        out += renderInline(b.inline, tags) + '\n\n';
        break;
      case 'paragraph':
        out += renderInline(b.inline, tags) + '\n\n';
        break;
      case 'list': {
        let n = 1;
        for (const item of b.items) {
          const itemText = render(item, depth + 1).trimEnd();
          const prefix = b.ordered ? `${n}. ` : '- ';
          const indent = '  '.repeat(depth);
          out += indent + prefix + itemText.replace(/\n+/g, ' ') + '\n';
          n++;
        }
        out += '\n';
        break;
      }
      case 'code': {
        // 2-space indent, blank lines around.
        const indented = b.content.split('\n').map(l => '  ' + l).join('\n');
        out += indented + '\n\n';
        break;
      }
      case 'blockquote': {
        // HN has no blockquote. Render content with > prefix as a visual cue.
        const inner = render(b.children).trimEnd();
        out += inner.split('\n').map(l => '> ' + l).join('\n') + '\n\n';
        break;
      }
      case 'hr':
        out += '---\n\n';
        break;
    }
  }
  return out;
}

const src = await readStdin();
process.stdout.write(render(parseBlocks(src)).trimEnd() + '\n');
