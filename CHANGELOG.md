# Changelog

## 2.1.0 (not released yet)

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
