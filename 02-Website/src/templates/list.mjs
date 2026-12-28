import { html } from '../lib/util.mjs';
import { layout, band } from './layout.mjs';
import { newsItem, rows as rowList, duo } from './parts.mjs';
import { byLevel, LIST } from './vacancies.mjs';

export const PER_PAGE = 50;

/** One list (kind of post, state, schooling or exam), split into pages. `h1` is its name on the page, `crumb` the short one in the way back, `title` the one for search engines. Open vacancies come first, on page one only. Returns [{path, html}]. */
export function listPages(
  ctx,
  { base, title, h1 = title, crumb = title, desc, intro, introEn = '', posts, rows = [], grouped = false, query = '', thin = false },
) {
  const top = rows.slice(0, 100),
    shown = new Set(top.map((r) => r.page)),
    news = posts.filter((p) => !shown.has(`/${p.slug}/`)),
    n = Math.max(1, Math.ceil(news.length / PER_PAGE));
  const url = (i) => (i === 1 ? base : `${base}page/${i}/`);
  return Array.from({ length: n }, (_, k) => {
    const i = k + 1,
      part = news.slice(k * PER_PAGE, i * PER_PAGE),
      open = i === 1 && rows.length > 0;
    const body = html`${band(h1, part.length || open ? intro : '', [[base, crumb]], part.length || open ? introEn : '')}<div class="w">
${open ? html`${grouped ? byLevel(ctx, top, rows) : html`<section class="lvl${rows.length > top.length ? ' cut' : ''}"><h2>${duo('Open Jobs', 'खुली भर्तियाँ')}</h2>${rowList(ctx, top)}</section>`}<a class="more" href="${LIST}${query}">${rows.length > top.length ? `सभी ${rows.length} Jobs देखें, Filter लगाएँ` : 'इनमें Search करें, Filter लगाएँ'}</a>` : ''}
${part.length ? html`<section class="news">${rows.length ? html`<h2>${open ? duo('More Updates', 'दूसरी सूचनाएँ') : duo('Updates', 'सूचनाएँ')}</h2>` : ''}<ul>${part.map((p) => newsItem(ctx, p))}</ul></section>` : open ? '' : html`<p class="empty">अभी कोई Update नहीं। नई Update आते ही यहीं दिखेगी। <i lang="en">Nothing here yet. New updates will appear on this page.</i></p>`}
${n > 1 ? html`<nav class="pages" aria-label="Pages">${i > 1 ? html`<a href="${url(i - 1)}" rel="prev">पिछला Page</a>` : ''}<span>Page ${i} / ${n}</span>${i < n ? html`<a href="${url(i + 1)}" rel="next">अगला Page</a>` : ''}</nav>` : ''}</div>`;
    return {
      path: url(i),
      html: layout(ctx, {
        title: i > 1 ? `${title} (Page ${i})` : title,
        desc: i > 1 ? `${desc} Page ${i}, पुरानी सूचनाएँ।` : desc,
        path: url(i),
        body,
        crumbs: [[base, crumb]],
        noindex: thin || (!part.length && !open),
      }),
    };
  });
}
