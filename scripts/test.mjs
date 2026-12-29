// Proves the package the way a machine uses it: pack it, install it in a new folder, build and run every check there.
//   node scripts/test.mjs [--quick] [folder]      --quick leaves out the browser checks
import { execSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { HERE, VERSION } from '../lib/assemble.mjs';
import { checkContract } from '../lib/contract.mjs';

const quick = process.argv.includes('--quick'), at = mkdtempSync(join(tmpdir(), 'frame-test-')), sh = (c, cwd) => execSync(c, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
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
if (!quick) { const r = spawnSync('npm', ['run', 'check'], { cwd: to, shell: true, encoding: 'utf8' }); console.log(r.stdout.split('\n').filter((l) => /PASS|FAIL/.test(l)).join('\n')); ok(!r.status, 'every check passes in a new machine'); }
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
  const r = spawnSync('npm', ['run', 'check', '--', 'data', 'parity', 'smoke'], { cwd: to, shell: true, encoding: 'utf8' }); console.log(r.stdout.split('\n').filter((l) => /PASS|FAIL/.test(l)).join('\n'));
  ok(!r.status && /PASS unit: the arrow goes to the next unit|the arrow goes to the next unit/.test(readFileSync(join(to, 'out/smoke.txt'), 'utf8')), 'every check passes with a unit view and piece highlighting');
}
console.log(failed ? `${failed} failed; folder kept: ${at}` : `Frame ${VERSION} passes`); process.exit(failed ? 1 : 0);
