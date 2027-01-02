import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { dayText, jobText, sendDay, shortText } from '../tools/telegram-daily.mjs';
import { cardHtml, jobHtml, squareHtml } from '../tools/day-post.mjs';
import { takeKey } from '../tools/telegram-key.mjs';
import { build } from '../build.mjs';
import { channelsOf } from '../src/lib/taxonomy.mjs';
import { sandbox, post, ROOT, TODAY } from './helpers.mjs';

const KEY = '123456789:' + 'a'.repeat(35), site = { name: 'TestSite', url: 'https://test-portal.in' };
const row = (o) => ({ id: 'a', title: 'clerk of the board', state: 'bihar', posts: 10, quals: ['12th'], applyStart: '', applyEnd: '2027-01-20', addedOn: '2027-01-01', notice: 'https://bpsc.bihar.gov.in/n.pdf', ...o });
const home = (t, { rows = [row({ addedOn: TODAY })], key = true } = {}) => {
  const dir = sandbox(t, { config: { social: { telegram: 'https://t.me/testkanal' } } }); mkdirSync(join(dir, 'data'));
  writeFileSync(join(dir, 'content', 'vacancies.json'), JSON.stringify({ items: rows.map((r) => ({ org: 'Test Board', kind: 'regular', mode: 'online', level: 'state', apply: 'https://bpsc.bihar.gov.in/a', checkedOn: TODAY, ...r })), updatedOn: TODAY }));
  if (key) writeFileSync(join(dir, 'data', 'telegram.key'), 'locked'); return dir;
};

test('the message of the day: new ones, then those that close in two days, no link to a site that is not online', () => {
  const t = dayText([row({ addedOn: TODAY }), row({ id: 'b', title: 'driver', applyEnd: '2027-01-06' }), row({ id: 'c', title: 'late one', applyEnd: '2027-01-19' }), row({ id: 'd', title: 'not open', addedOn: TODAY, applyStart: '2027-01-09' }), row({ id: 'e', title: 'asked', addedOn: TODAY, notice: 'https://ask.gov.in/x' })], { today: TODAY, site, ask: (u) => u.includes('ask.') });
  assert.match(t, /NEW TODAY\n• Clerk Of The Board\n  Bihar, 10 Posts, 12th, Last Date 20 January 2027\n  Notice: https:\/\/bpsc/); assert.match(t, /CLOSING SOON\n• Driver/);
  assert.doesNotMatch(t, /Late One|Not Open|Asked|test-portal/); assert.match(t, /Private Service, Not Government/); assert.match(dayText([row({ addedOn: TODAY })], { today: TODAY, site, online: true }), /https:\/\/test-portal\.in\/sabhi-bharti\//);
  assert.equal(dayText([row()], { today: TODAY, site }), ''); assert.ok(dayText(Array.from({ length: 60 }, (_, i) => row({ id: 'x' + i, title: 'T'.repeat(130), addedOn: TODAY, notice: 'https://bpsc.bihar.gov.in/' + 'n'.repeat(200) })), { today: TODAY, site }).length < 4096, 'Telegram takes 4096 letters');
});
test('it goes out once a day, the key never shows, and a refusal leaves the day open', async (t) => {
  const dir = home(t), sent = [], seen = join(dir, 'data', 'telegram-daily.json'), go = (fetchFn, key = () => KEY) => sendDay({ root: dir, day: TODAY, key, fetchFn }), yes = async (u, o) => { sent.push([u, JSON.parse(o.body)]); return { json: async () => ({ ok: true }) }; };
  const no = await go(async () => ({ json: async () => ({ ok: false, description: 'bad ' + KEY }) })); assert.equal(no.ok, false); assert.ok(!no.text.includes(KEY)); assert.notEqual(JSON.parse(readFileSync(seen, 'utf8')).on, TODAY);
  assert.equal((await go(yes, () => 'rubbish')).ok, false); assert.equal(sent.length, 0);
  assert.equal((await go(yes)).ok, true); assert.equal(sent[0][1].chat_id, '@testkanal'); assert.match(sent[0][1].text, /Clerk Of The Board/); assert.match((await go(yes)).text, /already sent/); assert.equal(sent.length, 1);
  assert.ok(!readFileSync(seen, 'utf8').includes(KEY)); writeFileSync(seen, JSON.stringify({ on: '2027-01-01', planned: [TODAY] })); assert.match((await go(yes)).text, /scheduled in Telegram itself/); assert.equal(sent.length, 1, 'a day that waits in Telegram is not sent a second time');
});
test('the other channels: X gets at most 280 letters without an address, the picture shows the biggest jobs and no markup from a title', () => {
  const o = { today: TODAY, site: { name: 'TestSite', social: { telegram: 'https://t.me/testkanal' } } }, rows = Array.from({ length: 5 }, (_, i) => row({ id: 'x' + i, title: `Clerk <b>${i}</b> ` + 'of the long board '.repeat(6), posts: 100 * (i + 1), addedOn: TODAY }));
  const s = shortText(rows, o); assert.ok(s.length <= 280 && s.includes('500 Posts'), s); assert.doesNotMatch(s, /http/); assert.match(s, /Private Service, Not Government$/);
  const late = [row({ title: 'Clerk', addedOn: TODAY, late: true })]; assert.match(dayText(late, o), /With Late Fee/); assert.match(shortText(late, o), /, Late Fee/); assert.match(cardHtml(late, o), /, Late Fee/); assert.doesNotMatch(dayText(rows, o), /Late Fee/); assert.match(dayText(rows, o), /\n\n#GovernmentJobs #SarkariNaukri #\w+Jobs$/);
  const v = squareHtml(o.site, 'T', 'S', [['<i>good</i>', 'bad']], 'versus'); assert.match(v, /<ul class="versus"><li><p>&lt;i&gt;good&lt;\/i&gt;<\/p><p>bad<\/p><\/li>/);
  const c = cardHtml(rows, o); assert.equal(c.match(/<svg/g).length, 2, 'our mark and the faint one'); assert.match(c, /width:1080px;height:1080px/); assert.equal(c.match(/<li>/g).length, 5); assert.ok(c.indexOf('500 Posts') < c.indexOf('100 Posts')); assert.match(c, /&lt;b&gt;/i); assert.match(c, /t\.me\/testkanal/); assert.match(c, /Private Service, Not Government/);
  assert.match(shortText([row({ title: 'constable (ex-servicemen) (10 posts)', addedOn: TODAY })], o), /Constable \(Ex-Servicemen\): 10 Posts/i);
  assert.equal(shortText([row()], o), '');
});
test('a lost answer is not sent again on the same day; without a key nothing is sent and nothing is wrong', async (t) => {
  const dir = home(t), lost = () => sendDay({ root: dir, day: TODAY, key: () => KEY, fetchFn: async () => { throw new Error(KEY); } }); const r = await lost(); assert.equal(r.ok, false); assert.ok(!r.text.includes(KEY)); assert.match((await lost()).text, /already sent/);
  const none = await sendDay({ root: home(t, { key: false }), day: TODAY, fetchFn: () => assert.fail('sent') }); assert.equal(none.ok, true); assert.match(none.text, /not entered yet/);
});
test('channels: the home page and the foot of every page show those with an address, and the real settings have them all', (t) => {
  const dir = sandbox(t, { posts: [post()], config: { social: { telegram: 'https://t.me/testkanal', youtube: '' } } }), f = build({ root: dir, write: false, today: TODAY }).files;
  assert.match(String(f.get('index.html')), /<b>Follow Us<\/b>/); for (const p of ['index.html', 'about/index.html']) { assert.match(String(f.get(p)), /href="https:\/\/t\.me\/testkanal"/); assert.doesNotMatch(String(f.get(p)), /YouTube/); }
  assert.deepEqual(channelsOf(JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'))).map(([k]) => k), ['telegram', 'telegramBot', 'whatsapp', 'youtube', 'instagram', 'facebook', 'x', 'linkedin', 'github']);
});
test('the key window: takes the newest key out of a copied chat, refuses an old or foreign one, locks it, empties the clipboard and never shows it', async (t) => {
  const dir = sandbox(t), OLD = '123456789:' + 'o'.repeat(35), OTHER = '999999999:' + 'x'.repeat(35), said = [], saved = []; let n = 0, emptied = 0;
  const copies = ['hello', `Use this token ${OLD}`, OTHER, `old ${OLD}\nYour token was replaced\n${KEY}`], who = { [OTHER]: 'some_bot', [KEY]: 'FormDarpan_post_bot' };
  const ok = await takeKey({ root: dir, wait: 1, minutes: 1, say: (x) => said.push(x), read: () => copies[Math.min(n++, 3)], empty: () => emptied++, save: (k, f) => { saved.push([k, f]); return true; }, send: async () => ({ text: 'sent' }), fetchFn: async (u) => { const k = /bot(.+)\/getMe/.exec(u)[1]; return { json: async () => (who[k] ? { ok: true, result: { username: who[k] } } : { ok: false }) }; } });
  assert.equal(ok, true); assert.deepEqual(saved, [[KEY, join(dir, 'data', 'telegram.key')]]); assert.equal(emptied, 3); const all = said.join('\n'); for (const k of [OLD, OTHER, KEY]) assert.ok(!all.includes(k)); assert.match(all, /Does Not Work Any More/); assert.match(all, /Another Bot/); assert.match(all, /SAVED[\s\S]*sent/);
  assert.equal(await takeKey({ root: dir, wait: 1, minutes: 0.0005, say() {}, read: () => 'nothing', save: () => assert.fail('saved') }), false);
});
test('one job, one message: facts on lines of their own, unknown ones say so, late fee and a later start are named, text in the picture is safe', () => {
  const o = { today: TODAY, site: { name: 'TestSite', social: { telegram: 'https://t.me/testkanal' } } }, r = row({ org: 'test board', mode: 'online', note: 'only for women', apply: 'https://bpsc.bihar.gov.in/a', posts: 1200 }), t = jobText(r, o);
  for (const x of ['Clerk Of The Board\n\nOffice: Test Board\nPosts: 1,200\nState: Bihar\nQualification: 12th\nLast Date: 20 January 2027\nHow: Online', 'Good To Know: Only For Women', 'Official Notice: https://bpsc.bihar.gov.in/n.pdf\nApply: https://bpsc.bihar.gov.in/a', 'Private Service, Not Government', '#BiharJobs']) assert.ok(t.includes(x), x);
  const other = jobText(row({ org: 'x', posts: 0, applyEnd: '', applyStart: '2027-01-30', quals: [] }), o); assert.match(other, /Posts: See The Notice/); assert.match(other, /Last Date: See The Notice/); assert.match(other, /Form Starts: 30 January 2027/); assert.ok(!/Qualification|undefined|Apply:|Good To Know/.test(other));
  assert.match(jobText(row({ org: 'x', late: true }), o), /With Late Fee/); assert.match(jobHtml(row({ org: 'x', late: true }), o), /With Late Fee/); assert.ok(!jobHtml(row({ org: 'x', title: '<b>x' }), o).includes('<b>x'));
});
