// Markdown → Slack mrkdwn.
// Slack syntax: *bold*, _italic_, ~strike~, `code`, ```fenced```, <url|text>.
// Headings flatten to *bold line*. No nested formatting in Slack — best-effort.

import { readStdin, parseBlocks, renderInline } from './_lib.mjs';

const tags = {
  strong: ['*', '*'],
  em: ['_', '_'],
  s: ['~', '~'],
  code: ['`', '`'],
  link: (href, text) => `<${href}|${text || href}>`,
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
          const indent = '  '.repeat(depth);
          out += indent + prefix + itemText.replace(/\n/g, '\n' + indent + '  ') + '\n';
          n++;
        }
        out += '\n';
        break;
      }
      case 'code':
        out += '```\n' + b.content + '\n```\n\n';
        break;
      case 'blockquote': {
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
