// TIDELEDGER rules: cast by depth, read the bite, reel against surges,
// then keep for shells now or release to raise tomorrow's price.
import { makeRng, clamp } from './random.js';
import { FAMILIES, rollFish } from './species.js';
import { SPOTS, LURES, GEAR, CONTRACTS, CONDITIONS } from './world.js';
import { draw, WATER_Y } from './render.js';
import { attachInput } from './input.js';
import { sfx } from './audio.js';

export function createState(seed = 7) {
  const rng = makeRng(seed);
  const st = { rng, t: 0, phase: 'aim', day: 1, hour: 6, shells: 140, caught: 0, released: 0,
    dayCaught: 0, dayWorth: 0, totalEarned: 0, tideCredit: 0, spotIdx: 5, lureIdx: 13,
    ownedLures: LURES.map(l => l.cost === 0), gearLevels: [0, 0, 0, 0, 0, 0],
    log: [], priceMult: FAMILIES.map(() => 1), pendingPrice: FAMILIES.map(() => 1),
    activeContracts: [0, 16, 32], contractProgress: {}, condition: CONDITIONS[rng.int(0, 31)],
    power: 0, charging: false, powerDir: 1, bobber: { x: 640, y: WATER_Y + 30 }, castT: 0,
    depthZone: 1, waitT: 0, biteAt: 3, biteWindow: 0, nibble: 0, fish: null, holding: false,
    tension: 45, distance: 14, strain: 100, fishState: 'run', stateT: 0, message: 'Dawn at Ember Shoal. Hold SPACE to cast deep.',
    buttons: [], won: false, shot: null };
  return st;
}
function newDay(st) {
  st.priceMult = st.pendingPrice.slice(); st.pendingPrice = FAMILIES.map(() => 1);
  st.day++; st.hour = 6; st.dayWorth = 0; st.dayCaught = 0; st.log = [];
  st.condition = CONDITIONS[st.rng.int(0, 31)];
  st.activeContracts = [0, 1, 2].map(i => (st.day * 5 + i * 11) % CONTRACTS.length);
  st.phase = 'aim'; st.message = `Day ${st.day}: released families rose. ${st.condition.weather}, ${st.condition.tide}.`;
}
function endCheck(st) {
  if (st.hour < 20) { st.phase = 'aim'; return; }
  if (st.day >= 7) { st.phase = 'over'; st.won = st.totalEarned >= 9000; }
  else st.phase = 'dayend';
}
export function resolveCatch(st, keep) {
  const f = st.fish; if (!f) return;
  let credit = 0;
  if (keep) { const bonus = 1 + st.gearLevels[3] * 0.06, gain = Math.round(f.value * bonus);
    st.shells += gain; st.dayWorth += gain; st.totalEarned += gain;
    st.pendingPrice[f.family.id] = clamp(st.pendingPrice[f.family.id] * 0.94, 0.6, 2.2);
    st.message = `Sold ${f.name} for ${gain} shells. Its price dips tomorrow.`; sfx.coin();
  } else { credit = Math.max(1, Math.round(f.value / 60) + st.gearLevels[5]);
    st.tideCredit += credit; st.released++;
    st.pendingPrice[f.family.id] = clamp(st.pendingPrice[f.family.id] * 1.25, 0.6, 2.4);
    st.message = `Released ${f.name}: +${credit} tide credit, ${f.family.name} +25% tomorrow.`; sfx.release(); }
  st.log.push({ name: f.name, kg: f.kg, value: f.value, kept: keep, credit, family: f.family, morph: f.morph });
  for (const ci of st.activeContracts) { const ct = CONTRACTS[ci];
    if (ct.family.id === f.family.id && ct.release === !keep) {
      st.contractProgress[ci] = (st.contractProgress[ci] || 0) + 1;
      if (st.contractProgress[ci] === ct.count) { st.shells += ct.reward; st.dayWorth += ct.reward; st.totalEarned += ct.reward;
        st.message += ` Contract paid ${ct.reward} shells!`; } } }
  st.fish = null; endCheck(st);
}
function startCast(st) {
  st.depthZone = st.power < 0.36 ? 0 : st.power < 0.7 ? 1 : 2;
  st.phase = 'casting'; st.castT = 0; st.charging = false; st.hour++;
  st.bobber = { x: 400 + st.power * 460, y: WATER_Y + 26 + st.depthZone * 26 };
  const spot = SPOTS[st.spotIdx], lure = LURES[st.lureIdx];
  st.fish = rollFish(st.rng, spot, lure, st.depthZone, st.priceMult);
  const timeBonus = Math.abs(spot.bestHour - st.hour) <= 1 ? 1.45 : 0.8;
  st.biteAt = st.rng.range(2.4, 5.6) / (st.condition.bite * timeBonus * (1 + lure.rarity * 0.3));
  st.waitT = 0; st.nibble = 0; sfx.cast();
  st.message = `Cast ${['shallow', 'mid-water', 'deep'][st.depthZone]} at ${spot.name}. Read the ripples…`;
}
function hook(st) {
  st.phase = 'reel'; st.tension = 48; st.strain = 82 + st.gearLevels[2] * 10;
  st.distance = 11 + st.fish.kg * 0.55; st.fishState = 'run'; st.stateT = 1.1;
  st.message = `Hooked ${st.fish.name}! Ease off on surges, reel on rests.`; sfx.bite();
}
const PATTERNS = { calm: ['rest', 'run', 'rest', 'dive'], surger: ['run', 'surge', 'rest', 'surge'],
  diver: ['dive', 'run', 'dive', 'rest'], darter: ['run', 'rest', 'surge', 'rest'] };
export function update(st, dt) {
  st.t += dt;
  if (st.phase === 'aim' && st.charging) {
    st.power += st.powerDir * dt * 0.85;
    if (st.power > 1) { st.power = 1; st.powerDir = -1; } if (st.power < 0) { st.power = 0; st.powerDir = 1; } }
  if (st.phase === 'casting') { st.castT += dt; if (st.castT > 0.65) { st.phase = 'waiting'; sfx.plip(); } }
  if (st.phase === 'waiting') { st.waitT += dt;
    st.nibble = Math.max(0, Math.sin(st.waitT * 2.6)) > 0.86 && st.waitT < st.biteAt ? 1 : Math.max(0, st.nibble - dt * 2);
    if (st.waitT >= st.biteAt) { st.phase = 'bite'; st.biteWindow = 0.95 + st.gearLevels[0] * 0.16; sfx.bite();
      st.message = 'TRUE BITE — the big ring! Press SPACE now!'; } }
  if (st.phase === 'bite') { st.biteWindow -= dt;
    if (st.biteWindow <= 0) { st.phase = 'aim'; st.fish = null; st.message = 'It spat the hook. Cast again — the hour is spent.'; endCheck(st); } }
  if (st.phase === 'reel' && st.fish) {
    st.stateT -= dt;
    if (st.stateT <= 0) { const pat = PATTERNS[st.fish.family.temperament];
      st.fishState = pat[st.rng.int(0, pat.length - 1)]; st.stateT = st.rng.range(0.9, 1.7); }
    const surge = st.fishState === 'surge', rest = st.fishState === 'rest', dive = st.fishState === 'dive';
    if (st.holding) { st.tension += (24 + st.fish.kg * 1.1 + (surge ? 34 : 0)) * dt;
      st.distance -= (1.5 + st.gearLevels[1] * 0.4) * (rest ? 1.7 : surge ? 0.3 : dive ? 0.8 : 1) * dt;
      if (st.rng.chance(0.3)) sfx.reel();
    } else { st.tension -= 36 * dt; st.distance += (surge ? 1.5 : dive ? 0.7 : 0.18) * dt; }
    if (dive && st.tension > 35 && st.tension < 75) st.distance -= 0.7 * dt;
    st.tension = clamp(st.tension, 0, 108);
    if (st.tension > 92) st.strain -= 26 * dt;
    if (st.tension < 9) st.distance += 1.1 * dt;
    if (st.strain <= 0) { st.phase = 'aim'; st.message = `Line snapped! The ${st.fish.name} keeps your lure.`; st.fish = null; sfx.snap(); endCheck(st); }
    else if (st.distance <= 0) { st.phase = 'catch'; st.caught++; st.dayCaught++; sfx.catch();
      st.message = 'Landed! Keep for shells, or release for tomorrow.'; } }
}
export function makeActions(st) {
  return {
    press(down) { st.holding = down;
      if (down && st.phase === 'aim') { st.charging = true; st.power = 0; st.powerDir = 1; }
      if (!down && st.phase === 'aim' && st.charging) startCast(st);
      if (down && st.phase === 'bite') hook(st);
      else if (down && st.phase === 'waiting') { st.phase = 'aim'; st.fish = null;
        st.message = 'Too early — that was only a nibble. It spooked.'; endCheck(st); } },
    cycleSpot(d) { if (st.phase === 'aim') { st.spotIdx = (st.spotIdx + d + SPOTS.length) % SPOTS.length;
      st.message = `${SPOTS[st.spotIdx].name}: best ${SPOTS[st.spotIdx].bestHour}:00, ${SPOTS[st.spotIdx].tags.join('/')}.`; } },
    cycleLure(d) { if (st.phase === 'aim') { do { st.lureIdx = (st.lureIdx + d + LURES.length) % LURES.length; } while (!st.ownedLures[st.lureIdx]);
      st.message = `Lure: ${LURES[st.lureIdx].name} — ${LURES[st.lureIdx].desc}.`; } },
    toggle(p) { if (st.phase === p) st.phase = 'aim'; else if (st.phase === 'aim') st.phase = p; },
    restart() { Object.assign(st, createState(7 + Math.floor(st.t))); },
    button(id) {
      if (id === 'keep' && st.phase === 'catch') resolveCatch(st, true);
      else if (id === 'release' && st.phase === 'catch') resolveCatch(st, false);
      else if (id === 'nextday') newDay(st);
      else if (id === 'restart') this.restart();
      else if (id.startsWith('spot:')) { st.spotIdx = +id.slice(5); st.phase = 'aim';
        st.message = `Moved to ${SPOTS[st.spotIdx].name}. Best at ${SPOTS[st.spotIdx].bestHour}:00.`; }
      else if (id.startsWith('gear:')) { const slot = +id.slice(5);
        if (st.gearLevels[slot] < 3) { const g = GEAR[slot * 4 + st.gearLevels[slot] + 1];
          if (st.shells >= g.cost) { st.shells -= g.cost; st.gearLevels[slot]++; st.message = `Bought ${g.name}.`; sfx.coin(); }
          else st.message = `Need ${g.cost} shells for ${g.name}.`; } }
      else if (id.startsWith('lure:')) { const i = +id.slice(5), l = LURES[i];
        if (st.ownedLures[i]) { st.lureIdx = i; st.message = `Equipped ${l.name}.`; }
        else if (st.shells >= l.cost) { st.shells -= l.cost; st.ownedLures[i] = true; st.lureIdx = i; st.message = `Bought ${l.name}.`; sfx.coin(); }
        else st.message = `Need ${l.cost} shells for ${l.name}.`; } },
  };
}
function shotPreset(st, shot) {
  st.shot = shot; st.t = 2.4; st.day = 3; st.caught = 14; st.released = 5; st.tideCredit = 18;
  st.shells = 1240; st.dayWorth = 1840; st.totalEarned = 4310;
  const mk = (fi, mi, kg, value, kept, credit = 0) => ({ name: `${['Dawn','Pearl','Ember','Abyss'][mi]} ${FAMILIES[fi].name}`,
    kg, value, kept, credit, family: FAMILIES[fi],
    morph: { name: ['Dawn','Pearl','Ember','Abyss'][mi], glow: ['#ffd9a0','#f4f1ff','#ff7a3c','#7df0ff'][mi], label: ['common','uncommon','rare','legendary'][mi] } });
  st.log = [mk(4, 0, 2.6, 95, true), mk(8, 1, 5.1, 494, true), mk(0, 2, 11.8, 812, false, 14), mk(10, 1, 3.1, 332, true)];
  st.pendingPrice[0] = 1.25; st.activeContracts = [0, 25, 35]; st.contractProgress = { 0: 1, 25: 2, 35: 3 };
  if (shot === 'cover') { st.phase = 'reel'; st.spotIdx = 5; st.hour = 6; st.tension = 72; st.strain = 68;
    st.distance = 6.4; st.fishState = 'surge';
    st.fish = { family: FAMILIES[0], morph: mk(0, 3, 0, 0, true).morph, morphIndex: 3, name: 'Abyss Cinder Koi', kg: 16.4, value: 1510 };
    st.message = 'SURGE! Let go, then reel on the rest.'; }
  if (shot === 'map') { st.phase = 'map'; st.spotIdx = 0; st.hour = 7; st.message = 'Pick the water the hour favours.'; }
  if (shot === 'shop') { st.phase = 'shop'; st.spotIdx = 10; st.hour = 12; st.gearLevels = [1, 1, 0, 1, 0, 1];
    st.ownedLures = LURES.map((l, i) => i % 3 === 0 || i === 13); st.message = 'Gear changes the cast.'; }
  if (shot === 'night') { st.phase = 'catch'; st.spotIdx = 4; st.hour = 19;
    st.fish = { family: FAMILIES[21], morph: mk(21, 3, 0, 0, true).morph, morphIndex: 3, name: 'Abyss Void Angler', kg: 9.8, value: 2806 };
    st.message = 'Landed under the moon! Keep, or feed tomorrow?'; }
}
if (typeof document !== 'undefined') {
  const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const st = createState(Number(params.get('seed') || 7));
  if (params.get('shot')) shotPreset(st, params.get('shot'));
  attachInput(canvas, st, makeActions(st));
  let last = performance.now();
  const frame = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!st.shot) update(st, dt); else st.t = 2.4 + Math.sin(now / 900) * 0.02;
    draw(ctx, st); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}
