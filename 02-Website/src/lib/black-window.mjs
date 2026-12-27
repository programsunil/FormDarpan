// Loaded first by the .bat files (node --import). Changes only what the window shows, never what is saved or sent.
import { roman } from './roman.mjs';
for (const s of [process.stdout, process.stderr])
  if (s.isTTY || process.env.BLACK_WINDOW === '1') {
    const write = s.write.bind(s);
    s.write = (d, ...r) => write(typeof d === 'string' ? roman(d) : d, ...r);
  }
