// The prayer-book: 24 original cards. Effects are data; battle.js reads them.
// kind: attack | guard | rite. target: foe | self | all.
// fx keys: dmg, hits, block, draw, energy, burn, soaked (vulnerable), dimmed
// (weak), fervour (strength), heal, exhaustSelf, discardRandom, retainBlock.
export const CARDS = {
  kindle:      { name: 'Kindle',        cost: 1, kind: 'attack', target: 'foe',  rarity: 'starter', icon: 'flame',  text: 'Deal 7 damage.', fx: { dmg: 7 }, up: { dmg: 10 } },
  waxShield:   { name: 'Wax Shield',    cost: 1, kind: 'guard',  target: 'self', rarity: 'starter', icon: 'shield', text: 'Gain 6 Block.', fx: { block: 6 }, up: { block: 9 } },
  bellToll:    { name: 'Bell Toll',     cost: 1, kind: 'attack', target: 'foe',  rarity: 'common',  icon: 'bell',   text: 'Deal 4 damage. Apply 2 Soaked.', fx: { dmg: 4, soaked: 2 }, up: { dmg: 6, soaked: 3 } },
  douse:       { name: 'Douse',         cost: 0, kind: 'rite',   target: 'foe',  rarity: 'common',  icon: 'drop',   text: 'Apply 3 Dimmed. Draw 1.', fx: { dimmed: 3, draw: 1 }, up: { dimmed: 4, draw: 1 } },
  pilgrimStep: { name: 'Pilgrim Step',  cost: 0, kind: 'guard',  target: 'self', rarity: 'common',  icon: 'step',   text: 'Gain 3 Block. Draw 1.', fx: { block: 3, draw: 1 }, up: { block: 5, draw: 1 } },
  emberFan:    { name: 'Ember Fan',     cost: 1, kind: 'attack', target: 'all',  rarity: 'common',  icon: 'fan',    text: 'Deal 4 damage to ALL foes. Apply 1 Burn.', fx: { dmg: 4, burn: 1 }, up: { dmg: 6, burn: 2 } },
  tallowWall:  { name: 'Tallow Wall',   cost: 2, kind: 'guard',  target: 'self', rarity: 'common',  icon: 'wall',   text: 'Gain 11 Block.', fx: { block: 11 }, up: { block: 15 } },
  psalmOfOil:  { name: 'Psalm of Oil',  cost: 1, kind: 'rite',   target: 'self', rarity: 'common',  icon: 'oil',    text: 'Gain 1 Fervour. Draw 1.', fx: { fervour: 1, draw: 1 }, up: { fervour: 2, draw: 1 } },
  snuff:       { name: 'Snuff',         cost: 1, kind: 'attack', target: 'foe',  rarity: 'common',  icon: 'snuff',  text: 'Deal 8 damage. If it kills, gain 1 Candlelight.', fx: { dmg: 8, killEnergy: 1 }, up: { dmg: 11, killEnergy: 1 } },
  floodgate:   { name: 'Floodgate',     cost: 2, kind: 'attack', target: 'all',  rarity: 'uncommon',icon: 'wave',   text: 'Deal 9 damage to ALL foes.', fx: { dmg: 9 }, up: { dmg: 13 } },
  reliquaryKey:{ name: 'Reliquary Key', cost: 0, kind: 'rite',   target: 'self', rarity: 'uncommon',icon: 'key',    text: 'Gain 1 Candlelight. Exhaust.', fx: { energy: 1, exhaustSelf: true }, up: { energy: 2, exhaustSelf: true } },
  doubleWick:  { name: 'Double Wick',   cost: 1, kind: 'attack', target: 'foe',  rarity: 'uncommon',icon: 'wick',   text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 }, up: { dmg: 6, hits: 2 } },
  ashVeil:     { name: 'Ash Veil',      cost: 1, kind: 'guard',  target: 'self', rarity: 'uncommon',icon: 'veil',   text: 'Gain 7 Block. Block is kept next turn.', fx: { block: 7, retainBlock: true }, up: { block: 10, retainBlock: true } },
  choirOfBells:{ name: 'Choir of Bells',cost: 2, kind: 'rite',   target: 'all',  rarity: 'uncommon',icon: 'choir',  text: 'Apply 2 Soaked and 2 Dimmed to ALL foes.', fx: { soaked: 2, dimmed: 2 }, up: { soaked: 3, dimmed: 3 } },
  candleTax:   { name: 'Candle Tax',    cost: 1, kind: 'attack', target: 'foe',  rarity: 'uncommon',icon: 'coin',   text: 'Deal 7 damage. Gain 8 gold.', fx: { dmg: 7, gold: 8 }, up: { dmg: 10, gold: 12 } },
  deepBreath:  { name: 'Deep Breath',   cost: 0, kind: 'rite',   target: 'self', rarity: 'uncommon',icon: 'breath', text: 'Draw 2. Discard 1 at random.', fx: { draw: 2, discardRandom: 1 }, up: { draw: 3, discardRandom: 1 } },
  martyrFlame: { name: 'Martyr Flame',  cost: 2, kind: 'attack', target: 'foe',  rarity: 'rare',    icon: 'martyr', text: 'Deal 16 damage. Apply 3 Burn. Lose 3 HP.', fx: { dmg: 16, burn: 3, selfHarm: 3 }, up: { dmg: 22, burn: 4, selfHarm: 3 } },
  sanctuary:   { name: 'Sanctuary',     cost: 2, kind: 'guard',  target: 'self', rarity: 'rare',    icon: 'arch',   text: 'Gain 14 Block. Heal 4.', fx: { block: 14, heal: 4 }, up: { block: 18, heal: 6 } },
  ninthBell:   { name: 'The Ninth Bell',cost: 3, kind: 'attack', target: 'all',  rarity: 'rare',    icon: 'ninth',  text: 'Deal 14 damage to ALL foes. Draw 2.', fx: { dmg: 14, draw: 2 }, up: { dmg: 18, draw: 2 } },
  wickTrimmer: { name: 'Wick Trimmer',  cost: 1, kind: 'attack', target: 'foe',  rarity: 'common',  icon: 'shears', text: 'Deal 5 damage. Draw 1 if foe is Burning.', fx: { dmg: 5, drawIfBurn: 1 }, up: { dmg: 8, drawIfBurn: 1 } },
  saltCircle:  { name: 'Salt Circle',   cost: 1, kind: 'guard',  target: 'self', rarity: 'common',  icon: 'circle', text: 'Gain 4 Block per foe.', fx: { blockPerFoe: 4 }, up: { blockPerFoe: 6 } },
  vowOfEmbers: { name: 'Vow of Embers', cost: 1, kind: 'rite',   target: 'self', rarity: 'uncommon',icon: 'vow',    text: 'Gain 2 Fervour. Exhaust.', fx: { fervour: 2, exhaustSelf: true }, up: { fervour: 3, exhaustSelf: true } },
  drownedHymn: { name: 'Drowned Hymn',  cost: 1, kind: 'attack', target: 'foe',  rarity: 'uncommon',icon: 'hymn',   text: 'Deal 3 damage per Burn on the foe, plus 3.', fx: { dmg: 3, dmgPerBurn: 3 }, up: { dmg: 4, dmgPerBurn: 4 } },
  lastCandle:  { name: 'Last Candle',   cost: 0, kind: 'rite',   target: 'self', rarity: 'rare',    icon: 'candle', text: 'Draw 3. Gain 1 Candlelight. Exhaust.', fx: { draw: 3, energy: 1, exhaustSelf: true }, up: { draw: 3, energy: 2, exhaustSelf: true } },
};
export const STARTER_DECK = ['kindle','kindle','kindle','kindle','waxShield','waxShield','waxShield','waxShield','bellToll','pilgrimStep'];
export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
export function cardDef(instance) { return CARDS[instance.id]; }
export function cardFx(instance) {
  const def = CARDS[instance.id];
  return instance.up ? { ...def.fx, ...def.up } : def.fx;
}
export function cardLabel(instance) {
  const def = CARDS[instance.id];
  return def.name + (instance.up ? '+' : '');
}
let uid = 1;
export function makeCard(id, up = false) { return { uid: uid++, id, up }; }
export function rewardChoices(rng, count = 3) {
  const weighted = [];
  for (const id of REWARD_POOL) {
    const w = CARDS[id].rarity === 'rare' ? 1 : CARDS[id].rarity === 'uncommon' ? 3 : 5;
    for (let i = 0; i < w; i++) weighted.push(id);
  }
  const chosen = [];
  while (chosen.length < count) {
    const id = rng.pick(weighted);
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen;
}
