// Draws the icon files with plain rectangles and writes them as PNG, so no image tool or download is needed.
import { deflateSync, crc32 } from 'node:zlib';

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
function chunk(type, data) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length);
  head.write(type, 4, 'latin1');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(data, crc32(head.subarray(4))) >>> 0);
  return Buffer.concat([head, data, crc]);
}
/** shapes: [color, x, y, w, h] in a W x H drawing area */
export function png(W, H, bg, shapes) {
  const stride = W * 3 + 1,
    px = Buffer.alloc(stride * H);
  // Paint one row of the rectangle, then copy that row down: fast even for the large share picture.
  const fill = ([c, x, y, w, h]) => {
    const x0 = Math.max(0, Math.round(x)),
      x1 = Math.min(W, Math.round(x + w)),
      y0 = Math.max(0, Math.round(y)),
      y1 = Math.min(H, Math.round(y + h));
    if (x1 <= x0 || y1 <= y0) return;
    const row = Buffer.alloc((x1 - x0) * 3, Buffer.from(hex(c)));
    for (let j = y0; j < y1; j++) row.copy(px, j * stride + 1 + x0 * 3);
  };
  [[bg, 0, 0, W, H], ...shapes].forEach(fill);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(px, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
const JAM = '#47102f',
  YELLOW = '#ffd21f',
  SHEET = '#ffffff',
  FOLD = '#d9c3cf';
/** The mark, a form with its box ticked, at (x, y), `s` pixels wide. The slanted strokes are drawn as rows of small squares. */
export const emblem = (x, y, s) => {
  const u = s / 40,
    r = (c, a, b, w, h) => [c, x + a * u, y + b * u, w * u, h * u],
    out = [r(SHEET, 7, 4, 26, 32)],
    n = Math.ceil(8 * u);
  for (let i = 0; i < n; i++) {
    const k = (i * 8) / n;
    out.push(r(JAM, 25 + k, 4, 8 / n + 0.02, k), r(FOLD, 25 + k, 4 + k, 8 / n + 0.02, 8 - k));
  } // the turned corner
  out.push(r(JAM, 12, 14.7, 11, 2.6), r(JAM, 12, 20.7, 7, 2.6), r(YELLOW, 20, 24, 17, 13));
  const line = (x0, y0, x1, y1) => {
    const m = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * u);
    for (let i = 0; i <= m; i++) out.push(r(JAM, x0 + ((x1 - x0) * i) / m - 1.2, y0 + ((y1 - y0) * i) / m - 1.2, 2.4, 2.4));
  };
  line(24.5, 30.5, 27.5, 33.5);
  line(27.5, 33.5, 33, 27.5);
  return out;
};
