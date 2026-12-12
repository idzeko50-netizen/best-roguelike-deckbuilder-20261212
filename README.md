# best-roguelike-deckbuilder-20261212

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/idzeko50-netizen/best-roguelike-deckbuilder-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/idzeko50-netizen/best-roguelike-deckbuilder-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Emberline Reliquary** — a roguelike deckbuilder in a flooded reliquary. You are the lantern-keeper descending twelve floors of branching rooms — battles, elites, rest alcoves, a ferryman's shop, strange events — to put out the Keeper of Ashes, the first keeper, who never set the light down. Your deck is a prayer-book: 24 original cards (Kindle, Bell Toll, Wax Shield, Floodgate, The Ninth Bell…) that combine into plans, eight relics that bend the rules, and foes who always show their intent — attack, guard, buff or debuff, with the number — before you spend your 3 Candlelight a turn. Soaked foes take +50% damage, Burn ticks down, Dimmed weakens, Fervour strengthens. After every battle choose one of three prayers (or skip and stay lean); elites guard relics; rest to heal or upgrade a card; pay the ferryman to burn a card out of the book.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests, no files outside `game/`. Add `?seed=42` for a different descent — the same seed always grows the same reliquary.

## How to play

- **Click a card**, then click a foe (self and all-foe cards play at once)
- **1–9** select/play a card · **Enter** hit the first foe with the selected card
- **E / Space** end turn · **Esc** cancel · **D** view deck · **M** mute · **R** new run
- Read the **intent badge** over each foe before you commit your Candlelight
- Draw / discard / exhaust piles and counts sit beside your fanned hand

## Files

- `game/src/cards.js` — the 24-card prayer-book: costs, rarities, effects, upgrades
- `game/src/foes.js` — six foes with intent scripts, encounters, eight relics
- `game/src/reliquary-map.js` — the 12-floor branching descent to the Keeper
- `game/src/engine.js` — run and battle rules: piles, statuses, rewards, rest/shop/event
- `game/src/render.js` — every screen: title, map, battle, reward, rest, shop, event, endings
- `game/src/art.js` — hand-drawn inline SVG foe portraits and card glyphs
- `game/src/audio.js` — synthesised WebAudio bells, paper and water (no audio files)
- `game/src/random.js` — seeded RNG (the same seed grows the same reliquary)
- `game/src/shots.js` — deterministic screenshot scenes reached through real rules
- `game/src/main.js` — boot, mouse/keyboard input, damage floaters

---

<sub>Entered on [make.fun](https://make.fun/?ref=ad0wkz82&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
