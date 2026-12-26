// Files behind the admin panel: posts, the vacancy list, their older versions, trash, activity log and backups.
import { readFileSync, writeFileSync, renameSync, existsSync, mkdirSync, readdirSync, appendFileSync, rmSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { cleanPost, loadPosts } from '../src/lib/content.mjs';
import { cleanVacancy, loadVacancies, MAX_ROWS } from '../src/lib/vacancies.mjs';
import { isSlug, isDate, todayIST } from '../src/lib/util.mjs';

const sha = (x) => createHash('sha256').update(x).digest('hex');
const stamp = (d = new Date()) => d.toISOString().replace(/[:.]/g, '-');
const VERSION_RE = /^\d{4}-\d{2}-\d{2}T[\d-]+Z\.json$/;
export function writeSafe(file, text) { writeFileSync(file + '.tmp', text, { flush: true }); renameSync(file + '.tmp', file); }

export function createStore(root) {
  const posts = join(root, 'content', 'posts'), data = join(root, 'data'), hist = join(data, 'history'), marks = join(data, 'posts-seen.json'), trash = join(data, 'trash'), backups = join(data, 'backups'), auditFile = join(data, 'audit.jsonl'), vacFile = join(root, 'content', 'vacancies.json');
  for (const d of [posts, hist, trash, backups]) mkdirSync(d, { recursive: true });
  const fileOf = (slug) => { if (!isSlug(slug)) throw new Error('गलत slug'); return join(posts, slug + '.json'); };
  const keep = (slug) => { const f = fileOf(slug); if (!existsSync(f)) return; const d = join(hist, slug); mkdirSync(d, { recursive: true }); writeFileSync(join(d, stamp() + '.json'), readFileSync(f)); };
  // publish.mjs names every post whose file is not what the panel wrote.
  const mark = (name, text) => { let seen = {}; try { seen = JSON.parse(readFileSync(marks, 'utf8')); } catch { /* first one */ } seen[name] = sha(text); writeSafe(marks, JSON.stringify(seen)); };
  let lastHash = 'start', count = 0;
  if (existsSync(auditFile)) { const all = readFileSync(auditFile, 'utf8').trim().split('\n'), l = all.at(-1); count = all.length; if (!readFileSync(auditFile, 'utf8').endsWith('\n')) appendFileSync(auditFile, '\n'); try { lastHash = JSON.parse(l).h; } catch { lastHash = 'broken'; } }

  const store = {
    /** One damaged file must not hide all the others: it is left out here and named by broken(). */
    list: () => loadPosts(posts, []),
    broken() { const b = []; loadPosts(posts, b); return b; },
    get(slug) { const f = fileOf(slug); return existsSync(f) ? cleanPost(JSON.parse(readFileSync(f, 'utf8'))) : null; },
    /** `was` is the slug the editor opened ('' for a new post); it stops one post from silently replacing another. */
    save(p, was) {
      const f = fileOf(p.slug);
      if (p.slug !== was && existsSync(f)) throw new Error('इस पते (slug) की पोस्ट पहले से है');
      if (was && was !== p.slug) { keep(was); keepMove(was); } else keep(p.slug);
      const text = JSON.stringify(p, null, 2) + '\n'; writeSafe(f, text); mark(p.slug, text);
    },
    trash(slug) { const f = fileOf(slug); if (!existsSync(f)) throw new Error('पोस्ट नहीं मिली'); keepMove(slug); },
    versions(slug) { fileOf(slug); const d = join(hist, slug); return existsSync(d) ? readdirSync(d).filter((x) => VERSION_RE.test(x)).sort().reverse().slice(0, 50) : []; },
    version(slug, name) { if (!VERSION_RE.test(name)) throw new Error('गलत नाम'); fileOf(slug); return cleanPost(JSON.parse(readFileSync(join(hist, slug, name), 'utf8'))); },
    /** Every row with `rev`, the fingerprint of what the browser is shown; `over` is the same for all rows whose last date has passed, '' when there are none. */
    vacancies(today) { const j = vacRead(), rows = vacRows(j); return { updatedOn: isDate(j.updatedOn) ? j.updatedOn : '', over: vacOver(rows, today).rev, rows }; },
    vacancy(id, rev) { const j = vacRead(); return vacRows(j)[vacAt(j, id, rev)].row; },
    /** `id` and `rev` name the row as it was opened; without them `row` is a new one. */
    saveVacancy(row, id = '', rev = '') {
      const j = vacRead();
      if (id || rev) { const i = vacAt(j, id, rev); vacAside(join(hist, '_vacancies'), row.id, [j.items[i]]); j.items[i] = row; }
      else if (j.items.length >= MAX_ROWS) throw new Error(`सूची में ${MAX_ROWS} भर्तियाँ हो चुकी हैं। पहले पुरानी हटाएँ`); else j.items.push(row);
      vacWrite({ ...j, updatedOn: todayIST() }); return { row, rev: revOf(row) };
    },
    dropVacancy(id, rev) { const j = vacRead(), i = vacAt(j, id, rev); vacDrop({ ...j, updatedOn: todayIST() }, id, [i]); },
    /** Removes exactly the rows the owner was shown. Readers did not see them any more, so the date of the list stays. */
    dropOver(today, rev) { const j = vacRead(), o = vacOver(vacRows(j), today); if (!o.rev || o.rev !== rev) throw moved('सूची इस बीच बदल गई है, इसलिए कुछ नहीं हटाया। दोबारा देखकर हटाएँ'); vacDrop(j, 'over', o.at); return o.at.length; },
    /** Every line carries the fingerprint of the line before it, so a removed or edited line shows up. */
    log(action, detail = '') { const e = { at: new Date().toISOString(), action, detail: String(detail).slice(0, 200), p: lastHash }; lastHash = sha(JSON.stringify(e)); appendFileSync(auditFile, JSON.stringify({ ...e, h: lastHash }) + '\n'); count++; },
    head: () => `${count}:${lastHash}`,
    audit(n = 100, mark = '') {
      if (!existsSync(auditFile)) return { ok: !mark, rows: [] };
      const rows = readFileSync(auditFile, 'utf8').trim().split('\n').filter(Boolean); let prev = 'start', ok = true; const out = [], [at, want] = mark.split(':'); if (mark) { try { if (JSON.parse(rows[at - 1]).h !== want) ok = false; } catch { ok = false; } }
      for (const r of rows) { try { const { h, ...e } = JSON.parse(r); if (e.p !== prev || sha(JSON.stringify(e)) !== h) ok = false; prev = h; out.push({ at: e.at, action: e.action, detail: e.detail }); } catch { ok = false; } }
      return { ok, rows: out.slice(-n).reverse() };
    },
    backup(extra = '') {
      const files = {}, skipped = []; const walk = (d, rel) => { for (const x of readdirSync(d, { withFileTypes: true })) { if (x.isDirectory()) walk(join(d, x.name), rel + x.name + '/'); else if (NAME.test(rel + x.name)) files[rel + x.name] = readFileSync(join(d, x.name), 'utf8'); else skipped.push(rel + x.name); } };
      walk(join(root, 'content'), 'content/');
      for (const f of ['site.config.json', 'official-domains.json']) if (existsSync(join(root, f))) files[f] = readFileSync(join(root, f), 'utf8');
      const body = JSON.stringify({ made: new Date().toISOString(), sha256: sha(JSON.stringify(files)), files });
      const name = `backup-${stamp()}.json`; writeSafe(join(backups, name), body);
      let second = ''; try { checkFiles(files); } catch (e) { second = `ध्यान दें, यह बैकअप वापस नहीं लग पाएगा: ${e.message}`; }
      if (skipped.length && !second) second = `अनजान फाइलें बैकअप में नहीं रखीं: ${skipped.slice(0, 4).join(', ')}`;
      const say = second; second = '';
      if (/^\s*[\\/]{2}/.test(extra)) second = 'नेटवर्क वाला फोल्डर नहीं चलता, दूसरी जगह सेव नहीं हुआ';
      else if (extra) { if (!existsSync(extra)) second = 'दूसरी जगह नहीं मिली, वहाँ सेव नहीं हुआ। पेन ड्राइव लगी है और उसमें वह फोल्डर बना है?'; else { writeSafe(join(extra, name), body); second = 'दूसरी जगह भी सेव'; } }
      second = [say, second].filter(Boolean).join('। ');
      const mine = readdirSync(backups).filter((x) => /^backup-[\dTZ-]+\.json$/.test(x)).sort(); const day = new Map(); for (const x of mine) if (!day.has(x.slice(7, 17))) day.set(x.slice(7, 17), x); const keepIt = new Set([...mine.slice(-20), ...[...day.values()].slice(-60)]); for (const x of mine) if (!keepIt.has(x)) rmSync(join(backups, x));
      return { name, files: Object.keys(files).length, second };
    },
    backups: () => readdirSync(backups).filter((x) => /^backup-[\dTZ-]+\.json$/.test(x)).sort().reverse(),
  };
  function keepMove(slug) { renameSync(fileOf(slug), join(trash, `${slug}.${stamp()}.json`)); }

  // The vacancy list is one file, also written by others. A change replaces its own row and leaves every other one exactly as it lies there; a damaged file is never written over.
  const moved = (m) => Object.assign(new Error(m), { code: 409 }), revOf = (row) => sha(JSON.stringify(row)).slice(0, 16);
  function vacRead() { loadVacancies(vacFile); return existsSync(vacFile) ? JSON.parse(readFileSync(vacFile, 'utf8')) : { updatedOn: '', items: [] }; }
  function vacRows(j) { return j.items.map((x) => { const row = cleanVacancy(x); return { row, rev: revOf(row) }; }); }
  function vacAt(j, id, rev) { const rows = vacRows(j), i = rows.findIndex((x) => x.row.id === id && x.rev === rev); if (i < 0) throw moved(rows.some((x) => x.row.id === id) ? 'यह भर्ती इस बीच कहीं और से बदल गई है, इसलिए कुछ नहीं किया। "भर्ती सूची" दोबारा खोलकर नया रूप देखें, फिर बदलें' : 'यह भर्ती अब सूची में नहीं है। "भर्ती सूची" दोबारा खोलें'); return i; }
  function vacOver(rows, today) { const at = rows.flatMap(({ row }, i) => (isDate(row.applyEnd) && row.applyEnd < today ? [i] : [])); return { at, rev: at.length ? sha(at.map((i) => rows[i].row.id + rows[i].rev).join()).slice(0, 16) : '' }; }
  function vacAside(dir, id, items) { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, `${isSlug(id) ? id : 'row'}.${stamp()}.json`), JSON.stringify({ items }, null, 2) + '\n', { flush: true }); }
  function vacDrop(j, id, at) { vacAside(join(trash, '_vacancies'), id, at.map((i) => j.items[i])); const gone = new Set(at); vacWrite({ ...j, items: j.items.filter((_, i) => !gone.has(i)) }); }
  function vacWrite(j) { const text = JSON.stringify(j, null, 2) + '\n'; writeSafe(vacFile, text); mark('_vacancies', text); }
  return store;
}

/** Checks a backup file and returns its contents. */
export function readBackup(text) {
  const b = JSON.parse(text);
  if (!b?.files || typeof b.made !== 'string' || sha(JSON.stringify(b.files)) !== b.sha256) throw new Error('बैकअप फाइल खराब है (fingerprint नहीं मिला)');
  return b;
}
/** The only files a backup may hold: taken from here when it is made, asked again when it comes back. */
const NAME = /^(content\/(posts|pages)\/[a-z0-9-]+\.(json|md)|content\/vacancies\.json|site\.config\.json|official-domains\.json)$/;
function checkFiles(files) {
  const box = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  for (const [name, body] of Object.entries(files)) {
    if (!NAME.test(name)) throw new Error('बैकअप में गलत फाइल नाम: ' + name);
    if (typeof body !== 'string') throw new Error('बैकअप में गलत फाइल: ' + name);
    if (!name.endsWith('.json')) continue;
    let j; try { j = JSON.parse(body); } catch { throw new Error('बैकअप में टूटी फाइल: ' + name); }
    if (name.startsWith('content/posts/') && (!isSlug(j?.slug) || `content/posts/${j.slug}.json` !== name)) throw new Error('बैकअप में गलत पोस्ट: ' + name);
    if ((name === 'content/vacancies.json' && !Array.isArray(j?.items)) || (name === 'official-domains.json' && !(Array.isArray(j?.domains) && j.domains.every((d) => typeof d?.domain === 'string'))) || (name === 'site.config.json' && !(box(j?.ads) && box(j.ads.slots) && box(j.social)))) throw new Error('बैकअप में अधूरी फाइल: ' + name);
  }
}
/** Puts a backup into `target`. Refuses names that point outside it. */
export function restoreBackup(text, target) {
  const b = readBackup(text), base = resolve(target); let n = 0; checkFiles(b.files);
  for (const [name, body] of Object.entries(b.files)) { const f = resolve(base, name); if (!f.startsWith(base + sep)) throw new Error('गलत पता'); mkdirSync(join(f, '..'), { recursive: true }); writeSafe(f, body); n++; }
  return { made: b.made, files: n };
}
