<!-- Written by scripts/registry.mjs. Change the source, then run npm run registry. -->
# Components of frame 2.0.0

Look here before you read any source: `npx fusion-frame where lawson` prints the lines, tests and an example for one word.
Functions, elements and CSS variables per component are in `components.json`.

| Component | What it does | Source | Config and hooks | Data |
| --- | --- | --- | --- | --- |
| `evidence-tags` | Turns the tag of a value (source, measured, assumed, awaiting) into the chip the page shows. | `frame/frame.js` 26–35 |  |  |
| `sources-dialog` | The dialog with every source and the list of controls. | `frame/frame.js` 36–66 |  | `HELP` `IDENTITY` `NOT_DRAWN` `SOURCES` `SUBMAP` |
| `data-self-check` | Finds parts, sheets and joins in data.js that do not match the drawn model. | `frame/frame.js` 67–116 |  | `GLOSSARY` `HISTORY` `IDENTITY` `JOINS` `LAWSON` `NOT_DRAWN` `ORDER` `PARTS` `RUN` `RUN_NOTES` `SOURCES` `SUBDOCS` |
| `renderer` | The three.js renderer, the camera and the uniforms every material shares. | `frame/frame.js` 117–172 | `ghost` `scale` `tones` |  |
| `materials` | Colours, metals, ink and x-ray materials for each theme. | `frame/frame.js` 173–344 | `plasma` |  |
| `plasma-glow` | Draws the plasma as light from the glow function in config.js. | `frame/frame.js` 345–409 | `matte` `plasma` |  |
| `paint` | Gives each mesh its tone; machine.js receives it as paint. | `frame/frame.js` 410–453 | `fine` |  |
| `model-index` | Builds the machine from machine.js and indexes its parts, pieces and sub-parts. | `frame/frame.js` 454–488 |  | `PARTS` |
| `ink-pass` | The drawing pass: colour, ink edges and the selection line. | `frame/frame.js` 489–657 |  |  |
| `state` | What is selected, hidden, cut, exploded or inspected. | `frame/frame.js` 658–664 | `start` |  |
| `camera` | Turn, pan, zoom, named views and framing clear of bars and the axis marker. | `frame/frame.js` 665–814 | `draft` `home` `visible` |  |
| `explode-and-apart` | Positions for Explode, inspection and the steps of Take apart. | `frame/frame.js` 815–853 |  | `ASSEMBLY` `ORDER` |
| `visibility` | Hides, ghosts and highlights pieces. | `frame/frame.js` 854–882 |  |  |
| `picking` | Finds the part under the pointer, forgiving a near miss. | `frame/frame.js` 883–917 |  |  |
| `select-and-inspect` | Select, explode, inspect, step through pieces, take apart and assembly view. | `frame/frame.js` 918–1059 |  |  |
| `sheets` | Component sheets: keep, compare, zoom, tidy and the phone drawer. | `frame/frame.js` 1060–1184 |  |  |
| `themes` | The four themes: Colour, Greyscale, Blueprint and Hologram. | `frame/frame.js` 1185–1226 |  |  |
| `thumbnails` | Pictures of each part for the list and the sheets. | `frame/frame.js` 1227–1283 |  | `PARTS` |
| `vessel-button` | Hides or shows the enclosing vessel (H). | `frame/frame.js` 1284–1318 |  | `VESSEL_VIEW` |
| `parts-list` | The searchable component list with groups and eye buttons. | `frame/frame.js` 1319–1368 | `drawing` | `EXAMPLE` `GROUPS` `PARTS` |
| `overview` | The Machine pane: drawing, key figures and history. | `frame/frame.js` 1369–1376 |  | `EXAMPLE` `IDENTITY` |
| `run-guide` | The Run pane: how the machine works, step by step. | `frame/frame.js` 1377–1396 | `run` | `HISTORY` `HISTORY_TITLE` `RUN` `RUN_LEAD` `RUN_NOTES` |
| `lawson-chart` | The Lawson chart with the ignition line, this machine and reference points. | `frame/frame.js` 1397–1428 |  | `LAWSON` |
| `panes` | Switches between the Machine, Part, Run and Chart panes. | `frame/frame.js` 1429–1458 |  | `PARTS` |
| `workspace-shell` | Dialogs, the study reference download, panel folding and the top bar. | `frame/frame.js` 1459–1554 | `legend` | `GROUPS` `HEADLINE` `IDENTITY` `LAWSON` `PARTS` `SOURCES` `SUBDOCS` |
| `voice-and-hand` | Voice commands and hand control; both call the same actions as the buttons. | `frame/frame.js` 1555–1633 | `say` | `PARTS` |
| `part-record` | The Part pane: values with tags, pieces, joins and sheets. | `frame/frame.js` 1634–1785 |  | `EXAMPLE` `GLOSSARY` `GROUPS` `JOINS` `PARTS` `SUBDOCS` |
| `part-toolbar` | The toolbar while one part is inspected. | `frame/frame.js` 1786–1826 |  | `ORDER` |
| `leader-line` | The line from a sheet to the piece it describes. | `frame/frame.js` 1827–1863 |  |  |
| `links` | Keeps the view in the address, so it can be shared and Back works. | `frame/frame.js` 1864–1932 | `fromLink` `toLink` |  |
| `input` | Pointer, touch, wheel and keyboard shortcuts. | `frame/frame.js` 1933–2096 |  |  |
| `draw-loop` | Sizes the page and draws only when something changed. | `frame/frame.js` 2097–2209 | `frame` |  |
| `install` | The Install view: joints, kits, print and CSV. | `frame/frame.js` 2210–2418 |  | `GROUPS` `INSTALL` `JOINS` `ORDER` `PARTS` `SUBDOCS` |
| `start` | Opens the page in its first view. | `frame/frame.js` 2419–2427 |  |  |
| `test-api` | window.__app: what the checks and a machine's own mode may call. | `frame/frame.js` 2428–2456 | `fromLink` `setup` | `IDENTITY` |
| `solids` | Shape builders for machine.js: plates, shells, coils, flanges, bolts and pieces. | `frame/solids.js` 3–224 |  | `ASSEMBLY` |
| `plasma-shapes` | Ready plasma shapes for a tokamak section and for a column. | `frame/plasma.js` 4–109 |  |  |
| `data-kit` | Helpers for data.js: parts, sheets, sources, glossary, headline and Lawson points. | `frame/data-kit.js` 3–64 |  |  |
