# Changelog

## 2.0.0 (29 December 2026)

First release as a package. The viewer is frame 1.0 from skill release v2.0.0 with no change in behaviour: only `@component` comments were added.

- Machines no longer hold a copy of the frame. `fusion-frame build` assembles the site.
- New: `beforeData` and `beforeMachine` load extra scripts of a machine.
- New: the build checks a machine against the contract (schema 1) and names every mistake.
- New: component registry, `fusion-frame where`, `new`, `adopt`, `check` and `pictures`.

### From a copy of frame 1.0

Commit your work, run `fusion-frame adopt`, then `npm install` and `npm run release`. In Vercel, `vercel.json` sets the build. The page is no longer in
the repository: open `dist/index.html` after a build.
