// Login for the local admin panel: password + one-time code, lockout, short sessions.
import * as crypto from 'node:crypto';
import { scrypt, randomBytes, createHash, createCipheriv, createDecipheriv, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { readFileSync, writeFileSync, renameSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import * as totp from './totp.mjs';

const kdf = promisify(scrypt), argon = typeof crypto.argon2 === 'function' ? promisify(crypto.argon2) : null; // Argon2id came with Node.js 24.7
export const SCRYPT = { N: 2 ** 17, r: 8, p: 1 };               // OWASP Password Storage Cheat Sheet setting for scrypt
/** The first choice of the OWASP Password Storage Cheat Sheet, well above its lowest setting (19 MiB, 2 passes). */
export const ARGON = { alg: 'argon2id', m: 65536, t: 3, p: 1 };
const IDLE = 15 * 60e3, HARD = 8 * 3600e3, FREE_TRIES = 5;
const sha = (x) => createHash('sha256').update(x).digest();
const same = (a, b) => a.length === b.length && timingSafeEqual(a, b);
/** Words and rows of keys that stand in every list of stolen passwords, and the ones people here would try first. */
const COMMON = ['password', 'passw', 'qwerty', 'qwertyuiop', 'asdfghjkl', 'asdf', 'zxcvbnm', 'zxcv', 'qazwsx', '1q2w3e4r', '1qaz2wsx', '123456', '654321', 'abc123', 'abcdef', 'admin', 'administrator', 'login', 'letmein', 'secret', 'master', 'iloveyou', 'welcome', 'monkey', 'dragon', 'football', 'cricket', 'baseball', 'sunshine', 'princess', 'superman', 'batman', 'pokemon', 'computer', 'internet', 'google', 'facebook', 'whatsapp', 'samsung', 'windows', 'changeme', 'default', 'india', 'bharat', 'hindustan', 'bihar', 'patna', 'krishna', 'ganesh', 'hanuman', 'jaishreeram', 'jaimatadi', 'sairam', 'radhe', 'sarkari', 'naukri', 'bharti', 'result', 'darpan', 'formdarpan', 'portal'].sort((a, b) => b.length - a.length);
const PLAIN = { '@': 'a', 4: 'a', 3: 'e', 1: 'i', '!': 'i', 0: 'o', $: 's', 5: 's', 7: 't' }; // P@ssw0rd is still "password"

export function passwordProblem(p) {
  if (typeof p !== 'string' || p.length < 12) return 'पासवर्ड कम से कम 12 अक्षर का रखें। चार अलग-अलग शब्द जोड़ना सबसे आसान है।';
  if (p.length > 200) return 'पासवर्ड 200 अक्षर से छोटा रखें';
  if (new Set(p.toLowerCase()).size < 6) return 'पासवर्ड में एक ही अक्षर बार-बार है';
  // Years, phone numbers and counting add length but no strength. What is left must be ten letters, or 14 mixed signs as a password manager makes them.
  const weak = (s) => { let rest = s; for (const c of COMMON) rest = rest.replaceAll(c, ''); rest = rest.replace(/\d{5,}|(?:19|20)\d\d/g, ''); return rest.replace(/[^\p{L}]/gu, '').length < 10 && rest.length < 14; };
  const low = p.toLowerCase(); if (weak(low) || (low.length < 20 && COMMON.some((c) => c.length > 5 && !low.includes(c) && low.replace(/[@4310!$57]/g, (x) => PLAIN[x]).includes(c)) && weak(low.replace(/[@4310!$57]/g, (x) => PLAIN[x])))) return 'यह पासवर्ड आसानी से बूझा जा सकता है। चार-पाँच बेमेल शब्द जोड़ें';
  return '';
}

export function createAuth(file, { now = Date.now, cost = argon ? ARGON : SCRYPT } = {}) {
  let rec = null; if (existsSync(file)) { try { rec = JSON.parse(readFileSync(file, 'utf8')); if (!rec.salt || !rec.check) throw 0; } catch { throw new Error('लॉगिन वाली फाइल (data/admin.json) टूट गई है। 6-password-bhool-gaye.bat चलाकर नया लॉगिन बनाएँ; पोस्ट सुरक्षित हैं।'); } }
  const sessions = new Map(); let pending = null, setupTries = 0, queue = Promise.resolve();
  const setupCode = rec ? null : totp.base32(randomBytes(10)).slice(0, 12);
  const save = () => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file + '.tmp', JSON.stringify(rec, null, 1), { mode: 0o600, flush: true }); renameSync(file + '.tmp', file); };
  const derive = async (password, salt, c = cost) => { if (c.alg === 'argon2id' && !argon) throw new Error('इस कंप्यूटर का Node.js पुराना है। nodejs.org से नया LTS रूप लगाएँ, फिर लॉगिन करें'); const text = password.normalize('NFKC'), k = c.alg === 'argon2id' ? Buffer.from(await argon('argon2id', { message: text, nonce: salt, parallelism: c.p, tagLength: 64, memory: c.m, passes: c.t })) : await kdf(text, salt, 64, { ...c, maxmem: 256 * c.N * c.r }); return { check: sha(k.subarray(0, 32)), key: k.subarray(32) }; };
  const seal = (key, text) => { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key, iv); const d = Buffer.concat([c.update(text, 'utf8'), c.final()]); return [iv, c.getAuthTag(), d].map((b) => b.toString('base64')).join('.'); };
  const open = (key, box) => { const [iv, tag, d] = box.split('.').map((x) => Buffer.from(x, 'base64')); const c = createDecipheriv('aes-256-gcm', key, iv, { authTagLength: 16 }); c.setAuthTag(tag); return Buffer.concat([c.update(d), c.final()]).toString('utf8'); };
  const start = (key) => { const id = randomBytes(32).toString('base64url'); const s = { csrf: randomBytes(32).toString('base64url'), key, born: now(), seen: now() }; sessions.set(sha(id).toString('hex'), s); return { id, csrf: s.csrf }; };
  // One attempt at a time, so parallel guesses cannot slip past the counter.
  const alone = (fn) => { const p = queue.then(fn, fn); queue = p.catch(() => {}); return p; };

  return {
    get ready() { return !!rec; }, setupCode,
    async setupStart(code, password) {
      if (rec) throw new Error('पैनल पहले से सेट है');
      if (++setupTries > 10) throw new Error('बहुत बार गलत कोड। पैनल बंद करके दोबारा खोलें।');
      if (!same(sha(String(code).toUpperCase().replace(/[^A-Z2-7]/g, '')), sha(setupCode))) throw new Error('सेटअप कोड गलत है। काली विंडो में लिखा कोड डालें।');
      const bad = passwordProblem(password); if (bad) throw new Error(bad);
      const salt = randomBytes(16), { check, key } = await derive(password, salt), secret = totp.newSecret();
      const codes = Array.from({ length: 10 }, () => totp.base32(randomBytes(10)).slice(0, 12).replace(/(.{4})(?=.)/g, '$1-'));
      pending = { tries: 0, secret, key, until: now() + 30 * 60e3, rec: { v: 1, cost, salt: salt.toString('base64'), check: check.toString('base64'), totp: seal(key, secret), lastStep: 0, recovery: codes.map((c) => sha(c.replace(/-/g, '')).toString('hex')), fails: 0, lockedUntil: 0, box: {} } };
      return { secret, codes };
    },
    setupFinish(code) {
      if (rec || !pending || pending.until < now()) throw new Error('सेटअप फिर से शुरू करें');
      if (++pending.tries > 5) { pending = null; throw new Error('बहुत बार गलत कोड। सेटअप फिर से शुरू करें।'); }
      const step = totp.verify(pending.secret, String(code), 0, now());
      if (!step) throw new Error('6 अंकों का कोड नहीं मिला। फोन और कंप्यूटर का समय "ऑटोमैटिक" रखें।');
      rec = { ...pending.rec, lastStep: step }; const { key } = pending; pending = null; save();
      return start(key);
    },
    login: (password, code) => alone(async () => {
      if (!rec) throw new Error('पहले सेटअप करें');
      const wait = rec.lockedUntil - now();
      if (wait > 0) throw Object.assign(new Error(`बहुत बार गलत कोशिश। ${Math.ceil(wait / 60e3)} मिनट बाद कोशिश करें।`), { locked: true });
      // Count the attempt before checking it, so closing the program in between does not give a free try.
      rec.fails++; if (rec.fails >= FREE_TRIES) rec.lockedUntil = now() + Math.min(60, 2 ** (rec.fails - FREE_TRIES)) * 60e3; save();
      const { check, key } = await derive(String(password ?? ''), Buffer.from(rec.salt, 'base64'), rec.cost);
      let good = false, used = '';
      if (same(check, Buffer.from(rec.check, 'base64'))) {
        const c = String(code ?? '').trim();
        const step = totp.verify(open(key, rec.totp), c.replace(/\s/g, ''), rec.lastStep, now());
        if (step) { rec.lastStep = step; good = true; used = 'code'; } else {
          const h = sha(c.toUpperCase().replace(/[^A-Z2-7]/g, '')).toString('hex'), i = rec.recovery.indexOf(h);
          if (i >= 0) { rec.recovery.splice(i, 1); good = true; used = 'recovery'; }
        }
      }
      if (!good) throw new Error('पासवर्ड या कोड गलत है');
      rec.fails = 0; rec.lockedUntil = 0; save(); sessions.clear(); // one owner, one open login: an older one ends at this moment
      return { ...start(key), used, recoveryLeft: rec.recovery.length };
    }),
    session(id) {
      if (!id) return null; const k = sha(id).toString('hex'), s = sessions.get(k); if (!s) return null;
      if (now() - s.seen > IDLE || now() - s.born > HARD) { sessions.delete(k); return null; }
      s.seen = now(); return s;
    },
    csrfOk: (s, t) => typeof t === 'string' && same(sha(t), sha(s.csrf)),
    logout(id) { sessions.delete(sha(id || '').toString('hex')); },
    changePassword: (s, oldPw, newPw) => alone(async () => {
      const w = rec.lockedUntil - now(); if (w > 0) throw Object.assign(new Error(`बहुत बार गलत कोशिश। ${Math.ceil(w / 60e3)} मिनट बाद कोशिश करें।`), { locked: true });
      rec.fails++; if (rec.fails >= FREE_TRIES) { rec.lockedUntil = now() + Math.min(60, 2 ** (rec.fails - FREE_TRIES)) * 60e3; sessions.clear(); } save();
      const cur = await derive(String(oldPw ?? ''), Buffer.from(rec.salt, 'base64'), rec.cost);
      if (!same(cur.check, Buffer.from(rec.check, 'base64'))) throw new Error('पुराना पासवर्ड गलत है'); rec.fails = 0; rec.lockedUntil = 0; save();
      const bad = passwordProblem(newPw); if (bad) throw new Error(bad);
      const salt = randomBytes(16), n = await derive(newPw, salt);
      rec = { ...rec, cost, salt: salt.toString('base64'), check: n.check.toString('base64'), totp: seal(n.key, open(cur.key, rec.totp)), box: Object.fromEntries(Object.entries(rec.box).map(([k, v]) => [k, seal(n.key, open(cur.key, v))])) };
      save(); sessions.clear(); return start(n.key);
    }),
    /** Secrets such as the Telegram token: stored encrypted, readable only during a logged-in session. */
    /** A job may finish after its session has ended or the password has changed; its old key must not be used any more. */
    putSecret(s, name, value) { if (![...sessions.values()].includes(s)) return false; if (value) rec.box[name] = seal(s.key, value); else delete rec.box[name]; save(); return true; },
    getSecret(s, name) { return rec.box[name] ? open(s.key, rec.box[name]) : ''; },
    hasSecret: (name) => !!rec?.box?.[name],
    recoveryLeft: () => rec?.recovery.length ?? 0,
  };
}
