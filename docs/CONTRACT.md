<!-- Written by scripts/registry.mjs. Change the source, then run npm run registry. -->
# The contract between the frame and a machine

Contract schema 1, frame 2.0.0. Every build checks a machine against it and stops on a mistake.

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

## `window.MACHINE` in config.js

| Name | Type | Required | Meaning |
| --- | --- | --- | --- |
| `scale` | object | yes | Unit, ink thickness, floor ring, camera distance and closest zoom. |
| `home` | object | yes | First view: az and el in degrees. |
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

### Hooks

| Name | Type | Required | Meaning |
| --- | --- | --- | --- |
| `setup` | function |  | Called once with window.__app after the page works. Add buttons here with app.addTool. |
| `visible` | function |  | (mesh, state, iso): return false to hide a mesh. |
| `frame` | function |  | (t, dt): called every frame. Return true to draw again. |
| `run` | function |  | (step, app): a run guide step with go: 'machine'. |
| `toLink` | function |  | Returns [[key, value]] to keep the mode in the address. |
| `fromLink` | function |  | (query): restores the mode from the address. |

`setup` and `run` receive `window.__app`. A machine may call these: `addTool` `closeInstall` `endInspect` `homeView` `inspect` `iso` `openInstall` `plasmaUniforms` `redraw` `relink` `select` `setApart` `setExplode` `setFocus` `setMode` `setPlasma` `setSpread` `setStep` `setView` `showPane` `state` `toast`.
Everything else on it serves the checks and can change in a minor release.

## `window.MACHINE_DOCS` in data.js

| Name | Type | Required | Meaning |
| --- | --- | --- | --- |
| `IDENTITY` | object | yes | Name, operator, model and one line about the machine. |
| `GROUPS` | array | yes | Groups of the component list. |
| `PARTS` | array | yes | Every part with its values and tags. |
| `SOURCES` | array | yes | Every source with its address. |
| `JOINS` | array | yes | Which parts touch, and how. |
| `ORDER` | object | yes | Steps in which a part comes apart. |
| `SUBDOCS` | object | yes | One sheet per sub-part. |
| `HEADLINE` | array | yes | Key figures. |
| `RUN` | array | yes | Steps of the run guide. |
| `LAWSON` | object | yes | Points and notes of the Lawson chart. |
| `INSTALL` | object | yes | Kit header and unknowns. |
| `VESSEL_VIEW` | object or null | yes | The enclosing shell, or null when none is drawn. |
| `EXAMPLE` | object |  | The part opened by the link beside the name. |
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
