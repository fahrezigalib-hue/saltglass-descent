# Saltglass Descent

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/fahrezigalib-hue/saltglass-descent/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/fahrezigalib-hue/saltglass-descent/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme)

A complete, original **roguelike deckbuilder** in plain static files — no build step, no libraries, no network. Open `game/index.html` in desktop Chrome and play offline.

You are the last cartographer of a drowned archipelago. Chart nine salt-glass isles with a deck of sails, salt and storm, draft a stronger deck from every victory, and silence **The Bellkeeper**, whose bell rings ships onto the reef. Death ends the run: deck, gold and relics are lost, and a new seed is a new archipelago.

Entered in the make.fun bounty [Best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme).

## How to play

- **Map:** pick a glowing route. ⚔ combat · ☠ elite (drops a relic) · 🪙 shop · 🏮 rest · 🐚 event · 🔔 boss.
- **Combat:** 3 Energy and 5 cards per turn. Click a card (or press **1–9**); targeted cards then ask you to click an enemy. **E / Space / Enter** ends the turn. Enemy **intents** show exactly what they will do next.
- **Statuses:** Block 🛡 absorbs damage for a turn. Brine ☠ ticks each turn. Weak 🌫 cuts attack damage 25%. Exposed ◎ takes +50% damage. Strength 💪 adds to every hit.
- **Draft:** after each fight choose 1 of 3 cards — or skip to keep the deck lean. Shops sell cards and potions and remove cards; rests heal 30% or upgrade a card.
- **Keys:** `D` deck view · `H` help · `Esc` close/cancel. Sound is synthesized with WebAudio and mutable (🔊 top right).
- **Seeds:** type a seed on the title screen (or pass `?seed=...`) for a reproducible run. `?shot=combat|map|reward|boss` renders deterministic screenshot scenes.

## What's inside

- Seeded branching map of 9 isles ending in a boss, permadeath and victory screens, restart with a new seed or retry the same one.
- 24-card pool with upgrades, draw/discard/exhaust piles, energy, block and four status effects.
- 8 enemy types with readable intent patterns, elites, relics, potions, gold, shop, rest and events.
- All art is inline CSS/SVG/emoji, all sound is synthesized — zero external requests.

## Run / hand in

```sh
# play: serve the folder with any static server, open game/index.html
python3 -m http.server 8080

# hand-in program: copies game/ + screenshots/ to /output and writes dossier.json
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real headless-Chrome renders of the `?shot=` scenes listed in `shots.json`.

MIT licensed — see [LICENSE](LICENSE).
