// Puts a machine's own files and the frame together. The machine repository never holds a copy of the frame.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FILES, checkContract } from './contract.mjs';

export const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const SITE = join(HERE, 'site');
export const VERSION = JSON.parse(readFileSync(join(HERE, 'package.json'), 'utf8')).version;
const text = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
export const walk = (dir, at = '') => readdirSync(join(dir, at), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(dir, `${at}${e.name}/`) : [`${at}${e.name}`]));
export const shared = () => walk(SITE).filter((f) => f !== 'index.html');

export function readManifest(root) {
  const file = join(root, 'package.json');
  if (!existsSync(file)) throw new Error('No package.json here. Start a machine with: fusion-frame new <folder> <Name>');
  return JSON.parse(text(file)).fusionFrame;
}

export function problems(root) {
  const bad = Object.entries(FILES).filter(([f, [need]]) => need && !existsSync(join(root, f))).map(([f, [, what]]) => `${f} is missing: ${what}`);
  for (const f of shared()) if (existsSync(join(root, f))) bad.push(`${f} belongs to the frame. Remove it here; change shared behaviour in the frame package`);
  if (existsSync(join(root, 'index.html'))) bad.push('index.html is made by the build. Keep only page/head.html and page/brand.html');
  return bad.length ? bad : checkContract(root, readManifest(root), SITE);
}

export function page(root) {
  const m = readManifest(root), tags = (list = []) => list.map((f) => `<script src="${f}"></script>\n`).join('');
  const parts = { head: text(join(root, 'page/head.html')), brand: text(join(root, 'page/brand.html')), 'before-data': tags(m.beforeData), 'before-machine': tags(m.beforeMachine) };
  return text(join(SITE, 'index.html')).replace(/<!-- FRAME ([\w-]+) -->\n/g, (all, name) => parts[name] ?? all);
}

function fill(root, to, { checks }) {
  const m = readManifest(root), put = (from, f) => { mkdirSync(dirname(join(to, f)), { recursive: true }); cpSync(join(from, f), join(to, f), { recursive: true }); };
  rmSync(to, { recursive: true, force: true, maxRetries: 8, retryDelay: 100 }); // a closing browser can hold a file for a moment
  mkdirSync(to, { recursive: true });
  for (const f of shared()) if (checks || f.startsWith('frame/')) put(SITE, f);
  for (const f of ['config.js', 'data.js', 'machine.js', 'machine.css', ...(m.beforeData || []), ...(m.beforeMachine || [])]) put(root, f);
  if (existsSync(join(root, 'assets'))) put(root, 'assets');
  if (checks) for (const f of walk(join(root, 'checks'))) put(root, `checks/${f}`);
  writeFileSync(join(to, 'index.html'), page(root));
  writeFileSync(join(to, 'frame/version.json'), `${JSON.stringify({ frame: VERSION })}\n`);
}

// dist/ is the site. .frame/site is the same page with every check beside it.
export const WORK = '.frame/site';
export function assemble(root, { checks = false } = {}) {
  const bad = problems(root);
  if (bad.length) throw Object.assign(new Error(`${bad.length} problem(s) with the frame contract`), { bad });
  const to = join(root, checks ? WORK : 'dist');
  fill(root, to, { checks });
  const files = walk(to);
  return { to, files: files.length, bytes: files.reduce((n, f) => n + statSync(join(to, f)).size, 0) };
}
