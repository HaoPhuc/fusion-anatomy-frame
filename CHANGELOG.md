# Changelog

## 2.2.0 (2 January 2027)

New, and optional for a machine:

- `overview` in `config.js` adds what only this machine shows to the Machine pane, such as the size comparison of SPARC.
- `window.__app` offers `el`, `openDialog`, `specTable`, `withTerms` and `refLinks` to the machine's own code.
- `window.__app.setSolid(mesh, on)` keeps a colour readable in Hologram, such as the direction of a coil current. It acts on every mesh with the same tone.
- `EXAMPLE.link` opens an address of the page instead of taking one part apart.
- `projected: true` on a Lawson point draws it hollow.
- `IDENTITY.fullName` in `data.js` names the machine where its model does not stand beside the name, such as the downloaded reference.
- `home.cutWithout` in `config.js` names parts beside the machine that the framing of the cutaway leaves out, so that the machine fills the view.
- `numberedNames` under `fusionFrame` in `package.json` says why a machine numbers its pieces, such as the official octants of JET or the sectors counted in the SPARC drawing. The gate then accepts them.

Changed:

- The run guide explains words of the glossary, as the part records do.
- When a machine leaves its vessel out of a view with `visible`, the vessel button is switched off there and says why.
- The checks accept a machine whose first part with steps in `ORDER` has a single piece.
- New shared checks: no part record shows a button twice, the vessel button agrees with the exploded view, and an assembly shows members that were hidden before.
- The help text names the key of the Plasma switch (P).

Fixed:

- A member of the assembly that was hidden in the parts list stayed missing when the assembly was taken apart.
- Pointing at a mesh that shares its ink id with a hidden mesh, such as one of two plasma shapes, named the hidden one.
- A link that explodes the machine, followed from an inspected part, kept the zoom of the assembled view.
- The record of a part in the assembly showed the same button twice when the worked example takes that assembly apart.
- On Windows a build right after a check could stop with EPERM, because a clean-up helper of the check still ran in the folder.

## 2.1.0 (29 December 2026)

New, and optional for a machine:

- Unit view: one of many equal units on a part, cut open, with its own steps, link and record. `machine.js` returns `unit`. Taken from the WEST and ITER studies.
- `pointAt: 'piece'` in `config.js` lights the one piece under the pointer and rings the pointer.
- Run guide steps with `go: 'part'` accept `unit` and `apart`. `EXAMPLE` accepts `unit`.
- New shared checks `unit.js` and `hover.js`.

Fixed:

- The label that names the part under the pointer is visible again. It was drawn at opacity 0 on every machine with the frame. It also stays clear of the pointer at the right and lower edges.
- A source link that starts a line in a paragraph no longer runs into the line above it.
- The data check counts a source that only the Lawson chart, run guide, history or introduction cites.

## 2.0.0 (29 December 2026)

First release as a package. The viewer is frame 1.0 from skill release v2.0.0 with no change in behaviour: only `@component` comments were added.

- Machines no longer hold a copy of the frame. `fusion-frame build` assembles the site.
- New: `beforeData` and `beforeMachine` load extra scripts of a machine.
- New: the build checks a machine against the contract (schema 1) and names every mistake.
- New: component registry, `fusion-frame where`, `new`, `adopt`, `check` and `pictures`.

### From a copy of frame 1.0

Commit your work, run `fusion-frame adopt`, then `npm install` and `npm run release`. In Vercel, `vercel.json` sets the build. The page is no longer in
the repository: open `dist/index.html` after a build.
