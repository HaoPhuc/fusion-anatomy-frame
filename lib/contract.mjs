// The public contract between the frame and a machine. docs/CONTRACT.md is written from this file, and every build checks it.
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const SCHEMA = 1;

// "fusionFrame" in the machine's package.json.
export const MANIFEST = {
  schema: ['number', true, 'Version of this contract. It rises only with a major release of the frame.'],
  offline: ['string', true, 'Name of the one-file copy, such as JT-60SA.html.'],
  beforeData: ['array', false, 'Extra scripts of the machine that load before data.js.'],
  beforeMachine: ['array', false, 'Extra scripts of the machine that load before machine.js.'],
  numberedNames: ['string', false, 'Why this machine numbers its pieces: official places, such as the octants of JET, or a count of the drawing that README.md explains. Never call a count of the drawing official. Without it the gate refuses numbered names.'],
};
// window.MACHINE in config.js: [type, required, meaning]
export const CONFIG = {
  scale: ['object', true, 'Unit, ink thickness, floor ring, camera distance and closest zoom.'],
  home: ['object', true, 'First view: az and el in degrees. cutWithout: part ids that the framing of the cutaway leaves out, such as beam boxes beside the machine.'],
  legend: ['array', true, 'Tones and names in the material key.'],
  draft: ['string', true, 'Title block of the Blueprint theme.'],
  say: ['string', true, 'Example command for voice control.'],
  drawing: ['function', true, 'The line drawing in the Machine pane, from the sizes D.'],
  plasma: ['function|null', true, 'The glow of the plasma, or null when none is drawn.'],
  start: ['object', false, 'cut: true opens in the cutaway.'],
  tones: ['object', false, 'Colours added to the shared ones.'],
  matte: ['array', false, 'Tones without a metallic sheen.'],
  fine: ['array', false, 'Tones left out of the x-ray ghost.'],
  ghost: ['object', false, 'X-ray strength per theme.'],
  pointAt: ['string', false, "'piece' lights the one piece under the pointer and rings the pointer. Without it the whole part lights up."],
};
// Functions in config.js that the frame calls, for a mode that only this machine has.
export const HOOKS = {
  setup: ['function', false, 'Called once with window.__app after the page works. Add buttons here with app.addTool.'],
  overview: ['function', false, '(box, app): called each time the Machine pane is drawn. Append what only this machine shows there.'],
  visible: ['function', false, '(mesh, state, iso): return false to hide a mesh.'],
  frame: ['function', false, '(t, dt): called every frame. Return true to draw again.'],
  run: ['function', false, '(step, app): a run guide step with go: \'machine\'.'],
  toLink: ['function', false, 'Returns [[key, value]] to keep the mode in the address.'],
  fromLink: ['function', false, '(query): restores the mode from the address.'],
};
// What build() in machine.js returns. K.done() of solids.js makes the first three.
export const GEOMETRY = {
  root: ['object', true, 'The group with every piece.'], pieces: ['array', true, 'Every piece, from piece().'],
  assembly: ['object', false, 'Where each member of DOCS.ASSEMBLY goes.'],
  unit: ['object', false, 'One of many equal units on a part that can be cut open. Fields below.'],
};
export const UNIT = {
  part: ['string', true, 'The part that holds the units.'], count: ['number', true, 'Units on one piece.'], home: ['number', true, 'The unit that opens first, counted from 1.'],
  name: ['string', true, 'Short name of a unit, such as PFU.'], back: ['string', true, 'Name of the whole piece, on the way back.'], button: ['string', true, 'The button in the record, such as Inside a PFU.'],
  subs: ['array', true, 'Sub-parts shown inside the unit.'], angleOf: ['function', true, '(n from 0): degrees about the vertical axis of the piece at which unit n sits. The unit is drawn at 0.'],
  only: ['array', false, 'Sub-parts drawn only inside the unit. Their sheet opens it.'], note: ['string', false, 'Sentence in the record while it is open.'],
  hint: ['array', false, 'Two sentences in the record: with every piece shown, and with one piece shown.'],
  az: ['number', false, 'Turns the view this many degrees from userData.az of the piece, to face the cut.'], el: ['number', false, 'Height of that view in degrees.'],
  open: ['array', false, 'Points of a long unit that the view frames instead of its whole length.'],
};
// window.MACHINE_DOCS in data.js. checks/check-data.mjs checks the contents.
export const DATA = {
  IDENTITY: ['object', true, 'Name, operator, model and one line about the machine. fullName: the name where the model does not stand beside it, such as MAST Upgrade.'],
  GROUPS: ['array', true, 'Groups of the component list.'], PARTS: ['array', true, 'Every part with its values and tags.'],
  SOURCES: ['array', true, 'Every source with its address.'], JOINS: ['array', true, 'Which parts touch, and how.'],
  ORDER: ['object', true, 'Steps in which a part comes apart.'], SUBDOCS: ['object', true, 'One sheet per sub-part.'],
  HEADLINE: ['array', true, 'Key figures.'], RUN: ['array', true, 'Steps of the run guide.'], LAWSON: ['object', true, 'Points and notes of the Lawson chart. projected: true draws a point hollow.'],
  INSTALL: ['object', true, 'Kit header and unknowns.'], VESSEL_VIEW: ['object|null', true, 'The enclosing shell, or null when none is drawn.'],
  EXAMPLE: ['object', false, 'The part opened by the link beside the name. link: an address of the page to open instead.'], ASSEMBLY: ['object', false, 'Parts that come apart together.'],
  SUBMAP: ['object', false, 'Sub-parts that share a sheet.'], RUN_LEAD: ['string', false, 'Sentence above the run guide.'], RUN_NOTES: ['array', false, 'Notes below it.'],
  HISTORY: ['array', false, 'Dates with a sentence and tags.'], HISTORY_TITLE: ['string', false, 'Heading of the history.'],
  GLOSSARY: ['array', false, 'Terms explained on the page.'], NOT_DRAWN: ['array', false, 'What the model leaves out.'], HELP: ['array', false, 'Extra entries of the controls guide.'],
};
export const FILES = {
  'config.js': [true, 'Look, first view, plasma and hooks.'], 'data.js': [true, 'Parts, values, sources and texts.'], 'machine.js': [true, 'The geometry.'],
  'machine.css': [true, 'Styles only this machine needs. May be empty.'], 'page/head.html': [true, 'Title, description and tab icon.'],
  'page/brand.html': [true, 'Header mark and name.'], 'checks/machine.js': [true, 'Tests only this machine needs.'],
  'hub/hub-entry.json': [false, 'The entry for the hub.'], 'assets/': [false, 'Pictures of this machine, copied as they are.'],
};

const kind = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
function compare(what, value, fields, bad, closed) {
  if (kind(value) !== 'object') { bad.push(`${what} is missing`); return; }
  for (const [name, [type, required]] of Object.entries(fields)) {
    if (value[name] === undefined) { if (required) bad.push(`${what}.${name} is missing: ${fields[name][2]}`); }
    else if (!type.split('|').includes(kind(value[name]))) bad.push(`${what}.${name} must be ${type.replace('|', ' or ')}, not ${kind(value[name])}`);
  }
  if (closed) for (const name of Object.keys(value)) if (!fields[name]) bad.push(`${what}.${name} is not part of the contract. Known: ${Object.keys(fields).join(', ')}`);
}

// Reads the machine's config and data the way the page does, without a browser. Returns a list of problems.
export function checkContract(root, manifest, site) {
  const bad = [];
  compare('fusionFrame', manifest, MANIFEST, bad, true);
  if (manifest?.schema !== undefined && manifest.schema !== SCHEMA) bad.push(`fusionFrame.schema is ${manifest.schema}, this frame needs ${SCHEMA}. See CHANGELOG.md for the migration`);
  if (bad.length) return bad;
  const box = vm.createContext({ console }); box.window = box; box.globalThis = box;
  const run = (file, from = root) => vm.runInContext(readFileSync(join(from, file), 'utf8'), box, { filename: file });
  try { for (const f of manifest.beforeData || []) run(f); run('frame/data-kit.js', site); run('data.js'); run('frame/plasma.js', site); run('config.js'); }
  catch (e) { return [`${e.message} (while reading data.js and config.js)`]; }
  const plain = (o) => (o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).map((k) => [k, o[k] && typeof o[k] === 'object' && !vm.runInContext('Array.isArray', box)(o[k]) ? {} : Array.isArray(o[k]) ? [] : o[k]])) : o);
  compare('MACHINE', plain(box.MACHINE), { ...CONFIG, ...HOOKS }, bad, true);
  compare('MACHINE_DOCS', plain(box.MACHINE_DOCS), DATA, bad, false);
  return bad;
}
