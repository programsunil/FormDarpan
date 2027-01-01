// For a forgotten password or a lost phone. Works only for someone sitting at this computer.
import { createInterface } from 'node:readline/promises';
import { existsSync, renameSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connect } from 'node:net';
import { createStore } from './store.mjs';
const f = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'admin.json');
if (!existsSync(f)) {
  console.log('No login is set up. Run 1-admin-kholen.bat.');
  process.exit();
}
// An open panel still holds the old login in memory and would write it back.
const busy = await new Promise((ok) => {
  const c = connect(4700, '127.0.0.1', () => {
    c.destroy();
    ok(true);
  }).on('error', () => ok(false));
});
if (busy) {
  console.log('First close the black window of the admin panel, then run this again. If you do not see it open, restart the computer.');
  process.exit(1);
}
const rl = createInterface({ input: process.stdin, output: process.stdout });
const a = await rl.question('The old login will be removed. The posts stay safe. To go on, type RESET: ');
rl.close();
if (a.trim() === 'RESET') {
  renameSync(f, f.replace('.json', `.old-${Date.now()}.json`));
  createStore(join(dirname(f), '..')).log('Login deleted', 'from this computer');
  console.log('Done. Now run 1-admin-kholen.bat and make a new password.');
} else console.log('Nothing was changed.');
