// Markdown → plain text. Strips all markup. Preserves paragraph breaks
// and bullet structure. Used for Twitter, LinkedIn feed, iMessage.

import { readStdin, parseBlocks, renderInline } from './_lib.mjs';

const tags = {
  strong: ['', ''],
  em: ['', ''],
  s: ['', ''],
  code: ['', ''],
  link: (href, text) => text && text !== href ? `${text} (${href})` : href,
  strip: { strong: true, em: true, s: true },
};

function render(blocks, depth = 0) {
  let out = '';
  for (const b of blocks) {
    switch (b.type) {
      case 'heading':
      case 'paragraph':
        out += renderInline(b.inline, tags) + '\n\n';
        break;
      case 'list': {
        let n = 1;
        for (const item of b.items) {
          const itemText = render(item, depth + 1).trimEnd();
          const prefix = b.ordered ? `${n}. ` : '• ';
          const indent = '  '.repeat(depth);
          out += indent + prefix + itemText.replace(/\n+/g, ' ') + '\n';
          n++;
        }
        out += '\n';
        break;
      }
      case 'code':
        out += b.content + '\n\n';
        break;
      case 'blockquote': {
        const inner = render(b.children).trimEnd();
        out += inner + '\n\n';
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
