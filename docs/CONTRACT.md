<!-- Written by scripts/registry.mjs. Change the source, then run npm run registry. -->
# The contract between the frame and a machine

Contract schema 1, frame 2.2.0. Every build checks a machine against it and stops on a mistake.

## Files a machine brings

| File | Required | Holds |
| --- | --- | --- |
| `config.js` | yes | Look, first view, plasma and hooks. |
| `data.js` | yes | Parts, values, sources and texts. |
| `machine.js` | yes | The geometry. |
| `machine.css` | yes | Styles only this machine needs. May be empty. |
| `page/head.html` | yes | Title, description and tab icon. |
| `page/brand.html` | yes | Header mark and name. |
| `checks/machine.js` | yes | Tests only this machine needs. |
| `hub/hub-entry.json` |  | The entry for the hub. |
| `assets/` |  | Pictures of this machine, copied as they are. |

A machine never holds a file of the frame. Its own check suites go in `checks/`: every `.json` there runs with `npm run check`.

## `fusionFrame` in package.json

| Name | Type | Required | Meaning |
| --- | --- | --- | --- |
| `schema` | number | yes | Version of this contract. It rises only with a major release of the frame. |
| `offline` | string | yes | Name of the one-file copy, such as JT-60SA.html. |
| `beforeData` | array |  | Extra scripts of the machine that load before data.js. |
| `beforeMachine` | array |  | Extra scripts of the machine that load before machine.js. |
| `numberedNames` | string |  | Why this machine numbers its pieces: official places, such as the octants of JET, or a count of the drawing that README.md explains. Never call a count of the drawing official. Without it the gate refuses numbered names. |

## `window.MACHINE` in config.js

| Name | Type | Required | Meaning |
| --- | --- | --- | --- |
| `scale` | object | yes | Unit, ink thickness, floor ring, camera distance and closest zoom. |
| `home` | object | yes | First view: az and el in degrees. cutWithout: part ids that the framing of the cutaway leaves out, such as beam boxes beside the machine. |
| `legend` | array | yes | Tones and names in the material key. |
| `draft` | string | yes | Title block of the Blueprint theme. |
| `say` | string | yes | Example command for voice control. |
| `drawing` | function | yes | The line drawing in the Machine pane, from the sizes D. |
| `plasma` | function or null | yes | The glow of the plasma, or null when none is drawn. |
| `start` | object |  | cut: true opens in the cutaway. |
| `tones` | object |  | Colours added to the shared ones. |
| `matte` | array |  | Tones without a metallic sheen. |
| `fine` | array |  | Tones left out of the x-ray ghost. |
| `ghost` | object |  | X-ray strength per theme. |
| `pointAt` | string |  | 'piece' lights the one piece under the pointer and rings the pointer. Without it the whole part lights up. |

### Hooks

| Name | Type | Required | Meaning |
| --- | --- | --- | --- |
| `setup` | function |  | Called once with window.__app after the page works. Add buttons here with app.addTool. |
| `overview` | function |  | (box, app): called each time the Machine pane is drawn. Append what only this machine shows there. |
| `visible` | function |  | (mesh, state, iso): return false to hide a mesh. |
| `frame` | function |  | (t, dt): called every frame. Return true to draw again. |
| `run` | function |  | (step, app): a run guide step with go: 'machine'. |
| `toLink` | function |  | Returns [[key, value]] to keep the mode in the address. |
| `fromLink` | function |  | (query): restores the mode from the address. |

`setup`, `run` and `overview` receive `window.__app`. A machine may call these: `addTool` `closeInstall` `el` `endInspect` `homeView` `inspect` `iso` `openDialog` `openInstall` `plasmaUniforms` `redraw` `refLinks` `relink` `select` `setApart` `setExplode` `setFocus` `setMode` `setPlasma` `setSolid` `setSpread` `setStep` `setView` `showPane` `specTable` `state` `toast` `withTerms`.
`setSolid` acts on the tone of the mesh, so on every mesh with that tone.
Everything else on it serves the checks and can change in a minor release.

## What `MachineGeometry.build` returns in machine.js

| Name | Type | Required | Meaning |
| --- | --- | --- | --- |
| `root` | object | yes | The group with every piece. |
| `pieces` | array | yes | Every piece, from piece(). |
| `assembly` | object |  | Where each member of DOCS.ASSEMBLY goes. |
| `unit` | object |  | One of many equal units on a part that can be cut open. Fields below. |

### The unit view

A part can hold many equal units, such as the plasma-facing units of a divertor. Give each piece two drawings: the rows, with `mode: 'array'` and
`userData.perUnit` when one unit takes several instances, and one opened unit with `mode: 'unit'`. `unit` then holds:

| Name | Type | Required | Meaning |
| --- | --- | --- | --- |
| `part` | string | yes | The part that holds the units. |
| `count` | number | yes | Units on one piece. |
| `home` | number | yes | The unit that opens first, counted from 1. |
| `name` | string | yes | Short name of a unit, such as PFU. |
| `back` | string | yes | Name of the whole piece, on the way back. |
| `button` | string | yes | The button in the record, such as Inside a PFU. |
| `subs` | array | yes | Sub-parts shown inside the unit. |
| `angleOf` | function | yes | (n from 0): degrees about the vertical axis of the piece at which unit n sits. The unit is drawn at 0. |
| `only` | array |  | Sub-parts drawn only inside the unit. Their sheet opens it. |
| `note` | string |  | Sentence in the record while it is open. |
| `hint` | array |  | Two sentences in the record: with every piece shown, and with one piece shown. |
| `az` | number |  | Turns the view this many degrees from userData.az of the piece, to face the cut. |
| `el` | number |  | Height of that view in degrees. |
| `open` | array |  | Points of a long unit that the view frames instead of its whole length. |

A step of `RUN` with `go: 'part'` can set `unit: n` or `apart: true`. `EXAMPLE.unit` opens a unit as the worked example.

## `window.MACHINE_DOCS` in data.js

| Name | Type | Required | Meaning |
| --- | --- | --- | --- |
| `IDENTITY` | object | yes | Name, operator, model and one line about the machine. fullName: the name where the model does not stand beside it, such as MAST Upgrade. |
| `GROUPS` | array | yes | Groups of the component list. |
| `PARTS` | array | yes | Every part with its values and tags. |
| `SOURCES` | array | yes | Every source with its address. |
| `JOINS` | array | yes | Which parts touch, and how. |
| `ORDER` | object | yes | Steps in which a part comes apart. |
| `SUBDOCS` | object | yes | One sheet per sub-part. |
| `HEADLINE` | array | yes | Key figures. |
| `RUN` | array | yes | Steps of the run guide. |
| `LAWSON` | object | yes | Points and notes of the Lawson chart. projected: true draws a point hollow. |
| `INSTALL` | object | yes | Kit header and unknowns. |
| `VESSEL_VIEW` | object or null | yes | The enclosing shell, or null when none is drawn. |
| `EXAMPLE` | object |  | The part opened by the link beside the name. link: an address of the page to open instead. |
| `ASSEMBLY` | object |  | Parts that come apart together. |
| `SUBMAP` | object |  | Sub-parts that share a sheet. |
| `RUN_LEAD` | string |  | Sentence above the run guide. |
| `RUN_NOTES` | array |  | Notes below it. |
| `HISTORY` | array |  | Dates with a sentence and tags. |
| `HISTORY_TITLE` | string |  | Heading of the history. |
| `GLOSSARY` | array |  | Terms explained on the page. |
| `NOT_DRAWN` | array |  | What the model leaves out. |
| `HELP` | array |  | Extra entries of the controls guide. |

## Styles

`machine.css` loads last. It may style elements that this machine adds and may read these variables. It must not restyle shared elements.

`--accent` `--accent-ink` `--art-base` `--art-line` `--assumed` `--bar-bg` `--bp-line` `--btn-bg` `--btn-ink` `--btn-line` `--card` `--card-r` `--chip` `--dock-y` `--edge` `--field-bg` `--fig-a` `--glass` `--glow-a` `--grid` `--hi` `--hi-line` `--hi-text` `--hi-tint` `--holo-gain` `--holo-tint` `--ink` `--inset` `--legend` `--line` `--lit-bg` `--mono` `--muted` `--on-primary` `--pad` `--panel-bg` `--paper` `--photo` `--primary` `--r` `--rail` `--rays` `--ring` `--ring-a` `--rule` `--sans` `--sel` `--soft` `--spec` `--stage-bot` `--stage-glow` `--stage-ink` `--stage-muted` `--stage-top` `--strip-r` `--surface-edge` `--th` `--tile-bg` `--tile-line` `--tool-bg` `--tool-hover` `--tool-ink` `--tool-line` `--tw` `--vignette`

## Versions

| Release | May contain | A machine must |
| --- | --- | --- |
| Patch | a fix; no change to this contract | rebuild and pass its checks |
| Minor | a new optional field, hook or component | rebuild and pass its checks |
| Major | a removed, renamed or newly required field, or a new schema number | follow the migration notes in CHANGELOG.md |

A machine can stay on an older major release for as long as it needs.
