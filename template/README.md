# <Machine> anatomy

<One paragraph: the machine, the configuration drawn and its date, and what is published versus schematic.>

A study reference, not a fabrication drawing or a simulation. Every value on the page shows its source or an honest tag.

    npm install
    npm run build      # writes dist/; open dist/index.html, or the one-file copy beside it
    npm run check      # data, shared features, offline copy and smoke tests; needs Chrome or Edge
    npm run release    # the same, plus the layout gate, and no draft value may be left

| File | Holds |
| --- | --- |
| `data.js` | parts, values with their tags, sources, joints, run guide, Lawson point |
| `machine.js` | the geometry, from one table of sizes `D` |
| `config.js` | scale, opening view, extra colours, plasma glow, overview drawing, own modes |
| `machine.css`, `checks/machine.js` | styles and tests only this machine needs |
| `page/` | title, icon and name |

## How true it is

<What is published, what is read off a drawing, what is assumed, what is left out.>
