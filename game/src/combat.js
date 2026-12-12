// combat.js — the rules of a fight: drawing a hand, spending energy, playing cards at
// telegraphed enemies, and the enemy turn that answers. Rendering is someone else's
// job; this file mutates state, fires effects, and calls emit() when the picture
// should change.

import { G, emit, hasRelic, healKeeper, gainGold, shuffledDeckCopy } from './state.js';
import { resolveCard, needsTarget, rewardChoices } from './cards.js';
import { encounterFor, spawnEnemy, rollIntent, intentDamage } from './enemies.js';
import { randomRelic } from './relics.js';
import { sfx } from './audio.js';
import { floatTextAt, burstAt, shakeStage, flashElement, lungeElement } from './effects.js';
import { shuffleInPlace, randInt } from './rng.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

function enemyEl(index) {
  return document.querySelector(`[data-enemy="${index}"] .creature-wrap`);
}
function keeperEl() {
  return document.querySelector('[data-keeper] .creature-wrap');
}

export function startCombat(kind, row) {
  const ids = encounterFor(G.rng, row, kind);
  const enemies = ids.map((id) => spawnEnemy(G.rng, id));
  for (const enemy of enemies) {
    rollIntent(G.rng, enemy);
    if (hasRelic('brine-pearl')) enemy.brine += 2;
  }
  G.combat = {
    kind,
    row,
    enemies,
    drawPile: shuffledDeckCopy(),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 3,
    maxEnergy: 3,
    block: hasRelic('tide-compass') ? 6 : 0,
    might: hasRelic('widows-lantern') ? 1 : 0,
    powers: [],
    turn: 1,
    selected: -1,
    busy: false,
    firstAttackDone: false,
    log: kind === 'boss' ? 'Vesskar rises. Ring the bell, keeper.' : 'The water stirs…',
  };
  if (hasRelic('captains-bell')) G.combat.energy += 1;
  drawCards(5 + (hasRelic('sailors-knot') ? 1 : 0));
  G.screen = 'combat';
  emit();
}

export function drawCards(count) {
  const c = G.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) break;
    if (!c.drawPile.length) {
      if (!c.discardPile.length) break;
      c.drawPile = shuffleInPlace(G.rng, c.discardPile.splice(0));
    }
    c.hand.push(c.drawPile.pop());
  }
}

function damageEnemy(enemy, index, raw, { ignoreBlock = false } = {}) {
  let dmg = raw;
  if (enemy.cracked > 0) dmg = Math.floor(dmg * 1.5);
  let blocked = 0;
  if (!ignoreBlock && enemy.block > 0) {
    blocked = Math.min(enemy.block, dmg);
    enemy.block -= blocked;
    dmg -= blocked;
  }
  enemy.hp -= dmg;
  const el = enemyEl(index);
  if (dmg > 0) {
    floatTextAt(el, `-${dmg}`, dmg >= 14 ? 'big-damage' : 'damage');
    burstAt(el, '#ffd166', dmg >= 14 ? 20 : 11);
    flashElement(el);
    sfx.hit(dmg >= 14);
    if (dmg >= 14) shakeStage(2);
  } else if (blocked > 0) {
    floatTextAt(el, 'Blocked', 'block');
    sfx.block();
  }
  return dmg;
}

function applyBrine(enemy, index, stacks) {
  const bonus = G.combat.powers.includes('salt') ? 1 : 0;
  enemy.brine += stacks + bonus;
  floatTextAt(enemyEl(index), `Brine ${enemy.brine}`, 'brine');
  sfx.brine();
}

function gainBlock(amount) {
  G.combat.block += amount;
  floatTextAt(keeperEl(), `+${amount} Block`, 'block');
  sfx.block();
}

export function canAfford(entry) {
  return resolveCard(entry).cost <= G.combat.energy;
}

// Clicking a card either plays it at once (no target needed) or arms it so the next
// click on an enemy lands it. Clicking the armed card again puts it back.
export function clickCard(handIndex) {
  const c = G.combat;
  if (!c || c.busy) return;
  const entry = c.hand[handIndex];
  if (!entry) return;
  const card = resolveCard(entry);
  if (card.cost > c.energy) {
    sfx.error();
    c.log = `Not enough energy for ${card.name}.`;
    emit();
    return;
  }
  if (needsTarget(card)) {
    c.selected = c.selected === handIndex ? -1 : handIndex;
    sfx.click();
    emit();
    return;
  }
  playCard(handIndex, -1);
}

export function clickEnemy(enemyIndex) {
  const c = G.combat;
  if (!c || c.busy || c.selected < 0) return;
  playCard(c.selected, enemyIndex);
}

export async function playCard(handIndex, targetIndex) {
  const c = G.combat;
  const entry = c.hand[handIndex];
  if (!entry) return;
  const card = resolveCard(entry);
  if (card.cost > c.energy) return;
  c.busy = true;
  c.selected = -1;
  c.energy -= card.cost;
  c.hand.splice(handIndex, 1);
  c.log = `You play ${card.name}.`;
  sfx.cardPlay();
  lungeElement(keeperEl(), true);
  emit();
  await nextFrame();

  const targets = card.aoe
    ? c.enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0)
    : targetIndex >= 0 && c.enemies[targetIndex].hp > 0
      ? [[c.enemies[targetIndex], targetIndex]]
      : [];

  if (card.dmg) {
    const hits = card.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const [enemy, index] of targets) {
        let dmg = card.dmg + c.might;
        if (!c.firstAttackDone && hasRelic('gilded-hook')) dmg += 4;
        if (card.brineBonus) dmg += card.brineBonus * enemy.brine;
        if (card.blockBonus) dmg += Math.min(card.blockBonus, c.block);
        damageEnemy(enemy, index, dmg);
      }
      c.firstAttackDone = true;
      emit();
      if (hits > 1) await sleep(210);
    }
  }
  for (const [enemy, index] of targets) {
    if (enemy.hp <= 0) continue;
    if (card.doubleBrine && enemy.brine > 0) {
      enemy.brine *= 2;
      floatTextAt(enemyEl(index), `Brine ${enemy.brine}!`, 'brine');
    }
    if (card.brine) applyBrine(enemy, index, card.brine);
    if (card.cracked) {
      enemy.cracked += card.cracked;
      floatTextAt(enemyEl(index), 'Cracked', 'debuff');
    }
    if (card.dimmed) {
      enemy.dimmed += card.dimmed;
      floatTextAt(enemyEl(index), 'Dimmed', 'debuff');
    }
  }
  if (card.block) gainBlock(card.block);
  if (card.might) {
    c.might += card.might;
    floatTextAt(keeperEl(), `+${card.might} Might`, 'buff');
    sfx.power();
  }
  if (card.power) {
    c.powers.push(card.power);
    floatTextAt(keeperEl(), card.name, 'buff');
    sfx.power();
  }
  if (card.energy) {
    c.energy += card.energy;
    floatTextAt(keeperEl(), `+${card.energy} Energy`, 'buff');
  }
  if (card.heal) {
    healKeeper(card.heal);
    floatTextAt(keeperEl(), `+${card.heal} HP`, 'heal');
  }
  if (card.draw) {
    drawCards(card.draw);
    sfx.cardDraw();
  }
  if (card.type === 'power' || card.exhaust) c.exhaustPile.push(entry);
  else c.discardPile.push(entry);

  await sleep(240);
  c.busy = false;
  if (!checkVictory()) emit();
}

export function usePotion(potionIndex) {
  const c = G.combat;
  if (!c || c.busy) return;
  const id = G.potions[potionIndex];
  if (!id) return;
  G.potions.splice(potionIndex, 1);
  if (id === 'ember-tonic') {
    const alive = c.enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0);
    if (alive.length) {
      const [enemy, index] = alive[Math.floor(G.rng() * alive.length)];
      c.log = 'The Ember Tonic bursts in a sheet of steam.';
      damageEnemy(enemy, index, 12);
    }
  } else if (id === 'tide-draught') {
    c.energy += 2;
    c.log = 'The Tide Draught rushes through you. +2 Energy.';
    floatTextAt(keeperEl(), '+2 Energy', 'buff');
  } else if (id === 'pearl-elixir') {
    healKeeper(12);
    c.log = 'The Pearl Elixir knits your wounds. +12 HP.';
    floatTextAt(keeperEl(), '+12 HP', 'heal');
  }
  sfx.power();
  if (!checkVictory()) emit();
}

function checkVictory() {
  const c = G.combat;
  if (c.enemies.some((e) => e.hp > 0)) return false;
  c.busy = true;
  G.fightsWon += 1;
  sfx.die();
  setTimeout(() => finishCombat(), 650);
  emit();
  return true;
}

function finishCombat() {
  const c = G.combat;
  if (hasRelic('pearl-lung')) healKeeper(3);
  if (c.kind === 'boss') {
    G.screen = 'win';
    sfx.win();
    emit();
    return;
  }
  const gold = gainGold(c.kind === 'elite' ? randInt(G.rng, 38, 55) : randInt(G.rng, 14, 26));
  G.reward = {
    gold,
    cards: rewardChoices(G.rng, 3, c.kind === 'elite'),
    relic: c.kind === 'elite' ? randomRelic(G.rng, G.relics) : null,
    potion: G.rng() < 0.35 && G.potions.length < 3
      ? ['ember-tonic', 'tide-draught', 'pearl-elixir'][Math.floor(G.rng() * 3)]
      : null,
    taken: false,
  };
  G.combat = null;
  G.screen = 'reward';
  sfx.coin();
  emit();
}

export async function endTurn() {
  const c = G.combat;
  if (!c || c.busy) return;
  c.busy = true;
  c.selected = -1;
  // Unplayed cards wash away, except the ones that Retain.
  const kept = [];
  for (const entry of c.hand) {
    if (resolveCard(entry).retain) kept.push(entry);
    else c.discardPile.push(entry);
  }
  c.hand = kept;
  c.log = 'The drowned things move…';
  emit();
  await sleep(420);

  for (let i = 0; i < c.enemies.length; i++) {
    const enemy = c.enemies[i];
    if (enemy.hp <= 0) continue;
    // Brine bites before the creature can act.
    if (enemy.brine > 0) {
      const tick = enemy.brine * (c.powers.includes('choir') ? 2 : 1);
      enemy.hp -= tick;
      enemy.brine -= 1;
      floatTextAt(enemyEl(i), `-${tick} Brine`, 'brine');
      burstAt(enemyEl(i), '#7be0a3', 9);
      sfx.brine();
      emit();
      await sleep(430);
      if (enemy.hp <= 0) {
        floatTextAt(enemyEl(i), 'Dissolved!', 'big-damage');
        sfx.die();
        emit();
        await sleep(320);
        continue;
      }
    }
    await enemyActs(enemy, i);
    if (G.hp <= 0) {
      G.screen = 'lose';
      sfx.lose();
      emit();
      return;
    }
    if (enemy.cracked > 0) enemy.cracked -= 1;
    if (enemy.dimmed > 0) enemy.dimmed -= 1;
    rollIntent(G.rng, enemy);
    emit();
    await sleep(260);
  }

  if (checkVictory()) return;

  // A new turn: block fades (the Glass Keel only halves it), energy refills, draw.
  c.turn += 1;
  c.block = hasRelic('glass-keel') ? Math.floor(c.block / 2) : 0;
  if (c.powers.includes('brass')) c.block += 4;
  if (c.powers.includes('brass+')) c.block += 6;
  c.energy = c.maxEnergy;
  drawCards(5 + (c.powers.includes('moon') ? 1 : 0));
  c.log = `Turn ${c.turn}. The lantern steadies.`;
  c.busy = false;
  sfx.cardDraw();
  emit();
}

async function enemyActs(enemy, index) {
  const c = G.combat;
  const move = enemy.intent;
  const el = enemyEl(index);
  if (move.kind === 'attack') {
    const hits = move.hits || 1;
    for (let h = 0; h < hits; h++) {
      const dmg = intentDamage(enemy);
      lungeElement(el, false);
      await sleep(190);
      let through = dmg;
      if (c.block > 0) {
        const blocked = Math.min(c.block, through);
        c.block -= blocked;
        through -= blocked;
        if (blocked > 0) floatTextAt(keeperEl(), `Blocked ${blocked}`, 'block');
      }
      if (through > 0) {
        G.hp -= through;
        floatTextAt(keeperEl(), `-${through}`, through >= 12 ? 'big-damage' : 'damage');
        burstAt(keeperEl(), '#ff8fa3', 12);
        flashElement(keeperEl());
        shakeStage(through >= 12 ? 2 : 1);
        sfx.hurt();
      } else {
        sfx.block();
      }
      c.log = `${enemy.name} uses ${move.label}.`;
      emit();
      await sleep(360);
      if (G.hp <= 0) return;
    }
  } else if (move.kind === 'defend') {
    enemy.block += move.block;
    floatTextAt(el, `+${move.block} Block`, 'block');
    c.log = `${enemy.name} uses ${move.label}.`;
    sfx.block();
    emit();
    await sleep(420);
  } else if (move.kind === 'swell') {
    enemy.might += move.might;
    floatTextAt(el, `+${move.might} Might`, 'buff');
    burstAt(el, '#c9b8ff', 12);
    c.log = `${enemy.name} uses ${move.label}. It hits harder now.`;
    sfx.power();
    emit();
    await sleep(460);
  } else if (move.kind === 'hex') {
    if (move.hex === 'dimmed-player') {
      c.might -= 1;
      floatTextAt(keeperEl(), '-1 Might', 'debuff');
      c.log = `${enemy.name} uses ${move.label}. Your light dims (-1 Might).`;
    } else {
      c.block = Math.max(0, c.block - 6);
      floatTextAt(keeperEl(), 'Guard Shattered', 'debuff');
      c.log = `${enemy.name} uses ${move.label}. Your guard cracks.`;
    }
    burstAt(keeperEl(), '#b8a9e8', 12);
    sfx.brine();
    emit();
    await sleep(460);
  }
}
