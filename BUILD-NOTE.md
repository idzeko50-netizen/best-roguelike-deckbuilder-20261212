# Build note — Emberline Reliquary

Competition: `best-roguelike-deckbuilder-game-20261212-1600` ($100, 50 paid places).
Built 2026-12-12 in one session from the parent brief; parent handles
GitHub repo creation, bundle, check and submit under Idr's standing approval.

## Skills used
- **make_fun_bounties** — repo-first search, static/no-network stack,
  screenshot-first judging, badges, transcript-gate shape.
- **frontend-design** — subject-grounded identity: flooded stone,
  candlelight amber, parchment prayers, wax-seal costs; one memorable
  element (the intent badges + energy orb), quiet elsewhere.
- **Impeccable** — operate-mode precision: hierarchy, legibility at
  thumbnail size, verify by looking at rendered screenshots (done twice;
  fixed clipped hand, cost display, hover overlap).
- **anti-ui-slop** — product-specific UI (prayer-book cards, reliquary
  map), no generic SaaS chrome; finish gate = screenshot review.

## The game
Complete roguelike deckbuilder: title, 12-floor branching map
(battle/elite/rest/shop/event, boss ends the run), turn-based battles
with a fanned hand, 3 Candlelight energy, draw/discard/exhaust piles
with counts, enemy intent badges (kind + number + move name),
24 original cards with rarities and + upgrades, statuses
Burn/Soaked/Dimmed/Fervour/Block, 1-of-3 card rewards (skip allowed),
8 relics (elites + shop + event), rest heal-or-upgrade, shop
buy/remove, 3 events, victory/defeat screens with run stats.
Keyboard 1–9/E/Space/Esc/D/M/R plus mouse; seeded RNG (`?seed=`);
synthesised WebAudio with mute; damage floaters, enemy shake,
card hover lift and selection.

Balance: greedy autoplayer (shots.js) wins 31/80 seeds and reaches the
boss regularly — a human reading intents does better. Screenshots are
deterministic `?shot=` scenes reached by that autoplayer through real
engine actions only (cover seed 13 = floor-4 two-foe battle; map/reward/boss seed 7: map =
two rooms in, reward = first battle won, boss = Keeper at 62 HP).

## Verification (see shot-report.json)
- 4 screenshots 1280×800 JPEG, each well under 256 KiB.
- Zero console errors, zero non-local requests (shots + play-test).
- Scripted real-input play-test: title → map → battle (11 card clicks,
  keyboard end-turn) → reward pick → map → next battle.
- `main.ts` run twice, dossier byte-identical (recorded in SUBMIT-LOG).
