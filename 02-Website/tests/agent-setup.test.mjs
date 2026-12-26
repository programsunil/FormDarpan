// The worker roles, starting commands and guard rules in .claude must fit the project they talk about.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './helpers.mjs';

const TOP = join(ROOT, '..'), read = (...p) => readFileSync(join(TOP, ...p), 'utf8').replace(/\r\n/g, '\n');
const head = (text) => { const m = /^---\n([\s\S]*?)\n---\n/.exec(text); assert.ok(m, 'no header'); return Object.fromEntries(m[1].split('\n').map((l) => { const i = l.indexOf(': '); assert.ok(i > 0, `header line: ${l}`); return [l.slice(0, i), l.slice(i + 2)]; })); };
const agents = readdirSync(join(TOP, '.claude/agents')).filter((f) => f.endsWith('.md')).map((f) => ({ id: f.slice(0, -3), text: read('.claude/agents', f) }));
const skills = readdirSync(join(TOP, '.claude/skills')).map((d) => ({ id: d, text: read('.claude/skills', d, 'SKILL.md') }));
const flow = read('docs/AGENT_WORKFLOW.md'), guide = read('00-Yojana/05-kai-agent-se-kaam.md');
// Not in git, or written by a run: these cannot be there in a fresh copy.
const LATER = /^(02-Website\/)?(data|live|dist|08-Khoj)(\/|$)|^\.claude\/worktrees/;

test('every worker role has a matching name, a description and no helpers of its own', () => {
  assert.equal(agents.length, 10);
  for (const a of agents) { const h = head(a.text); assert.equal(h.name, a.id); assert.ok(h.description.length > 60, a.id); assert.match(h.disallowedTools, /\bAgent\b/, a.id); }
});

test('the two judges have no editing tools', () => {
  for (const id of ['security-reviewer', 'independent-reviewer']) assert.match(head(agents.find((a) => a.id === id).text).disallowedTools, /Edit, Write/, id);
});

test('roles and commands are the same in the files, the rules and the owner guide', () => {
  const cells = (text, re) => [...text.matchAll(re)].map((m) => m[1]).sort();
  const names = agents.map((a) => a.id).sort(), cmds = skills.map((s) => s.id).sort();
  assert.deepEqual(cells(flow, /^\| `([a-z-]+)` \|/gm), names); assert.deepEqual(cells(guide, /^\| `([a-z-]+)` \|/gm), names);
  assert.deepEqual(cells(flow, /^\| `\/([a-z-]+)` \|/gm), cmds); assert.deepEqual(cells(guide, /^\| `\/([a-z-]+)` \|/gm), cmds);
  for (const s of skills) { assert.equal(head(s.text).name, s.id); for (const m of s.text.matchAll(/^ +- `([a-z]+-[a-z]+)`/gm)) assert.ok(names.includes(m[1]), `${s.id}: ${m[1]}`); }
});

test('only the owner can start sending', () => {
  for (const s of skills) assert.equal(head(s.text)['disable-model-invocation'] === 'true', s.id === 'live-bhejo', s.id);
  // Everybody else may name sending only to forbid it.
  for (const s of [...skills, ...agents]) if (s.id !== 'live-bhejo') for (const line of s.text.split('\n')) if (/--send|publish:send|git push/.test(line)) assert.match(line, /\bnever\b/i, `${s.id}: ${line}`);
});

// These come with the branch master-prompt. As soon as docs/DEPLOYMENT.md is there, all of them must be there and nothing is let through any more.
const WAITING = existsSync(join(TOP, 'docs/DEPLOYMENT.md')) ? [] : ['CHANGELOG.md', 'tools/check-access.mjs', '00-Yojana/04-charan-jokhim-hisab.md', ...['ARCHITECTURE', 'ASSET_LICENSES', 'DATA_AND_API', 'DEPLOYMENT', 'DESIGN_SYSTEM', 'GROWTH_AND_MONEY', 'PRODUCT', 'SECURITY', 'SEO'].map((d) => `docs/${d}.md`)];

test('every file named in the instructions exists', () => {
  const missing = [];
  for (const { id, text } of [...agents, ...skills, { id: 'AGENT_WORKFLOW', text: flow }]) for (const m of text.matchAll(/`([^`\n]+)`/g)) for (const word of m[1].split(' ')) {
    if (!/^[\w.-]+(\/[\w.-]+)*\/?$/.test(word) || !/\/|\.(mjs|js|md|json)$/.test(word) || LATER.test(word) || WAITING.includes(word) || /^\d+\.\d+/.test(word)) continue;
    const at = text.slice(m.index, m.index + m[0].length + 40); if (/if it exists|either may be missing/.test(at) || /PROJECT_STATUS|REQUIREMENTS_TRACEABILITY/.test(word)) continue;
    if (!['', '02-Website', '02-Website/admin', '02-Website/src/lib', '02-Website/tools'].some((d) => existsSync(join(TOP, d, word)))) missing.push(`${id}: ${word}`);
  }
  for (const [dir, text] of [['docs', flow], ['00-Yojana', guide]]) for (const m of text.matchAll(/\]\(([^)#:]+)\)/g)) if (!WAITING.some((w) => m[1].endsWith(w)) && !existsSync(join(TOP, dir, m[1]))) missing.push(`${dir}: ${m[1]}`);
  assert.deepEqual(missing, []);
});

test('a helper knows it is not the lead, and private Claude files stay out of git', () => {
  assert.match(read('CLAUDE.md'), /started by another agent with a brief, do only that brief/);
  const ignored = read('.gitignore').split('\n'); for (const f of ['.claude/settings.local.json', '.claude/worktrees/', 'CLAUDE.local.md', '.env*', '02-Website/data/']) assert.ok(ignored.includes(f), f);
  assert.deepEqual(ignored.filter((l) => l.startsWith('!')), ['!08-Khoj/README.md']);
});

/** The documented matching, in small: * is any text, and a last " *" also fits the command without anything after it. Claude Code itself is not run here. */
const fits = (rule, cmd) => new RegExp('^' + rule.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/ \*$/, '( *)?').replace(/\*/g, '.*') + '$').test(cmd);
test('project settings ask before sending or installing, refuse a forced push, and leave daily commands alone', () => {
  const { ask, deny, ...rest } = JSON.parse(read('.claude/settings.json')).permissions; assert.deepEqual(rest, {});
  for (const shell of ['Bash', 'PowerShell']) {
    const of = (l) => l.filter((r) => r.startsWith(shell + '(')).map((r) => r.slice(shell.length + 1, -1)), hit = (l, c) => of(l).some((r) => fits(r, c));
    for (const c of ['git push', 'git push origin main', 'git -C 02-Website/live push', 'git -c a=b push origin main', 'npm run publish:send', 'npm --prefix 02-Website run publish:send', 'npm run --prefix 02-Website publish:send', 'node tools/publish.mjs --send', 'node 02-Website/tools/publish.mjs --accept ab12 --send', 'node tools/publish.mjs --send --accept ab12', 'npm install left-pad', 'npm i x', 'npx serve', 'gh repo create x', 'gh pr create', 'gh pr merge 1', 'vercel deploy', 'wrangler pages deploy x', 'git reset --hard HEAD~1', 'git -C x reset --hard', 'git clean -fd', 'git -C x clean -fd', 'git worktree remove x', 'git -C x worktree remove y', 'git branch -D x', 'git branch x -f', 'git -C x branch -D y']) assert.ok(hit(ask, c), `${shell} does not ask: ${c}`);
    for (const c of ['git push --force', 'git push origin main --force', 'git push -u origin main -f', 'git push --force-with-lease origin main', 'git push origin +main', 'git -C live push --force', 'git -C live push origin main --force', 'git push -f', 'git -C x push -f origin']) assert.ok(hit(deny, c), `${shell} does not refuse: ${c}`);
    for (const c of ['npm test', 'npm run build', 'node build.mjs --out x', 'node tools/publish.mjs', 'git status', 'git commit -m x', 'node --test tests/publish.test.mjs', 'node tools/check-screen.mjs x result/']) assert.ok(!hit([...ask, ...deny], c), `${shell} stops a daily command: ${c}`);
  }
  assert.ok(!deny.some((r) => /^(Bash|PowerShell)/.test(r) && fits(r.replace(/^\w+\(|\)$/g, ''), 'git push origin main')), 'a normal push is asked about, not refused');
  for (const f of ['Read(//**/02-Website/data/admin.json)', 'Read(//**/02-Website/data/backups/**)', 'Edit(//**/02-Website/data/**)', 'Edit(//**/02-Website/live/**)', 'Edit(//**/02-Website/dist/**)']) assert.ok(deny.includes(f), f); // from the root of the drive, so that a session in a worktree is covered too
});
