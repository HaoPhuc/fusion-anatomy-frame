#!/usr/bin/env node
// fusion-frame: build, check and start a Fusion Anatomy machine. Run it in the machine's folder, usually through npm.
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { HERE, SITE, VERSION, WORK, assemble, readManifest, shared } from '../lib/assemble.mjs';
import { SCHEMA } from '../lib/contract.mjs';

const [cmd, ...rest] = process.argv.slice(2), root = process.cwd();
const text = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const stop = (msg) => { console.error(msg); process.exit(1); };
const node = (args, cwd) => new Promise((done) => {
  let out = ''; const p = spawn(process.execPath, args, { cwd }); p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
  p.on('close', (code) => done({ code, out }));
});
const tarball = `https://github.com/HaoPhuc/fusion-anatomy-frame/releases/download/v${VERSION}/haophuc-fusion-anatomy-frame-${VERSION}.tgz`;
const manifestFor = (id, offline) => `${JSON.stringify({
  name: `${id}-anatomy`, private: true, type: 'module',
  scripts: { build: 'fusion-frame build', check: 'fusion-frame check', release: 'fusion-frame check --release' },
  dependencies: { '@haophuc/fusion-anatomy-frame': process.env.FRAME_SPEC || tarball },
  fusionFrame: { schema: SCHEMA, offline },
}, null, 2)}\n`;
const vercel = `${JSON.stringify({ framework: null, installCommand: 'npm ci', buildCommand: 'npm run build', outputDirectory: 'dist' }, null, 2)}\n`;

function make(options) {
  try { return assemble(root, options); } catch (e) { for (const b of e.bad || [e.message]) console.error(`FAIL ${b}`); process.exit(1); }
}

async function build() {
  const made = make(), { offline } = readManifest(root);
  make({ checks: true });
  const packed = await node(['checks/pack.mjs', 'offline.html'], join(root, WORK));
  if (packed.code) stop(packed.out);
  copyFileSync(join(root, WORK, 'offline.html'), join(made.to, offline));
  console.log(`Built dist/ with frame ${VERSION} (${made.files + 1} files, offline copy ${offline})`);
}

async function check() {
  const release = rest.includes('--release'), only = rest.filter((a) => !a.startsWith('--')), work = join(root, WORK), m = readManifest(root);
  make({ checks: true });
  const packed = await node(['checks/pack.mjs', 'offline.html'], work); if (packed.code) stop(packed.out);
  const out = join(root, 'out'); mkdirSync(out, { recursive: true });
  const suite = (name) => [name, ['checks/check.mjs', '.', `checks/${name}.json`, join(out, name)]];
  const jobs = [
    ['data', ['checks/check-data.mjs', ...(m.beforeData || []), 'frame/data-kit.js', 'data.js', '--cite-file', 'index.html', ...(release ? ['--release'] : [])]],
    suite('parity'), suite('offline'), suite('smoke'),
    ...readdirSync(join(root, 'checks')).filter((f) => f.endsWith('.json')).map((f) => suite(f.slice(0, -5))), // suites of this machine's own
  ];
  if (release || only.includes('gate')) {
    const made = spawnSync(process.execPath, ['checks/gate/matrix.mjs', '--states', 'checks/states.json', ...(m.numberedNames ? ['--numbered-ok'] : [])], { cwd: work, encoding: 'utf8', maxBuffer: 1 << 28 });
    if (made.status) stop(made.stderr); mkdirSync(join(work, 'out'), { recursive: true }); writeFileSync(join(work, 'out/gate.json'), made.stdout);
    jobs.push(['gate', ['checks/check.mjs', '.', 'out/gate.json', join(out, 'gate')]]);
  }
  let failed = 0; const queue = jobs.filter(([n]) => !only.length || only.includes(n));
  if (!queue.length) stop(`Unknown check. Known: ${jobs.map(([n]) => n).join(', ')}, gate`);
  if (release) for (const f of ['config.js', 'data.js', 'machine.js', 'checks/machine.js', 'page/head.html', 'page/brand.html']) if (text(join(root, f)) === text(join(HERE, 'template', f))) { console.log(`FAIL ${f} is still the example`); failed++; }
  await Promise.all([0, 1, 2].map(async () => { while (queue.length) { // three browsers at a time
    const [name, args] = queue.shift(), r = await node(args, work); writeFileSync(join(out, `${name}.txt`), r.out);
    console.log(`${r.code ? 'FAIL' : 'PASS'} ${name}: ${(r.out.match(/^== .*$/m)?.[0].slice(3) ?? r.out.trim().split('\n').at(-1))}`);
    if (r.code) { failed++; for (const l of r.out.split('\n').filter((l) => /^\s*FAIL/.test(l)).slice(0, 12)) console.log(`  ${l.trim()}`); }
  } }));
  process.exit(failed ? 1 : 0);
}

function start() {
  const [folder, name] = rest; if (!folder || !name) stop('usage: fusion-frame new <folder> <Name>');
  const to = resolve(folder); if (existsSync(to) && readdirSync(to).length) stop(`${folder} is not empty`);
  cpSync(join(HERE, 'template'), to, { recursive: true });
  for (const f of ['gitignore', 'gitattributes']) { copyFileSync(join(to, f), join(to, `.${f}`)); rmSync(join(to, f)); } // npm leaves dot files out of a package
  const id = basename(to).replace(/-anatomy$/, '');
  writeFileSync(join(to, 'package.json'), manifestFor(id, `${name.replace(/[^\w-]+/g, '-')}.html`)); writeFileSync(join(to, 'vercel.json'), vercel);
  console.log(`Started ${folder} on frame ${VERSION}. Next: cd ${folder}, npm install, npm run check`);
}

// Moves a machine that holds a copy of frame 1.0 to this package. It stops if a shared file was changed there.
function adopt() {
  const list = join(root, 'frame/FRAME.json'); if (!existsSync(list)) stop('No frame/FRAME.json here: this machine does not hold a copy of frame 1.0');
  if (execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).trim()) stop('Commit or set aside your changes first, so that this step can be undone');
  const slot = /[ \t]*<!-- SLOT (\w+)[\s\S]*?<!-- \/SLOT -->\n?/g, hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16), html = text(join(root, 'index.html'));
  const files = JSON.parse(text(list)).files, blank = html.replace(/<!-- SLOT (\w+)[\s\S]*?<!-- \/SLOT -->/g, '<!-- SLOT -->');
  const changed = Object.keys(files).filter((f) => !existsSync(join(root, f)) || hash(f === 'index.html' ? blank : text(join(root, f))) !== files[f]);
  if (changed.length) stop(`Stopped, nothing changed. These shared files differ from frame 1.0: ${changed.join(', ')}`);
  const slots = Object.fromEntries([...html.matchAll(slot)].map((x) => [x[1], x[0]]));
  const copies = readdirSync(root).filter((f) => f.endsWith('.html') && f !== 'index.html'), offline = copies.find((f) => f !== 'offline.html') || 'offline.html';
  mkdirSync(join(root, 'page'), { recursive: true }); for (const n of ['head', 'brand']) writeFileSync(join(root, `page/${n}.html`), slots[n]);
  for (const f of [...Object.keys(files), 'frame/FRAME.json', ...copies]) rmSync(join(root, f), { force: true });
  for (const d of ['frame/vendor', 'frame', 'checks/gate']) if (existsSync(join(root, d)) && !readdirSync(join(root, d)).length) rmSync(join(root, d), { recursive: true });
  writeFileSync(join(root, 'package.json'), manifestFor(basename(root).replace(/-anatomy$/, ''), offline)); writeFileSync(join(root, 'vercel.json'), vercel);
  copyFileSync(join(HERE, 'template/gitignore'), join(root, '.gitignore')); copyFileSync(join(HERE, 'template/AGENTS.md'), join(root, 'AGENTS.md'));
  console.log(`Moved to frame ${VERSION}: ${Object.keys(files).length} shared files and ${copies.length} packed copies removed.\nNext: npm install, npm run check, and update the commands in README.md`);
}

async function pictures() {
  const id = rest[0]; if (!id) stop('usage: fusion-frame pictures <hub id>'); make({ checks: true });
  const r = await node(['hub/render.mjs', id], join(root, WORK)); console.log(r.out.trim()); if (r.code) process.exit(1);
  mkdirSync(join(root, 'hub'), { recursive: true });
  for (const f of readdirSync(join(root, WORK, 'hub')).filter((f) => f.endsWith('.webp'))) copyFileSync(join(root, WORK, 'hub', f), join(root, 'hub', f));
}

function where() {
  const word = rest.join(' ').toLowerCase(), all = JSON.parse(text(join(HERE, 'components.json'))).components;
  const hits = all.filter((c) => !word || JSON.stringify(c).toLowerCase().includes(word));
  for (const c of hits) console.log(`${c.name}  ${c.file}:${c.line}-${c.end}\n  ${c.purpose}\n  tests: ${c.tests.join(', ') || 'none by name'}\n  example: ${c.example || 'none'}`);
  if (!hits.length) stop(`No component mentions "${word}"`);
}

const commands = { build, check, new: start, adopt, pictures, where, version: () => console.log(VERSION) };
if (!commands[cmd]) stop(`fusion-frame ${VERSION}\nCommands: build, check [name] [--release], new <folder> <Name>, adopt, pictures <hub id>, where <word>, version`);
await commands[cmd]();
