// main.js — boots Belldeep, routes clicks and keys to the right rule, and walks the
// keeper from room to room: map choice, fight, reward, rest, shop, event, bell.
// A ?shot=… parameter stages a rich deterministic scene for screenshots.

import { G, emit, newRun, nodeById, healKeeper, EVENTS } from './state.js';
import { renderGame } from './render.js';
import { startCombat, clickCard, clickEnemy, endTurn, usePotion } from './combat.js';
import { rewardChoices, cardById } from './cards.js';
import { randomRelic } from './relics.js';
import { spawnEnemy, rollIntent } from './enemies.js';
import { makeRng } from './rng.js';
import { sfx, toggleMute } from './audio.js';
import { initEffects, floatText } from './effects.js';

const stage = document.getElementById('stage');
const root = document.getElementById('game-root');
const fxLayer = document.getElementById('fx-layer');
initEffects(stage, fxLayer);
G.onChange = () => renderGame(root);

// Scale the fixed 1280×720 stage to whatever window the keeper has.
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

function enterNode(nodeId) {
  const node = nodeById(nodeId);
  if (!node) return;
  G.nodeId = node.id;
  G.row = node.row;
  G.visited.push(node.id);
  G.message = '';
  G.restMode = null;
  G.shopMode = null;
  sfx.click();
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(node.kind, node.row);
  } else if (node.kind === 'rest') {
    G.screen = 'rest';
    emit();
  } else if (node.kind === 'shop') {
    G.shop = {
      cards: rewardChoices(G.rng, 3, false).map((id) => ({
        id,
        price: cardById(id).rarity === 'rare' ? 150 : cardById(id).rarity === 'uncommon' ? 95 : 55,
        sold: false,
      })),
      relic: randomRelic(G.rng, G.relics),
      relicPrice: 145,
      relicSold: false,
      removePrice: 75,
    };
    G.screen = 'shop';
    emit();
  } else if (node.kind === 'event') {
    G.event = EVENTS[Math.floor(G.rng() * EVENTS.length)];
    G.screen = 'event';
    emit();
  }
}

function backToMap() {
  G.screen = 'map';
  G.message = '';
  G.restMode = null;
  G.shopMode = null;
  emit();
}

function applyEventOutcome(outcome) {
  const notes = [];
  if (outcome.gold) {
    G.gold = Math.max(0, G.gold + outcome.gold);
    notes.push(outcome.gold > 0 ? `+${outcome.gold} gold.` : `${outcome.gold} gold.`);
  }
  if (outcome.heal) { healKeeper(outcome.heal); notes.push(`Healed ${outcome.heal} HP.`); }
  if (outcome.hurt) { G.hp -= outcome.hurt; notes.push(`Lost ${outcome.hurt} HP.`); }
  if (outcome.relic) {
    const relic = randomRelic(G.rng, G.relics);
    if (relic) { G.relics.push(relic.id); notes.push(`Gained the ${relic.name}.`); }
    else { G.gold += 40; notes.push('No relic remained; +40 gold instead.'); }
  }
  if (outcome.card) {
    const [id] = rewardChoices(G.rng, 1, false);
    G.deck.push({ id, upgraded: false });
    notes.push(`Added ${cardById(id).name} to your deck.`);
  }
  if (outcome.upgrade) {
    const plain = G.deck.filter((e) => !e.upgraded);
    if (plain.length) {
      const entry = plain[Math.floor(G.rng() * plain.length)];
      entry.upgraded = true;
      notes.push(`${cardById(entry.id).name} was upgraded.`);
    }
  }
  if (outcome.removeCard && G.deck.length > 5) {
    const [gone] = G.deck.splice(Math.floor(G.rng() * G.deck.length), 1);
    notes.push(`Forgot ${cardById(gone.id).name}.`);
  }
  if (G.hp <= 0) {
    G.screen = 'lose';
    sfx.lose();
  }
  G.message = notes.join(' ') || 'Nothing happens. The tide approves.';
  emit();
}

const actions = {
  start() {
    sfx.unlock();
    sfx.bell();
    newRun((Math.random() * 0xffffffff) >>> 0);
    emit();
  },
  howto() { G.showHowto = !G.showHowto; sfx.click(); emit(); },
  mute() { sfx.unlock(); toggleMute(); emit(); },
  deck() { G.screenBeforeDeck = G.screen; G.screen = 'deck'; sfx.click(); emit(); },
  'close-deck'() { G.screen = G.screenBeforeDeck || 'map'; emit(); },
  'end-turn'() { endTurn(); },
  'skip-reward'() { claimRewardExtras(); backToMap(); },
  'leave-room'() { backToMap(); },
  'rest-heal'() {
    healKeeper(Math.floor(G.maxHp * 0.3));
    sfx.power();
    backToMap();
  },
  'rest-upgrade'() { G.restMode = 'upgrade'; emit(); },
  'rest-back'() { G.restMode = null; emit(); },
  'shop-relic'() {
    const s = G.shop;
    if (s.relic && !s.relicSold && G.gold >= s.relicPrice) {
      G.gold -= s.relicPrice;
      G.relics.push(s.relic.id);
      if (s.relic.id === 'coral-heart') { G.maxHp += 10; healKeeper(10); }
      s.relicSold = true;
      sfx.coin();
      emit();
    }
  },
  'shop-remove'() { G.shopMode = 'remove'; emit(); },
};

function claimRewardExtras() {
  const r = G.reward;
  if (!r || r.taken) return;
  r.taken = true;
  if (r.relic) {
    G.relics.push(r.relic.id);
    if (r.relic.id === 'coral-heart') { G.maxHp += 10; healKeeper(10); }
  }
  if (r.potion && G.potions.length < 3) G.potions.push(r.potion);
}

root.addEventListener('click', (event) => {
  sfx.unlock();
  const cardEl = event.target.closest('[data-card]');
  if (cardEl && G.screen === 'combat') { clickCard(Number(cardEl.dataset.card)); return; }
  const targetEl = event.target.closest('[data-target]');
  if (targetEl) { clickEnemy(Number(targetEl.dataset.target)); return; }
  const potionEl = event.target.closest('[data-potion]');
  if (potionEl) { usePotion(Number(potionEl.dataset.potion)); return; }
  const nodeEl = event.target.closest('[data-node]');
  if (nodeEl) { enterNode(nodeEl.dataset.node); return; }
  const rewardEl = event.target.closest('[data-reward-card]');
  if (rewardEl) {
    const id = G.reward.cards[Number(rewardEl.dataset.rewardCard)];
    G.deck.push({ id, upgraded: false });
    claimRewardExtras();
    sfx.cardPlay();
    backToMap();
    return;
  }
  const upgradeEl = event.target.closest('[data-upgrade]');
  if (upgradeEl) {
    G.deck[Number(upgradeEl.dataset.upgrade)].upgraded = true;
    sfx.power();
    backToMap();
    return;
  }
  const shopCardEl = event.target.closest('[data-shop-card]');
  if (shopCardEl) {
    const item = G.shop.cards[Number(shopCardEl.dataset.shopCard)];
    if (!item.sold && G.gold >= item.price) {
      G.gold -= item.price;
      item.sold = true;
      G.deck.push({ id: item.id, upgraded: false });
      sfx.coin();
      emit();
    } else sfx.error();
    return;
  }
  const removeEl = event.target.closest('[data-remove]');
  if (removeEl) {
    if (G.gold >= G.shop.removePrice && G.deck.length > 5) {
      G.gold -= G.shop.removePrice;
      G.deck.splice(Number(removeEl.dataset.remove), 1);
      G.shopMode = null;
      sfx.coin();
      emit();
    }
    return;
  }
  const eventEl = event.target.closest('[data-event-choice]');
  if (eventEl) {
    applyEventOutcome(G.event.choices[Number(eventEl.dataset.eventChoice)].outcome);
    return;
  }
  const actionEl = event.target.closest('[data-action]');
  if (actionEl && actions[actionEl.dataset.action]) actions[actionEl.dataset.action]();
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') { toggleMute(); emit(); return; }
  if (G.screen !== 'combat' || !G.combat) return;
  if (event.key >= '1' && event.key <= '9') clickCard(Number(event.key) - 1);
  else if (event.key === 'e' || event.key === 'E' || event.key === ' ') {
    event.preventDefault();
    endTurn();
  } else if (event.key === 'Escape' && G.combat.selected >= 0) {
    G.combat.selected = -1;
    emit();
  }
});

// ---- staged scenes for screenshots (?shot=combat|map|reward|boss) -----------------
function stageShot(name) {
  newRun(20261213);
  G.hp = 54;
  G.gold = 137;
  G.relics = ['tide-compass', 'gilded-hook', 'brine-pearl'];
  G.deck.push(
    { id: 'harpoon', upgraded: true }, { id: 'brine-dart', upgraded: false },
    { id: 'coral-wall', upgraded: false }, { id: 'stoke-the-lamp', upgraded: false },
    { id: 'salt-lash', upgraded: false }, { id: 'undertow', upgraded: false },
  );
  if (name === 'map') {
    G.visited = [G.map[0][1].id, G.map[1][1].id, G.map[2][2].id];
    G.nodeId = G.map[2][2].id;
    G.row = 2;
    G.screen = 'map';
    emit();
    return;
  }
  if (name === 'reward') {
    G.row = 3;
    G.reward = {
      gold: 46,
      cards: ['leviathan-jaw', 'brine-flask', 'moon-tide'],
      relic: { id: 'captains-bell', name: "Captain's Bell", icon: 'bell', hue: 48, text: 'Gain 1 extra Energy on the first turn of each fight.' },
      potion: 'tide-draught',
      taken: false,
    };
    G.screen = 'reward';
    emit();
    return;
  }
  // combat and boss share the arena; the boss shot faces Vesskar alone.
  const rng = makeRng(777);
  const ids = name === 'boss' ? ['bell-leviathan'] : ['brine-crab', 'lantern-jelly', 'ink-squid'];
  const enemies = ids.map((id) => spawnEnemy(rng, id));
  enemies.forEach((enemy, i) => {
    rollIntent(rng, enemy);
    enemy.hp = Math.round(enemy.maxHp * [0.62, 0.85, 1][i] || enemy.maxHp);
  });
  if (name === 'boss') {
    enemies[0].hp = 121;
    enemies[0].brine = 6;
    enemies[0].cracked = 2;
    enemies[0].intent = { kind: 'attack', dmg: 8, hits: 3, label: 'Tailquake' };
    G.row = 8;
    G.hp = 41;
  } else {
    enemies[0].brine = 4;
    enemies[0].cracked = 2;
    enemies[0].intent = { kind: 'attack', dmg: 9, label: 'Crusher Claw' };
    enemies[1].intent = { kind: 'hex', hex: 'dimmed-player', label: 'Dazzle' };
    enemies[2].block = 9;
    enemies[2].dimmed = 1;
    enemies[2].intent = { kind: 'attack', dmg: 7, label: 'Tentacle Slap' };
    G.row = 4;
  }
  G.combat = {
    kind: name === 'boss' ? 'boss' : 'elite',
    row: G.row,
    enemies,
    drawPile: G.deck.slice(0, 7),
    hand: [
      { id: 'salt-lash', upgraded: false },
      { id: 'coral-wall', upgraded: false },
      { id: 'harpoon', upgraded: true },
      { id: 'brine-flask', upgraded: false },
      { id: 'stoke-the-lamp', upgraded: false },
    ],
    discardPile: G.deck.slice(0, 4),
    exhaustPile: [],
    energy: 2,
    maxEnergy: 3,
    block: 8,
    might: 1,
    powers: [],
    turn: name === 'boss' ? 6 : 3,
    selected: -1,
    busy: false,
    firstAttackDone: true,
    log: name === 'boss'
      ? 'Vesskar tolls beneath the water. Finish it, keeper.'
      : 'Brine ticks, shells crack. Read the intents and spend your energy well.',
  };
  G.screen = 'combat';
  emit();
  // A damage number still hanging in the water sells the moment.
  setTimeout(() => {
    floatText(name === 'boss' ? 880 : 700, 210, name === 'boss' ? '-18' : '-13', 'big-damage');
    floatText(300, 250, '+8 Block', 'block');
  }, 320);
}

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) stageShot(shot);
else emit();
