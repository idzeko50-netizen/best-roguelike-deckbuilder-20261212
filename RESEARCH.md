# Research — best roguelike deckbuilder (2026-12-12)

Searched GitHub/web for roguelike deckbuilder and card-battler templates
before writing code (repo-first rule):

- **boardgame.io** (MIT) — proven turn-based state model for card games,
  but a framework shell whose build/runtime assumptions do not fit a
  no-network, no-build-step static `game/`; vendoring it would also
  swamp the authored-lines gate for a game this size.
- **rot.js** (ondras/rot.js) — roguelike toolkit (RNG, map gen); our map
  is a branching room graph, not a tile dungeon, so little transfers.
- **Slay the Web** (oskarrough/slaytheweb) — a full deckbuilder in the
  browser; a finished game in the same genre, so not something to build
  on (and never an entrant's entry). Not cloned or copied.
- **Cardio** (ymyke) — Python terminal deckbuilder; wrong stack.
- Net Forge card template / Colyseus — multiplayer server templates;
  this bounty is a single-player static page.

Decision: hand-rolled DOM + ES modules, no vendored library. The whole
game (cards, foes, map, engine, render, SVG art, WebAudio) is authored
in this session, which keeps the transcript gate comfortably clear and
the dossier outline readable. Only the kit's own
`vendor/makefun-game.ts` is carried, unchanged, as the rules require.
