// For a forgotten password or a lost phone. Works only for someone sitting at this computer.
import { createInterface } from 'node:readline/promises';
import { existsSync, renameSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connect } from 'node:net';
import { createStore } from './store.mjs';
const f = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'admin.json');
if (!existsSync(f)) {
  console.log('कोई लॉगिन सेट नहीं है। 1-admin-kholen.bat चलाएँ।');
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
  console.log('पहले एडमिन पैनल की काली खिड़की बंद करें, फिर यह दोबारा चलाएँ। वह खुली न दिखे तो कंप्यूटर दोबारा चालू करें।');
  process.exit(1);
}
const rl = createInterface({ input: process.stdin, output: process.stdout });
const a = await rl.question('पुराना लॉगिन हट जाएगा। पोस्ट सुरक्षित रहेंगी। आगे बढ़ने के लिए RESET लिखें: ');
rl.close();
if (a.trim() === 'RESET') {
  renameSync(f, f.replace('.json', `.old-${Date.now()}.json`));
  createStore(join(dirname(f), '..')).log('लॉगिन मिटाया गया', 'इसी कंप्यूटर से');
  console.log('हो गया। अब 1-admin-kholen.bat चलाकर नया पासवर्ड बनाएँ।');
} else console.log('कुछ नहीं बदला।');
