# Belldeep — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Buruhcrypto777/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Buruhcrypto777/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

The harbour bell drowned a hundred years ago. You are the Lantern Keeper, diving the
flooded stair beneath the harbour with a deck of cards the tide gives back — past
mussel imps, lantern jellies and the Drowned Captain — to ring the bell one last time,
or join the lights swaying in the deep.

## How to play

- **Choose your road** on the branching map: battles, elites, rest sites, a drowned
  merchant, and strange events, all ending at the bell and its leviathan.
- **Fight with cards.** You have 3 Energy a turn and a hand of five. Click a card, then
  click its target; keys **1–9** play cards and **E** (or Space) ends the turn.
- **Read the intents.** Every creature telegraphs its next move above its head — a red
  sword with a number is incoming damage, a shield means it guards, a star means it
  grows stronger, a hex means it will dim your light.
- **Combine statuses.** *Brine* ticks for damage each turn, *Cracked* foes take half
  again as much damage, *Dimmed* foes hit softer. Salt Lash feeds on Brine, Pressure
  Point doubles it, Keelhauling turns your Block into damage.
- **Draft and grow.** Win fights to add one of three cards, rest to heal or upgrade a
  card, spend gold at the shop, and collect relics from elites that bend the rules of
  the run. Every dive is seeded, so no two descents deal the same hand.

## What's inside

- 31 original cards (attacks, skills, powers) with upgraded forms, 10 deep-sea
  creatures plus an elite and a boss, 10 relics, potions, events, a shop and rest sites.
- All art is procedural inline SVG drawn in `game/src/art.js`; all sound and music is
  synthesised with WebAudio in `game/src/audio.js`. No image, font or audio files, no
  network requests, no build step — serve `game/` from any static server and play.
- Source is split one job per file under `game/src/`: `cards.js`, `enemies.js`,
  `relics.js`, `combat.js`, `state.js`, `render.js`, `effects.js`, `audio.js`,
  `art.js`, `rng.js`, `main.js`.

## Running it

Serve the `game/` folder (for example `python3 -m http.server -d game 8080`) and open
it in a desktop browser. The hand-in program is `main.ts`: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the vendored
make.fun library (`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`).
