// 24 fish families x 4 morphs = 96 fish forms, each with its own body,
// palette, pattern, depth, temperament and market value.
export const MORPHS = [
  { name: 'Dawn', mult: 1, rarity: 0.62, glow: '#ffd9a0', label: 'common' },
  { name: 'Pearl', mult: 1.9, rarity: 0.24, glow: '#f4f1ff', label: 'uncommon' },
  { name: 'Ember', mult: 2.8, rarity: 0.10, glow: '#ff7a3c', label: 'rare' },
  { name: 'Abyss', mult: 4.6, rarity: 0.04, glow: '#7df0ff', label: 'legendary' },
];
// name, body, belly, fin, pattern, length(m), kg, shells, depth 0-2, temperament, tags
const F = [
  ['Cinder Koi','#e8552f','#ffe3b3','#8f2418','spots',1.15,9.5,240,1,'surger','reef ember'],
  ['Ledger Carp','#c98a2d','#f7e3ae','#7a4d12','scales',0.9,7.2,150,1,'calm','pier marsh'],
  ['Moon Goby','#7f9fd4','#eef4ff','#3c5a8f','bands',0.55,2.1,180,2,'darter','moon deep'],
  ['Glass Eel','#9fe8dd','#ffffff','#2f8f83','plain',1.3,3.4,210,2,'diver','deep kelp'],
  ['Bell Perch','#f2b134','#fff0c2','#9c6410','bands',0.62,2.8,95,0,'darter','pier bell'],
  ['Salt Minnow','#cfd8dc','#ffffff','#607d8b','plain',0.32,0.4,18,0,'darter','marsh pier'],
  ['Kelp Dragonet','#3f9e5f','#d8f3c0','#1d5c33','spots',0.7,3.0,165,1,'diver','kelp reef'],
  ['Fog Herring','#8fa3b8','#e8eef4','#46586b','scales',0.58,1.6,55,0,'calm','bell marsh'],
  ['Starfall Trout','#5b6ee1','#dbe4ff','#2c357a','spots',0.85,4.6,260,1,'surger','moon star'],
  ['Ironwreck Cod','#6d7c6a','#d9e2cf','#37402f','scales',1.05,8.8,190,2,'diver','wreck deep'],
  ['Coral Ledgerfish','#ef6f9c','#ffe0ec','#a02c58','bands',0.66,2.4,175,1,'calm','reef coral'],
  ['Mangrove Pike','#4e7a3a','#e6f0c8','#274a1a','bands',1.2,6.9,205,0,'surger','marsh mangrove'],
  ['Tidepool Blenny','#e0a458','#fff3d6','#96662a','spots',0.4,0.7,42,0,'darter','pier reef'],
  ['Ember Shoal Ray','#b84a6e','#ffd9c9','#6e2440','spots',1.45,14,420,2,'diver','ember deep'],
  ['Pearl Oysterfish','#d9c7e7','#ffffff','#7d639e','scales',0.74,3.8,230,2,'calm','coral deep'],
  ['Lantern Sprat','#ffd23c','#fff8cf','#b8860b','plain',0.38,0.5,36,1,'darter','moon pier'],
  ['Brine Sturgeon','#54707e','#d7e6ea','#2c4049','scales',1.6,18,520,2,'surger','deep wreck'],
  ['Saffron Wrasse','#f28c28','#ffe9bf','#9c5510','bands',0.6,2.2,120,1,'darter','coral reef'],
  ['Willow Catfish','#7a6a53','#e8dcc3','#463b2a','plain',1.1,8.1,145,1,'diver','marsh mangrove'],
  ['Aurora Smelt','#6fe3c1','#eafff8','#2a8f74','bands',0.5,1.2,140,0,'darter','star moon'],
  ['Copper Dace','#b87333','#f7dcc0','#6e3f16','scales',0.48,1.0,48,0,'calm','pier marsh'],
  ['Void Angler','#3a3f6b','#9fb4ff','#171a38','spots',0.95,6.4,610,2,'diver','deep abyss'],
  ['Harbour Mullet','#9db38a','#f2f6e4','#5c6e4a','scales',0.68,2.9,72,0,'calm','pier bell'],
  ['Sunspill Marlin','#2f7fc4','#d6f0ff','#174a78','bands',1.8,24,780,2,'surger','star deep'],
];
export const FAMILIES = F.map((f, i) => ({
  id: i, name: f[0], body: f[1], belly: f[2], fin: f[3], pattern: f[4],
  length: f[5], kg: f[6], value: f[7], depth: f[8], temperament: f[9], tags: f[10].split(' '),
}));
export const FISH_FORMS = FAMILIES.flatMap(fam => MORPHS.map((m, mi) => ({
  family: fam, morph: m, morphIndex: mi,
  name: `${m.name} ${fam.name}`,
  value: Math.round(fam.value * m.mult),
  kg: +(fam.kg * (1 + mi * 0.22)).toFixed(1),
})));
export function rollFish(rng, spot, lure, depthZone, priceMult) {
  const pool = FAMILIES.map(fam => {
    let w = 10;
    if (fam.tags.some(t => spot.tags.includes(t))) w *= 3.2;
    if (fam.depth === depthZone) w *= 2.4; else if (Math.abs(fam.depth - depthZone) === 2) w *= 0.25;
    if (fam.value > 300) w *= 0.35 + lure.rarity * 0.5;
    return { fam, w };
  });
  let total = pool.reduce((s, p) => s + p.w, 0), roll = rng.next() * total, fam = pool[0].fam;
  for (const p of pool) { roll -= p.w; if (roll <= 0) { fam = p.fam; break; } }
  let mi = 0, r = rng.next() - lure.rarity * 0.05;
  for (let i = 0; i < MORPHS.length; i++) { if (r < MORPHS[i].rarity) { mi = i; break; } r -= MORPHS[i].rarity; mi = i; }
  const sizeRoll = 0.65 + Math.pow(rng.next(), 1.6) * 0.95;
  const kg = +(fam.kg * (1 + mi * 0.22) * sizeRoll).toFixed(1);
  const value = Math.max(4, Math.round(fam.value * MORPHS[mi].mult * sizeRoll * (priceMult[fam.id] || 1)));
  return { family: fam, morph: MORPHS[mi], morphIndex: mi, name: `${MORPHS[mi].name} ${fam.name}`, kg, value, sizeRoll };
}
