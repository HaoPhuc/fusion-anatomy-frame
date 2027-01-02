// Writes components.json, COMPONENTS.md and docs/CONTRACT.md from the source.   --check fails when they are out of date.
// A component starts at a comment "// @component name: purpose" and ends at the next one.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { HERE, SITE, VERSION, walk } from '../lib/assemble.mjs';
import { CONFIG, DATA, FILES, GEOMETRY, HOOKS, MANIFEST, SCHEMA, UNIT } from '../lib/contract.mjs';

const text = (f) => readFileSync(join(HERE, f), 'utf8').replace(/\r\n/g, '\n'), uniq = (l) => [...new Set(l)].sort(), all = (s, re) => uniq([...s.matchAll(re)].map((m) => m[1]));
const frame = text('site/frame/frame.js'), api = frame.slice(frame.indexOf('window.__app = {'), frame.indexOf('\n};', frame.indexOf('window.__app = {')));
const checks = walk(SITE).filter((f) => /^checks\/.*\.js$/.test(f)).map((f) => [f, text(`site/${f}`)]);
const rules = [...(text('site/frame/workspace.css') + text('site/frame/frame.css')).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)];
const bad = [], components = [];
for (const file of ['frame.js', 'solids.js', 'plasma.js', 'data-kit.js'].map((f) => `site/frame/${f}`)) {
  const lines = text(file).split('\n'), at = lines.flatMap((l, i) => (/^\/\/ @component /.test(l) ? [i] : []));
  if (!at.length) bad.push(`${file} has no component`);
  at.forEach((from, n) => {
    const m = /^\/\/ @component ([a-z-]+): (.+?)(?: @since ([\d.]+))?$/.exec(lines[from]); if (!m) { bad.push(`${file}:${from + 1} is not "// @component name: purpose"`); return; }
    const to = at[n + 1] ?? lines.length, body = lines.slice(from, to).join('\n'), kit = !file.endsWith('/frame.js');
    const functions = kit ? [] : all(body, /^(?:async )?(?:function (\w+)\()/gm).concat(all(body, /^const (\w+) = (?:async )?(?:\([^)]*\)|\w+) =>/gm)).sort();
    const exports = kit ? uniq([...all(body, /root\.(\w+) ?=/g), ...(/return \{([\w:,$ ]+)\};\n  \};\n\}\)/.exec(body)?.[1].split(',').map((x) => x.split(':')[0].trim()) || []), ...all(body, /^      (\w+)(?:\(.*\) \{|: )/gm)])
      : functions.filter((f) => new RegExp(`\\b${f}\\b`).test(api));
    const ids = all(body, /\$\('(\w+)'\)/g), used = all(body, /MACHINE\.(\w+)/g);
    const names = exports.map((f) => new RegExp(`\\bA\\.${f}\\b`)).concat(ids.map((i) => new RegExp(`['"#]${i}\\b`)));
    components.push({ name: m[1], purpose: m[2], file: file, line: from + 1, end: to, exports, functions,
      config: used.filter((u) => CONFIG[u]), hooks: used.filter((u) => HOOKS[u]), data: all(body, /DOCS\.([A-Z_]+)/g), elements: ids,
      css: uniq(rules.filter(([, sel]) => ids.some((i) => new RegExp(`#${i}\\b`).test(sel))).flatMap(([, , d]) => [...d.matchAll(/var\((--[\w-]+)/g)].map((x) => x[1]))),
      tests: checks.filter(([, s]) => kit ? false : names.some((r) => r.test(s))).map(([f]) => `site/${f}`),
      example: file.endsWith('solids.js') ? 'template/machine.js' : file.endsWith('data-kit.js') ? 'template/data.js' : used.length || file.endsWith('plasma.js') ? 'template/config.js' : /DOCS\.[A-Z]/.test(body) ? 'template/data.js' : '',
      since: m[3] || '2.0.0', deprecated: null });
  });
}
const twice = components.filter((c, i) => components.findIndex((d) => d.name === c.name) !== i); if (twice.length) bad.push(`Used twice: ${twice.map((c) => c.name)}`);
for (const f of all(frame, /MACHINE\.(\w+)/g)) if (!CONFIG[f] && !HOOKS[f]) bad.push(`frame.js reads MACHINE.${f}, which lib/contract.mjs does not list`);
for (const f of all(frame, /DOCS\.([A-Z_]+)/g)) if (!DATA[f]) bad.push(`frame.js reads DOCS.${f}, which lib/contract.mjs does not list`);
for (const f of all(frame, /\bUNIT\??\.(\w+)/g)) if (!UNIT[f]) bad.push(`frame.js reads unit.${f}, which lib/contract.mjs does not list`);
for (const f of [...Object.keys(CONFIG), ...Object.keys(HOOKS)]) if (!new RegExp(`MACHINE\\.${f}\\b`).test(frame)) bad.push(`lib/contract.mjs lists ${f}, which frame.js never reads`);
if (bad.length) { for (const b of bad) console.log(`FAIL ${b}`); process.exit(1); }

const row = (...c) => `| ${c.join(' | ')} |`, code = (l) => (l.length ? l.map((x) => `\`${x}\``).join(' ') : ''), table = (o) => ['| Name | Type | Required | Meaning |', '| --- | --- | --- | --- |', ...Object.entries(o).map(([k, [t, r, w]]) => row(`\`${k}\``, t.replace('|', ' or '), r ? 'yes' : '', w))].join('\n');
const head = '<!-- Written by scripts/registry.mjs. Change the source, then run npm run registry. -->\n';
const vars = uniq([...(text('site/frame/workspace.css') + text('site/frame/frame.css')).matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1]));
const files = {
  'components.json': `${JSON.stringify({ frame: VERSION, components }, null, 1)}\n`,
  'COMPONENTS.md': `${head}# Components of frame ${VERSION}

Look here before you read any source: \`npx fusion-frame where lawson\` prints the lines, tests and an example for one word.
Functions, elements and CSS variables per component are in \`components.json\`.

| Component | What it does | Source | Config and hooks | Data |
| --- | --- | --- | --- | --- |
${components.map((c) => row(`\`${c.name}\``, c.purpose, `\`${c.file.slice(5)}\` ${c.line}–${c.end}`, code([...c.config, ...c.hooks]), code(c.data))).join('\n')}
`,
  'docs/CONTRACT.md': `${head}# The contract between the frame and a machine

Contract schema ${SCHEMA}, frame ${VERSION}. Every build checks a machine against it and stops on a mistake.

## Files a machine brings

| File | Required | Holds |
| --- | --- | --- |
${Object.entries(FILES).map(([f, [r, w]]) => row(`\`${f}\``, r ? 'yes' : '', w)).join('\n')}

A machine never holds a file of the frame. Its own check suites go in \`checks/\`: every \`.json\` there runs with \`npm run check\`.

## \`fusionFrame\` in package.json

${table(MANIFEST)}

## \`window.MACHINE\` in config.js

${table(CONFIG)}

### Hooks

${table(HOOKS)}

\`setup\`, \`run\` and \`overview\` receive \`window.__app\`. A machine may call these: ${code(all(api, /\b(select|inspect|endInspect|setFocus|setExplode|setSpread|setApart|setStep|showPane|openInstall|closeInstall|addTool|setMode|setPlasma|homeView|setView|redraw|relink|toast|plasmaUniforms|state|iso|el|openDialog|specTable|withTerms|refLinks|setSolid)\b/g))}.
\`setSolid\` acts on the tone of the mesh, so on every mesh with that tone.
Everything else on it serves the checks and can change in a minor release.

## What \`MachineGeometry.build\` returns in machine.js

${table(GEOMETRY)}

### The unit view

A part can hold many equal units, such as the plasma-facing units of a divertor. Give each piece two drawings: the rows, with \`mode: 'array'\` and
\`userData.perUnit\` when one unit takes several instances, and one opened unit with \`mode: 'unit'\`. \`unit\` then holds:

${table(UNIT)}

A step of \`RUN\` with \`go: 'part'\` can set \`unit: n\` or \`apart: true\`. \`EXAMPLE.unit\` opens a unit as the worked example.

## \`window.MACHINE_DOCS\` in data.js

${table(DATA)}

## Styles

\`machine.css\` loads last. It may style elements that this machine adds and may read these variables. It must not restyle shared elements.

${code(vars)}

## Versions

| Release | May contain | A machine must |
| --- | --- | --- |
| Patch | a fix; no change to this contract | rebuild and pass its checks |
| Minor | a new optional field, hook or component | rebuild and pass its checks |
| Major | a removed, renamed or newly required field, or a new schema number | follow the migration notes in CHANGELOG.md |

A machine can stay on an older major release for as long as it needs.
`,
};
const stale = Object.entries(files).filter(([f, s]) => { try { return text(f) !== s; } catch { return true; } }).map(([f]) => f);
if (process.argv.includes('--check')) { if (stale.length) { console.log(`FAIL out of date: ${stale.join(', ')}. Run npm run registry`); process.exit(1); } console.log(`PASS ${components.length} components, registry and contract are up to date`); }
else { for (const f of stale) writeFileSync(join(HERE, f), files[f]); console.log(`${components.length} components; written: ${stale.join(', ') || 'nothing, all up to date'}`); }
