// A deliberately tiny text format. The text is escaped FIRST, so no HTML typed into a post can ever run.
// Supported: ## heading, ### heading, - list, 1. list, | table |, **bold**, [label](https://link) and [label](/page/).
import { esc, publicUrl, raw, langOf, BODY_LINK } from './util.mjs';

function inline(t) {
  let s = esc(t);
  s = s.replace(BODY_LINK, (m, label, hrefEsc) => {
    const href = hrefEsc.replace(/&amp;/g, '&');
    if (/^\/(?!\/)[\w\-/.#?=&%]*$/.test(href)) return `<a href="${esc(href)}">${label}</a>`;
    if (/^mailto:[\w.+-]+@[\w.-]+$/.test(href)) return `<a href="${esc(href)}">${label}</a>`;
    const u = publicUrl(href);
    return u ? `<a href="${esc(u)}" rel="noopener" target="_blank">${label}</a>` : label;
  });
  return s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
}

export function md(text, { base = 2 } = {}) {
  const lines = String(text ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n');
  const out = [];
  let para = [],
    list = null,
    table = null;
  const flush = () => {
    if (para.length) {
      out.push(`<p${langOf(para.join(' '))}>${para.map(inline).join('<br>')}</p>`);
      para = [];
    }
    if (list) {
      out.push(`<${list.tag}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`);
      list = null;
    }
    if (table?.length) {
      const [head, ...rows] = table;
      const w = head.length;
      out.push(
        `<div class="tw" role="region" tabindex="0" aria-label="तालिका"><table><thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${Array.from({ length: w }, (_, i) => `<td>${inline(r[i] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
      );
    }
    table = null;
  };
  for (const line of lines) {
    const t = line.trim();
    let m;
    if (!t) {
      flush();
      continue;
    }
    if ((m = /^(#{2,3})\s+(.+)$/.exec(t))) {
      flush();
      const l = Math.min(6, base + m[1].length - 2);
      out.push(`<h${l}>${inline(m[2])}</h${l}>`);
      continue;
    }
    if (/^\|.*\|$/.test(t)) {
      if (!table) {
        flush();
        table = [];
      }
      if (!/^\|[\s:|-]+\|$/.test(t))
        table.push(
          t
            .slice(1, -1)
            .split('|')
            .map((c) => c.trim()),
        );
      continue;
    }
    if ((m = /^[-*]\s+(.+)$/.exec(t))) {
      if (list?.tag !== 'ul') {
        flush();
        list = { tag: 'ul', items: [] };
      }
      list.items.push(m[1]);
      continue;
    }
    if ((m = /^\d+[.)]\s+(.+)$/.exec(t))) {
      if (list?.tag !== 'ol') {
        flush();
        list = { tag: 'ol', items: [] };
      }
      list.items.push(m[1]);
      continue;
    }
    if (list || table) flush();
    para.push(t);
  }
  flush();
  return raw(out.join('\n'));
}
