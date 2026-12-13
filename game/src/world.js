// World generators: 12 spots, 18 lures, 24 gear, 36 contracts, 32 tide-weather.
import { FAMILIES } from './species.js';
// name, tags, bestHour, skyTop, skyBot, water, deep, scenery
const S = [
  ['Ledger Pier','pier bell',7,'#2b4a7a','#ffb36b','#1d6f8e','#0b3550','pier'],
  ['Saltmarsh Steps','marsh mangrove',8,'#3a6ea5','#ffd9a0','#2a8f7a','#12453e','marsh'],
  ['Glasswater Bend','marsh pier',10,'#4a90c4','#cfeeff','#35a7c9','#14506e','reeds'],
  ['Kelp Chapel','kelp reef',11,'#2e7d6b','#d8f3c0','#1d8f6e','#0a4636','kelp'],
  ['Moonpool','moon star',19,'#141a3d','#5b6ee1','#27356e','#0d1233','moon'],
  ['Ember Shoal','ember reef',6,'#5a2a4a','#ff8c42','#c4502f','#571f2e','ember'],
  ['Fog Bell Buoy','bell marsh',7,'#5a6b7d','#d9e2e8','#5f8296','#2c4049','bell'],
  ['Mangrove Vault','mangrove marsh',13,'#2f6b3a','#e6f0c8','#2a7a52','#123d26','mangrove'],
  ['Starfall Basin','star moon',20,'#101736','#7a5fd0','#2c357a','#0d1233','stars'],
  ['Ironwreck','wreck deep',15,'#3c4a5a','#f2b134','#38607a','#16283a','wreck'],
  ['Coral Ledger','coral reef',12,'#2a7fc4','#ffe0ec','#ef6f9c','#5a2a6e','coral'],
  ['Trench Mouth','deep abyss',18,'#0d1b2e','#3a6ea5','#14405e','#060d1a','trench'],
];
export const SPOTS = S.map((s, i) => ({ id: i, name: s[0], tags: s[1].split(' '), bestHour: s[2],
  skyTop: s[3], skyBot: s[4], water: s[5], deep: s[6], scenery: s[7],
  x: 90 + (i % 4) * 230 + (Math.floor(i / 4) % 2) * 60, y: 170 + Math.floor(i / 4) * 165 }));
const LURE_TYPES = [
  ['Grub', 'shallow nibblers', 0], ['Spoon', 'flash chasers', 1], ['Dry Fly', 'surface sippers', 0],
  ['Deep Jig', 'bottom dwellers', 2], ['Lantern Lure', 'night giants', 2], ['Ledger Bait', 'market families', 1],
];
const LURE_MATS = [['Tin', 0, 0], ['Pearl', 0.35, 90], ['Emberglass', 0.8, 240]];
export const LURES = LURE_TYPES.flatMap(([t, desc, depth], ti) => LURE_MATS.map(([m, rarity, cost], mi) => ({
  id: ti * 3 + mi, name: `${m} ${t}`, desc, depth, rarity, cost, owned: mi === 0,
})));
const GEAR_SLOTS = [
  ['Rod', 'cast power + hook window'], ['Reel', 'reel speed'], ['Line', 'tension safety'],
  ['Creel', 'day-worth bonus'], ['Lantern', 'night bite rate'], ['Ledger', 'tide-credit rate'],
];
const GEAR_TIERS = [['Driftwood', 0], ['Brassbound', 160], ['Pearl-inlaid', 420], ['Emberglass', 900]];
export const GEAR = GEAR_SLOTS.flatMap(([slot, desc], si) => GEAR_TIERS.map(([tier, cost], ti) => ({
  id: si * 4 + ti, slot, tier, name: `${tier} ${slot}`, desc, cost, level: ti,
})));
export const CONTRACTS = FAMILIES.slice(0, 12).flatMap((fam, fi) =>
  [['Bronze', 2, 0], ['Silver', 4, 1], ['Gold', 7, 2]].map(([grade, count, gi]) => ({
    id: fi * 3 + gi, family: fam, grade, count, reward: Math.round(fam.value * count * (0.5 + gi * 0.45)),
    release: gi === 2,
  })));
export const WEATHERS = ['Clear Dawn','Sea Breeze','Warm Rain','Fog Bank','Ember Haze','Star Shower','Squall','Glass Calm'];
export const TIDES = ['Low Tide','Rising Tide','High Tide','Falling Tide'];
export const CONDITIONS = WEATHERS.flatMap(w => TIDES.map(t => ({ weather: w, tide: t,
  bite: (w === 'Warm Rain' || w === 'Star Shower' ? 1.35 : w === 'Squall' ? 0.7 : 1) * (t === 'Rising Tide' ? 1.25 : t === 'Low Tide' ? 0.85 : 1) })));
export const COUNTS = { forms: 96, families: 24, morphs: 4, spots: SPOTS.length, lures: LURES.length,
  gear: GEAR.length, contracts: CONTRACTS.length, conditions: CONDITIONS.length };
