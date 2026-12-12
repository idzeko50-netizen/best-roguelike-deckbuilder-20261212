// Foes of the flooded reliquary, their intent scripts, and the relics.
// Intent kinds: attack, guard, buff, debuff, summon-less multi-hit attack.
export const FOES = {
  acolyte: { name: 'Drowned Acolyte', hp: 24, art: 'acolyte', tint: '#7fb4a8',
    blurb: 'Still mouthing the responses, underwater.',
    moves: [
      { kind: 'attack', dmg: 7, label: 'Lunges' },
      { kind: 'debuff', dimmed: 2, label: 'Cold Splash' },
      { kind: 'attack', dmg: 5, hits: 2, label: 'Claws Twice' },
      { kind: 'guard', block: 8, label: 'Hides in the Font' },
    ] },
  waxGolem: { name: 'Wax Golem', hp: 30, art: 'golem', tint: '#e0b36a',
    blurb: 'A century of votive candles, walking.',
    moves: [
      { kind: 'guard', block: 12, label: 'Sets Hard' },
      { kind: 'attack', dmg: 11, label: 'Molten Fist' },
      { kind: 'buff', fervour: 2, label: 'Feeds the Wick' },
      { kind: 'attack', dmg: 8, label: 'Slam' },
    ] },
  bellWraith: { name: 'Bell Wraith', hp: 38, art: 'wraith', tint: '#b8a6e8',
    blurb: 'It rings where no bell hangs.',
    moves: [
      { kind: 'debuff', soaked: 2, label: 'Toll of Sorrow' },
      { kind: 'attack', dmg: 9, label: 'Resonance' },
      { kind: 'attack', dmg: 4, hits: 3, label: 'Peal' },
      { kind: 'debuff', dimmed: 2, label: 'Muffled' },
    ] },
  siltHound: { name: 'Silt Hound', hp: 20, art: 'hound', tint: '#9db38a',
    blurb: 'It fetches what the flood took.',
    moves: [
      { kind: 'attack', dmg: 6, hits: 2, label: 'Snaps Twice' },
      { kind: 'attack', dmg: 10, label: 'Drag Under' },
      { kind: 'buff', fervour: 2, label: 'Shakes Off Silt' },
    ] },
  keeper: { name: 'Keeper of Ashes', hp: 96, art: 'keeper', tint: '#e8875a', boss: true,
    blurb: 'The first lantern-keeper. He never put the light down.',
    moves: [
      { kind: 'attack', dmg: 12, label: 'Ashen Verdict' },
      { kind: 'debuff', soaked: 2, dimmed: 1, label: 'Smother' },
      { kind: 'guard', block: 16, label: 'Cloak of Cinders' },
      { kind: 'attack', dmg: 6, hits: 3, label: 'Three Tolls' },
      { kind: 'buff', fervour: 2, label: 'Stokes Himself' },
    ] },
  prioress: { name: 'The Prioress, Drowned', hp: 62, art: 'prioress', tint: '#d98cb0', elite: true,
    blurb: 'She still keeps the hours. All of them, at once.',
    moves: [
      { kind: 'attack', dmg: 10, label: 'Correction' },
      { kind: 'debuff', soaked: 2, label: 'Baptism' },
      { kind: 'attack', dmg: 5, hits: 3, label: 'Rosary of Teeth' },
      { kind: 'guard', block: 14, label: 'Veil of Riverweed' },
    ] },
};
export const ENCOUNTERS = {
  early: [['acolyte'], ['siltHound', 'acolyte'], ['waxGolem'], ['bellWraith']],
  late: [['waxGolem', 'acolyte'], ['bellWraith', 'siltHound'], ['waxGolem', 'bellWraith'], ['acolyte', 'acolyte', 'siltHound']],
  elite: [['prioress'], ['waxGolem', 'bellWraith']],
  boss: [['keeper']],
};
export const RELICS = {
  brassLantern: { name: 'Brass Lantern', icon: 'lantern', text: 'Start each battle with 6 Block.' },
  spareWick:    { name: 'Spare Wick', icon: 'wick', text: 'Draw 1 extra card on turn 1.' },
  tideCoin:     { name: 'Tide Coin', icon: 'coin', text: 'Gain 25% more gold from battles.' },
  emberHeart:   { name: 'Ember Heart', icon: 'heart', text: 'Start each battle with 1 Fervour.' },
  saltPouch:    { name: 'Salt Pouch', icon: 'circle', text: 'Heal 3 HP after each battle.' },
  longMatch:    { name: 'The Long Match', icon: 'flame', text: '+1 Candlelight on turn 1 of each battle.' },
  waxSeal:      { name: 'Wax Seal', icon: 'seal', text: 'The first card in your opening hand costs 0.' },
  drownedBell:  { name: 'Drowned Bell', icon: 'bell', text: 'All foes start Soaked 1.' },
};
export function intentText(move, foe) {
  const fervour = foe ? foe.fervour : 0;
  if (move.kind === 'attack') {
    const each = move.dmg + fervour;
    return move.hits > 1 ? `⚔ ${each}×${move.hits}` : `⚔ ${each}`;
  }
  if (move.kind === 'guard') return `🛡 ${move.block}`;
  if (move.kind === 'buff') return `▲ +${move.fervour} Fervour`;
  const parts = [];
  if (move.soaked) parts.push(`Soaked ${move.soaked}`);
  if (move.dimmed) parts.push(`Dimmed ${move.dimmed}`);
  return `✦ ${parts.join(' · ')}`;
}
export function intentHint(move) {
  return { attack: 'intends to attack', guard: 'intends to guard',
    buff: 'intends to grow stronger', debuff: 'intends to weaken you' }[move.kind];
}
