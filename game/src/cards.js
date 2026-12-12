// cards.js — the Belldeep card pool. Every card is plain data: what it costs, what it
// does when played, and what its upgraded form becomes at a rest site. Combat reads the
// effect fields; nothing here knows how a fight is run.
//
// Effect fields combat understands:
//   dmg / hits   damage per hit and how many hits land
//   aoe          damage hits every enemy instead of one target
//   block        guard gained this turn        draw    cards drawn
//   energy       energy gained now             heal    hit points restored
//   brine        brine stacks (tick for damage at the start of the enemy turn)
//   cracked      turns the target takes half again as much damage
//   dimmed       turns the target deals a quarter less damage
//   might        permanent +damage on your attacks this fight
//   selfBrine    brine you take yourself       exhaust card leaves the fight
//   retain       card stays in hand at end of turn
//   brineBonus   extra damage per brine stack already on the target
//   blockBonus   extra damage equal to your current block (capped)
//   doubleBrine  double the brine stacks on the target

export const CARD_POOL = [
  // ---- the starter kit every keeper dives with ----
  { id: 'lantern-swing', name: 'Lantern Swing', cost: 1, type: 'attack', rarity: 'starter', icon: 'lantern', hue: 42,
    dmg: 6, text: 'Deal 6 damage.', up: { dmg: 9, text: 'Deal 9 damage.' } },
  { id: 'brace', name: 'Brace the Hull', cost: 1, type: 'skill', rarity: 'starter', icon: 'shield', hue: 190,
    block: 5, text: 'Gain 5 Block.', up: { block: 8, text: 'Gain 8 Block.' } },
  { id: 'tide-step', name: 'Tide Step', cost: 0, type: 'skill', rarity: 'starter', icon: 'wave', hue: 200,
    block: 3, draw: 1, text: 'Gain 3 Block. Draw 1 card.', up: { block: 5, text: 'Gain 5 Block. Draw 1 card.' } },

  // ---- attacks: honest damage, some with a plan attached ----
  { id: 'harpoon', name: 'Harpoon Throw', cost: 1, type: 'attack', rarity: 'common', icon: 'harpoon', hue: 16,
    dmg: 8, text: 'Deal 8 damage.', up: { dmg: 11, text: 'Deal 11 damage.' } },
  { id: 'double-hook', name: 'Twin Hooks', cost: 1, type: 'attack', rarity: 'common', icon: 'hook', hue: 24,
    dmg: 4, hits: 2, text: 'Deal 4 damage twice.', up: { dmg: 5, text: 'Deal 5 damage twice.' } },
  { id: 'brine-dart', name: 'Brine Dart', cost: 1, type: 'attack', rarity: 'common', icon: 'drop', hue: 140,
    dmg: 4, brine: 3, text: 'Deal 4 damage. Apply 3 Brine.', up: { dmg: 6, brine: 4, text: 'Deal 6 damage. Apply 4 Brine.' } },
  { id: 'crack-shell', name: 'Crack the Shell', cost: 1, type: 'attack', rarity: 'common', icon: 'crack', hue: 32,
    dmg: 5, cracked: 2, text: 'Deal 5 damage. Apply 2 Cracked.', up: { dmg: 7, cracked: 3, text: 'Deal 7 damage. Apply 3 Cracked.' } },
  { id: 'undertow', name: 'Undertow', cost: 2, type: 'attack', rarity: 'common', icon: 'wave', hue: 210,
    dmg: 7, aoe: true, text: 'Deal 7 damage to ALL enemies.', up: { dmg: 10, text: 'Deal 10 damage to ALL enemies.' } },
  { id: 'anchor-drop', name: 'Anchor Drop', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'anchor', hue: 220,
    dmg: 14, text: 'Deal 14 damage.', up: { dmg: 19, text: 'Deal 19 damage.' } },
  { id: 'salt-lash', name: 'Salt Lash', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'lash', hue: 150,
    dmg: 5, brineBonus: 2, text: 'Deal 5 damage, +2 for each Brine on the target.', up: { dmg: 7, brineBonus: 3, text: 'Deal 7 damage, +3 for each Brine on the target.' } },
  { id: 'riptide', name: 'Riptide Flurry', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'wave', hue: 185,
    dmg: 3, hits: 4, text: 'Deal 3 damage 4 times.', up: { dmg: 4, text: 'Deal 4 damage 4 times.' } },
  { id: 'bell-toll', name: 'First Toll', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'bell', hue: 46,
    dmg: 9, aoe: true, dimmed: 1, text: 'Deal 9 damage to ALL enemies. They are Dimmed.', up: { dmg: 12, dimmed: 2, text: 'Deal 12 damage to ALL enemies. They are Dimmed for 2 turns.' } },
  { id: 'glass-eel', name: 'Glass Eel Bite', cost: 0, type: 'attack', rarity: 'uncommon', icon: 'eel', hue: 170,
    dmg: 4, exhaust: true, text: 'Deal 4 damage. Exhaust.', up: { dmg: 7, text: 'Deal 7 damage. Exhaust.' } },
  { id: 'pressure-point', name: 'Pressure Point', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'crack', hue: 280,
    dmg: 6, doubleBrine: true, text: 'Deal 6 damage. Double the Brine on the target.', up: { dmg: 9, text: 'Deal 9 damage. Double the Brine on the target.' } },
  { id: 'keel-haul', name: 'Keelhauling', cost: 2, type: 'attack', rarity: 'rare', icon: 'anchor', hue: 200,
    dmg: 10, blockBonus: 12, text: 'Deal 10 damage, plus damage equal to your Block (max +12).', up: { dmg: 13, blockBonus: 16, text: 'Deal 13 damage, plus damage equal to your Block (max +16).' } },
  { id: 'leviathan-jaw', name: "Leviathan's Jaw", cost: 3, type: 'attack', rarity: 'rare', icon: 'jaw', hue: 8,
    dmg: 24, text: 'Deal 24 damage.', up: { dmg: 32, text: 'Deal 32 damage.' } },
  { id: 'storm-of-hooks', name: 'Storm of Hooks', cost: 3, type: 'attack', rarity: 'rare', icon: 'hook', hue: 36,
    dmg: 5, hits: 3, aoe: true, text: 'Deal 5 damage to ALL enemies 3 times.', up: { dmg: 7, text: 'Deal 7 damage to ALL enemies 3 times.' } },

  // ---- skills: guard, draw, energy and tricks ----
  { id: 'coral-wall', name: 'Coral Wall', cost: 2, type: 'skill', rarity: 'common', icon: 'coral', hue: 350,
    block: 12, text: 'Gain 12 Block.', up: { block: 16, text: 'Gain 16 Block.' } },
  { id: 'deep-breath', name: 'Deep Breath', cost: 1, type: 'skill', rarity: 'common', icon: 'bubble', hue: 195,
    draw: 2, text: 'Draw 2 cards.', up: { draw: 3, text: 'Draw 3 cards.' } },
  { id: 'dim-the-light', name: 'Dim the Light', cost: 1, type: 'skill', rarity: 'common', icon: 'moon', hue: 255,
    dimmed: 2, block: 4, text: 'Apply 2 Dimmed. Gain 4 Block.', up: { dimmed: 3, block: 6, text: 'Apply 3 Dimmed. Gain 6 Block.' } },
  { id: 'brine-flask', name: 'Brine Flask', cost: 1, type: 'skill', rarity: 'common', icon: 'flask', hue: 130,
    brine: 5, aoe: true, text: 'Apply 5 Brine to ALL enemies.', up: { brine: 7, text: 'Apply 7 Brine to ALL enemies.' } },
  { id: 'second-wind', name: 'Second Wind', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'wind', hue: 160,
    energy: 1, exhaust: true, text: 'Gain 1 Energy. Exhaust.', up: { energy: 2, text: 'Gain 2 Energy. Exhaust.' } },
  { id: 'kelp-snare', name: 'Kelp Snare', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'kelp', hue: 120,
    cracked: 2, dimmed: 1, text: 'Apply 2 Cracked and 1 Dimmed.', up: { cracked: 3, dimmed: 2, text: 'Apply 3 Cracked and 2 Dimmed.' } },
  { id: 'barnacle-plate', name: 'Barnacle Plate', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'shell', hue: 30,
    block: 7, retain: true, text: 'Gain 7 Block. Retain.', up: { block: 10, text: 'Gain 10 Block. Retain.' } },
  { id: 'ink-cloud', name: 'Ink Cloud', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'ink', hue: 270,
    block: 9, draw: 2, text: 'Gain 9 Block. Draw 2 cards.', up: { block: 12, draw: 3, text: 'Gain 12 Block. Draw 3 cards.' } },
  { id: 'warm-current', name: 'Warm Current', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'wave', hue: 20,
    heal: 6, exhaust: true, text: 'Heal 6 HP. Exhaust.', up: { heal: 10, text: 'Heal 10 HP. Exhaust.' } },
  { id: 'pressure-suit', name: 'Pressure Suit', cost: 2, type: 'skill', rarity: 'rare', icon: 'shield', hue: 215,
    block: 16, draw: 1, text: 'Gain 16 Block. Draw 1 card.', up: { block: 21, draw: 2, text: 'Gain 21 Block. Draw 2 cards.' } },
  { id: 'siren-song', name: 'Siren Song', cost: 2, type: 'skill', rarity: 'rare', icon: 'note', hue: 320,
    dimmed: 2, aoe: true, draw: 2, text: 'ALL enemies are Dimmed for 2 turns. Draw 2 cards.', up: { cost: 1, text: 'ALL enemies are Dimmed for 2 turns. Draw 2 cards.' } },

  // ---- powers: the engine of a run, played once and felt all fight ----
  { id: 'stoke-the-lamp', name: 'Stoke the Lamp', cost: 1, type: 'power', rarity: 'uncommon', icon: 'flame', hue: 40,
    might: 2, text: 'Gain 2 Might. Your attacks deal +2 damage.', up: { might: 3, text: 'Gain 3 Might. Your attacks deal +3 damage.' } },
  { id: 'salt-in-the-wound', name: 'Salt in the Wound', cost: 1, type: 'power', rarity: 'uncommon', icon: 'drop', hue: 145,
    power: 'salt', text: 'Whenever you apply Brine, apply 1 more.', up: { cost: 0, text: 'Whenever you apply Brine, apply 1 more.' } },
  { id: 'brass-heart', name: 'Brass Heart', cost: 2, type: 'power', rarity: 'rare', icon: 'heart', hue: 44,
    power: 'brass', text: 'At the start of your turn, gain 4 Block.', up: { power: 'brass+', text: 'At the start of your turn, gain 6 Block.' } },
  { id: 'moon-tide', name: 'Moon Tide', cost: 2, type: 'power', rarity: 'rare', icon: 'moon', hue: 230,
    power: 'moon', text: 'At the start of your turn, draw 1 extra card.', up: { cost: 1, text: 'At the start of your turn, draw 1 extra card.' } },
  { id: 'drowned-choir', name: 'Drowned Choir', cost: 3, type: 'power', rarity: 'rare', icon: 'bell', hue: 50,
    might: 3, power: 'choir', text: 'Gain 3 Might. Brine ticks twice as hard.', up: { might: 4, text: 'Gain 4 Might. Brine ticks twice as hard.' } },
];

const BY_ID = new Map(CARD_POOL.map((c) => [c.id, c]));

export function cardById(id) {
  return BY_ID.get(id);
}

// A deck entry is { id, upgraded }. resolveCard folds the upgrade in so combat and the
// renderer only ever read one flat definition.
export function resolveCard(entry) {
  const base = BY_ID.get(entry.id);
  if (!entry.upgraded || !base.up) return { ...base, upgraded: false };
  return { ...base, ...base.up, upgraded: true, name: base.name + '+' };
}

export function needsTarget(card) {
  if (card.aoe) return false;
  return Boolean(card.dmg || card.brine || card.cracked || card.dimmed || card.doubleBrine);
}

export function rewardChoices(rng, count, elite) {
  const pool = CARD_POOL.filter((c) => c.rarity !== 'starter');
  const out = [];
  const used = new Set();
  let guard = 0;
  while (out.length < count && guard++ < 200) {
    const roll = rng();
    const want = elite
      ? (roll < 0.35 ? 'rare' : roll < 0.8 ? 'uncommon' : 'common')
      : (roll < 0.08 ? 'rare' : roll < 0.45 ? 'uncommon' : 'common');
    const options = pool.filter((c) => c.rarity === want && !used.has(c.id));
    if (!options.length) continue;
    const chosen = options[Math.floor(rng() * options.length)];
    used.add(chosen.id);
    out.push(chosen.id);
  }
  return out;
}

export function starterDeckIds() {
  return [
    'lantern-swing', 'lantern-swing', 'lantern-swing', 'lantern-swing', 'lantern-swing',
    'brace', 'brace', 'brace', 'brace',
    'tide-step',
  ];
}
