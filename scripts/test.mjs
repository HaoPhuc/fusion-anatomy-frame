// Proves the package the way a machine uses it: pack it, install it in a new folder, build and run every check there.
//   node scripts/test.mjs [--quick] [folder]      --quick leaves out the browser checks
import { execSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { HERE, VERSION } from '../lib/assemble.mjs';
import { checkContract } from '../lib/contract.mjs';

const quick = process.argv.includes('--quick'), at = mkdtempSync(join(tmpdir(), 'frame-test-')), sh = (c, cwd) => execSync(c, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const show = (r) => console.log(r.stdout.split('\n').filter((l) => /PASS|FAIL/.test(l)).join('\n') || r.stdout + r.stderr); // no result at all: say why
let failed = 0; const ok = (v, m) => { console.log(`${v ? 'PASS' : 'FAIL'} ${m}`); if (!v) failed++; };
const tgz = join(at, JSON.parse(sh(`npm pack --json --pack-destination "${at}"`, HERE))[0].filename);
process.env.FRAME_SPEC = `file:${tgz.replaceAll('\\', '/')}`;
const to = join(at, 'demo-anatomy'); sh(`node "${join(HERE, 'bin/fusion-frame.mjs')}" new "${to}" Demo`, at); sh('npm install --no-audit --no-fund', to);
const lock = JSON.parse(readFileSync(join(to, 'package-lock.json'), 'utf8')).packages['node_modules/@haophuc/fusion-anatomy-frame'];
ok(lock.version === VERSION && /^sha512-/.test(lock.integrity), `the lockfile pins ${VERSION} with its hash`);
sh('npm run build', to); const html = readFileSync(join(to, 'dist/index.html'), 'utf8');
ok(!html.includes('<!-- FRAME') && existsSync(join(to, 'dist/Demo.html')), 'the build fills every slot and writes the offline copy');
ok(!existsSync(join(to, 'dist/checks')), 'the site holds no check files');
const tryBuild = () => { const r = spawnSync('npm', ['run', 'build'], { cwd: to, shell: true, encoding: 'utf8' }); return r.status ? r.stdout + r.stderr : ''; };
const keep = readFileSync(join(to, 'config.js'), 'utf8');
writeFileSync(join(to, 'config.js'), keep.replace("say: 'Inspect divertor'", "sya: 'Inspect divertor'")); const typo = tryBuild(); ok(/MACHINE\.sya is not part/.test(typo) && /MACHINE\.say is missing/.test(typo), 'a misspelt field stops the build and is named'); writeFileSync(join(to, 'config.js'), keep);
writeFileSync(join(to, 'index.html'), 'x'); ok(/index\.html is made by the build/.test(tryBuild()), 'a copied frame file stops the build');
sh(`node -e "require('fs').rmSync('index.html')"`, to); ok(tryBuild() === '', 'the machine builds again');
const pkg = readFileSync(join(to, 'package.json'), 'utf8'), own = JSON.parse(pkg); own.fusionFrame.beforeData = ['extra.js']; writeFileSync(join(to, 'extra.js'), 'window.EXTRA = 1;\n'); writeFileSync(join(to, 'package.json'), JSON.stringify(own));
const extra = tryBuild(), at2 = readFileSync(join(to, 'dist/index.html'), 'utf8'); ok(!extra && at2.indexOf('src="extra.js"') > 0 && at2.indexOf('src="extra.js"') < at2.indexOf('src="data.js"') && existsSync(join(to, 'dist/extra.js')) && readFileSync(join(to, 'dist/Demo.html'), 'utf8').includes('window.EXTRA = 1'), 'an extra script loads before data.js, also in the offline copy');
writeFileSync(join(to, 'package.json'), pkg); sh(`node -e "require('fs').rmSync('extra.js')"`, to);
ok(checkContract(to, { schema: 2, offline: 'x.html' }, join(HERE, 'site')).some((b) => /this frame needs/.test(b)), 'another contract schema is refused');
if (!quick) { const r = spawnSync('npm', ['run', 'check'], { cwd: to, shell: true, encoding: 'utf8' }); show(r); ok(!r.status, 'every check passes in a new machine'); }
// The optional parts of the contract: give the divertor of the example a unit view and run the shared checks again.
if (!quick) {
  const edit = (f, a, b) => { const s = readFileSync(join(to, f), 'utf8').replace(/\r\n/g, '\n'); if (!s.includes(a)) throw new Error(`${f} no longer holds: ${a}`); writeFileSync(join(to, f), s.replace(a, () => b)); };
  edit('machine.js', "'tungsten', 'Tiles', { ex: [0, 0, 26] });", `'tungsten', 'Tiles', { ex: [0, 0, 26] });
      const row = arc([[72, z + 4], [114, z + 4], [114, z + 6], [72, z + 6]], -1.5, 3);
      inst(pc, row, 'tungsten', [-9, -3, 3, 9].map((a) => K.spin(a)), 'Tiles', { ex: [0, 0, 26], mode: 'array' });
      add(pc, row, 'copper', 'Tiles', { mode: 'unit' });`);
  edit('machine.js', 'return K.done({ tube: [0, -80, 0], solenoid: [0, 0, 0], rod: [0, 80, 0] });', `return { ...K.done({ tube: [0, -80, 0], solenoid: [0, 0, 0], rod: [0, 80, 0] }),
      unit: { part: 'divertor', count: 4, home: 2, name: 'Row', back: 'Sector', button: 'Inside a row', subs: ['Tiles'], angleOf: (n) => 6 * n - 9 } };`);
  edit('config.js', "say: 'Inspect divertor',", "say: 'Inspect divertor', pointAt: 'piece',");
  const r = spawnSync('npm', ['run', 'check', '--', 'data', 'parity', 'smoke'], { cwd: to, shell: true, encoding: 'utf8' }); show(r);
  ok(!r.status && /PASS unit: the arrow goes to the next unit|the arrow goes to the next unit/.test(readFileSync(join(to, 'out/smoke.txt'), 'utf8')), 'every check passes with a unit view and piece highlighting');
}
// The slots for what only one machine shows: its own piece of the Machine pane, a linked example, a projected point and a vessel left out of a view.
if (!quick) {
  const edit = (f, a, b) => { const s = readFileSync(join(to, f), 'utf8').replace(/\r\n/g, '\n'); if (!s.includes(a)) throw new Error(`${f} no longer holds: ${a}`); writeFileSync(join(to, f), s.replace(a, () => b)); };
  edit('config.js', "say: 'Inspect divertor',", `say: 'Inspect divertor',
    visible: (mesh, state, iso) => iso.part || !state.explode || mesh.userData.part !== 'vessel',
    overview: (box, app) => { const b = app.el('button', 'own-view', 'Compare'); b.onclick = () => { const p = app.withTerms('The divertor in numbers.'); app.refLinks(p, ['S1']); app.openDialog('Compare', p, app.specTable([['Width', '2 m', 'S1']])); }; box.append(b); },`);
  edit('config.js', 'home: { az: -131, el: 24 },', "home: { az: -131, el: 24, cutWithout: ['tf', 'ports', 'vessel'] },");
  edit('config.js', 'start: { cut: false },', 'start: { cut: true },');
  edit('data.js', "const EXAMPLE = { part: 'divertor',", "const EXAMPLE = { part: 'divertor', link: '#explode=2',");
  edit('data.js', '  root.MACHINE_DOCS = {', '  LAWSON.points[0].projected = true;\n  root.MACHINE_DOCS = {');
  edit('checks/machine.js', 'return out;', `const own = () => document.querySelectorAll('#inspBody .own-view');
A.showPane('run'); A.showPane('machine'); await settle();
ok(own().length === 1, 'the pane holds the own piece once after it is drawn again');
own()[0].click(); const box = document.getElementById('dialog');
ok(box.open && box.querySelector('table') && box.querySelector('a.ref'), 'the own piece opens a dialog with the helpers of the frame'); box.close();
document.querySelector('#inspBody a.viewport-link').click(); await settle();
ok(A.state.explode && document.getElementById('bOuterVessel').disabled, 'the example opens its address');
A.setExplode(false); await settle(); ok(!document.getElementById('bOuterVessel').disabled, 'the vessel button works again in the assembled view');
A.inspect('divertor'); await settle(); A.openExample(); await settle(); const far = A.goal.zoom; A.homeView(); await settle();
ok(Math.abs(far / A.goal.zoom - 1) < .02, 'the example frames the exploded machine, also from an inspection');
A.setExplode(false); A.setMode('full'); A.homeView(); await settle(); A.setMode('cut'); await settle(); const line = A.home.zoom;
A.homeView(); await settle(); ok(Math.abs(line / A.home.zoom - 1) < .02, 'Home keeps the line strength of the cutaway');
A.docs.EXAMPLE.link = '#part=divertor'; A.openExample(); await settle(); history.back(); await new Promise((r) => setTimeout(r, 300)); await settle();
ok(!A.iso.part, 'Back returns from the linked example'); A.docs.EXAMPLE.link = '#explode=2';
A.setMode('cut'); A.homeView(); await settle(); const near = A.goal.zoom; window.MACHINE.home.cutWithout = null; A.homeView(); await settle();
ok(near > A.goal.zoom * 1.02, 'the cutaway is framed without the parts named in cutWithout');
A.showPane('chart'); await settle(); ok(document.querySelectorAll('.lawson .pt.projected').length === 1, 'a projected point is drawn hollow');
return out;`);
  const r = spawnSync('npm', ['run', 'check', '--', 'data', 'parity', 'smoke'], { cwd: to, shell: true, encoding: 'utf8' }); show(r);
  const log = readFileSync(join(to, 'out/smoke.txt'), 'utf8');
  ok(!r.status && /left out of the exploded view and its button says so/.test(log) && /a projected point is drawn hollow/.test(log), 'every check passes with the slots of one machine');
}
console.log(failed ? `${failed} failed; folder kept: ${at}` : `Frame ${VERSION} passes`); process.exit(failed ? 1 : 0);
