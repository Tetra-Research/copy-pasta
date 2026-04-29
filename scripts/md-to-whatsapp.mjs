// Markdown → WhatsApp markup.
// WhatsApp: *bold*, _italic_, ~strike~, ```mono```, no headings, no links-as-text.

import { readStdin, parseBlocks, renderInline } from './_lib.mjs';

const tags = {
  strong: ['*', '*'],
  em: ['_', '_'],
  s: ['~', '~'],
  code: ['```', '```'],
  link: (href, text) => text && text !== href ? `${text} ${href}` : href,
};

function render(blocks, depth = 0) {
  let out = '';
  for (const b of blocks) {
    switch (b.type) {
      case 'heading':
        out += `*${renderInline(b.inline, tags)}*\n\n`;
        break;
      case 'paragraph':
        out += renderInline(b.inline, tags) + '\n\n';
        break;
      case 'list': {
        let n = 1;
        for (const item of b.items) {
          const itemText = render(item, depth + 1).trimEnd();
          const prefix = b.ordered ? `${n}. ` : '• ';
          out += '  '.repeat(depth) + prefix + itemText.replace(/\n+/g, ' ') + '\n';
          n++;
        }
        out += '\n';
        break;
      }
      case 'code':
        out += '```\n' + b.content + '\n```\n\n';
        break;
      case 'blockquote':
        out += render(b.children).trimEnd() + '\n\n';
        break;
      case 'hr':
        out += '---\n\n';
        break;
    }
  }
  return out;
}

const src = await readStdin();
process.stdout.write(render(parseBlocks(src)).trimEnd() + '\n');
