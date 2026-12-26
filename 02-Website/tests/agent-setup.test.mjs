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

test('the two judges cannot edit files', () => {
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
  for (const s of skills) if (s.id !== 'live-bhejo') assert.doesNotMatch(s.text, /publish\.mjs --send/, s.id);
});

// These come with the branch master-prompt. As soon as docs/DEPLOYMENT.md is there, all of them must be there and nothing is let through any more.
const WAITING = existsSync(join(TOP, 'docs/DEPLOYMENT.md')) ? [] : ['CHANGELOG.md', 'tools/check-access.mjs', '00-Yojana/04-charan-jokhim-hisab.md', ...['ARCHITECTURE', 'DATA_AND_API', 'DEPLOYMENT', 'DESIGN_SYSTEM', 'GROWTH_AND_MONEY', 'PRODUCT', 'SECURITY', 'SEO'].map((d) => `docs/${d}.md`)];

test('every file named in the instructions exists', () => {
  const missing = [];
  for (const { id, text } of [...agents, ...skills, { id: 'AGENT_WORKFLOW', text: flow }]) for (const m of text.matchAll(/`([^`\n]+)`/g)) for (const word of m[1].split(' ')) {
    if (!/^[\w.-]+(\/[\w.-]+)*\/?$/.test(word) || !/\/|\.(mjs|js|md|json)$/.test(word) || LATER.test(word) || WAITING.includes(word) || /^\d+\.\d+/.test(word)) continue;
    const at = text.slice(m.index, m.index + m[0].length + 40); if (/if it exists|either may be missing/.test(at) || /PROJECT_STATUS|REQUIREMENTS_TRACEABILITY/.test(word)) continue;
    if (!['', '02-Website', '02-Website/admin', '02-Website/src/lib', '02-Website/tools'].some((d) => existsSync(join(TOP, d, word)))) missing.push(`${id}: ${word}`);
  }
  assert.deepEqual(missing, []);
});

test('a helper knows it is not the lead, and private Claude files stay out of git', () => {
  assert.match(read('CLAUDE.md'), /started by another agent with a brief, do only that brief/);
  const ignored = read('.gitignore').split('\n'); for (const f of ['.claude/settings.local.json', '.claude/worktrees/', 'CLAUDE.local.md', '.env*', '02-Website/data/']) assert.ok(ignored.includes(f), f);
  assert.deepEqual(ignored.filter((l) => l.startsWith('!')), ['!08-Khoj/README.md']);
});

test('project settings ask before sending or installing and keep the login file closed', () => {
  const s = JSON.parse(read('.claude/settings.json')); assert.equal(s.permissions.allow, undefined); assert.equal(s.permissions.defaultMode, undefined);
  const lists = (kind, cmds) => { for (const shell of ['Bash', 'PowerShell']) for (const c of cmds) assert.ok(s.permissions[kind].includes(`${shell}(${c})`), `${kind}: ${shell} ${c}`); };
  lists('ask', ['git push *', 'git -C * push*', 'npm run publish:send *', 'node *publish.mjs* --send*', 'npm install *', 'npm i *', 'npx *', 'gh repo create *', 'gh pr create *', 'gh pr merge *', 'vercel *', 'wrangler *',
    'git reset *--hard*', 'git -C * reset *--hard*', 'git clean *', 'git -C * clean*', 'git worktree remove *', 'git -C * worktree remove*', 'git branch -D *', 'git branch * -f*', 'git -C * branch *-D*']);
  lists('deny', ['git push --force *', 'git push -f *']);
  assert.ok(s.permissions.deny.includes('Read(/02-Website/data/admin.json)'));
});
