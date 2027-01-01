// Started by 12-telegram-key.bat. Waits until the owner has copied the key of the bot, asks Telegram whether it is the right one,
// locks it for this Windows user and sends the message of the day. The key is never shown, never logged and is taken out of the clipboard.
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sendDay } from './telegram-daily.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'),
  KEY = /(?<!\d)\d{6,12}:[\w-]{30,50}(?![\w-])/g,
  pause = (ms) => new Promise((r) => setTimeout(r, ms));
const shell = (command, env = {}) => spawnSync('powershell.exe', ['-NoProfile', '-STA', '-Command', command], { encoding: 'utf8', windowsHide: true, timeout: 30e3, env: { ...process.env, ...env } });
const clip = { read: () => shell('Get-Clipboard -Raw').stdout || '', empty: () => shell("Set-Clipboard -Value ' '") };
const lock = (key, file) => shell('ConvertTo-SecureString $env:BOT_KEY -AsPlainText -Force | ConvertFrom-SecureString | Set-Content -LiteralPath $env:KEY_FILE -Encoding ascii', { BOT_KEY: key, KEY_FILE: file }).status === 0;
/** 'yes', 'old' (Telegram does not know this key any more), 'other' (a key of another bot) or 'offline'. */
async function check(key, bot, fetchFn) {
  try {
    const j = await (await fetchFn(`https://api.telegram.org/bot${key}/getMe`, { signal: AbortSignal.timeout(15e3) })).json();
    return !j.ok ? 'old' : j.result.username.toLowerCase() === bot ? 'yes' : 'other';
  } catch {
    return 'offline';
  }
}
const WORDS = {
  old: 'This Key Does Not Work Any More. Copy The Newest One, At The Very Bottom Of The Chat.',
  other: 'This Is The Key Of Another Bot. Copy The One Of @formdarpan_post_bot.',
  offline: 'Telegram Did Not Answer. Check The Internet And Copy The Key Again.',
};
/** @returns {Promise<boolean>} whether the key was stored */
export async function takeKey({ root = ROOT, bot = 'formdarpan_post_bot', minutes = 60, say = console.log, read = clip.read, empty = clip.empty, save = lock, fetchFn = fetch, send = sendDay, wait = 1500 } = {}) {
  const tried = new Set();
  for (const end = Date.now() + minutes * 60e3; Date.now() < end; await pause(wait)) {
    const key = (read().match(KEY) ?? []).at(-1); // a whole chat copied at once: the newest key stands last
    if (!key || tried.has(key)) continue;
    say(' A Key Was Copied. Asking Telegram...');
    const is = await check(key, bot, fetchFn);
    if (is !== 'yes') {
      if (is !== 'offline') tried.add(key);
      say(' ' + WORDS[is]);
      empty();
      continue;
    }
    mkdirSync(join(root, 'data'), { recursive: true });
    const ok = save(key, join(root, 'data', 'telegram.key'));
    empty();
    if (!ok) {
      say(' Windows Could Not Lock The Key. Nothing Was Saved. Tell Claude.');
      return false;
    }
    say(' SAVED. Sending The Message Of Today...');
    say(' ' + (await send({ root })).text);
    return true;
  }
  say(' No Key Was Copied. Start This File Again When You Have Time.');
  return false;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = (await takeKey()) ? 0 : 1;
