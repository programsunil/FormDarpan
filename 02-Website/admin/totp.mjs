// Time-based one-time codes (RFC 6238, SHA-1, 6 digits, 30 seconds): what Google Authenticator and similar apps use.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function base32(buf) {
  let bits = '',
    out = '';
  for (const b of buf) bits += b.toString(2).padStart(8, '0');
  for (let i = 0; i < bits.length; i += 5) out += AL[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)];
  return out;
}
export function unbase32(s) {
  let bits = '';
  for (const c of s.toUpperCase().replace(/[\s=]/g, '')) {
    const i = AL.indexOf(c);
    if (i < 0) throw new RangeError('base32');
    bits += i.toString(2).padStart(5, '0');
  }
  return Buffer.from((bits.match(/.{8}/g) || []).map((b) => parseInt(b, 2)));
}
export const newSecret = () => base32(randomBytes(20));
export function codeAt(secret, step, digits = 6) {
  const m = Buffer.alloc(8);
  m.writeBigUInt64BE(BigInt(step));
  const h = createHmac('sha1', unbase32(secret)).update(m).digest();
  const o = h[19] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 10 ** digits).padStart(digits, '0');
}
/** Returns the matching time step, or 0. A step at or before `lastStep` is refused, so a code works only once. */
export function verify(secret, code, lastStep = 0, now = Date.now()) {
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return 0;
  const s = Math.floor(now / 30000);
  let hit = 0;
  for (const step of [s - 1, s, s + 1])
    if (timingSafeEqual(Buffer.from(codeAt(secret, step)), Buffer.from(code)) && step > lastStep) hit = step;
  return hit;
}
export const otpauth = (secret, issuer, account) =>
  `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
