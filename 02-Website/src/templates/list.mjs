import { html } from '../lib/util.mjs';
import { layout, band } from './layout.mjs';
import { newsItem, rows as rowList } from './parts.mjs';
import { byLevel, LIST } from './vacancies.mjs';

export const PER_PAGE = 50;

/** One list (kind of post, state, schooling or exam), split into pages. Open vacancies come first, on page one only. Returns [{path, html}]. */
export function listPages(ctx, { base, title, desc, intro, posts, rows = [], grouped = false, query = '', thin = false }) {
  const top = rows.slice(0, 100), shown = new Set(top.map((r) => r.page)), news = posts.filter((p) => !shown.has(`/${p.slug}/`)), n = Math.max(1, Math.ceil(news.length / PER_PAGE));
  const url = (i) => (i === 1 ? base : `${base}page/${i}/`);
  return Array.from({ length: n }, (_, k) => {
    const i = k + 1, part = news.slice(k * PER_PAGE, i * PER_PAGE), open = i === 1 && rows.length > 0;
    const body = html`${band(title, part.length || open ? intro : '', [[base, title]])}<div class="w">
${open ? html`${grouped ? byLevel(ctx, top, rows) : html`<section class="lvl${rows.length > top.length ? ' cut' : ''}"><h2>खुली भर्तियाँ</h2>${rowList(ctx, top)}</section>`}<a class="more" href="${LIST}${query}">${rows.length > top.length ? `सभी ${rows.length} खुली भर्तियाँ देखें और छाँटें` : 'इन्हें खोजें और छाँटें'}</a>` : ''}
${part.length ? html`<section class="news">${rows.length ? html`<h2>${open ? 'दूसरी सूचनाएँ' : 'सूचनाएँ'}</h2>` : ''}<ul>${part.map((p) => newsItem(ctx, p))}</ul></section>` : open ? '' : html`<p class="empty">अभी कोई सूचना नहीं। नई सूचना आते ही यहीं दिखेगी।</p>`}
${n > 1 ? html`<nav class="pages" aria-label="पेज">${i > 1 ? html`<a href="${url(i - 1)}" rel="prev">पिछला पेज</a>` : ''}<span>पेज ${i} / ${n}</span>${i < n ? html`<a href="${url(i + 1)}" rel="next">अगला पेज</a>` : ''}</nav>` : ''}</div>`;
    return { path: url(i), html: layout(ctx, { title: i > 1 ? `${title} (पेज ${i})` : title, desc: i > 1 ? `${desc} पेज ${i}, पुरानी सूचनाएँ।` : desc, path: url(i), body, crumbs: [[base, title]], noindex: thin || (!part.length && !open) }) };
  });
}
