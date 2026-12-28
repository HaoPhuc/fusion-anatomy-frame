# Fusion Anatomy frame

The shared viewer of every machine in the [Fusion Anatomy Hub](https://fusion-anatomy-hub.vercel.app): page, themes, materials, plasma glow,
inspect and take apart, sheets, Install, Lawson chart, links, voice, hand control, phone layout, checks and build. A machine repository holds
only its data, geometry, config and own tests, and pins one release of this package.

## Start a machine

    node <this folder>/bin/fusion-frame.mjs new <name>-anatomy "<Name>"
    cd <name>-anatomy && npm install && npm run check

## In a machine

| Command | Does |
| --- | --- |
| `npm run build` | checks the contract and writes `dist/`, with the one-file offline copy |
| `npm run check` | data, shared features, offline copy and smoke tests; add `-- parity` for one of them |
| `npm run release` | the same plus the layout gate, and refuses draft values |
| `npx fusion-frame where <word>` | the source lines, tests and example of a component |
| `npx fusion-frame pictures <id>` | the pictures for the hub |
| `fusion-frame adopt` | moves a machine that holds a copy of frame 1.0 to this package |

Checks need Node 22 or later and Chrome or Edge. `CHECK_FLAGS=--use-angle=d3d11` uses the graphics card on Windows.

## Find your way

1. [COMPONENTS.md](COMPONENTS.md): what exists and where.
2. [docs/CONTRACT.md](docs/CONTRACT.md): the files, fields, hooks and variables a machine may use.
3. The component's source lines and its test. Only then search the rest.

## Change the frame

- `site/` is the viewer. `template/` is the example machine. `lib/contract.mjs` lists every field and hook.
- Start a new component with `// @component name: what it does`, then run `npm run registry`. `npm test` fails when the registry is out of date.
- A machine needs something new: add an optional field or hook here. Never copy shared code into a machine.
- `npm test` packs the frame, installs it in a new machine and runs every check there.

## Release

1. Set the version in `package.json` by the table in the contract, write it in [CHANGELOG.md](CHANGELOG.md), run `npm run registry` and `npm test`.
2. Tag `v<version>`. The release workflow attaches the package. A published tag never changes; a mistake gets a new patch.
3. Raise the version in the canary machines first, each in its own pull request.
