// render.js — draws every screen of Belldeep from state: title, the branching map,
// combat with its fanned hand and telegraphed intents, rewards, rest, shop, events
// and the end of the run. It builds HTML strings and lets main.js wire the clicks.

import { G, reachableNodes, nodeById, POTIONS } from './state.js';
import { resolveCard, cardById } from './cards.js';
import { intentText } from './enemies.js';
import { relicById } from './relics.js';
import { iconSvg, keeperSvg, creatureSvg, bellSvg } from './art.js';
import { isMuted } from './audio.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function cardHtml(entry, { size = 'hand', index = -1, selected = false, affordable = true } = {}) {
  const card = typeof entry === 'string' ? resolveCard({ id: entry, upgraded: false }) : resolveCard(entry);
  const classes = ['card', `card-${size}`, `rarity-${card.rarity}`, `type-${card.type}`,
    selected ? 'card-selected' : '', affordable ? '' : 'card-unaffordable'].join(' ');
  const key = index >= 0 && index < 9 ? `<span class="card-key">${index + 1}</span>` : '';
  return `<div class="${classes}" ${index >= 0 ? `data-card="${index}"` : ''} role="button"
      aria-label="${esc(card.name)}, cost ${card.cost}. ${esc(card.text)}">
    <div class="card-cost ${affordable ? '' : 'cost-short'}">${card.cost}</div>
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-art" style="background:radial-gradient(circle at 50% 32%, hsl(${card.hue} 85% 62%), hsl(${card.hue} 70% 30%) 72%)">
      <span class="card-art-icon">${iconSvg(card.icon, size === 'hand' ? 52 : 64)}</span>
      <span class="card-art-shine"></span>
    </div>
    <div class="card-type">${card.type}${card.exhaust ? ' · Exhaust' : ''}${card.retain ? ' · Retain' : ''}</div>
    <div class="card-text">${esc(card.text)}</div>
    ${key}
  </div>`;
}

function relicChips() {
  if (!G.relics.length) return '<span class="topbar-empty">no relics yet</span>';
  return G.relics.map((id) => {
    const r = relicById(id);
    return `<span class="relic-chip" title="${esc(r.name)} — ${esc(r.text)}" style="color:hsl(${r.hue} 85% 72%)">${iconSvg(r.icon, 20)}</span>`;
  }).join('');
}

function topBar() {
  const depth = G.row < 0 ? 'The Shallows' : G.row >= 8 ? 'The Bell' : `Depth ${G.row + 1} of 9`;
  return `<header class="topbar">
    <div class="topbar-brand">${iconSvg('bell', 22)} BELLDEEP</div>
    <div class="topbar-stat hp-stat">${iconSvg('heart', 20)} <b>${Math.max(0, G.hp)}</b><span class="dim">/${G.maxHp}</span>
      <span class="hp-mini"><span style="width:${Math.max(0, (G.hp / G.maxHp) * 100)}%"></span></span></div>
    <div class="topbar-stat gold-stat">${iconSvg('coin', 20)} <b>${G.gold}</b></div>
    <div class="topbar-stat">${iconSvg('wave', 20)} ${depth}</div>
    <div class="topbar-relics">${relicChips()}</div>
    <button class="topbar-btn" data-action="deck">${iconSvg('deck', 20)} Deck ${G.deck.length}</button>
    <button class="topbar-btn" data-action="mute" aria-label="Toggle sound">${isMuted() ? '♪̸' : '♪'}</button>
  </header>`;
}

function backdrop(extraClass = '') {
  const bubbles = Array.from({ length: 26 }, (_, i) => {
    const x = (i * 173) % 1280;
    const y = (i * 271) % 720;
    const s = 3 + ((i * 37) % 9);
    return `<span class="bubble" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;animation-delay:${(i % 7) * 1.3}s"></span>`;
  }).join('');
  return `<div class="backdrop ${extraClass}"><div class="godrays"></div>${bubbles}
    <svg class="seabed" viewBox="0 0 1280 190" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 190 L0 120 C140 84 240 128 380 104 C520 80 620 126 760 102 C900 78 1010 122 1140 98 C1200 88 1240 96 1280 88 L1280 190 Z" fill="#06222e"/>
      <path d="M60 190 C56 150 70 128 58 104 M84 190 C88 158 78 140 90 120 M1150 190 C1144 148 1160 126 1148 100 M1180 190 C1186 156 1174 138 1188 116" stroke="#0d4a3a" stroke-width="9" fill="none" stroke-linecap="round"/>
      <circle cx="180" cy="150" r="16" fill="#7a2e4d"/><circle cx="210" cy="162" r="11" fill="#a13d63"/>
      <circle cx="1060" cy="146" r="14" fill="#7a2e4d"/><circle cx="1090" cy="160" r="9" fill="#a13d63"/>
    </svg></div>`;
}

// ---- title ----------------------------------------------------------------------
function titleScreen() {
  return `${backdrop('backdrop-title')}
  <main class="title-screen">
    <div class="title-bell">${bellSvg(150)}</div>
    <h1 class="game-title">BELL<span>DEEP</span></h1>
    <p class="title-tag">The harbour bell drowned a hundred years ago. Dive the flooded
      stair, build a deck from what the tide gives back, and ring it one last time.</p>
    <div class="title-actions">
      <button class="btn btn-hero" data-action="start">Begin the Dive</button>
      <button class="btn btn-ghost" data-action="howto">How to Play</button>
    </div>
    <div class="title-keeper">${keeperSvg()}</div>
    <div class="title-creature title-creature-a">${creatureSvg({ shape: 'jelly', body: '#ff7eb6', belly: '#ffd3e8', accent: '#fff3b0' })}</div>
    <div class="title-creature title-creature-b">${creatureSvg({ shape: 'angler', body: '#33526e', belly: '#8fb8d8', accent: '#ffe066' })}</div>
    ${G.showHowto ? howtoPanel() : ''}
  </main>`;
}

function howtoPanel() {
  return `<div class="howto-panel">
    <h2>How to play</h2>
    <ul>
      <li><b>Choose your road</b> on the map — battles, elites, rest sites, shops and strange events all lead down to the bell.</li>
      <li><b>Play cards</b> with your 3 Energy each turn. Click a card, then click its target. Keys <b>1–9</b> play cards, <b>E</b> ends the turn.</li>
      <li><b>Read the intent</b> above each creature: a red sword is incoming damage, a shield means it guards, a star means it grows stronger. Block what you can, kill what you must.</li>
      <li><b>Brine</b> ticks for damage every turn, <b>Cracked</b> foes take half again as much, <b>Dimmed</b> foes hit softer. Combine them.</li>
      <li>Win fights to draft new cards, rest to heal or upgrade, and spend gold before the final toll.</li>
    </ul>
    <button class="btn btn-hero" data-action="start">Begin the Dive</button>
  </div>`;
}

// ---- map --------------------------------------------------------------------------
const NODE_STYLE = {
  battle: { icon: 'sword', label: 'Battle', cls: 'node-battle' },
  elite: { icon: 'skull', label: 'Elite', cls: 'node-elite' },
  rest: { icon: 'rest', label: 'Rest', cls: 'node-rest' },
  shop: { icon: 'shop', label: 'Shop', cls: 'node-shop' },
  event: { icon: 'event', label: 'Event', cls: 'node-event' },
  boss: { icon: 'bell', label: 'The Bell', cls: 'node-boss' },
};

function mapScreen() {
  const reachable = new Set(reachableNodes());
  const W = 880;
  const H = 646;
  const pos = (node) => ({
    x: 90 + node.col * (W - 180),
    // The boss room floats clear above the last rest row so its big node and
    // label never cover the rooms below it.
    y: node.kind === 'boss' ? 66 : H - 50 - node.row * 61,
  });
  let lines = '';
  for (const row of G.map) {
    for (const node of row) {
      const a = pos(node);
      for (const nextId of node.next) {
        const b = pos(nodeById(nextId));
        const travelled = G.visited.includes(node.id) && G.visited.includes(nextId);
        lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-line ${travelled ? 'map-line-done' : ''}"/>`;
      }
    }
  }
  let nodes = '';
  for (const row of G.map) {
    for (const node of row) {
      const p = pos(node);
      const style = NODE_STYLE[node.kind];
      const isHere = G.nodeId === node.id;
      const canGo = reachable.has(node.id);
      const done = G.visited.includes(node.id) && !isHere;
      nodes += `<button class="map-node ${style.cls} ${canGo ? 'node-reachable' : ''} ${isHere ? 'node-here' : ''} ${done ? 'node-done' : ''}"
        style="left:${p.x}px;top:${p.y}px" ${canGo ? `data-node="${node.id}"` : 'disabled'}
        title="${style.label}" aria-label="${style.label} room">
        ${iconSvg(style.icon, node.kind === 'boss' ? 40 : 27)}
        ${isHere ? '<span class="node-you">YOU</span>' : ''}
        ${node.kind === 'boss' ? '<span class="node-boss-label">THE BELL</span>' : ''}
      </button>`;
    }
  }
  const legend = Object.values(NODE_STYLE).map((s) =>
    `<div class="legend-row"><span class="legend-icon ${s.cls}">${iconSvg(s.icon, 18)}</span>${s.label}</div>`).join('');
  return `${backdrop()}${topBar()}
  <main class="map-screen">
    <section class="map-board">
      <svg class="map-lines" viewBox="0 0 ${W} ${H}">${lines}</svg>
      ${nodes}
    </section>
    <aside class="map-panel">
      <h2>The Drowned Stair</h2>
      <p>${G.row < 0
        ? 'Every road ends at the bell. Pick your first room, keeper — the glowing ones are within reach.'
        : 'The water darkens below. Choose the next room on your road to the bell.'}</p>
      <div class="legend">${legend}</div>
      <div class="map-panel-stats">
        <div>${iconSvg('heart', 18)} ${G.hp}/${G.maxHp} HP</div>
        <div>${iconSvg('coin', 18)} ${G.gold} gold</div>
        <div>${iconSvg('deck', 18)} ${G.deck.length} cards</div>
        <div>${iconSvg('star', 18)} ${G.relics.length} relics</div>
      </div>
      <p class="map-tip">Elites guard relics. Rest sites heal or upgrade a card. The last room before the bell is always a rest.</p>
    </aside>
  </main>`;
}

// ---- combat -----------------------------------------------------------------------
function intentBubble(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  const icon = m.kind === 'attack' ? 'sword' : m.kind === 'defend' ? 'shield' : m.kind === 'swell' ? 'star' : 'hex';
  return `<div class="intent intent-${m.kind}" title="${esc(m.label)}">
    ${iconSvg(icon, 24)}<span class="intent-num">${intentText(enemy)}</span>
    <span class="intent-label">${esc(m.label)}</span></div>`;
}

function statusChips(enemy) {
  const chips = [];
  if (enemy.block > 0) chips.push(`<span class="chip chip-block">${iconSvg('shield', 14)} ${enemy.block}</span>`);
  if (enemy.brine > 0) chips.push(`<span class="chip chip-brine">${iconSvg('drop', 14)} Brine ${enemy.brine}</span>`);
  if (enemy.cracked > 0) chips.push(`<span class="chip chip-cracked">${iconSvg('crack', 14)} Cracked ${enemy.cracked}</span>`);
  if (enemy.dimmed > 0) chips.push(`<span class="chip chip-dimmed">${iconSvg('moon', 14)} Dimmed ${enemy.dimmed}</span>`);
  if (enemy.might > 0) chips.push(`<span class="chip chip-might">${iconSvg('flame', 14)} Might ${enemy.might}</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '<div class="chips"></div>';
}

function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hp-bar ${cls}"><span class="hp-fill" style="width:${pct}%"></span>
    <span class="hp-text">${Math.max(0, hp)} / ${maxHp}</span></div>`;
}

function combatScreen() {
  const c = G.combat;
  const alive = c.enemies.filter((e) => e.hp > 0).length;
  const enemyWidth = c.enemies.some((e) => e.boss) ? 252 : c.enemies.some((e) => e.elite) ? 236 : alive >= 3 ? 206 : 228;
  const targeting = c.selected >= 0;
  const enemies = c.enemies.map((enemy, i) => {
    const dead = enemy.hp <= 0;
    return `<div class="enemy ${dead ? 'enemy-dead' : ''} ${targeting && !dead ? 'enemy-targetable' : ''}"
        data-enemy="${i}" ${targeting && !dead ? `data-target="${i}" role="button"` : ''}>
      ${dead ? '' : intentBubble(enemy)}
      <div class="creature-wrap" style="width:${enemyWidth}px">${creatureSvg(enemy)}</div>
      <div class="enemy-name">${esc(enemy.name)}${enemy.elite ? ' <span class="elite-tag">ELITE</span>' : ''}${enemy.boss ? ' <span class="elite-tag boss-tag">BOSS</span>' : ''}</div>
      ${hpBar(enemy.hp, enemy.maxHp)}
      ${statusChips(enemy)}
    </div>`;
  }).join('');

  const mid = (c.hand.length - 1) / 2;
  const hand = c.hand.map((entry, i) => {
    const card = resolveCard(entry);
    const angle = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * 5;
    return `<div class="hand-slot" style="transform:rotate(${angle}deg) translateY(${lift}px);z-index:${i + 1}">
      ${cardHtml(entry, { index: i, selected: c.selected === i, affordable: card.cost <= c.energy })}</div>`;
  }).join('');

  const potions = G.potions.map((id, i) =>
    `<button class="potion-btn" data-potion="${i}" title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)}">${iconSvg(POTIONS[id].icon, 22)}</button>`).join('');

  const playerChips = [
    c.block > 0 ? `<span class="chip chip-block">${iconSvg('shield', 14)} Block ${c.block}</span>` : '',
    c.might !== 0 ? `<span class="chip chip-might">${iconSvg('flame', 14)} Might ${c.might}</span>` : '',
    ...c.powers.map((p) => `<span class="chip chip-power">${iconSvg('star', 14)} ${p === 'salt' ? 'Salt in the Wound' : p.startsWith('brass') ? 'Brass Heart' : p === 'moon' ? 'Moon Tide' : 'Drowned Choir'}</span>`),
  ].join('');

  return `${backdrop('backdrop-combat')}${topBar()}
  <main class="combat-screen ${targeting ? 'is-targeting' : ''}">
    <div class="combat-log">${esc(c.log)}</div>
    <section class="arena">
      <div class="keeper-side" data-keeper>
        <div class="creature-wrap keeper-wrap">${keeperSvg()}</div>
        <div class="enemy-name">The Lantern Keeper</div>
        ${hpBar(G.hp, G.maxHp, 'hp-bar-player')}
        <div class="chips">${playerChips}</div>
      </div>
      <div class="enemy-side">${enemies}</div>
    </section>
    ${targeting ? '<div class="target-banner">Choose a target — click a creature (or press Esc)</div>' : ''}
    <section class="combat-bottom">
      <div class="pile pile-draw" title="Draw pile">
        <div class="pile-stack">${iconSvg('deck', 30)}</div><span class="pile-count">${c.drawPile.length}</span>
        <span class="pile-label">Draw</span></div>
      <div class="energy-orb" title="Energy">
        <span class="energy-num">${c.energy}</span><span class="energy-max">/ ${c.maxEnergy}</span>
        <span class="energy-label">ENERGY</span></div>
      <div class="hand">${hand || '<div class="hand-empty">No cards in hand</div>'}</div>
      <div class="combat-actions">
        <div class="potion-row">${potions}</div>
        <button class="btn btn-endturn" data-action="end-turn" ${c.busy ? 'disabled' : ''}>End Turn ${iconSvg('wave', 20)}</button>
        <div class="turn-label">Turn ${c.turn}</div>
      </div>
      <div class="pile pile-discard" title="Discard pile">
        <div class="pile-stack pile-stack-dim">${iconSvg('deck', 30)}</div><span class="pile-count">${c.discardPile.length}</span>
        <span class="pile-label">Discard</span></div>
    </section>
  </main>`;
}

// ---- reward / rest / shop / event ---------------------------------------------------
function rewardScreen() {
  const r = G.reward;
  const cards = r.cards.map((id, i) =>
    `<div class="reward-choice" data-reward-card="${i}">${cardHtml({ id, upgraded: false }, { size: 'big' })}
      <div class="reward-rarity rarity-text-${cardById(id).rarity}">${cardById(id).rarity}</div></div>`).join('');
  const extras = [
    `<div class="reward-extra">${iconSvg('coin', 22)} +${r.gold} gold</div>`,
    r.relic ? `<div class="reward-extra reward-relic">${iconSvg(r.relic.icon, 22)} Relic: <b>${esc(r.relic.name)}</b> — ${esc(r.relic.text)}</div>` : '',
    r.potion ? `<div class="reward-extra">${iconSvg(POTIONS[r.potion].icon, 22)} Potion: <b>${esc(POTIONS[r.potion].name)}</b></div>` : '',
  ].join('');
  return `${backdrop()}${topBar()}
  <main class="panel-screen">
    <div class="panel reward-panel">
      <h2>${iconSvg('star', 28)} Victory — the tide gives back</h2>
      <div class="reward-extras">${extras}</div>
      <p class="panel-sub">Choose a card to add to your deck (${G.deck.length} cards), or skip.</p>
      <div class="reward-cards">${cards}</div>
      <button class="btn btn-ghost" data-action="skip-reward">Skip — take only the spoils</button>
    </div>
  </main>`;
}

function restScreen() {
  const healAmount = Math.floor(G.maxHp * 0.3);
  if (G.restMode === 'upgrade') {
    const cards = G.deck.map((entry, i) => entry.upgraded ? '' :
      `<div class="deck-cell" data-upgrade="${i}">${cardHtml(entry, { size: 'small' })}</div>`).join('');
    return `${backdrop()}${topBar()}<main class="panel-screen"><div class="panel panel-wide">
      <h2>${iconSvg('up', 26)} Hone a card by lantern-light</h2>
      <p class="panel-sub">Pick one card to upgrade for the rest of the run.</p>
      <div class="deck-grid">${cards || '<p>Every card is already honed.</p>'}</div>
      <button class="btn btn-ghost" data-action="rest-back">Back</button></div></main>`;
  }
  return `${backdrop()}${topBar()}
  <main class="panel-screen">
    <div class="panel">
      <h2>${iconSvg('rest', 28)} A Dry Alcove</h2>
      <p class="panel-sub">Barnacles, a flat rock, and — miracle — air that does not taste of salt.
        The lantern burns steady here. (${G.hp}/${G.maxHp} HP)</p>
      <div class="choice-row">
        <button class="choice-card" data-action="rest-heal">
          <span class="choice-icon">${iconSvg('heart', 44)}</span>
          <b>Rest</b><span>Heal ${healAmount} HP</span></button>
        <button class="choice-card" data-action="rest-upgrade">
          <span class="choice-icon">${iconSvg('up', 44)}</span>
          <b>Hone</b><span>Upgrade a card</span></button>
      </div>
    </div>
  </main>`;
}

function shopScreen() {
  const s = G.shop;
  const cards = s.cards.map((item, i) => item.sold
    ? '<div class="shop-slot shop-sold">Sold</div>'
    : `<div class="shop-slot" data-shop-card="${i}">${cardHtml({ id: item.id, upgraded: false }, { size: 'big' })}
        <div class="price ${G.gold >= item.price ? '' : 'price-short'}">${iconSvg('coin', 18)} ${item.price}</div></div>`).join('');
  const relic = s.relic && !s.relicSold
    ? `<button class="shop-service" data-action="shop-relic" ${G.gold >= s.relicPrice ? '' : 'disabled'}>
        <span style="color:hsl(${s.relic.hue} 85% 72%)">${iconSvg(s.relic.icon, 34)}</span>
        <b>${esc(s.relic.name)}</b><span>${esc(s.relic.text)}</span>
        <span class="price">${iconSvg('coin', 16)} ${s.relicPrice}</span></button>`
    : '<div class="shop-service shop-sold">Relic sold</div>';
  const remove = G.shopMode === 'remove'
    ? `<div class="deck-grid shop-remove-grid">${G.deck.map((entry, i) =>
        `<div class="deck-cell" data-remove="${i}">${cardHtml(entry, { size: 'small' })}</div>`).join('')}</div>`
    : `<button class="shop-service" data-action="shop-remove" ${G.gold >= s.removePrice ? '' : 'disabled'}>
        <span>${iconSvg('crack', 34)}</span><b>Card Removal</b>
        <span>The merchant feeds one card to her pet eel.</span>
        <span class="price">${iconSvg('coin', 16)} ${s.removePrice}</span></button>`;
  return `${backdrop()}${topBar()}
  <main class="panel-screen">
    <div class="panel panel-wide">
      <h2>${iconSvg('shop', 28)} The Drowned Merchant <span class="panel-gold">${iconSvg('coin', 20)} ${G.gold}</span></h2>
      <p class="panel-sub">“Everything washed up, everything priced to move, keeper.”</p>
      <div class="shop-cards">${cards}</div>
      <div class="shop-services">${relic}${remove}</div>
      <button class="btn btn-hero" data-action="leave-room">Back to the Stair</button>
    </div>
  </main>`;
}

function eventScreen() {
  const ev = G.event;
  const choices = ev.choices.map((choice, i) =>
    `<button class="event-choice" data-event-choice="${i}"><b>${esc(choice.label)}</b><span>${esc(choice.detail)}</span></button>`).join('');
  return `${backdrop()}${topBar()}
  <main class="panel-screen">
    <div class="panel event-panel">
      <div class="event-icon">${iconSvg(ev.icon, 54)}</div>
      <h2>${esc(ev.title)}</h2>
      <p class="event-body">${esc(ev.body)}</p>
      ${G.message ? `<p class="event-result">${esc(G.message)}</p>
        <button class="btn btn-hero" data-action="leave-room">Back to the Stair</button>`
        : `<div class="event-choices">${choices}</div>`}
    </div>
  </main>`;
}

function deckScreen() {
  const sorted = [...G.deck].sort((a, b) => cardById(a.id).name.localeCompare(cardById(b.id).name));
  const cards = sorted.map((entry) =>
    `<div class="deck-cell">${cardHtml(entry, { size: 'small' })}</div>`).join('');
  return `${backdrop()}${topBar()}
  <main class="panel-screen"><div class="panel panel-wide">
    <h2>${iconSvg('deck', 26)} Your Deck — ${G.deck.length} cards</h2>
    <div class="deck-grid">${cards}</div>
    <button class="btn btn-hero" data-action="close-deck">Back</button>
  </div></main>`;
}

function endScreen(won) {
  return `${backdrop(won ? 'backdrop-win' : 'backdrop-lose')}
  <main class="title-screen end-screen">
    ${won ? `<div class="title-bell">${bellSvg(170)}</div>` : `<div class="end-creature">${creatureSvg({ shape: 'wraith', body: '#9be7ff', belly: '#eafcff', accent: '#1d6f8e' })}</div>`}
    <h1 class="game-title ${won ? '' : 'game-title-lose'}">${won ? 'THE BELL <span>RINGS</span>' : 'THE TIDE <span>TAKES YOU</span>'}</h1>
    <p class="title-tag">${won
      ? 'One clear note rolls over the drowned harbour, and for a moment every lost light answers. The keeper climbs toward dawn.'
      : 'The lantern gutters, dims, and joins the hundred other lights swaying in the deep. The bell waits for the next keeper.'}</p>
    <div class="end-stats">
      <span>${iconSvg('sword', 20)} ${G.fightsWon} fights won</span>
      <span>${iconSvg('deck', 20)} ${G.deck.length} cards drafted</span>
      <span>${iconSvg('star', 20)} ${G.relics.length} relics found</span>
      <span>${iconSvg('coin', 20)} ${G.gold} gold</span>
    </div>
    <button class="btn btn-hero" data-action="start">Dive Again</button>
  </main>`;
}

export function renderGame(root) {
  const screens = {
    title: titleScreen,
    map: mapScreen,
    combat: combatScreen,
    reward: rewardScreen,
    rest: restScreen,
    shop: shopScreen,
    event: eventScreen,
    deck: deckScreen,
    win: () => endScreen(true),
    lose: () => endScreen(false),
  };
  root.innerHTML = (screens[G.screen] || titleScreen)();
}
