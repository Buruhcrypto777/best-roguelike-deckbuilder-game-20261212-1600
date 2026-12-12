// effects.js — the juice layer: floating damage numbers, bubble bursts, hit flashes
// and the little screen shake that sells a heavy blow. Effects live in an overlay
// above the stage and clean up after themselves; game logic never waits on them.

let layer = null;
let stage = null;

export function initEffects(stageEl, layerEl) {
  stage = stageEl;
  layer = layerEl;
}

function stagePoint(el) {
  const s = stage.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const scale = s.width / 1280;
  return {
    x: (r.left + r.width / 2 - s.left) / scale,
    y: (r.top + r.height / 2 - s.top) / scale,
  };
}

export function floatTextAt(el, text, kind = 'damage') {
  if (!layer || !el) return;
  const p = stagePoint(el);
  floatText(p.x, p.y - 30, text, kind);
}

export function floatText(x, y, text, kind = 'damage') {
  if (!layer) return;
  const node = document.createElement('div');
  node.className = `float-text float-${kind}`;
  node.textContent = text;
  node.style.left = `${x + (Math.random() * 36 - 18)}px`;
  node.style.top = `${y}px`;
  layer.appendChild(node);
  setTimeout(() => node.remove(), 1150);
}

export function burstAt(el, colour = '#ffd166', count = 14) {
  if (!layer || !el) return;
  const p = stagePoint(el);
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('div');
    dot.className = 'burst-dot';
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 46 + Math.random() * 74;
    dot.style.left = `${p.x}px`;
    dot.style.top = `${p.y}px`;
    dot.style.background = colour;
    dot.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    dot.style.setProperty('--dy', `${Math.sin(angle) * dist - 34}px`);
    const size = 5 + Math.random() * 8;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    layer.appendChild(dot);
    setTimeout(() => dot.remove(), 780);
  }
}

export function shakeStage(strength = 1) {
  if (!stage) return;
  stage.classList.remove('shake', 'shake-hard');
  void stage.offsetWidth; // restart the animation
  stage.classList.add(strength > 1 ? 'shake-hard' : 'shake');
  setTimeout(() => stage.classList.remove('shake', 'shake-hard'), 420);
}

export function flashElement(el) {
  if (!el) return;
  el.classList.remove('hit-flash');
  void el.offsetWidth;
  el.classList.add('hit-flash');
  setTimeout(() => el.classList.remove('hit-flash'), 380);
}

export function lungeElement(el, towardRight = true) {
  if (!el) return;
  el.classList.remove('lunge-right', 'lunge-left');
  void el.offsetWidth;
  el.classList.add(towardRight ? 'lunge-right' : 'lunge-left');
  setTimeout(() => el.classList.remove('lunge-right', 'lunge-left'), 460);
}
