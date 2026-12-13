// Canvas renderer: dawn harbour, procedural fish, ledger panels, shop and map.
import { FAMILIES } from './species.js';
import { SPOTS, LURES, GEAR, CONTRACTS, COUNTS } from './world.js';
import { clamp } from './random.js';
export const W = 1280, H = 800, WATER_Y = 468;
const INK = '#10222e', CREAM = '#fff6e0', GOLD = '#ffc53c', TEAL = '#2ee6c8';
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function txt(c, s, x, y, size = 18, color = CREAM, bold = true, align = 'left') {
  c.font = `${bold ? '800' : '600'} ${size}px system-ui, sans-serif`; c.fillStyle = color;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function panel(c, x, y, w, h, fill = 'rgba(8,28,40,0.88)') {
  rr(c, x, y, w, h, 16); c.fillStyle = fill; c.fill(); c.strokeStyle = 'rgba(255,246,224,0.35)'; c.lineWidth = 2; c.stroke();
}
export function drawFish(c, x, y, len, fam, morph, angle = 0, flip = 1, alpha = 1) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(flip, 1); c.globalAlpha = alpha;
  const h = len * 0.34;
  if (morph && morph.name !== 'Dawn') { c.shadowColor = morph.glow; c.shadowBlur = 26; }
  // tail
  c.fillStyle = fam.fin; c.beginPath();
  c.moveTo(-len * 0.42, 0); c.lineTo(-len * 0.68, -h * 0.85); c.lineTo(-len * 0.58, 0); c.lineTo(-len * 0.68, h * 0.85); c.closePath(); c.fill();
  // dorsal + pectoral fins
  c.beginPath(); c.moveTo(-len * 0.1, -h * 0.42); c.quadraticCurveTo(len * 0.08, -h * 1.05, len * 0.26, -h * 0.4); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(len * 0.08, h * 0.25); c.quadraticCurveTo(-len * 0.05, h * 0.95, -len * 0.22, h * 0.55); c.closePath(); c.fill();
  // body
  const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, fam.body); g.addColorStop(0.62, fam.body); g.addColorStop(1, fam.belly);
  c.fillStyle = g; c.beginPath();
  c.moveTo(-len * 0.46, 0);
  c.quadraticCurveTo(-len * 0.1, -h * 0.62, len * 0.3, -h * 0.34);
  c.quadraticCurveTo(len * 0.52, -h * 0.08, len * 0.52, 0);
  c.quadraticCurveTo(len * 0.52, h * 0.14, len * 0.28, h * 0.38);
  c.quadraticCurveTo(-len * 0.12, h * 0.6, -len * 0.46, 0); c.fill();
  c.shadowBlur = 0;
  // pattern, clipped to body
  c.save(); c.clip();
  if (fam.pattern === 'spots') { c.fillStyle = 'rgba(255,255,255,0.38)';
    for (let i = 0; i < 16; i++) { const px = -len * 0.38 + (i % 6) * len * 0.14, py = -h * 0.3 + Math.floor(i / 6) * h * 0.3;
      c.beginPath(); c.arc(px, py, len * 0.02, 0, 7); c.fill(); } }
  if (fam.pattern === 'bands') { c.fillStyle = fam.fin;
    for (let i = 0; i < 5; i++) c.fillRect(-len * 0.34 + i * len * 0.16, -h * 0.6, len * 0.055, h * 1.2); }
  if (fam.pattern === 'scales') { c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = Math.max(1.5, len * 0.008);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { c.beginPath();
      c.arc(-len * 0.36 + i * len * 0.11, -h * 0.3 + r * h * 0.2, len * 0.055, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); } }
  if (morph && morph.name === 'Abyss') { c.fillStyle = '#bffcff';
    for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-len * 0.36 + i * len * 0.09, Math.sin(i * 1.7) * h * 0.22, len * 0.016, 0, 7); c.fill(); } }
  c.restore();
  // gill, eye, mouth
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = Math.max(2, len * 0.012);
  c.beginPath(); c.arc(len * 0.24, 0, h * 0.42, -1.1, 1.1); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(len * 0.38, -h * 0.14, len * 0.032, 0, 7); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(len * 0.39, -h * 0.14, len * 0.017, 0, 7); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.5)'; c.beginPath(); c.arc(len * 0.5, h * 0.08, len * 0.05, 0.4, 2.4); c.stroke();
  c.restore();
}
function scenery(c, st, spot) {
  const t = st.t;
  // sun / moon
  const night = st.hour >= 18 || spot.scenery === 'moon' || spot.scenery === 'stars';
  if (night) { c.fillStyle = '#f7f3d8'; c.beginPath(); c.arc(790, 120, 44, 0, 7); c.fill();
    c.fillStyle = spot.skyTop; c.beginPath(); c.arc(768, 106, 40, 0, 7); c.fill();
    c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const x = (i * 137) % 940, y = (i * 61) % 300;
      c.globalAlpha = 0.35 + ((i * 7) % 10) / 16; c.fillRect(x, y, 3, 3); } c.globalAlpha = 1;
  } else { const sg = c.createRadialGradient(790, 150, 10, 790, 150, 150);
    sg.addColorStop(0, 'rgba(255,240,190,0.95)'); sg.addColorStop(0.25, 'rgba(255,190,90,0.75)'); sg.addColorStop(1, 'rgba(255,150,60,0)');
    c.fillStyle = sg; c.beginPath(); c.arc(790, 150, 150, 0, 7); c.fill();
    c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(790, 150, 42, 0, 7); c.fill(); }
  // clouds + hills
  c.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 6; i++) { const x = ((i * 210 + t * 6) % 1050) - 60, y = 70 + (i % 3) * 46;
    c.beginPath(); c.ellipse(x, y, 74, 20, 0, 0, 7); c.ellipse(x + 44, y + 8, 52, 15, 0, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(16,44,58,0.55)'; c.beginPath(); c.moveTo(0, WATER_Y);
  for (let x = 0; x <= 950; x += 50) c.lineTo(x, WATER_Y - 46 - Math.sin(x * 0.011 + 2) * 38);
  c.lineTo(950, WATER_Y); c.closePath(); c.fill();
  if (spot.scenery === 'pier' || spot.scenery === 'bell') { // lighthouse
    c.fillStyle = '#f4ead2'; c.fillRect(858, 250, 34, 190);
    c.fillStyle = '#d84a35'; c.fillRect(858, 292, 34, 26); c.fillRect(858, 352, 34, 26);
    c.fillStyle = GOLD; c.beginPath(); c.arc(875, 238, 15, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,197,60,0.20)'; c.beginPath(); c.moveTo(875, 238); c.lineTo(560, 330); c.lineTo(600, 400); c.closePath(); c.fill();
  }
  if (spot.scenery === 'wreck') { c.strokeStyle = '#2c2118'; c.lineWidth = 12;
    c.beginPath(); c.moveTo(800, WATER_Y + 30); c.lineTo(848, 250); c.stroke();
    c.fillStyle = 'rgba(240,230,210,0.85)'; c.beginPath(); c.moveTo(848, 258); c.lineTo(790, 380); c.lineTo(856, 372); c.closePath(); c.fill(); }
  if (spot.scenery === 'mangrove' || spot.scenery === 'marsh' || spot.scenery === 'reeds') {
    for (let i = 0; i < 9; i++) { const x = 620 + i * 38, sway = Math.sin(t * 1.3 + i) * 7;
      c.strokeStyle = '#1d5c33'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, WATER_Y + 44);
      c.quadraticCurveTo(x + sway, WATER_Y - 60, x + sway * 2, WATER_Y - 118 - (i % 3) * 22); c.stroke();
      c.fillStyle = '#2f8f4e'; c.beginPath(); c.ellipse(x + sway * 2, WATER_Y - 126 - (i % 3) * 22, 26, 13, 0.5, 0, 7); c.fill(); } }
  // water
  const wg = c.createLinearGradient(0, WATER_Y, 0, 716);
  wg.addColorStop(0, spot.water); wg.addColorStop(1, spot.deep);
  c.fillStyle = wg; c.fillRect(0, WATER_Y, 950, 248);
  c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2.5;
  for (let r = 0; r < 7; r++) for (let i = 0; i < 12; i++) {
    const x = 30 + i * 80 + ((r * 37 + Math.sin(t * 2 + r) * 12) % 40), y = WATER_Y + 22 + r * 32;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 18, y - 5, x + 38, y); c.stroke(); }
  // underwater silhouettes + kelp/coral
  for (let i = 0; i < 5; i++) { const fam = FAMILIES[(i * 5 + st.spotIdx * 3) % 24];
    const x = 330 + ((i * 173 + t * (9 + i * 3)) % 560), y = WATER_Y + 88 + (i % 3) * 52;
    drawFish(c, x, y, 96 + i * 14, fam, null, Math.sin(t * 2 + i) * 0.08, 1, 0.34); }
  if (spot.scenery === 'kelp' || spot.scenery === 'coral' || spot.scenery === 'reef') {
    for (let i = 0; i < 12; i++) { const x = 300 + i * 56, sway = Math.sin(t * 1.8 + i * 1.3) * 12;
      c.strokeStyle = i % 3 ? '#1d9e6e' : '#ef6f9c'; c.lineWidth = 8; c.beginPath();
      c.moveTo(x, 716); c.quadraticCurveTo(x + sway, 640, x - sway, 566 - (i % 4) * 18); c.stroke(); } }
  if (spot.scenery === 'ember') { c.fillStyle = '#3a1c22';
    for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(560 + i * 66, WATER_Y + 8, 44, 20, 0, Math.PI, 7); c.fill(); }
    c.fillStyle = '#ff7a3c'; for (let i = 0; i < 8; i++) c.fillRect(560 + i * 48, WATER_Y + 40 + (i % 3) * 30, 26, 4); }
  // dock + angler
  c.fillStyle = '#6b4630'; c.fillRect(0, 552, 300, 20);
  c.fillStyle = '#54382a'; for (let x = 14; x < 300; x += 42) c.fillRect(x, 572, 16, 120);
  c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 2;
  for (let x = 0; x < 300; x += 38) { c.beginPath(); c.moveTo(x, 552); c.lineTo(x, 572); c.stroke(); }
  const ax = 168, ay = 552, bend = st.phase === 'reel' ? st.tension / 100 : 0.25;
  c.fillStyle = '#17384a'; c.beginPath(); c.ellipse(ax, ay - 62, 30, 62, 0, 0, 7); c.fill(); // coat
  c.fillStyle = '#f2c79b'; c.beginPath(); c.arc(ax + 6, ay - 142, 21, 0, 7); c.fill(); // head
  c.fillStyle = '#c98a2d'; c.beginPath(); c.ellipse(ax + 6, ay - 158, 34, 10, 0, 0, 7); c.fill(); c.fillRect(ax - 12, ay - 178, 36, 22);
  c.strokeStyle = '#17384a'; c.lineWidth = 15; c.lineCap = 'round';
  c.beginPath(); c.moveTo(ax + 12, ay - 96); c.lineTo(ax + 74, ay - 118); c.stroke(); // arm
  c.beginPath(); c.moveTo(ax - 8, ay - 10); c.lineTo(ax - 16, ay + 2); c.moveTo(ax + 14, ay - 10); c.lineTo(ax + 26, ay + 2); c.stroke();
  // rod, bent by tension; tip is the line anchor
  const tipX = ax + 74 + 190 - bend * 66, tipY = ay - 118 - 118 + bend * 78;
  c.strokeStyle = '#2c2118'; c.lineWidth = 6; c.beginPath(); c.moveTo(ax + 40, ay - 104);
  c.quadraticCurveTo(ax + 170, ay - 238 + bend * 40, tipX, tipY); c.stroke();
  st.rodTip = { x: tipX, y: tipY };
  // creel + ledger book on dock
  c.fillStyle = '#a8743c'; rr(c, 52, 512, 62, 42, 7); c.fill();
  c.fillStyle = CREAM; c.fillRect(238, 526, 46, 28); c.strokeStyle = '#c98a2d'; c.strokeRect(238, 526, 46, 28);
  txt(c, '≡', 261, 541, 24, '#7a4d12');
}
function splash(c, x, y, s, t) {
  c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x, y, s * (0.5 + i * 0.34), s * 0.16 * (1 + i * 0.3), 0, 0, 7); c.stroke(); }
  c.fillStyle = '#fff';
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI - Math.PI, d = s * (0.5 + ((i * 37) % 10) / 12);
    c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.75 - Math.abs(Math.sin(t * 6 + i)) * 12, 3.6, 0, 7); c.fill(); }
}
function topBar(c, st, spot) {
  panel(c, 14, 12, 922, 58);
  txt(c, 'TIDELEDGER', 30, 42, 30, GOLD);
  txt(c, `DAY ${st.day}/7 ${String(st.hour).padStart(2, '0')}:00 ${spot.name}`, 246, 42, 18);
  txt(c, `${st.shells.toLocaleString()} shells · ${st.caught} CAUGHT · DAY ${st.dayWorth.toLocaleString()}`, 928, 42, 18, TEAL, true, 'right');
}
function rightPanel(c, st) {
  panel(c, 950, 12, 316, 704);
  txt(c, '📖 TIDE LEDGER', 968, 40, 23, GOLD);
  txt(c, `Goal 9,000 🐚 in 7 days · banked ${st.totalEarned.toLocaleString()}`, 968, 68, 14.5, CREAM, false);
  txt(c, `Tide credit ${st.tideCredit} · released ${st.released}`, 968, 90, 15, TEAL);
  c.strokeStyle = 'rgba(255,246,224,0.3)'; c.beginPath(); c.moveTo(968, 108); c.lineTo(1248, 108); c.stroke();
  txt(c, "TODAY'S LOG · DAY WORTH", 968, 128, 16, GOLD);
  const rows = st.log.slice(-7);
  if (!rows.length) txt(c, 'No fish yet. Cast!', 968, 156, 16, CREAM, false);
  rows.forEach((e, i) => { const y = 156 + i * 36;
    drawFish(c, 992, y, 44, e.family, e.morph, 0, 1);
    txt(c, `${e.name}`, 1024, y - 7, 14.5);
    txt(c, `${e.kg} kg · ${e.kept ? `sold ${e.value} 🐚` : `released +${e.credit} credit`}`, 1024, y + 11, 13, e.kept ? TEAL : GOLD, false); });
  const cy = 156 + Math.max(rows.length, 1) * 36 + 12;
  txt(c, 'CONTRACTS', 968, cy, 16, GOLD);
  st.activeContracts.forEach((ci, i) => { const ct = CONTRACTS[ci], done = st.contractProgress[ci] || 0;
    txt(c, `${ct.grade} ${ct.release ? 'rel.' : 'land'} ${ct.count} ${ct.family.name.replace(' Ledgerfish','').replace('Mangrove ','')}`, 968, cy + 26 + i * 26, 14, CREAM, false);
    txt(c, `${Math.min(done, ct.count)}/${ct.count} · ${ct.reward} 🐚`, 1248, cy + 26 + i * 26, 14.5, TEAL, true, 'right'); });
  const py = cy + 26 + st.activeContracts.length * 26 + 16;
  txt(c, 'TOMORROW PRICES', 968, py, 16, GOLD);
  const movers = FAMILIES.map((f, i) => ({ f, m: st.pendingPrice[i] })).filter(x => x.m !== 1).slice(0, 3);
  if (!movers.length) txt(c, 'Release a fish: its family +25% tomorrow', 968, py + 26, 14, CREAM, false);
  movers.forEach((x, i) => txt(c, `${x.f.name} ${x.m > 1 ? '▲' : '▼'} ${Math.round(Math.abs(x.m - 1) * 100)}% tomorrow`, 968, py + 26 + i * 24, 15, x.m > 1 ? TEAL : '#ff9a7a'));
  txt(c, `${COUNTS.forms} fish · ${COUNTS.spots} spots · ${COUNTS.lures} lures`, 968, 660, 14.5, CREAM, false);
  txt(c, `${COUNTS.contracts} contracts · ${COUNTS.conditions} tide-weather`, 968, 684, 14.5, CREAM, false);
}
function bottomBar(c, st) {
  panel(c, 14, 724, 1252, 64);
  const lure = LURES[st.lureIdx];
  txt(c, `Lure: ${lure.name} (Q/E) · ${st.condition.weather}, ${st.condition.tide}`, 30, 744, 16.5);
  txt(c, st.message, 30, 770, 17, GOLD);
  txt(c, 'SPACE/click cast·hook·reel   A/D spot   M map   B shop   R restart', 1250, 756, 15, CREAM, false, 'right');
}
function tensionMeter(c, st) {
  const x = 300, y = 664, w = 560;
  panel(c, x - 16, y - 40, w + 32, 86);
  txt(c, st.fishState === 'surge' ? '⚠ SURGE — LET GO!' : st.fishState === 'rest' ? 'REST — REEL NOW!' :
    st.fishState === 'dive' ? 'DIVE — HOLD STEADY MID' : 'READ THE FISH: hold reel, ease on surges', x + w / 2, y - 20, 19,
    st.fishState === 'surge' ? '#ff7a5c' : TEAL, true, 'center');
  c.fillStyle = '#24343e'; rr(c, x, y, w, 24, 12); c.fill();
  c.fillStyle = '#2ee66e'; c.fillRect(x + w * 0.35, y, w * 0.4, 24);
  c.fillStyle = '#ff4a3c'; c.fillRect(x + w * 0.9, y, w * 0.1, 24);
  const tx = x + w * clamp(st.tension, 0, 100) / 100;
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(tx, y - 8); c.lineTo(tx - 9, y - 22); c.lineTo(tx + 9, y - 22); c.closePath(); c.fill();
  txt(c, `LINE ${Math.max(0, Math.round(st.strain))}%`, x, y + 38, 15, st.strain < 35 ? '#ff7a5c' : CREAM);
  txt(c, `DISTANCE ${Math.max(0, st.distance).toFixed(1)} m`, x + w, y + 38, 15, CREAM, true, 'right');
}
function button(c, st, id, x, y, w, h, label, sub, fill = '#c98a2d') {
  rr(c, x, y, w, h, 14); c.fillStyle = fill; c.fill(); c.strokeStyle = CREAM; c.lineWidth = 2.5; c.stroke();
  txt(c, label, x + w / 2, y + h / 2 - (sub ? 13 : 0), 21, '#fff', true, 'center');
  if (sub) txt(c, sub, x + w / 2, y + h / 2 + 17, 14.5, '#fff6e0', false, 'center');
  st.buttons.push({ id, x, y, w, h });
}
function overlays(c, st) {
  if (st.phase === 'map') {
    panel(c, 40, 86, 880, 600, 'rgba(10,38,54,0.94)');
    txt(c, '🗺 12 SPOTS — spots & times matter (★ = best now)', 64, 122, 26, GOLD);
    SPOTS.forEach((s, i) => { const x = 64 + (i % 4) * 214, y = 152 + Math.floor(i / 4) * 168;
      const best = Math.abs(s.bestHour - st.hour) <= 1;
      rr(c, x, y, 198, 148, 14); c.fillStyle = i === st.spotIdx ? '#7a4d12' : 'rgba(255,246,224,0.10)'; c.fill();
      c.strokeStyle = best ? GOLD : 'rgba(255,246,224,0.4)'; c.lineWidth = best ? 3.5 : 2; c.stroke();
      const g = c.createLinearGradient(0, y, 0, y + 74); g.addColorStop(0, s.skyBot); g.addColorStop(1, s.water);
      c.fillStyle = g; rr(c, x + 8, y + 8, 182, 66, 10); c.fill();
      drawFish(c, x + 99, y + 44, 92, FAMILIES[(i * 2 + 1) % 24], null, -0.12, 1);
      txt(c, `${best ? '★ ' : ''}${s.name}`, x + 99, y + 94, 16.5, CREAM, true, 'center');
      txt(c, `${s.tags.join(' · ')} · best ${s.bestHour}:00`, x + 99, y + 120, 13, TEAL, false, 'center');
      st.buttons.push({ id: 'spot:' + i, x, y, w: 198, h: 148 }); });
    txt(c, 'Click a spot or press M to close', 480, 662, 16, CREAM, false, 'center');
  }
  if (st.phase === 'shop') {
    panel(c, 40, 86, 880, 600, 'rgba(24,20,38,0.95)');
    txt(c, `🛒 HARBOUR SHOP — gear changes the cast · 🐚 ${st.shells.toLocaleString()}`, 64, 120, 25, GOLD);
    txt(c, 'GEAR (24: 6 slots × 4 tiers)', 64, 152, 17, TEAL);
    [0,1,2,3,4,5].forEach((slot, i) => {
      const next = GEAR[slot * 4 + Math.min(3, st.gearLevels[slot] + 1)];
      const x = 64 + (i % 3) * 288, y = 172 + Math.floor(i / 3) * 104;
      rr(c, x, y, 272, 90, 12); c.fillStyle = 'rgba(255,246,224,0.10)'; c.fill(); c.strokeStyle = 'rgba(255,246,224,0.4)'; c.stroke();
      txt(c, next.name, x + 14, y + 24, 17);
      txt(c, `${next.desc} · now Lv${st.gearLevels[slot]}`, x + 14, y + 50, 13.5, CREAM, false);
      txt(c, st.gearLevels[slot] >= 3 ? 'MAX' : `Buy ${next.cost} 🐚`, x + 14, y + 74, 16, GOLD);
      st.buttons.push({ id: 'gear:' + slot, x, y, w: 272, h: 90 }); });
    txt(c, 'LURES (18: 6 types × 3 materials) — click owned to equip, click to buy', 64, 402, 17, TEAL);
    LURES.forEach((l, i) => { const x = 64 + (i % 6) * 144, y = 424 + Math.floor(i / 6) * 78;
      rr(c, x, y, 132, 66, 10); c.fillStyle = i === st.lureIdx ? '#7a4d12' : 'rgba(255,246,224,0.10)'; c.fill();
      c.strokeStyle = 'rgba(255,246,224,0.4)'; c.stroke();
      txt(c, l.name.split(' ')[0], x + 66, y + 16, 13.5, CREAM, true, 'center'); txt(c, l.name.split(' ').slice(1).join(' '), x + 66, y + 34, 13.5, CREAM, true, 'center');
      txt(c, st.ownedLures[i] ? (i === st.lureIdx ? 'EQUIPPED' : 'equip') : `${l.cost} 🐚`, x + 66, y + 50, 13, GOLD, true, 'center');
      st.buttons.push({ id: 'lure:' + i, x, y, w: 132, h: 66 }); });
    txt(c, 'Press B to close — every shell spent must earn its cast', 480, 662, 16, CREAM, false, 'center');
  }
  if (st.phase === 'catch' && st.fish) {
    panel(c, 150, 128, 660, 470, 'rgba(8,28,40,0.94)');
    txt(c, st.fish.morphIndex >= 2 ? '✦ LEGENDARY CATCH! ✦' : '🎣 CAUGHT!', 480, 168, 34, GOLD, true, 'center');
    drawFish(c, 480, 300, 430, st.fish.family, st.fish.morph, -0.1, 1);
    splash(c, 480, 392, 130, st.t);
    txt(c, `${st.fish.name} · ${st.fish.kg} kg`, 480, 428, 30, CREAM, true, 'center');
    txt(c, `${st.fish.family.temperament} · ${st.fish.morph.label} · market ${st.fish.value} 🐚`, 480, 462, 18, TEAL, false, 'center');
    button(c, st, 'keep', 196, 492, 268, 76, `KEEP · SELL ${st.fish.value} 🐚`, 'shells now, price dips tomorrow', '#2a8f5f');
    button(c, st, 'release', 496, 492, 268, 76, 'RELEASE · +TIDE CREDIT', `${st.fish.family.name} +25% tomorrow`, '#5b6ee1');
  }
  if (st.phase === 'dayend' || st.phase === 'over') {
    panel(c, 190, 150, 580, 420, 'rgba(8,28,40,0.95)');
    txt(c, st.phase === 'over' ? (st.won ? '🏆 LEDGER BALANCED!' : '🌊 THE TIDE WINS') : `🌅 DAY ${st.day} DONE`, 480, 200, 36, GOLD, true, 'center');
    txt(c, `Day worth ${st.dayWorth.toLocaleString()} 🐚 · caught ${st.dayCaught}`, 480, 262, 24, CREAM, true, 'center');
    txt(c, `Banked ${st.totalEarned.toLocaleString()} / 9,000 🐚 · tide credit ${st.tideCredit}`, 480, 306, 20, TEAL, false, 'center');
    txt(c, st.phase === 'over' ? (st.won ? 'Seven days, every release paid its interest.' : 'Release more early: tomorrow prices compound.') :
      'Released families rise +25% today. Sold families dip.', 480, 356, 18, CREAM, false, 'center');
    button(c, st, st.phase === 'over' ? 'restart' : 'nextday', 340, 420, 280, 72, st.phase === 'over' ? 'NEW LEDGER (R)' : `START DAY ${st.day + 1}`, '', '#c98a2d');
  }
}
export function draw(c, st) {
  st.buttons = [];
  const spot = SPOTS[st.spotIdx];
  const g = c.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, spot.skyTop); g.addColorStop(1, spot.skyBot);
  c.fillStyle = g; c.fillRect(0, 0, 950, WATER_Y);
  scenery(c, st, spot);
  const tip = st.rodTip || { x: 420, y: 300 };
  // line + bobber / fish
  if (['waiting', 'bite', 'casting'].includes(st.phase)) {
    const bx = st.bobber.x, by = st.bobber.y + Math.sin(st.t * 3) * 4;
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo((tip.x + bx) / 2, Math.min(tip.y, by) - 40, bx, by); c.stroke();
    c.fillStyle = '#e83c2f'; c.beginPath(); c.arc(bx, by, 11, Math.PI, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, 11, 0, Math.PI); c.fill();
    if (st.phase === 'bite') { splash(c, bx, by + 8, 64, st.t);
      txt(c, '!', bx, by - 64, 64, GOLD, true, 'center'); }
    else if (st.nibble > 0) { c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 3;
      c.beginPath(); c.ellipse(bx, by + 10, 34 + st.nibble * 22, 10 + st.nibble * 6, 0, 0, 7); c.stroke();
      txt(c, 'nibble… wait for the ring', bx, by - 44, 17, CREAM, true, 'center'); }
    // approaching shadow
    if (st.fish) drawFish(c, bx - 90 + Math.sin(st.t * 1.4) * 26, by + 74, 150, st.fish.family, null, 0.06, 1, 0.4);
  }
  if (st.phase === 'reel' && st.fish) {
    const fx = 360 + st.distance * 24, fy = WATER_Y - 66 + Math.sin(st.t * 5) * 26 - (st.fishState === 'surge' ? 44 : 0);
    c.strokeStyle = st.tension > 88 ? '#ff5c4a' : 'rgba(255,255,255,0.95)'; c.lineWidth = 3.5;
    c.beginPath(); c.moveTo(tip.x, tip.y); c.lineTo(fx - 168, fy + 52); c.stroke();
    drawFish(c, fx, fy, 300 + st.fish.kg * 5, st.fish.family, st.fish.morph, -0.42 + Math.sin(st.t * 5) * 0.1, -1);
    splash(c, fx, WATER_Y + 14, 150, st.t);
    txt(c, `${st.fish.name} · ${st.fish.kg} kg · ${st.fish.value} 🐚`, fx, fy - 128, 27, '#fff', true, 'center');
    txt(c, `KEEP = sell now · RELEASE = +tide credit, ${st.fish.family.name} +25% tomorrow`, 475, 108, 19, GOLD, true, 'center');
  }
  if (st.phase === 'aim') {
    txt(c, `${spot.name} · best ${spot.bestHour}:00 · ${spot.tags.join(' / ')}`, 475, 104, 24, '#fff', true, 'center');
    txt(c, 'Hold SPACE / mouse to charge the cast — depth chooses the fish', 475, 134, 18, CREAM, false, 'center');
    if (st.charging) { panel(c, 300, 636, 360, 54);
      c.fillStyle = '#24343e'; rr(c, 320, 652, 320, 22, 11); c.fill();
      const pg = c.createLinearGradient(320, 0, 640, 0); pg.addColorStop(0, TEAL); pg.addColorStop(0.6, GOLD); pg.addColorStop(1, '#ff5c4a');
      c.fillStyle = pg; rr(c, 320, 652, 320 * st.power, 22, 11); c.fill();
      txt(c, st.power < 0.36 ? 'SHALLOW' : st.power < 0.7 ? 'MID WATER' : 'DEEP — GIANTS', 480, 663, 16, INK, true, 'center'); }
  }
  topBar(c, st, spot); rightPanel(c, st); bottomBar(c, st);
  if (st.phase === 'reel') tensionMeter(c, st);
  overlays(c, st);
}
