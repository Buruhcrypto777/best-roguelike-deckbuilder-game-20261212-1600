// enemies.js — the drowned things that guard the bell. Each species is data: its body
// (shape + colours for art.js), its health, and the moves it telegraphs. A move is an
// intent the player reads before it lands: attack, multi-hit, defend, swell (buff) or
// hex (debuff). Combat picks the next move; the renderer shows it above the creature.

export const ENEMIES = {
  'mussel-imp': {
    name: 'Mussel Imp', hp: [24, 30], shape: 'shell', body: '#7a5fd0', belly: '#c9b8ff', accent: '#ffd166',
    moves: [
      { kind: 'attack', dmg: 6, label: 'Snap' },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Double Snap' },
      { kind: 'defend', block: 7, label: 'Clamp Shut' },
    ],
  },
  'lantern-jelly': {
    name: 'Lantern Jelly', hp: [20, 26], shape: 'jelly', body: '#ff7eb6', belly: '#ffd3e8', accent: '#fff3b0',
    moves: [
      { kind: 'attack', dmg: 5, label: 'Sting' },
      { kind: 'hex', hex: 'dimmed-player', label: 'Dazzle' },
      { kind: 'attack', dmg: 8, label: 'Bright Lash' },
    ],
  },
  'brine-crab': {
    name: 'Brine Crab', hp: [34, 42], shape: 'crab', body: '#e4572e', belly: '#ffb59a', accent: '#ffe8d6',
    moves: [
      { kind: 'attack', dmg: 9, label: 'Crusher Claw' },
      { kind: 'defend', block: 10, label: 'Shell Up' },
      { kind: 'attack', dmg: 6, hits: 2, label: 'Pincer Dance' },
    ],
  },
  'glass-eel': {
    name: 'Glass Eel', hp: [22, 28], shape: 'eel', body: '#3ec6b8', belly: '#d8fff8', accent: '#0b5563',
    moves: [
      { kind: 'attack', dmg: 4, hits: 3, label: 'Needle Coil' },
      { kind: 'attack', dmg: 10, label: 'Lunge' },
      { kind: 'swell', might: 2, label: 'Gather Current' },
    ],
  },
  'angler-warden': {
    name: 'Angler Warden', hp: [40, 48], shape: 'angler', body: '#33526e', belly: '#8fb8d8', accent: '#ffe066',
    moves: [
      { kind: 'attack', dmg: 11, label: 'Gulping Bite' },
      { kind: 'hex', hex: 'cracked-player', label: 'False Light' },
      { kind: 'attack', dmg: 7, hits: 2, label: 'Snap Snap' },
    ],
  },
  'ink-squid': {
    name: 'Ink Squid', hp: [28, 36], shape: 'squid', body: '#5b4b8a', belly: '#b8a9e8', accent: '#2a1e4f',
    moves: [
      { kind: 'attack', dmg: 7, label: 'Tentacle Slap' },
      { kind: 'hex', hex: 'dimmed-player', label: 'Ink Veil' },
      { kind: 'defend', block: 9, label: 'Dark Water' },
    ],
  },
  'coral-brute': {
    name: 'Coral Brute', hp: [48, 58], shape: 'brute', body: '#d94f70', belly: '#ffc2d1', accent: '#ff8fa3',
    moves: [
      { kind: 'attack', dmg: 13, label: 'Reef Slam' },
      { kind: 'swell', might: 3, label: 'Grow Spines' },
      { kind: 'attack', dmg: 8, label: 'Shoulder Check' },
    ],
  },
  'tide-wraith': {
    name: 'Tide Wraith', hp: [30, 38], shape: 'wraith', body: '#9be7ff', belly: '#eafcff', accent: '#1d6f8e',
    moves: [
      { kind: 'attack', dmg: 6, hits: 2, label: 'Cold Hands' },
      { kind: 'hex', hex: 'cracked-player', label: 'Drowning Song' },
      { kind: 'attack', dmg: 12, label: 'Undertow Grasp' },
    ],
  },
  'barnacle-knight': {
    name: 'Barnacle Knight', hp: [44, 54], shape: 'knight', body: '#6b8f71', belly: '#d9edc9', accent: '#f4d35e',
    moves: [
      { kind: 'defend', block: 12, label: 'Raise Bulwark' },
      { kind: 'attack', dmg: 10, label: 'Trident Thrust' },
      { kind: 'attack', dmg: 15, label: 'Harbour Charge' },
    ],
  },
  'choir-fish': {
    name: 'Choir Fish', hp: [18, 24], shape: 'fish', body: '#f4a261', belly: '#ffe5c9', accent: '#264653',
    moves: [
      { kind: 'swell', might: 2, label: 'Harmonise' },
      { kind: 'attack', dmg: 5, label: 'Off-Key Bite' },
      { kind: 'attack', dmg: 3, hits: 2, label: 'Staccato' },
    ],
  },
  // ---- elite and boss: bigger bodies, meaner telegraphs ----
  'drowned-captain': {
    name: 'The Drowned Captain', hp: [96, 104], shape: 'captain', body: '#274156', belly: '#7fa6c9', accent: '#ffd166', elite: true,
    moves: [
      { kind: 'attack', dmg: 14, label: 'Cutlass Arc' },
      { kind: 'attack', dmg: 6, hits: 3, label: 'Boarding Party' },
      { kind: 'swell', might: 3, label: 'Rally the Drowned' },
      { kind: 'defend', block: 14, label: 'Captain’s Guard' },
    ],
  },
  'bell-leviathan': {
    name: 'Vesskar, the Bell Leviathan', hp: [168, 168], shape: 'leviathan', body: '#173f5f', belly: '#5e8fb8', accent: '#ffcf5c', boss: true,
    moves: [
      { kind: 'attack', dmg: 16, label: 'Jaw of the Deep' },
      { kind: 'attack', dmg: 8, hits: 3, label: 'Tailquake' },
      { kind: 'hex', hex: 'cracked-player', label: 'The Bell Tolls' },
      { kind: 'swell', might: 4, label: 'Swallow the Light' },
      { kind: 'attack', dmg: 22, label: 'Final Toll' },
    ],
  },
};

const EARLY = ['mussel-imp', 'lantern-jelly', 'choir-fish', 'glass-eel'];
const MID = ['brine-crab', 'ink-squid', 'tide-wraith', 'angler-warden'];
const LATE = ['coral-brute', 'barnacle-knight', 'angler-warden', 'tide-wraith'];

// Which pack guards a room depends on how deep the keeper has dived (row 0..8).
export function encounterFor(rng, row, kind) {
  if (kind === 'boss') return ['bell-leviathan'];
  if (kind === 'elite') return ['drowned-captain'];
  const pool = row <= 2 ? EARLY : row <= 5 ? [...EARLY, ...MID] : [...MID, ...LATE];
  const count = row === 0 ? 1 : rng() < 0.45 ? 2 : rng() < 0.75 ? 3 : 1;
  const pack = [];
  for (let i = 0; i < count; i++) pack.push(pool[Math.floor(rng() * pool.length)]);
  return pack;
}

export function spawnEnemy(rng, id) {
  const def = ENEMIES[id];
  const hp = def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1));
  return {
    id, name: def.name, shape: def.shape, body: def.body, belly: def.belly, accent: def.accent,
    elite: Boolean(def.elite), boss: Boolean(def.boss),
    hp, maxHp: hp, block: 0, might: 0, brine: 0, cracked: 0, dimmed: 0,
    intent: null, lastMove: -1, flash: 0,
  };
}

// Pick the next telegraphed move: never the same move three times running, and the
// boss opens with its toll so the player learns to read it early.
export function rollIntent(rng, enemy) {
  const moves = ENEMIES[enemy.id].moves;
  let idx = Math.floor(rng() * moves.length);
  if (idx === enemy.lastMove && rng() < 0.7) idx = (idx + 1) % moves.length;
  enemy.lastMove = idx;
  enemy.intent = { ...moves[idx] };
  return enemy.intent;
}

export function intentDamage(enemy) {
  const m = enemy.intent;
  if (!m || m.kind !== 'attack') return 0;
  let dmg = m.dmg + enemy.might;
  if (enemy.dimmed > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}

export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  if (m.kind === 'attack') {
    const d = intentDamage(enemy);
    return m.hits > 1 ? `${d}×${m.hits}` : `${d}`;
  }
  if (m.kind === 'defend') return `${m.block}`;
  if (m.kind === 'swell') return `+${m.might}`;
  return 'Hex';
}
