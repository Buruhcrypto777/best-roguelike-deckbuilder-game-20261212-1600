// state.js — one run of Belldeep: the keeper, the deck, the gold, the relics and the
// branching map of drowned rooms that ends at the bell. Screens read G; combat and the
// room handlers mutate it, then ask for a re-render through G.onChange.

import { makeRng, randInt, shuffleInPlace, weightedPick } from './rng.js';
import { starterDeckIds } from './cards.js';

export const MAP_ROWS = 9; // rows 0..7 of rooms, row 8 is the bell itself

export const G = {
  screen: 'title', // title | map | combat | reward | rest | shop | event | win | lose | deck
  seed: 1,
  rng: makeRng(1),
  hp: 72,
  maxHp: 72,
  gold: 99,
  deck: [],
  relics: [],
  potions: [],
  map: [],
  row: -1,
  nodeId: null,
  visited: [],
  combat: null,
  reward: null,
  shop: null,
  event: null,
  restDone: false,
  message: '',
  fightsWon: 0,
  onChange: () => {},
};

export function emit() {
  G.onChange();
}

export function hasRelic(id) {
  return G.relics.includes(id);
}

export function newRun(seed) {
  G.seed = seed >>> 0 || 1;
  G.rng = makeRng(G.seed);
  G.hp = 72;
  G.maxHp = 72;
  G.gold = 99;
  G.deck = starterDeckIds().map((id) => ({ id, upgraded: false }));
  G.relics = [];
  G.potions = ['ember-tonic'];
  G.map = generateMap(G.rng);
  G.row = -1;
  G.nodeId = null;
  G.visited = [];
  G.combat = null;
  G.reward = null;
  G.shop = null;
  G.event = null;
  G.fightsWon = 0;
  G.message = '';
  G.screen = 'map';
}

// A web of rooms: each row holds 3–4 rooms, every room links down to one or two rooms
// in the next row, and all roads end at the single boss room. Room kinds are weighted
// by depth — elites haunt the middle, a rest site always waits before the bell.
export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < MAP_ROWS - 1; r++) {
    const count = r === 0 ? 3 : randInt(rng, 3, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: `r${r}n${i}`,
        row: r,
        col: count === 1 ? 0.5 : i / (count - 1),
        kind: roomKindFor(rng, r),
        next: [],
      });
    }
    rows.push(row);
  }
  rows.push([{ id: 'boss', row: MAP_ROWS - 1, col: 0.5, kind: 'boss', next: [] }]);

  for (let r = 0; r < rows.length - 1; r++) {
    const here = rows[r];
    const below = rows[r + 1];
    for (const node of here) {
      const sorted = [...below].sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55) node.next.push(sorted[1].id);
    }
    // No orphan rooms: anything unreachable from above gets a link from its neighbour.
    for (const target of below) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = [...here].sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return rows;
}

function roomKindFor(rng, row) {
  if (row === 0) return 'battle';
  if (row === MAP_ROWS - 2) return 'rest';
  if (row === 3) return weightedPick(rng, [['elite', 2], ['battle', 3], ['event', 2], ['shop', 1]]);
  if (row === 5) return weightedPick(rng, [['elite', 2], ['battle', 2], ['rest', 2], ['event', 1], ['shop', 1]]);
  return weightedPick(rng, [['battle', 5], ['event', 2], ['shop', 1.4], ['rest', 1.2], ['elite', row >= 2 ? 1.2 : 0]]);
}

export function nodeById(id) {
  for (const row of G.map) {
    const found = row.find((n) => n.id === id);
    if (found) return found;
  }
  return null;
}

export function reachableNodes() {
  if (G.row < 0) return G.map[0].map((n) => n.id);
  const current = nodeById(G.nodeId);
  return current ? current.next : [];
}

export function healKeeper(amount) {
  G.hp = Math.min(G.maxHp, G.hp + amount);
}

export function gainGold(amount) {
  const bonus = hasRelic('lucky-doubloon') ? Math.round(amount * 0.25) : 0;
  G.gold += amount + bonus;
  return amount + bonus;
}

export function shuffledDeckCopy() {
  return shuffleInPlace(G.rng, G.deck.map((entry) => ({ ...entry })));
}

// The strange little stories waiting in event rooms. Each choice is data; main.js
// applies the outcome so this file stays free of screen logic.
export const EVENTS = [
  {
    id: 'singing-statue', title: 'The Singing Statue', icon: 'note',
    body: 'A marble singer stands waist-deep in black water, still humming the harbour hymn. Her stone hands cradle a brass key and a bowl of old coins.',
    choices: [
      { label: 'Take the coins', detail: 'Gain 55 gold. The humming stops.', outcome: { gold: 55 } },
      { label: 'Sing the last verse', detail: 'Heal 14 HP. She smiles with cracked lips.', outcome: { heal: 14 } },
      { label: 'Pry out the brass key', detail: 'Lose 6 HP. Gain a relic.', outcome: { hurt: 6, relic: true } },
    ],
  },
  {
    id: 'sunken-market', title: 'The Sunken Market', icon: 'shop',
    body: 'Stalls still stand under the tide, goods lashed down by careful ghosts. A price tag flutters: "Everything must go. Everything already went."',
    choices: [
      { label: 'Buy a wrapped parcel', detail: 'Pay 40 gold. Gain a random card.', outcome: { gold: -40, card: true } },
      { label: 'Taste the pickled plums', detail: 'Heal 9 HP. They taste of summers.', outcome: { heal: 9 } },
      { label: 'Leave the dead their market', detail: 'Nothing happens. The tide approves.', outcome: {} },
    ],
  },
  {
    id: 'wishing-well', title: 'The Wishing Well', icon: 'bubble',
    body: 'Coins glitter far below, and something down there is counting them. A rope, a bucket, and a sign: "Wishes honoured. Exact change only."',
    choices: [
      { label: 'Throw in 30 gold', detail: 'Upgrade a random card in your deck.', outcome: { gold: -30, upgrade: true } },
      { label: 'Climb down for the coins', detail: 'Gain 70 gold. Lose 8 HP to the thing below.', outcome: { gold: 70, hurt: 8 } },
      { label: 'Wish quietly and go', detail: 'Heal 5 HP.', outcome: { heal: 5 } },
    ],
  },
  {
    id: 'ferryman', title: 'The Ferryman', icon: 'lantern',
    body: 'A boat bumps against the drowned steps. The ferryman holds out one pale hand. "One fare," he says, "or one memory. I am not particular."',
    choices: [
      { label: 'Pay the fare', detail: 'Pay 45 gold. Gain a relic.', outcome: { gold: -45, relic: true } },
      { label: 'Give a memory', detail: 'Remove a random card from your deck. Heal 12 HP.', outcome: { removeCard: true, heal: 12 } },
      { label: 'Swim instead', detail: 'Lose 5 HP. The water is very cold.', outcome: { hurt: 5 } },
    ],
  },
];

export const POTIONS = {
  'ember-tonic': { name: 'Ember Tonic', icon: 'flask', text: 'Deal 12 damage to a random enemy.' },
  'tide-draught': { name: 'Tide Draught', icon: 'potion', text: 'Gain 2 Energy.' },
  'pearl-elixir': { name: 'Pearl Elixir', icon: 'heart', text: 'Heal 12 HP.' },
};
