import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import * as totp from '../admin/totp.mjs';
import { qr } from '../admin/qr.mjs';
import { createAuth, passwordProblem, SCRYPT, ARGON } from '../admin/auth.mjs';
import { openAt } from '../admin/server.mjs';
import { ROOT } from './helpers.mjs';

const PW = 'neela-hathi-udta-patang', cost = { N: 1024, r: 8, p: 1 }; // light setting: only the tests use it
async function ready(t) {
  const dir = mkdtempSync(join(tmpdir(), 'auth-')); t.after(() => rmSync(dir, { recursive: true, force: true }));
  const clock = { t: Date.parse('2027-01-05T06:00:00Z') }, file = join(dir, 'admin.json'), opt = { now: () => clock.t, cost };
  const a = createAuth(file, opt); const { secret, codes } = await a.setupStart(a.setupCode, PW); const s = a.setupFinish(totp.codeAt(secret, Math.floor(clock.t / 30000)));
  const code = () => totp.codeAt(secret, Math.floor(clock.t / 30000));
  return { a, clock, file, opt, secret, codes, s, code };
}

test('one-time codes match the official RFC 6238 examples', () => {
  const secret = totp.base32(Buffer.from('12345678901234567890'));
  for (const [time, want] of [[59, '94287082'], [1111111109, '07081804'], [1234567890, '89005924'], [20000000000, '65353130']]) assert.equal(totp.codeAt(secret, Math.floor(time / 30), 8), want);
  assert.deepEqual(totp.unbase32(totp.base32(Buffer.from('hello'))), Buffer.from('hello'));
});
test('a well-known phrase is no password, however long; four unrelated words of the same kind are', () => {
  for (const p of ['correcthorsebatterystaple', 'Correct Horse Battery Staple', 'c0rrect-h0rse-battery-staple!', 'thequickbrownfox', 'The quick brown fox 2027', 'maytheforcebewithyou', 'M@yTheForceBeWithYou1', 'thisismypassword', 'iloveyouforever', 'trustnoone1234', 'dilwale dulhania le jayenge', 'saare jahan se achha', 'jai jawan jai kisan', 'mujhe nahi pata 123', '\u0938\u093e\u0930\u0947 \u091c\u0939\u093e\u0901 \u0938\u0947 \u0905\u091a\u094d\u091b\u093e', '\u091c\u092f \u091c\u0935\u093e\u0928 \u091c\u092f \u0915\u093f\u0938\u093e\u0928', '\u092e\u0941\u091d\u0947 \u0928\u0939\u0940\u0902 \u092a\u0924\u093e \u0939\u0948', '\u0916\u0941\u0932 \u091c\u093e \u0938\u093f\u092e \u0938\u093f\u092e', 'correct1horse2battery3staple', 'correct horse battery 5 staple', 'horse battery staple correct', 'dilwale dulhaniya le jayenge', 'never gonna give you up', 'zindagi na milegi dobara', 'we will rock you 2027', '\u0917\u0923\u092a\u0924\u093f \u092c\u092a\u094d\u092a\u093e \u092e\u094b\u0930\u092f\u093e']) assert.ok(passwordProblem(p), p);
  for (const p of ['horse lamp river spoon', 'battery cloud mango stairs', 'fox violin copper meadow', '\u091f\u092e\u093e\u091f\u0930 \u091d\u094b\u0932\u093e \u092c\u093e\u0926\u0932 \u0915\u0941\u0930\u094d\u0938\u0940', 'jahaz tamatar kursi badal']) assert.equal(passwordProblem(p), '', p);
});
test('password rules', () => { assert.deepEqual([SCRYPT.N, SCRYPT.r, SCRYPT.p], [131072, 8, 1]); for (const p of ['short', 'aaaaaaaaaaaaaaaa', 'password123456', 'admin1234567890', 'P@ssw0rd@Patna', 'Cr1cket@India2026', 'jaimatadi@786786', '']) assert.ok(passwordProblem(p), p); assert.equal(passwordProblem(PW), ''); });
test('weak passwords are refused by kind, not only by name', () => {
  const kinds = {
    'a known word with look-alike signs, at any length': ['P@ssw0rdP@ssw0rd', 'P@ssw0rd-P@ssw0rd-P@ssw0rd', '@dm1n1str@t0r@dm1n', 'letmeinletmein12', 'we1come-we1come-2027', 'S@rk@r1-N@ukr1-2027', 'p.a.s.s.w.o.r.d.1.2.3', '\u092a\u093e\u0938\u0935\u0930\u094d\u092112345\u092a\u093e\u0938\u0935\u0930\u094d\u0921'],
    'rows of keys, both ways and joined': ['qwertyuiopasdfgh', 'poiuytrewqlkjhgf', 'mnbvcxzlkjhgfdsa', 'qweasdzxcrtyfgh', '1qaz2wsx3edc4rfv', 'zaq1xsw2cde3vfr4', '1q2w3e4r5t6y7u8i', 'q1w2e3r4t5y6u7i8', '!@#$%^&*()_+qwerty', 'qwerty-asdfgh-zxcvbn'],
    'a piece again and again': ['ravikumarravikumar', 'ravi-kumar-ravi-kumar', 'neelam1neelam2neelam3', 'Xk7pQzXk7pQzXk7pQz', 'hathihathihathi'],
    'counting and the alphabet': ['abcdefghijklmnop', 'zyxwvutsrqponmlk', 'aabbccddeeffgghh', 'a1b2c3d4e5f6g7h8', 'abc123xyz789def456', '1234567890987654', '\u0915\u0916\u0917\u0918\u091a\u091b\u091c\u091d\u091f\u0920\u0921\u0922'],
    'keys taken in turn from two rows': ['1a2s3d4f5g6h7j8k', 'a1s2d3f4g5h6j7k8', '1z2x3c4v5b6n7m8', 'z1x2c3v4b5n6m7', 'k8j7h6g5f4d3s2a1', '1z2x3c4v-1a2s3d4f'],
    'blocks of the same sign': ['xxxxkkkkppppmmmm', 'xxkkppmmqqzzttrr', 'xxx-kkk-ppp-mmm-qqq', '7777qqqq$$$$mmmm', '\u0915\u0915\u0915\u0916\u0916\u0916\u0917\u0917\u0917\u0918\u0918\u0918'],
    'the same with Hindi digits': ['\u0967\u0968\u0969\u096a\u096b\u096c\u096d\u096e\u096f\u0966\u0967\u0968', 'neela \u0967\u0968\u0969\u096a\u096b\u096c \u096f\u096e\u096d\u096c\u096b\u096a', 'patna@\u096f\u096e\u096d\u096c\u096b\u0967\u0968\u0969\u096a\u096b', '\u0930\u0935\u093f\u0968\u0966\u0968\u096d\u0915\u0941\u092e\u093e\u0930\u0967\u096f\u096f\u0966'],
    'the name of the site': ['FormDarpan@2027', 'F0rmD@rp@n-F0rmD@rp@n', 'formdarpanportal!', 'form-darpan-form-darpan', '\u092b\u0949\u0930\u094d\u092e \u0926\u0930\u094d\u092a\u0923 2027'],
  };
  for (const [kind, l] of Object.entries(kinds)) for (const p of l) assert.ok(passwordProblem(p), kind + ': ' + p);
});
test('real passphrases pass, in Latin and Hindi letters, also with a common word among them', () => {
  for (const p of ['neela hathi udta patang', 'copper horse battery window', 'tamatar-jhola-badal-kursi', 'chaand4taare-nadi-pahaad', 'purana lota meetha aangan', 'winter copper lantern pigeon', 'cricket jhola badal tamatar', 'patna wali laal cycle hawa', 'google nahin kabutar chitthi', 'master of seven quiet rivers', 'monkey umbrella violin glacier', 'student defines first property', 'Barish2027 kaagaz naav mendhak', 'jhoom barabar chirag samosa',
    '\u0928\u0940\u0932\u093e \u0939\u093e\u0925\u0940 \u0909\u0921\u093c\u0924\u0940 \u092a\u0924\u0902\u0917', '\u0906\u092e \u0928\u0940\u092e \u091c\u0932 \u0930\u0947\u0924', '\u092c\u093f\u0939\u093e\u0930 \u0935\u093e\u0932\u0940 \u0932\u093e\u0932 \u0938\u093e\u0907\u0915\u093f\u0932 \u0939\u0935\u093e', '\u092a\u0941\u0930\u093e\u0928\u093e \u0932\u094b\u091f\u093e \u092e\u0940\u0920\u093e \u0906\u0901\u0917\u0928', '\u091f\u092e\u093e\u091f\u0930 \u091d\u094b\u0932\u093e \u092c\u093e\u0926\u0932 \u0915\u0941\u0930\u094d\u0938\u0940', '\u091a\u093f\u091f\u094d\u0920\u0940-\u0915\u092c\u0942\u0924\u0930-\u0932\u093e\u0932\u091f\u0947\u0928-\u0928\u0926\u0940', '7#kQ9$2mP!4xR&8z', 'h7R2kq94TzVw31bN']) assert.equal(passwordProblem(p), '', p);
});
test('names, gods, slogans, counting and exam words are no password; four or five unrelated words still are, in both scripts', () => {
  for (const p of ['\u0930\u0935\u093f\u0915\u0941\u092e\u093e\u0930\u0938\u093f\u0902\u0939', '\u0938\u0941\u0928\u0940\u0924\u093e \u0926\u0947\u0935\u0940 1990', '\u0935\u0928\u094d\u0926\u0947 \u092e\u093e\u0924\u0930\u092e\u094d', '\u0935\u0902\u0926\u0947 \u092e\u093e\u0924\u0930\u092e 1947', '\u0939\u0930 \u0939\u0930 \u092e\u0939\u093e\u0926\u0947\u0935', '\u0939\u0928\u0941\u092e\u093e\u0928 \u091a\u093e\u0932\u0940\u0938\u093e', '\u090f\u0915 \u0926\u094b \u0924\u0940\u0928 \u091a\u093e\u0930', '\u092e\u0947\u0930\u093e \u092d\u093e\u0930\u0924 \u092e\u0939\u093e\u0928', '\u092c\u093f\u0939\u093e\u0930 \u092a\u0941\u0932\u093f\u0938 \u0938\u093f\u092a\u093e\u0939\u0940 2027', 'santoshkumar', 'ravikumarsingh', 'omnamahshivaya', 'onetwothreefour', 'ek do teen char paanch', 'r@v1kum@rs1ngh', 'Sunita.Devi.Siwan', 'raajeshkumaar', 'vande.mataram.1947', 'SSC Constable 2027', 'jai mata di jai mata di', 'lakshmanjanki', 'laxman.kumar.1990', 'lakhankumarsharma', 'janki-lakhan-janki', '\u0932\u0915\u094d\u0937\u094d\u092e\u0923 \u0915\u0941\u092e\u093e\u0930 \u0938\u093f\u0902\u0939', '\u0932\u0916\u0928\u0967\u096f\u096f\u0966\u091c\u093e\u0928\u0915\u0940\u0968\u0966\u0968\u096d', '\u0932\u0915\u094d\u0937\u094d\u092e\u0923 \u091c\u093e\u0928\u0915\u0940 \u0932\u0916\u0928']) assert.ok(passwordProblem(p), p);
  for (const p of ['ravi neela patang kursi', 'sunita hathi jhola badal', '\u0930\u093e\u092e \u0928\u0940\u0932\u093e \u092a\u0924\u0902\u0917 \u0915\u0941\u0930\u094d\u0938\u0940']) assert.equal(passwordProblem(p), '', 'a name among other words: ' + p);
  const pools = { latin: 'hathi patang kursi tamatar jhola badal nadi pahaad kabutar chitthi lota aangan mendhak naav kaagaz samosa chirag cycle hawa baarish purana meetha namkeen garam lamba dheema khidki darwaza deewar almari takiya chadar rumaal chappal chashma ghadi kitab botal gilas belan angoor santra jamun palak gilahri kachhua titli jugnu correct horse battery staple winter copper lantern pigeon quiet river umbrella violin glacier property program orange ladder candle marble thunder pillow basket garden mirror rocket turtle camera format mango ramp', hindi: '\u0939\u093e\u0925\u0940 \u092a\u0924\u0902\u0917 \u0915\u0941\u0930\u094d\u0938\u0940 \u091f\u092e\u093e\u091f\u0930 \u091d\u094b\u0932\u093e \u092c\u093e\u0926\u0932 \u0928\u0926\u0940 \u092a\u0939\u093e\u0921\u093c \u0915\u092c\u0942\u0924\u0930 \u091a\u093f\u091f\u094d\u0920\u0940 \u0932\u094b\u091f\u093e \u0906\u0901\u0917\u0928 \u092e\u0947\u0902\u0922\u0915 \u0928\u093e\u0935 \u0915\u093e\u0917\u091c\u093c \u0938\u092e\u094b\u0938\u093e \u091a\u093f\u0930\u093e\u0917 \u0938\u093e\u0907\u0915\u093f\u0932 \u0939\u0935\u093e \u092c\u093e\u0930\u093f\u0936 \u092a\u0941\u0930\u093e\u0928\u093e \u092e\u0940\u0920\u093e \u0928\u092e\u0915\u0940\u0928 \u0917\u0930\u092e \u0932\u0902\u092c\u093e \u0927\u0940\u092e\u093e \u0916\u093f\u0921\u093c\u0915\u0940 \u0926\u0930\u0935\u093e\u091c\u093c\u093e \u0926\u0940\u0935\u093e\u0930 \u0905\u0932\u092e\u093e\u0930\u0940 \u0924\u0915\u093f\u092f\u093e \u091a\u093e\u0926\u0930 \u0930\u0942\u092e\u093e\u0932 \u091a\u092a\u094d\u092a\u0932 \u091a\u0936\u094d\u092e\u093e \u0918\u0921\u093c\u0940 \u0915\u093f\u0924\u093e\u092c \u092c\u094b\u0924\u0932 \u0917\u093f\u0932\u093e\u0938 \u092c\u0947\u0932\u0928 \u0905\u0902\u0917\u0942\u0930 \u0938\u0902\u0924\u0930\u093e \u091c\u093e\u092e\u0941\u0928 \u092a\u093e\u0932\u0915 \u0917\u093f\u0932\u0939\u0930\u0940 \u0915\u091b\u0941\u0906 \u0924\u093f\u0924\u0932\u0940 \u091c\u0941\u0917\u0928\u0942 \u0932\u093e\u0932 \u0930\u0947\u0924 \u0928\u0940\u092e \u0906\u092e' };
  let seed = 20271227; const next = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
  for (const [script, l] of Object.entries(pools)) { const w = l.split(' '), refused = []; for (let i = 0; i < 400; i++) { const s = new Set(); while (s.size < 4 + (i % 2)) s.add(w[next(w.length)]); const p = [...s].join([' ', '-', ''][i % 3]); if (passwordProblem(p)) refused.push(p); } assert.ok(refused.length <= 4, `${script}: ${refused.length} of 400 refused: ${refused.slice(0, 5).join(' | ')}`); }
});
test('when the login file cannot be written, the old password, the old codes and the old secrets go on counting, and the owner is told so', async (t) => {
  const { a, clock, file, opt, s, code, codes } = await ready(t), NEW = 'naya-lamba-shabd-patti', block = () => mkdirSync(file + '.tmp'), free = () => rmSync(file + '.tmp', { recursive: true, force: true }), fails = () => JSON.parse(readFileSync(file, 'utf8')).fails, tick = async (n) => { while (fails() !== n) await new Promise((r) => setImmediate(r)); };
  a.putSecret(a.session(s.id), 'telegram', 'old-token'); block(); assert.throws(() => a.putSecret(a.session(s.id), 'telegram', 'new-token'), /This was not saved/); assert.equal(a.getSecret(a.session(s.id), 'telegram'), 'old-token'); free();
  // The try is written, the password compared, the code used up; only then the disk is full.
  clock.t += 60e3; const p = a.changePassword(a.session(s.id), PW, NEW, code()).then(() => 'changed', (e) => e.message); await tick(1); await tick(0); block(); assert.match(await p, /the old password still works/); free(); assert.ok(a.session(s.id), 'still logged in');
  clock.t += 60e3; await assert.rejects(a.login(NEW, code()), /[Ww]rong/); assert.ok((await a.login(PW, code())).id); assert.ok((await createAuth(file, opt).login(PW, codes[0])).id, 'the same after a restart');
  // A full disk is no wrong try, and a recovery code is not lost by it.
  for (let i = 0; i < 7; i++) { block(); await assert.rejects(a.login(PW, codes[1]), (e) => e.fault && /Nothing was checked yet/.test(e.message)); free(); } assert.equal(a.recoveryLeft(), 10); assert.equal((await a.login(PW, codes[1])).used, 'recovery');
});
test('a first login that could not be written is not there; the same code finishes it afterwards', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'auth-')); t.after(() => rmSync(dir, { recursive: true, force: true })); const f = join(dir, 'x.json'), a = createAuth(f, { cost }), { secret } = await a.setupStart(a.setupCode, PW), c = totp.codeAt(secret, Math.floor(Date.now() / 30000));
  mkdirSync(f + '.tmp'); assert.throws(() => a.setupFinish(c), /not made yet/); assert.equal(a.ready, false); rmSync(f + '.tmp', { recursive: true, force: true }); assert.ok(a.setupFinish(c).id); assert.equal(a.ready, true);
});
test('a password or code that is no text counts as empty and does not tell that the password was right', async (t) => {
  const { a, clock } = await ready(t); clock.t += 60e3; const said = (p, c) => a.login(p, c).then(() => 'in', (e) => e.message), wrong = await said('galat-password-yahan', '000000');
  assert.equal(await said(PW, { toString: 1 }), wrong); clock.t += 36e5; assert.equal(await said({ toString: 1 }, { toString: 1 }), wrong); clock.t += 36e5; assert.equal(await said(PW, 123456), wrong);
});
test('a Node.js without Argon2id says so and counts no wrong try', async (t) => {
  const d = mkdtempSync(join(tmpdir(), 'auth-')); t.after(() => rmSync(d, { recursive: true, force: true })); const f = join(d, 'a.json'), a = createAuth(f, { cost: { ...ARGON, m: 64, t: 1 } }), s = await a.setupStart(a.setupCode, PW); a.setupFinish(totp.codeAt(s.secret, Math.floor(Date.now() / 30000)));
  const old = createAuth(f, { argon2: null }), was = readFileSync(f, 'utf8'); for (let i = 0; i < 7; i++) await assert.rejects(old.login(PW, s.codes[0]), (e) => e.fault && /Node\.js on this computer is old/.test(e.message)); assert.equal(readFileSync(f, 'utf8'), was); assert.equal((await createAuth(f).login(PW, s.codes[0])).used, 'recovery');
});
test('login needs both password and code, and a code works only once', async (t) => {
  const { a, clock, code } = await ready(t); clock.t += 60e3;
  await assert.rejects(a.login('wrong-password-here', code()), /[Ww]rong/); await assert.rejects(a.login(PW, '000000'), /[Ww]rong/); await assert.rejects(a.login(PW, ''), /[Ww]rong/);
  const c = code(); const r = await a.login(PW, c); assert.ok(a.session(r.id)); await assert.rejects(a.login(PW, c), /[Ww]rong/, 'used code accepted again'); assert.ok(a.session(r.id), 'a wrong try throws nobody out');
  clock.t += 60e3; const n = await a.login(PW, code()); assert.ok(a.session(n.id)); assert.equal(a.session(r.id), null, 'a new login ends the older one');
});
test('repeated guesses lock the login, also after a restart and when sent together', async (t) => {
  const { a, clock, file, opt, code } = await ready(t); clock.t += 60e3;
  const r = await Promise.allSettled(Array.from({ length: 12 }, () => a.login('bad-guess-bad-guess', '111111'))); assert.equal(r.filter((x) => /minutes/.test(x.reason?.message)).length, 7);
  await assert.rejects(a.login(PW, code()), /minutes/); await assert.rejects(createAuth(file, opt).login(PW, code()), /minutes/);
  clock.t += 61e3; assert.ok((await a.login(PW, code())).id);
});
test('recovery code works once', async (t) => { const { a, codes } = await ready(t); assert.equal(codes.length, 10); assert.equal((await a.login(PW, codes[0].toLowerCase())).used, 'recovery'); await assert.rejects(a.login(PW, codes[0]), /[Ww]rong/); });
test('sessions end by themselves', async (t) => {
  const { a, clock, s } = await ready(t); assert.ok(a.session(s.id)); clock.t += 14 * 60e3; assert.ok(a.session(s.id)); clock.t += 16 * 60e3; assert.equal(a.session(s.id), null); assert.equal(a.session('x'), null);
});
test('file on disk holds no readable secret; changing the password ends sessions and keeps the phone', async (t) => {
  const { a, file, secret, codes, s, clock, code } = await ready(t); a.putSecret(a.session(s.id), 'telegram', '123456:SECRETTOKENVALUE');
  const disk = readFileSync(file, 'utf8'); for (const x of [PW, secret, codes[0].replace(/-/g, ''), 'SECRETTOKENVALUE']) assert.ok(!disk.includes(x));
  clock.t += 60e3; await assert.rejects(a.changePassword(a.session(s.id), 'galat-purana-password', 'naya-lamba-shabd-patti', code()), /The old password or the code is wrong/); const n = await a.changePassword(a.session(s.id), PW, 'naya-lamba-shabd-patti', code());
  assert.equal(a.session(s.id), null); assert.equal(a.getSecret(a.session(n.id), 'telegram'), '123456:SECRETTOKENVALUE'); clock.t += 60e3; assert.ok((await a.login('naya-lamba-shabd-patti', code())).id);
});
test('the old password is no new one, however it is written; the code is not used up by that', async (t) => {
  const { a, clock, s, code } = await ready(t); clock.t += 60e3; const c = code(); for (const same of [PW, PW.replace('a', '\uff41')]) await assert.rejects(a.changePassword(a.session(s.id), PW, same, c), /The new password is the same/);
  assert.ok(a.session(s.id)); await assert.rejects(a.changePassword(a.session(s.id), 'galat-purana-password', PW, c), /is wrong/, 'the real old password is not given away'); assert.ok((await a.changePassword(a.session(s.id), PW, 'naya-lamba-shabd-patti', c)).id);
});
test('a new password needs the one-time code too, under the rules of the login', async (t) => {
  const { a, clock, s, code, codes, secret } = await ready(t), NEW = 'naya-lamba-shabd-patti', used = code(), change = (o, c, n = NEW) => a.changePassword(a.session(s.id), o, n, c), said = (p) => p.then(() => 'changed', (e) => e.message);
  const wrong = await said(change(PW, '')); assert.match(wrong, /is wrong/); assert.equal(await said(change(PW, undefined)), wrong); assert.equal(await said(change(PW, used)), wrong, 'the code of the login does not work again'); clock.t += 60e3;
  assert.match(await said(change(PW, code(), 'password123456')), /easy to guess/); assert.equal(await said(change('galat-purana-password', code())), wrong, 'the answer must not tell which one was wrong'); assert.ok(a.session(s.id));
  const c = code(), n = await a.changePassword(a.session(s.id), PW, NEW, c); assert.equal(n.used, 'code'); assert.equal(a.session(s.id), null); await assert.rejects(a.login(NEW, c), /[Ww]rong/, 'one code, one use');
  const m = await a.changePassword(a.session(n.id), NEW, PW, codes[0].toLowerCase()); assert.equal(m.used, 'recovery'); assert.equal(a.recoveryLeft(), 9); await assert.rejects(a.login(PW, codes[0]), /[Ww]rong/); clock.t += 60e3; assert.ok((await a.login(PW, code())).id, 'the phone goes on working');
  clock.t += 60e3; const r = await a.login(PW, code()), bad = code() === '000000' ? '111111' : '000000'; for (let i = 0; i < 5; i++) await assert.rejects(a.changePassword(a.session(r.id), PW, NEW, bad), /is wrong/); assert.equal(a.session(r.id), null, 'five wrong codes end the sessions'); clock.t += 30e3; await assert.rejects(a.login(PW, code()), /minutes/); assert.ok(secret);
});
test('setup cannot be claimed without the code from the window, or done twice', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'auth-')); t.after(() => rmSync(dir, { recursive: true, force: true })); const a = createAuth(join(dir, 'x.json'), { cost });
  for (let i = 0; i < 10; i++) await assert.rejects(a.setupStart('AAAA', PW), /code is wrong/); await assert.rejects(a.setupStart(a.setupCode, PW), /Too many/);
  const { a: b } = await ready(t); await assert.rejects(b.setupStart('x', PW), /already/); assert.throws(() => b.setupFinish('123456'));
});

// An independent reader for the QR drawer: finds the layout from the QR standard, removes the mask, checks the error words, reads the text.
function readQr(m) {
  const N = m.length, v = (N - 17) / 4, al = v === 1 ? [] : v < 7 ? [6, N - 7] : [6, (N - 1) / 2, N - 7];
  const isF = (x, y) => (x < 9 && y < 9) || (x < 9 && y >= N - 8) || (x >= N - 8 && y < 9) || x === 6 || y === 6 || (v >= 7 && ((x < 6 && y >= N - 11 && y < N - 8) || (y < 6 && x >= N - 11 && x < N - 8))) || al.some((a) => al.some((b) => Math.abs(x - a) <= 2 && Math.abs(y - b) <= 2 && !((a === 6 && b === 6) || (a === 6 && b === N - 7) || (a === N - 7 && b === 6))));
  let f = 0; for (const [x, y] of [[0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [7, 8], [8, 8], [8, 7], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0]]) f = (f << 1) | (m[y][x] ? 1 : 0);
  f ^= 0x5412; assert.equal(f >> 13, 0, 'level M'); const mask = (f >> 10) & 7; let r = f; for (let i = 14; i >= 10; i--) if ((r >> i) & 1) r ^= 0x537 << (i - 10); assert.equal(r, 0, 'format check bits'); assert.ok(m[N - 8][8], 'dark module');
  const K = [(i, j) => (i + j) % 2 === 0, (i) => i % 2 === 0, (i, j) => j % 3 === 0, (i, j) => (i + j) % 3 === 0, (i, j) => ((i >> 1) + Math.floor(j / 3)) % 2 === 0, (i, j) => ((i * j) % 2) + ((i * j) % 3) === 0, (i, j) => (((i * j) % 2) + ((i * j) % 3)) % 2 === 0, (i, j) => (((i + j) % 2) + ((i * j) % 3)) % 2 === 0][mask];
  const bits = []; let up = true; for (let c = N - 1; c > 0; c -= 2) { if (c === 6) c--; for (let k = 0; k < N; k++) { const y = up ? N - 1 - k : k; for (const x of [c, c - 1]) if (!isF(x, y)) bits.push(m[y][x] !== K(y, x) ? 1 : 0); } up = !up; }
  const w = []; for (let i = 0; i + 8 <= bits.length; i += 8) w.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  const T = { 5: [[2, 43], 24], 6: [[4, 27], 16], 7: [[4, 31], 18], 8: [[2, 38, 2, 39], 22], 9: [[3, 36, 2, 37], 22], 10: [[4, 43, 1, 44], 26] }[v], ec = T[1], lens = []; for (let i = 0; i < T[0].length; i += 2) for (let k = 0; k < T[0][i]; k++) lens.push(T[0][i + 1]);
  const blocks = lens.map(() => []); let p = 0; for (let i = 0; i < Math.max(...lens); i++) lens.forEach((n, b) => { if (i < n) blocks[b].push(w[p++]); }); const data = blocks.map((b) => [...b]).flat(); for (let i = 0; i < ec; i++) blocks.forEach((b) => b.push(w[p++]));
  const E = [1]; for (let i = 1; i < 255; i++) { let x = E[i - 1] << 1; if (x > 255) x ^= 0x11d; E.push(x); } const L = Object.fromEntries(E.map((x, i) => [x, i])); for (const b of blocks) for (let k = 0; k < ec; k++) assert.equal(b.reduce((s, x) => (s ? E[(L[s] + k) % 255] : 0) ^ x, 0), 0, 'error words');
  const S = data.map((x) => x.toString(2).padStart(8, '0')).join(''), cl = v < 10 ? 8 : 16, n = parseInt(S.slice(4, 4 + cl), 2); assert.equal(S.slice(0, 4), '0100'); return Buffer.from(Array.from({ length: n }, (_, i) => parseInt(S.slice(4 + cl + i * 8, 12 + cl + i * 8), 2))).toString('utf8');
}
test('QR picture can be read back by an independent reader', () => { for (const n of [70, 90, 110, 130, 160, 200]) { const text = 'otpauth://totp/Portal%20Admin:admin?secret='.padEnd(n, 'JBSWY3DPEHPK3PXP'); assert.equal(readQr(qr(text)), text); } });

test('a new login uses Argon2id; one made with scrypt goes on working; an old Node.js says what to do', async (t) => {
  const d = mkdtempSync(join(tmpdir(), 'auth-')); t.after(() => rmSync(d, { recursive: true, force: true })); assert.deepEqual(ARGON, { alg: 'argon2id', m: 65536, t: 3, p: 1 });
  for (const [name, cost] of [['new', { ...ARGON, m: 64, t: 1 }], ['old', { N: 1024, r: 8, p: 1 }]]) { const f = join(d, name + '.json'), a = createAuth(f, { cost }), s = await a.setupStart(a.setupCode, 'neela-hathi-udta-patang'); a.setupFinish(totp.codeAt(s.secret, Math.floor(Date.now() / 30000))); const rec = JSON.parse(readFileSync(f, 'utf8')); assert.equal(rec.cost.alg, cost.alg); const again = createAuth(f, { now: () => Date.now() + 90e3 }); assert.ok((await again.login('neela-hathi-udta-patang', totp.codeAt(s.secret, Math.floor((Date.now() + 90e3) / 30000)))).id, name); await assert.rejects(createAuth(f, { now: () => Date.now() + 200e3 }).login('galat-password-yahan', totp.codeAt(s.secret, Math.floor((Date.now() + 200e3) / 30000))), /[Ww]rong/); }
  const f = join(d, 'real.json'), a = createAuth(f), t0 = performance.now(), s = await a.setupStart(a.setupCode, 'neela-hathi-udta-patang'); a.setupFinish(totp.codeAt(s.secret, Math.floor(Date.now() / 30000))); assert.equal(JSON.parse(readFileSync(f, 'utf8')).cost.alg, 'argon2id'); assert.ok(performance.now() - t0 > 20, 'a guess has to cost time');
});
class El { constructor(tag) { this.tagName = tag.toUpperCase(); this.kids = []; this.on = {}; this.attrs = {}; this.value = ''; this.className = ''; this.t = ''; } set textContent(v) { this.t = v; this.kids = []; } get textContent() { return this.t; } append(...k) { this.kids.push(...k); } replaceChildren(...k) { this.kids = k; } addEventListener(n, f) { this.on[n] = f; } setAttribute(k, v) { this.attrs[k] = v; } *all() { yield this; for (const k of this.kids) if (k instanceof El) yield* k.all(); } }
/** admin.js on a page that is only pretended: what is on it, what it sends, what it keeps. */
async function panelPage(answers = {}, hash = '') {
  const app = new El('div'), toast = new El('div'), sent = [], kept = [], moved = [], ctx = vm.createContext({ location: { hash, pathname: '/' }, history: { replaceState: (...x) => moved.push(x[2]) }, document: { createElement: (t) => new El(t), getElementById: (i) => (i === 'app' ? app : toast) }, addEventListener() {}, setTimeout: () => 0, clearTimeout() {}, crypto: globalThis.crypto, Uint8Array, localStorage: { getItem: () => null, setItem: (...x) => kept.push(x), removeItem() {} }, navigator: {}, URL, Intl, console, fetch: async (u, o) => { sent.push(u + (o?.body ?? '')); const j = answers[u.slice(5)] ?? { csrf: 'x', ready: false }; return { ok: !j.error, status: j.error ? 400 : 200, json: async () => j }; } }), idle = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r)); };
  vm.runInContext(readFileSync(join(ROOT, 'admin/ui/admin.js'), 'utf8') + '\n;globalThis.T = { makePassword, maker };', ctx); await idle(); return { ctx, sent, kept, moved, idle, all: () => [...app.all()], words: () => [...app.all()].flatMap((e) => [e.textContent, ...e.kids.filter((k) => typeof k === 'string')]).join(' ') };
}
test('the button that makes a password: strong every time, into both fields, nowhere else, and gone from the screen when told', async () => {
  const { ctx, all, sent, kept } = await panelPage();
  const made = Array.from({ length: 3000 }, () => ctx.T.makePassword()); assert.equal(new Set(made).size, 3000); for (const p of made) { assert.match(p, /^(?:[a-hjkmnp-tw-z]{4}-){5}[a-hjkmnp-tw-z]{4}$/); assert.equal(passwordProblem(p), '', 'a made password was refused'); }
  const count = {}; for (const c of made.join('').replaceAll('-', '')) count[c] = (count[c] ?? 0) + 1; const n = Object.values(count), even = 72000 / 21; assert.equal(n.length, 21); assert.ok(n.every((x) => Math.abs(x - even) < even * 0.15), 'every sign equally often');
  const pw = all().filter((e) => e.tagName === 'INPUT' && e.attrs.type === 'password'), b = all().find((e) => e.tagName === 'BUTTON' && e.kids[0] === 'Make a strong password'), show = all().find((e) => e.className === 'made'); assert.equal(pw.length, 2); assert.ok(b, 'the setup page has the button');
  b.on.click(); assert.equal(pw[0].value, pw[1].value); assert.equal(show.textContent, pw[0].value); assert.equal(passwordProblem(pw[0].value), ''); assert.equal(sent.length, 1, 'only the greeting was sent'); assert.equal(kept.length, 0, 'nothing is kept in the browser');
  const i1 = new El('input'), i2 = new El('input'), m = ctx.T.maker(i1, i2); m.kids[0].on.click(); assert.ok(i1.value && m.kids[1].textContent === i1.value); m.forget(); assert.equal(m.kids[1].textContent + m.kids[2].textContent, '');
});
test('the setup ends with a page that says so: the login is made, and what comes next', async () => {
  const p = await panelPage({ 'setup-start': { qr: '<svg/>', secret: 'ABCD', codes: ['eins', 'zwei'] }, 'setup-finish': { csrf: 'neu' } }), submit = async () => { await p.all().find((e) => e.tagName === 'FORM').on.submit({ preventDefault() {} }); await p.idle(); };
  p.all().find((e) => e.kids[0] === 'Make a strong password').on.click(); await submit(); assert.match(p.words(), /Second step/); assert.doesNotMatch(p.words(), /The login is made\b|[a-z]{4}-[a-z]{4}-/, 'not through yet, and the password is off the screen');
  await submit(); assert.match(p.words(), /The login is made\b/); assert.match(p.words(), /Fill in name and city/); assert.equal(p.kept.length, 0); assert.deepEqual(p.sent.map((x) => x.split('{')[0]), ['/api/hello', '/api/setup-start', '/api/setup-finish']);
});
test('the set-up code need not be copied by eye: the window hands it over, it leaves the address at once, and look-alikes are understood', async (t) => {
  const { a: done } = await ready(t), dir = mkdtempSync(join(tmpdir(), 'auth-')); t.after(() => rmSync(dir, { recursive: true, force: true })); const a = createAuth(join(dir, 'x.json'), { cost });
  assert.equal(openAt('http://panel.localhost:4700', a), 'http://panel.localhost:4700/#' + a.setupCode); assert.equal(openAt('http://panel.localhost:4700', done), 'http://panel.localhost:4700', 'nothing to hand over once there is a login'); assert.doesNotMatch(openAt('http://panel.localhost:4700', a), /[=,]/, 'explorer.exe opens nothing for an address with these signs');
  const page = await panelPage({ 'setup-start': { qr: '<svg/>', secret: 'ABCD', codes: ['eins'] } }, '#' + a.setupCode); assert.deepEqual(page.moved, ['/']); assert.ok(page.sent.every((x) => !x.includes(a.setupCode))); page.all().find((e) => e.kids[0] === 'Make a strong password').on.click(); await page.all().find((e) => e.tagName === 'FORM').on.submit({ preventDefault() {} }); await page.idle(); assert.equal(JSON.parse(page.sent.at(-1).slice(16)).code, a.setupCode); assert.match(page.words(), /The login is not made yet/);
  for (const bad of ['#<img src=x>', '#ABC', '#kod=ABCDEFGH2345']) { const p = await panelPage({}, bad); assert.ok(p.all().filter((e) => e.tagName === 'INPUT').every((e) => !e.value), bad); assert.deepEqual(p.moved, ['/']); }
  let looks; for (let i = 0; !looks; i++) { const b = createAuth(join(dir, `y${i}.json`), { cost }); if (/[OIB]/.test(b.setupCode)) looks = b; } await assert.rejects(looks.setupStart('0101-0101-0101', PW), /code is wrong/); assert.ok((await looks.setupStart(looks.setupCode.replaceAll('O', '0').replaceAll('I', '1').replaceAll('B', '8').toLowerCase().replace(/(.{4})(?=.)/g, '$1-'), PW)).secret);
});
test('the same wrong set-up code is not sent twice, so that quick presses do not use up the tries', async () => {
  const p = await panelPage({ 'setup-start': { error: 'The setup code is wrong. Enter the code written in the black window.' } }), sc = p.all().find((e) => e.tagName === 'INPUT'), press = async () => { await p.all().find((e) => e.tagName === 'FORM').on.submit({ preventDefault() {} }); await p.idle(); }, sent = () => p.sent.filter((x) => x.includes('setup-start')).length;
  p.all().find((e) => e.kids[0] === 'Make a strong password').on.click(); sc.value = 'AAAA'; for (let i = 0; i < 6; i++) await press(); assert.equal(sent(), 1); sc.value = 'BBBB'; await press(); assert.equal(sent(), 2);
});
