// relics.js — brass-and-bone keepsakes that bend the rules of a run. Combat and the
// run state ask hasRelic() at the moment a rule matters; the relic itself is just data.

export const RELICS = [
  { id: 'tide-compass', name: 'Tide Compass', icon: 'compass', hue: 190,
    text: 'Start each fight with 6 Block.' },
  { id: 'gilded-hook', name: 'Gilded Hook', icon: 'hook', hue: 44,
    text: 'Your first attack each fight deals +4 damage.' },
  { id: 'pearl-lung', name: 'Pearl Lung', icon: 'bubble', hue: 320,
    text: 'Heal 3 HP after every fight.' },
  { id: 'sailors-knot', name: "Sailor's Knot", icon: 'knot', hue: 28,
    text: 'Draw 1 extra card on the first turn of each fight.' },
  { id: 'brine-pearl', name: 'Brine Pearl', icon: 'drop', hue: 140,
    text: 'Enemies start each fight with 2 Brine.' },
  { id: 'captains-bell', name: "Captain's Bell", icon: 'bell', hue: 48,
    text: 'Gain 1 extra Energy on the first turn of each fight.' },
  { id: 'coral-heart', name: 'Coral Heart', icon: 'heart', hue: 350,
    text: 'Max HP +10. Heal 10 now.' },
  { id: 'lucky-doubloon', name: 'Lucky Doubloon', icon: 'coin', hue: 46,
    text: 'Gain 25% more gold from fights.' },
  { id: 'glass-keel', name: 'Glass Keel', icon: 'anchor', hue: 205,
    text: 'Block no longer fades at the start of your turn. (It halves instead.)' },
  { id: 'widows-lantern', name: "Widow's Lantern", icon: 'lantern', hue: 40,
    text: 'Start each fight with 1 Might.' },
];

const BY_ID = new Map(RELICS.map((r) => [r.id, r]));

export function relicById(id) {
  return BY_ID.get(id);
}

export function unownedRelics(owned) {
  return RELICS.filter((r) => !owned.includes(r.id));
}

export function randomRelic(rng, owned) {
  const pool = unownedRelics(owned);
  if (!pool.length) return null;
  return pool[Math.floor(rng() * pool.length)];
}
