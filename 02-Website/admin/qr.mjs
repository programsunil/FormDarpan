// QR code drawer (byte mode, error level M, versions 1-10) so the authenticator secret never goes to an outside service.
const EC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26]; // error words per block, level M
const BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5]; // number of blocks, level M
const TOTAL = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346]; // all code words
const ALIGN = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const mul = (a, b) => {
  let r = 0;
  for (let i = 7; i >= 0; i--) {
    r = (r << 1) ^ ((r >>> 7) * 0x11d);
    r ^= ((b >>> i) & 1) * a;
  }
  return r & 255;
};
function ecWords(data, n) {
  const g = new Array(n).fill(0);
  g[n - 1] = 1;
  let root = 1;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      g[j] = mul(g[j], root);
      if (j + 1 < n) g[j] ^= g[j + 1];
    }
    root = mul(root, 2);
  }
  const r = new Array(n).fill(0);
  for (const b of data) {
    const f = b ^ r.shift();
    r.push(0);
    g.forEach((c, i) => {
      r[i] ^= mul(c, f);
    });
  }
  return r;
}
export function qr(text) {
  const bytes = [...Buffer.from(text, 'utf8')];
  let v = 1,
    cap = 0;
  for (; v <= 10; v++) {
    cap = TOTAL[v] - EC[v] * BLOCKS[v];
    if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= cap * 8) break;
  }
  if (v > 10) throw new RangeError('QR: text too long');
  const bits = [];
  const add = (x, n) => {
    for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1);
  };
  add(4, 4);
  add(bytes.length, v < 10 ? 8 : 16);
  bytes.forEach((b) => add(b, 8));
  add(0, Math.min(4, cap * 8 - bits.length));
  add(0, (8 - (bits.length % 8)) % 8);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0xec; data.length < cap; p ^= 0xec ^ 0x11) data.push(p);
  // split into blocks, add error words, interleave
  const nb = BLOCKS[v],
    short = nb - (TOTAL[v] % nb),
    len = Math.floor(TOTAL[v] / nb) - EC[v];
  const blocks = [];
  for (let i = 0, k = 0; i < nb; i++) {
    const d = data.slice(k, k + len + (i < short ? 0 : 1));
    k += d.length;
    blocks.push([d, ecWords(d, EC[v])]);
  }
  const words = [];
  for (let i = 0; i <= len; i++) for (const [d] of blocks) if (i < d.length) words.push(d[i]);
  for (let i = 0; i < EC[v]; i++) for (const [, e] of blocks) words.push(e[i]);
  const N = v * 4 + 17;
  const m = Array.from({ length: N }, () => new Array(N).fill(false)),
    fixed = Array.from({ length: N }, () => new Array(N).fill(false));
  const set = (x, y, d) => {
    m[y][x] = !!d;
    fixed[y][x] = true;
  };
  for (let i = 0; i < N; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [
    [3, 3],
    [N - 4, 3],
    [3, N - 4],
  ])
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx,
          y = cy + dy,
          r = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < N && y >= 0 && y < N) set(x, y, r !== 2 && r !== 4);
      }
  const al = ALIGN[v];
  al.forEach((x, i) =>
    al.forEach((y, j) => {
      const e = al.length - 1;
      if ((i === 0 && j === 0) || (i === 0 && j === e) || (i === e && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }),
  );
  const format = (mask) => {
    let r = mask;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); // level M = 00
    const b = ((mask << 10) | r) ^ 0x5412,
      bit = (i) => (b >>> i) & 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6));
    set(8, 8, bit(7));
    set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(N - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, N - 15 + i, bit(i));
    set(8, N - 8, 1);
  };
  format(0);
  if (v >= 7) {
    let r = v;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const b = (v << 12) | r;
    for (let i = 0; i < 18; i++) {
      const x = N - 11 + (i % 3),
        y = Math.floor(i / 3),
        d = (b >>> i) & 1;
      set(x, y, d);
      set(y, x, d);
    }
  }
  let k = 0;
  for (let right = N - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < 2; j++) {
        const x = right - j,
          up = ((right + 1) & 2) === 0,
          y = up ? N - 1 - i : i;
        if (!fixed[y][x] && k < words.length * 8) {
          m[y][x] = ((words[k >>> 3] >>> (7 - (k & 7))) & 1) === 1;
          k++;
        }
      }
  }
  const F = [
    (x, y) => (x + y) % 2,
    (x, y) => y % 2,
    (x) => x % 3,
    (x, y) => (x + y) % 3,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
    (x, y) => ((x * y) % 2) + ((x * y) % 3),
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2,
    (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2,
  ];
  const flip = (f) => {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!fixed[y][x] && f(x, y) === 0) m[y][x] = !m[y][x];
  };
  const score = () => {
    let s = 0,
      dark = 0;
    const line = (g) => {
      let run = 1;
      for (let i = 1; i <= N; i++) {
        if (i < N && g(i) === g(i - 1)) run++;
        else {
          if (run >= 5) s += run - 2;
          run = 1;
        }
      }
      const t = Array.from({ length: N }, (_, i) => (g(i) ? 1 : 0)).join('');
      for (const p of ['10111010000', '00001011101']) for (let i = t.indexOf(p); i >= 0; i = t.indexOf(p, i + 1)) s += 40;
    };
    for (let i = 0; i < N; i++) {
      line((j) => m[i][j]);
      line((j) => m[j][i]);
    }
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        if (m[y][x]) dark++;
        if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) s += 3;
      }
    return s + Math.floor(Math.abs((dark * 20) / (N * N) - 10)) * 10;
  };
  let best = 0,
    low = Infinity;
  F.forEach((f, i) => {
    flip(f);
    format(i);
    const s = score();
    if (s < low) {
      low = s;
      best = i;
    }
    flip(f);
  });
  flip(F[best]);
  format(best);
  return m;
}
export function qrSvg(text) {
  const m = qr(text),
    n = m.length + 8;
  let d = '';
  m.forEach((r, y) =>
    r.forEach((c, x) => {
      if (c) d += `M${x + 4} ${y + 4}h1v1h-1z`;
    }),
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" role="img" aria-label="QR code" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path d="${d}"/></svg>`;
}
