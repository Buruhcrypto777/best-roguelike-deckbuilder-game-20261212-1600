// art.js — every picture in Belldeep is drawn here as inline SVG: the keeper, the
// drowned creatures, and the little icons on cards, intents and map rooms. No image
// files, no fonts — shapes and colour, so the game loads offline and stays crisp.

let uid = 0;

// ---- small icons (24×24 stroke drawings) -------------------------------------
const ICON_PATHS = {
  sword: '<path d="M5 19 L16 8"/><path d="M14 4 l6 6 -3 1 -4 -4 z"/><path d="M4 16 l4 4"/>',
  shield: '<path d="M12 3 l7 3 v6 c0 4 -3 7 -7 9 c-4 -2 -7 -5 -7 -9 V6 z"/>',
  heart: '<path d="M12 20 C6 15 3 11.5 3 8.5 C3 5.5 5.5 3.5 8 3.5 C10 3.5 11.5 4.5 12 6 C12.5 4.5 14 3.5 16 3.5 C18.5 3.5 21 5.5 21 8.5 C21 11.5 18 15 12 20 Z"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 7 v10 M9 9.5 c0 -1 6 -1 6 1 c0 2.5 -6 1.5 -6 4 c0 2 6 2 6 0"/>',
  drop: '<path d="M12 3 C12 3 6 10 6 14 a6 6 0 0 0 12 0 C18 10 12 3 12 3 Z"/>',
  flame: '<path d="M12 3 C13 7 17 9 17 14 a5 5 0 0 1 -10 0 C7 10 10 8 10 5 C11 7 12 7.5 12 9 C13 7 12.5 5 12 3 Z"/>',
  bell: '<path d="M12 4 a6 6 0 0 1 6 6 c0 4 1.5 5.5 1.5 5.5 h-15 C4.5 15.5 6 14 6 10 a6 6 0 0 1 6 -6 Z"/><circle cx="12" cy="19" r="1.8"/>',
  lantern: '<path d="M9 3 h6 M12 3 v3"/><path d="M8 8 h8 l1.5 9 a2 2 0 0 1 -2 2.5 h-7 A2 2 0 0 1 6.5 17 Z"/><circle cx="12" cy="13" r="2.6"/>',
  wave: '<path d="M2 10 c3 -4 6 -4 10 0 c4 4 7 4 10 0"/><path d="M2 16 c3 -4 6 -4 10 0 c4 4 7 4 10 0"/>',
  anchor: '<circle cx="12" cy="5" r="2.4"/><path d="M12 7.5 V20 M5 13 a7 7 0 0 0 14 0 M5 13 l-1.5 -3 M5 13 l3.5 -.5 M19 13 l1.5 -3 M19 13 l-3.5 -.5 M8 10.5 h8"/>',
  harpoon: '<path d="M4 20 L17 7"/><path d="M13 3 l8 8 -5 -1 -2 -2 z"/><path d="M4 20 c3 0 5 -1 6 -3"/>',
  hook: '<path d="M15 3 v9 a5 5 0 1 1 -9 3"/><path d="M15 3 l-3 3 M15 3 l3 3"/>',
  crack: '<path d="M13 2 L8 10 l5 2 -6 10"/><path d="M8 10 l-4 -1 M13 12 l4 2"/>',
  shell: '<path d="M12 21 C5 17 3 11 6 6 C8.5 2.5 15.5 2.5 18 6 C21 11 19 17 12 21 Z"/><path d="M12 21 V5 M12 21 L6.5 7 M12 21 L17.5 7"/>',
  coral: '<path d="M12 21 V11 M12 14 C9 13 7 10 7.5 6 M12 12 C15 11 17 8 16.5 4 M7.5 9 C5.5 9 4 7.5 4 5 M16.5 8 C18.5 8 20 6.5 20 4"/>',
  bubble: '<circle cx="9" cy="14" r="5"/><circle cx="17" cy="8" r="3.4"/><circle cx="7.5" cy="12.5" r="1.2"/>',
  moon: '<path d="M19 14.5 A8 8 0 1 1 9.5 5 A6.5 6.5 0 0 0 19 14.5 Z"/>',
  flask: '<path d="M10 3 h4 M11 3 v5 l-4.5 9 A2.5 2.5 0 0 0 8.7 21 h6.6 a2.5 2.5 0 0 0 2.2 -4 L13 8 V3"/><path d="M8.5 15 h7"/>',
  wind: '<path d="M3 8 h10 a3 3 0 1 0 -3 -3 M2 13 h14 a3 3 0 1 1 -3 3 M4 18 h6"/>',
  kelp: '<path d="M8 21 C6 15 10 12 8 6 C7 3 9 2 9 2 M15 21 C13 16 17 13 15 7 C14 4 16 3 16 3"/>',
  ink: '<path d="M12 4 C8 8 6 12 6 15 a6 6 0 0 0 12 0 C18 12 16 8 12 4 Z"/><circle cx="9.5" cy="14" r="1"/><circle cx="14" cy="16.5" r="1.3"/>',
  note: '<path d="M9 18 V5 l10 -2 v12"/><circle cx="6.5" cy="18" r="2.8"/><circle cx="16.5" cy="15" r="2.8"/>',
  eel: '<path d="M3 15 C7 7 12 19 16 10 C18 6 21 6 21 6"/><circle cx="19.5" cy="7.5" r="0.6" fill="currentColor"/>',
  lash: '<path d="M4 4 C10 6 8 12 14 13 C19 14 20 18 20 20"/><path d="M4 4 l3 1 M4 4 l1 3"/>',
  jaw: '<path d="M3 8 C8 5 16 5 21 8 L18 13 L15 9 L12 14 L9 9 L6 13 Z"/><path d="M5 18 C9 20 15 20 19 18"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 L13.5 13.5 L8.5 15.5 L10.5 10.5 Z"/>',
  knot: '<path d="M7 7 a4 4 0 1 1 4 4 a4 4 0 1 0 6 3"/><path d="M5 19 C8 15 16 15 19 19"/>',
  skull: '<path d="M12 3 a8 8 0 0 1 8 8 c0 3 -1.5 4.5 -3 5.5 V20 H7 v-3.5 C5.5 15.5 4 14 4 11 a8 8 0 0 1 8 -8 Z"/><circle cx="8.5" cy="12" r="1.6" fill="currentColor"/><circle cx="15.5" cy="12" r="1.6" fill="currentColor"/>',
  star: '<path d="M12 3 l2.7 5.6 6.1 .8 -4.5 4.2 1.1 6 -5.4 -3 -5.4 3 1.1 -6 L3.2 9.4 l6.1 -.8 Z"/>',
  eye: '<path d="M2.5 12 C6 5.5 18 5.5 21.5 12 C18 18.5 6 18.5 2.5 12 Z"/><circle cx="12" cy="12" r="3.2"/>',
  potion: '<path d="M10 3 h4 M11 3 v4 c-3 1.5 -5 4 -5 7 a6 6 0 0 0 12 0 c0 -3 -2 -5.5 -5 -7 V3"/><path d="M7.5 15 h9"/>',
  deck: '<rect x="5" y="4" width="12" height="16" rx="2"/><path d="M17 7 l2.5 1 -3.5 12"/>',
  rest: '<path d="M4 18 C8 12 16 12 20 18"/><path d="M12 12 V6 M8.5 8.5 L12 5 l3.5 3.5"/>',
  shop: '<path d="M4 9 l1.5 -4 h13 L20 9 a3 3 0 0 1 -5.3 2 A3 3 0 0 1 9.3 11 A3 3 0 0 1 4 9 Z"/><path d="M5.5 13 v7 h13 v-7 M9.5 20 v-4 h5 v4"/>',
  event: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5 a2.6 2.6 0 1 1 3.4 2.4 c-.8 .3 -.9 1 -.9 1.9"/><circle cx="12" cy="17.4" r="0.8" fill="currentColor"/>',
  up: '<path d="M12 20 V5 M5.5 11 L12 4.5 L18.5 11"/>',
  hex: '<path d="M12 3 l2 5 5 -2 -3.5 4.5 L19 15 l-5 -1 -2 5 -2 -5 -5 1 3.5 -4.5 L5 6 l5 2 Z"/>',
};

export function iconSvg(name, size = 22) {
  const paths = ICON_PATHS[name] || ICON_PATHS.star;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

// ---- the keeper ---------------------------------------------------------------
export function keeperSvg() {
  return `<svg viewBox="0 0 200 230" class="creature-svg" aria-hidden="true">
    <defs><linearGradient id="kcoat" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2e7d8c"/><stop offset="1" stop-color="#123f52"/></linearGradient>
    <radialGradient id="klamp" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#fff6c9"/><stop offset="0.55" stop-color="#ffd166"/><stop offset="1" stop-color="#ff9f1c" stop-opacity="0.15"/></radialGradient></defs>
    <ellipse cx="100" cy="218" rx="52" ry="9" fill="#000" opacity="0.35"/>
    <path d="M62 214 C60 160 66 118 78 96 L122 96 C134 118 140 160 138 214 C118 206 82 206 62 214 Z" fill="url(#kcoat)"/>
    <path d="M78 96 L100 150 L122 96 L112 90 L100 118 L88 90 Z" fill="#f4d35e"/>
    <path d="M64 150 C50 140 42 124 44 106 L58 102 C58 118 62 130 70 138 Z" fill="#1d5a6b"/>
    <path d="M136 150 C152 142 160 128 158 110 L144 106 C144 122 140 134 130 142 Z" fill="#1d5a6b"/>
    <circle cx="100" cy="66" r="30" fill="#f2c49b"/>
    <path d="M68 62 C68 36 84 26 100 26 C116 26 132 36 132 62 C120 50 80 50 68 62 Z" fill="#173f5f"/>
    <path d="M64 62 C82 52 118 52 136 62 L132 70 C114 61 86 61 68 70 Z" fill="#ffd166"/>
    <circle cx="89" cy="68" r="3.4" fill="#17303f"/><circle cx="111" cy="68" r="3.4" fill="#17303f"/>
    <path d="M90 82 C96 87 104 87 110 82" stroke="#9c5b33" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M84 88 C90 104 110 104 116 88 L110 112 C103 117 97 117 90 112 Z" fill="#e8e3d8"/>
    <circle cx="158" cy="96" r="34" fill="url(#klamp)" opacity="0.85"/>
    <path d="M150 78 h16 M158 78 v6" stroke="#8a6d1f" stroke-width="4" stroke-linecap="round"/>
    <path d="M147 86 h22 l3 26 a4 4 0 0 1 -4 4 h-20 a4 4 0 0 1 -4 -4 Z" fill="#3a2f14" opacity="0.9"/>
    <rect x="150" y="90" width="16" height="20" rx="3" fill="#ffe9a3"/>
    <circle cx="158" cy="100" r="5.5" fill="#fff8dc"/>
  </svg>`;
}

// ---- creatures ------------------------------------------------------------------
function eyes(x1, x2, y, r, pupil = '#10222e') {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#fff"/>
    <circle cx="${x1 + r * 0.25}" cy="${y + r * 0.15}" r="${r * 0.52}" fill="${pupil}"/>
    <circle cx="${x2 + r * 0.25}" cy="${y + r * 0.15}" r="${r * 0.52}" fill="${pupil}"/>
    <circle cx="${x1 + r * 0.45}" cy="${y - r * 0.2}" r="${r * 0.18}" fill="#fff"/>
    <circle cx="${x2 + r * 0.45}" cy="${y - r * 0.2}" r="${r * 0.18}" fill="#fff"/>`;
}

function teeth(cx, y, w, n, down = true) {
  let out = '';
  const step = w / n;
  for (let i = 0; i < n; i++) {
    const x = cx - w / 2 + i * step;
    out += down
      ? `<path d="M${x} ${y} L${x + step / 2} ${y + 13} L${x + step} ${y} Z" fill="#fff8e7"/>`
      : `<path d="M${x} ${y} L${x + step / 2} ${y - 11} L${x + step} ${y} Z" fill="#fff8e7"/>`;
  }
  return out;
}

const SHAPES = {
  shell: (e) => `
    <path d="M100 178 C44 158 26 104 44 64 C58 34 82 22 100 22 C118 22 142 34 156 64 C174 104 156 158 100 178 Z" fill="${e.body}"/>
    <path d="M100 178 C70 160 58 110 68 66 C76 42 88 30 100 30 C112 30 124 42 132 66 C142 110 130 160 100 178 Z" fill="${e.belly}" opacity="0.85"/>
    <path d="M100 178 L100 30 M100 178 L62 52 M100 178 L138 52" stroke="${e.body}" stroke-width="5" opacity="0.55" fill="none"/>
    <ellipse cx="100" cy="128" rx="30" ry="22" fill="#241a3d"/>
    ${teeth(100, 116, 44, 5)}${teeth(100, 140, 40, 4, false)}
    ${eyes(78, 122, 78, 11)}
    <circle cx="100" cy="34" r="8" fill="${e.accent}"/><circle cx="97" cy="31" r="2.6" fill="#fff"/>`,
  jelly: (e) => `
    ${[52, 76, 100, 124, 148].map((x, i) => `<path d="M${x} 108 C${x - 12} 138 ${x + 12} 156 ${x - 4} ${186 - (i % 2) * 14}" stroke="${e.body}" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.8"/>`).join('')}
    <path d="M34 112 C34 58 64 30 100 30 C136 30 166 58 166 112 C148 100 134 116 118 104 C104 94 96 94 82 104 C66 116 52 100 34 112 Z" fill="${e.body}"/>
    <path d="M52 100 C54 64 74 44 100 44 C126 44 146 64 148 100 C132 90 120 102 108 94 C98 88 92 88 82 94 C70 102 62 92 52 100 Z" fill="${e.belly}" opacity="0.8"/>
    <circle cx="100" cy="66" r="17" fill="${e.accent}"/><circle cx="100" cy="66" r="9" fill="#fff8dc"/>
    ${eyes(76, 124, 92, 9)}
    <path d="M88 108 C95 113 105 113 112 108" stroke="#8e2a55" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  crab: (e) => `
    <path d="M48 140 L16 168 M56 156 L30 188 M152 140 L184 168 M144 156 L170 188" stroke="${e.body}" stroke-width="11" stroke-linecap="round"/>
    <circle cx="34" cy="76" r="30" fill="${e.body}"/><circle cx="166" cy="76" r="30" fill="${e.body}"/>
    <path d="M34 50 L52 30 L58 56 Z M166 50 L148 30 L142 56 Z" fill="${e.accent}"/>
    <ellipse cx="100" cy="126" rx="66" ry="48" fill="${e.body}"/>
    <ellipse cx="100" cy="140" rx="44" ry="30" fill="${e.belly}"/>
    <path d="M52 104 C76 88 124 88 148 104" stroke="${e.accent}" stroke-width="6" fill="none" opacity="0.8"/>
    <path d="M84 84 V62 M116 84 V62" stroke="${e.body}" stroke-width="7" stroke-linecap="round"/>
    ${eyes(84, 116, 56, 10)}
    <path d="M76 146 C88 136 112 136 124 146" stroke="#7c2d12" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${teeth(100, 140, 36, 4)}`,
  eel: (e) => `
    <path d="M28 168 C60 120 44 84 84 66 C118 50 128 84 156 62 C172 50 182 34 178 20 L196 40 C188 66 168 84 148 92 C122 102 118 74 92 86 C62 100 74 138 48 178 Z" fill="${e.body}"/>
    <path d="M40 160 C64 122 54 92 88 76" stroke="${e.belly}" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.75"/>
    <path d="M150 88 C136 116 140 146 162 168 L138 166 C124 140 126 110 138 92 Z" fill="${e.accent}" opacity="0.65"/>
    <circle cx="172" cy="48" r="10" fill="#fff"/><circle cx="175" cy="50" r="5.2" fill="#10222e"/>
    <path d="M158 66 C168 74 182 72 190 62" stroke="#0b3d47" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${teeth(176, 66, 26, 3)}`,
  angler: (e) => `
    <path d="M100 66 C96 40 116 26 138 30" stroke="${e.body}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="146" cy="34" r="17" fill="${e.accent}" opacity="0.35"/><circle cx="146" cy="34" r="9" fill="${e.accent}"/><circle cx="146" cy="34" r="4" fill="#fffbe8"/>
    <path d="M30 120 C30 76 62 54 100 54 C142 54 172 82 170 122 C168 158 138 182 100 182 C62 182 30 158 30 120 Z" fill="${e.body}"/>
    <ellipse cx="100" cy="146" rx="46" ry="30" fill="${e.belly}" opacity="0.85"/>
    <path d="M40 128 C66 112 134 112 160 128 C150 152 128 164 100 164 C72 164 50 152 40 128 Z" fill="#0d2233"/>
    ${teeth(100, 122, 92, 7)}${teeth(100, 156, 80, 6, false)}
    ${eyes(72, 128, 88, 10)}
    <path d="M34 108 L8 92 L18 128 Z M166 108 L192 92 L182 128 Z" fill="${e.body}"/>`,
  squid: (e) => `
    ${[48, 72, 100, 128, 152].map((x, i) => `<path d="M${x} 128 C${x - 16} 156 ${x + 14} 168 ${x - 6} ${192 - (i % 2) * 12}" stroke="${e.body}" stroke-width="12" fill="none" stroke-linecap="round"/>`).join('')}
    <path d="M100 14 C132 40 148 78 144 124 C128 136 72 136 56 124 C52 78 68 40 100 14 Z" fill="${e.body}"/>
    <path d="M100 30 C122 52 132 82 130 116 C116 124 84 124 70 116 C68 82 78 52 100 30 Z" fill="${e.belly}" opacity="0.75"/>
    <path d="M58 62 L30 40 L44 84 Z M142 62 L170 40 L156 84 Z" fill="${e.accent}"/>
    ${eyes(80, 120, 96, 12)}
    <ellipse cx="100" cy="122" rx="12" ry="8" fill="#241a3d"/>`,
  brute: (e) => `
    <path d="M52 92 L22 58 L34 108 Z M148 92 L178 58 L166 108 Z M70 52 L58 18 L88 42 Z M130 52 L142 18 L112 42 Z" fill="${e.accent}"/>
    <path d="M44 182 C38 120 52 66 100 60 C148 66 162 120 156 182 C124 170 76 170 44 182 Z" fill="${e.body}"/>
    <ellipse cx="100" cy="146" rx="38" ry="32" fill="${e.belly}"/>
    <circle cx="64" cy="104" r="9" fill="${e.accent}"/><circle cx="138" cy="98" r="7" fill="${e.accent}"/><circle cx="122" cy="76" r="6" fill="${e.accent}"/>
    <path d="M30 150 C14 140 10 118 20 104 L40 112 C34 126 36 138 44 146 Z M170 150 C186 140 190 118 180 104 L160 112 C166 126 164 138 156 146 Z" fill="${e.body}"/>
    ${eyes(80, 120, 96, 10)}
    <path d="M74 128 C88 118 112 118 126 128" stroke="#6e1423" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${teeth(100, 124, 44, 5)}`,
  wraith: (e) => `
    <path d="M100 16 C140 16 162 52 160 104 L168 188 L140 162 L118 192 L100 164 L82 192 L60 162 L32 188 L40 104 C38 52 60 16 100 16 Z" fill="${e.body}" opacity="0.92"/>
    <path d="M100 34 C128 34 144 60 143 100 L146 150 L124 132 L106 156 L92 132 L74 152 L56 134 L58 98 C57 60 72 34 100 34 Z" fill="${e.belly}" opacity="0.8"/>
    <ellipse cx="80" cy="84" rx="10" ry="15" fill="#0c3548"/><ellipse cx="120" cy="84" rx="10" ry="15" fill="#0c3548"/>
    <circle cx="80" cy="80" r="3" fill="#bffcff"/><circle cx="120" cy="80" r="3" fill="#bffcff"/>
    <ellipse cx="100" cy="122" rx="13" ry="19" fill="#0c3548"/>
    <path d="M44 118 C26 112 16 96 20 80 L38 86 C36 98 40 108 48 114 Z M156 118 C174 112 184 96 180 80 L162 86 C164 98 160 108 152 114 Z" fill="${e.body}"/>`,
  knight: (e) => `
    <path d="M100 8 L112 40 L88 40 Z" fill="${e.accent}"/>
    <path d="M56 66 C56 38 76 24 100 24 C124 24 144 38 144 66 L144 96 L56 96 Z" fill="${e.body}"/>
    <path d="M66 70 h68 M100 40 v56" stroke="#2f4633" stroke-width="7"/>
    ${eyes(82, 118, 58, 8)}
    <path d="M48 190 C46 140 58 104 76 94 L124 94 C142 104 154 140 152 190 C120 180 80 180 48 190 Z" fill="${e.body}"/>
    <ellipse cx="100" cy="142" rx="34" ry="36" fill="${e.belly}"/>
    <circle cx="70" cy="118" r="10" fill="${e.accent}"/><circle cx="132" cy="128" r="8" fill="${e.accent}"/><circle cx="118" cy="106" r="6" fill="${e.accent}"/>
    <path d="M158 60 V178 M158 60 L146 40 M158 60 L170 40 M158 60 V34" stroke="#c9a227" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M30 108 C16 118 14 142 24 156 L44 146 C38 134 38 120 44 112 Z" fill="${e.body}"/>`,
  fish: (e) => `
    <path d="M142 100 L186 62 C180 92 180 108 186 138 Z" fill="${e.accent}"/>
    <path d="M18 100 C48 58 104 44 146 66 C164 76 164 124 146 134 C104 156 48 142 18 100 Z" fill="${e.body}"/>
    <path d="M40 118 C70 138 116 140 144 126 C120 148 66 146 40 118 Z" fill="${e.belly}"/>
    <path d="M84 56 C96 38 118 34 132 44 C120 54 100 58 84 56 Z" fill="${e.accent}"/>
    <path d="M78 78 C70 94 70 108 78 124" stroke="${e.accent}" stroke-width="6" fill="none"/>
    <circle cx="52" cy="90" r="11" fill="#fff"/><circle cx="55" cy="92" r="5.6" fill="#10222e"/>
    <path d="M22 108 C32 116 44 116 52 110" stroke="#7c3f16" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <circle cx="104" cy="88" r="6" fill="${e.belly}" opacity="0.8"/><circle cx="122" cy="104" r="4.5" fill="${e.belly}" opacity="0.8"/>`,
  captain: (e) => `
    <path d="M52 190 C48 132 60 96 80 84 L120 84 C140 96 152 132 148 190 C118 180 82 180 52 190 Z" fill="${e.body}"/>
    <path d="M80 84 L100 138 L120 84 L110 78 L100 104 L90 78 Z" fill="${e.accent}"/>
    <circle cx="100" cy="128" r="6" fill="${e.accent}"/><circle cx="100" cy="148" r="6" fill="${e.accent}"/>
    <circle cx="100" cy="52" r="27" fill="#cfe3d8"/>
    <path d="M62 44 C70 18 130 18 138 44 L128 52 C112 42 88 42 72 52 Z" fill="#12293c"/>
    <path d="M58 46 C84 34 116 34 142 46 L138 56 C114 46 86 46 62 56 Z" fill="${e.accent}"/>
    <circle cx="89" cy="54" r="4" fill="#bffcff"/><circle cx="111" cy="54" r="4" fill="#bffcff"/>
    <path d="M82 72 C90 88 110 88 118 72 L112 98 C105 103 95 103 88 98 Z" fill="#5e7d6b"/>
    <path d="M146 150 C166 138 178 116 176 92" stroke="#d9e6ee" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M176 92 L186 66" stroke="#d9e6ee" stroke-width="6" stroke-linecap="round"/>
    <path d="M54 150 C36 142 26 124 30 106 L48 102 C48 118 52 130 60 138 Z" fill="${e.body}"/>
    <path d="M74 30 q6 -12 14 -4 M112 26 q8 -10 14 -2" stroke="#9be7ff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  leviathan: (e) => `
    <path d="M18 150 C6 110 26 66 66 48 C110 28 162 44 182 84 C196 112 188 150 164 170 C120 192 44 186 18 150 Z" fill="${e.body}"/>
    <path d="M40 158 C70 178 130 178 158 156 C146 182 60 184 40 158 Z" fill="${e.belly}"/>
    <path d="M52 62 L34 26 L70 44 Z M104 42 L100 6 L128 34 Z M152 56 L166 22 L178 62 Z" fill="${e.accent}"/>
    <path d="M44 118 C78 98 140 98 168 120 C156 148 128 162 100 162 C72 162 52 146 44 118 Z" fill="#081c2c"/>
    ${teeth(106, 112, 104, 8)}${teeth(106, 152, 92, 7, false)}
    <circle cx="76" cy="78" r="13" fill="#fff"/><circle cx="80" cy="80" r="6.6" fill="#7c1d1d"/><circle cx="84" cy="75" r="2.2" fill="#fff"/>
    <circle cx="140" cy="72" r="9" fill="#fff"/><circle cx="143" cy="74" r="4.6" fill="#7c1d1d"/>
    <g transform="translate(158 128)">
      <path d="M0 -16 a13 13 0 0 1 13 13 c0 8 3 11 3 11 h-32 c0 0 3 -3 3 -11 a13 13 0 0 1 13 -13 Z" fill="${e.accent}"/>
      <circle cx="0" cy="13" r="4.5" fill="${e.accent}"/>
    </g>
    <path d="M26 96 C10 88 4 70 10 54 L28 62 C24 74 26 84 32 90 Z" fill="${e.body}"/>`,
};

export function creatureSvg(enemy) {
  const draw = SHAPES[enemy.shape] || SHAPES.fish;
  return `<svg viewBox="0 0 200 200" class="creature-svg" aria-hidden="true">
    <ellipse cx="100" cy="190" rx="56" ry="8" fill="#000" opacity="0.35"/>${draw(enemy)}</svg>`;
}

// A little brass bell used on the title screen and the boss room of the map.
export function bellSvg(size = 120) {
  uid += 1;
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" aria-hidden="true">
    <defs><linearGradient id="bellg${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffe9a3"/><stop offset="0.5" stop-color="#e0a83c"/><stop offset="1" stop-color="#9a6a14"/></linearGradient></defs>
    <circle cx="100" cy="30" r="12" fill="none" stroke="#e0a83c" stroke-width="9"/>
    <path d="M100 44 C136 44 152 76 152 112 C152 136 160 148 166 156 L34 156 C40 148 48 136 48 112 C48 76 64 44 100 44 Z" fill="url(#bellg${uid})"/>
    <path d="M66 70 C58 92 58 118 64 140" stroke="#fff3c4" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.75"/>
    <rect x="30" y="156" width="140" height="13" rx="6" fill="#b9821e"/>
    <circle cx="100" cy="184" r="12" fill="#e0a83c"/>
    <path d="M70 104 q10 -12 20 0 q10 12 20 0 q10 -12 20 0" stroke="#7a5510" stroke-width="6" fill="none" stroke-linecap="round"/>
  </svg>`;
}
