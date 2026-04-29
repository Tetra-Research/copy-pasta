import MarkdownIt from 'markdown-it';

export async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

export function parseBlocks(src) {
  const md = new MarkdownIt({ html: false, linkify: false, breaks: false });
  const tokens = md.parse(src, {});
  return tokensToBlocks(tokens);
}

function tokensToBlocks(tokens) {
  const blocks = [];
  let i = 0;
  while (i < tokens.length) {
    const t = tokens[i];
    switch (t.type) {
      case 'heading_open': {
        const level = Number(t.tag.slice(1));
        const inline = tokens[i + 1];
        blocks.push({ type: 'heading', level, inline: inline.children || [] });
        i += 3;
        break;
      }
      case 'paragraph_open': {
        const inline = tokens[i + 1];
        blocks.push({ type: 'paragraph', inline: inline.children || [] });
        i += 3;
        break;
      }
      case 'bullet_list_open':
      case 'ordered_list_open': {
        const ordered = t.type === 'ordered_list_open';
        const closeType = ordered ? 'ordered_list_close' : 'bullet_list_close';
        const items = [];
        i++;
        while (i < tokens.length && tokens[i].type !== closeType) {
          if (tokens[i].type === 'list_item_open') {
            const itemTokens = [];
            i++;
            let depth = 1;
            while (i < tokens.length && depth > 0) {
              if (tokens[i].type === 'list_item_open') depth++;
              if (tokens[i].type === 'list_item_close') { depth--; if (depth === 0) break; }
              itemTokens.push(tokens[i]);
              i++;
            }
            items.push(tokensToBlocks(itemTokens));
          }
          i++;
        }
        blocks.push({ type: 'list', ordered, items });
        i++;
        break;
      }
      case 'fence':
      case 'code_block': {
        blocks.push({ type: 'code', lang: t.info || '', content: t.content.replace(/\n$/, '') });
        i++;
        break;
      }
      case 'blockquote_open': {
        const inner = [];
        i++;
        let depth = 1;
        while (i < tokens.length && depth > 0) {
          if (tokens[i].type === 'blockquote_open') depth++;
          if (tokens[i].type === 'blockquote_close') { depth--; if (depth === 0) break; }
          inner.push(tokens[i]);
          i++;
        }
        blocks.push({ type: 'blockquote', children: tokensToBlocks(inner) });
        i++;
        break;
      }
      case 'hr':
        blocks.push({ type: 'hr' });
        i++;
        break;
      default:
        i++;
    }
  }
  return blocks;
}

// Render inline tokens with platform-specific tags.
// tags = {
//   strong: ['*','*'],
//   em: ['_','_'],
//   s: ['~','~'],
//   code: ['`','`'],
//   link: (href, text) => string,
//   strip: { strong?: bool, em?: bool, s?: bool }   // when set, drop marker but keep text
// }
export function renderInline(children, tags) {
  let out = '';
  let inLink = false;
  let linkHref = '';
  let linkText = '';

  const append = (s) => { if (inLink) linkText += s; else out += s; };
  const wrap = (kind) => {
    if (tags.strip && tags.strip[kind]) return ['', ''];
    return tags[kind];
  };

  for (const c of children) {
    switch (c.type) {
      case 'strong_open':  { const [a] = wrap('strong'); append(a); break; }
      case 'strong_close': { const [, b] = wrap('strong'); append(b); break; }
      case 'em_open':      { const [a] = wrap('em'); append(a); break; }
      case 'em_close':     { const [, b] = wrap('em'); append(b); break; }
      case 's_open':       { const [a] = wrap('s'); append(a); break; }
      case 's_close':      { const [, b] = wrap('s'); append(b); break; }
      case 'code_inline':  append(tags.code[0] + c.content + tags.code[1]); break;
      case 'link_open':    inLink = true; linkHref = c.attrGet('href') || ''; linkText = ''; break;
      case 'link_close':   inLink = false; out += tags.link(linkHref, linkText); break;
      case 'text':         append(c.content); break;
      case 'softbreak':    append('\n'); break;
      case 'hardbreak':    append('\n'); break;
    }
  }
  return out;
}
