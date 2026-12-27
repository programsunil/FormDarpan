// Ends a browser a tool has started and takes its folder away. The browser holds files for a moment after it was told to stop:
// until 27 December 2026 the checking tools did not wait for that and left some hundred folders behind.
import { rmSync } from 'node:fs';

const pause = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** @param {import('node:child_process').ChildProcess} edge @param {string} folder its --user-data-dir @returns {Promise<boolean>} is the folder gone? */
export async function closeBrowser(edge, folder) {
  const over = new Promise((r) => { if (edge.exitCode !== null || edge.signalCode !== null) r(); else edge.once('exit', r).once('error', r); });
  edge.kill(); await Promise.race([over, pause(5000)]);
  try { rmSync(folder, { recursive: true, force: true, maxRetries: 25, retryDelay: 200 }); return true; } catch { return false; /* still in use; Windows clears it later */ }
}
