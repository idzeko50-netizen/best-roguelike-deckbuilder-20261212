// Run + battle rules. UI-agnostic: every action returns effect events
// ({kind:'damage'|'block'|'heal'|..., target, amount}) for animation.
import { CARDS, STARTER_DECK, makeCard, cardFx, rewardChoices } from './cards.js';
import { FOES, ENCOUNTERS, RELICS } from './foes.js';
import { buildMap, availableNodes } from './reliquary-map.js';
import { makeRng } from './random.js';

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng, screen: 'title',
    hp: 72, maxHp: 72, gold: 60,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], map: buildMap(rng), currentNodeId: null, visited: [],
    battle: null, reward: null, shop: null, event: null,
    log: ['The water is up to the third step. You light the lantern anyway.'],
    stats: { battles: 0, cardsPlayed: 0, goldEarned: 0 },
    message: '',
  };
}
const has = (run, relic) => run.relics.includes(relic);
function say(run, line) { run.log = [line, ...run.log].slice(0, 6); }

export function startDescent(run) { run.screen = 'map'; say(run, 'Choose your road down. The Keeper waits at the bottom.'); }

export function chooseNode(run, nodeId) {
  const node = availableNodes(run).find((n) => n.id === nodeId);
  if (!node) return [];
  run.currentNodeId = node.id;
  run.visited.push(node.id);
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') return startBattle(run, node);
  if (node.type === 'rest') { run.screen = 'rest'; say(run, 'A dry alcove. The candles here still remember being lit.'); }
  if (node.type === 'shop') { openShop(run); }
  if (node.type === 'event') { openEvent(run); }
  return [];
}
export function floorOf(run) {
  return run.currentNodeId ? run.map.byId[run.currentNodeId].row + 1 : 0;
}

// ---------- battle ----------
function spawnFoe(run, key, row) {
  const def = FOES[key];
  const scale = def.boss ? 1 : 1 + row * 0.03;
  const hp = Math.round(def.hp * scale) + run.rng.int(0, 4);
  return { key, name: def.name, art: def.art, tint: def.tint, blurb: def.blurb,
    hp, maxHp: hp, block: 0, burn: 0, soaked: 0, dimmed: 0, fervour: 0,
    moveIdx: run.rng.int(0, def.moves.length - 1), intent: null };
}
function rollIntent(run, foe) {
  const moves = FOES[foe.key].moves;
  foe.intent = moves[foe.moveIdx % moves.length];
  foe.moveIdx += 1;
}
export function startBattle(run, node) {
  const tier = node.type === 'boss' ? 'boss' : node.type === 'elite' ? 'elite'
    : node.row < 4 ? 'early' : 'late';
  const keys = run.rng.pick(ENCOUNTERS[tier]);
  const foes = keys.map((k) => spawnFoe(run, k, node.row));
  foes.forEach((f) => rollIntent(run, f));
  if (has(run, 'drownedBell')) foes.forEach((f) => { f.soaked += 1; });
  run.battle = {
    nodeType: node.type, foes, turn: 1,
    drawPile: run.rng.shuffle(run.deck.slice()), hand: [], discard: [], exhaust: [],
    energy: 3 + (has(run, 'longMatch') ? 1 : 0), maxEnergy: 3,
    playerBlock: has(run, 'brassLantern') ? 6 : 0,
    fervour: has(run, 'emberHeart') ? 1 : 0, soaked: 0, dimmed: 0,
    retainBlock: false, freeUid: null, over: false,
  };
  drawCards(run, 5 + (has(run, 'spareWick') ? 1 : 0));
  if (has(run, 'waxSeal') && run.battle.hand.length) run.battle.freeUid = run.battle.hand[0].uid;
  run.screen = 'battle';
  run.stats.battles += 1;
  say(run, `${foes.map((f) => f.name).join(' and ')} — read their intents, then spend your candlelight.`);
  return [{ kind: 'battleStart' }];
}
export function drawCards(run, n) {
  const b = run.battle;
  for (let i = 0; i < n; i++) {
    if (b.hand.length >= 10) return;
    if (!b.drawPile.length) {
      if (!b.discard.length) return;
      b.drawPile = run.rng.shuffle(b.discard);
      b.discard = [];
      say(run, 'You reshuffle the discard pile into the deck.');
    }
    b.hand.push(b.drawPile.pop());
  }
}
export function cardCost(run, card) {
  return run.battle && run.battle.freeUid === card.uid ? 0 : CARDS[card.id].cost;
}
function hurtFoe(run, foe, raw, events, source) {
  let dmg = raw;
  if (foe.soaked > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked;
  foe.hp -= dmg - blocked;
  events.push({ kind: 'damage', target: foe, amount: dmg - blocked, blocked, source });
  if (foe.hp <= 0) events.push({ kind: 'foeDown', target: foe });
  return dmg - blocked;
}
function hurtPlayer(run, raw, events, source) {
  const b = run.battle;
  let dmg = raw;
  if (b.soaked > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(b.playerBlock, dmg);
  b.playerBlock -= blocked;
  run.hp -= dmg - blocked;
  events.push({ kind: 'playerDamage', amount: dmg - blocked, blocked, source });
}
export function playCard(run, handIndex, targetIndex = 0) {
  const b = run.battle;
  if (!b || b.over) return [];
  const card = b.hand[handIndex];
  if (!card) return [];
  const def = CARDS[card.id];
  const cost = cardCost(run, card);
  if (cost > b.energy) { run.message = 'Not enough Candlelight.'; return []; }
  const living = b.foes.filter((f) => f.hp > 0);
  let targets = [];
  if (def.target === 'foe') {
    const foe = b.foes[targetIndex];
    if (!foe || foe.hp <= 0) { run.message = 'Choose a living foe.'; return []; }
    targets = [foe];
  } else if (def.target === 'all') targets = living;
  b.energy -= cost;
  if (b.freeUid === card.uid) b.freeUid = null;
  b.hand.splice(handIndex, 1);
  run.stats.cardsPlayed += 1;
  run.message = '';
  const fx = cardFx(card);
  const events = [{ kind: 'play', card, targets }];
  let killed = false;
  for (const foe of targets) {
    if (fx.dmg) {
      let base = fx.dmg + b.fervour + (fx.dmgPerBurn ? fx.dmgPerBurn * foe.burn : 0);
      if (b.dimmed > 0) base = Math.floor(base * 0.75);
      for (let h = 0; h < (fx.hits || 1); h++) {
        if (foe.hp > 0) hurtFoe(run, foe, base, events, def.name);
      }
      if (foe.hp <= 0) killed = true;
    }
    if (fx.burn) { foe.burn += fx.burn; events.push({ kind: 'status', target: foe, label: `Burn ${foe.burn}` }); }
    if (fx.soaked) { foe.soaked += fx.soaked; events.push({ kind: 'status', target: foe, label: `Soaked ${foe.soaked}` }); }
    if (fx.dimmed) { foe.dimmed += fx.dimmed; events.push({ kind: 'status', target: foe, label: `Dimmed ${foe.dimmed}` }); }
    if (fx.drawIfBurn && foe.burn > 0) drawCards(run, fx.drawIfBurn);
  }
  if (fx.block || fx.blockPerFoe) {
    const gain = (fx.block || 0) + (fx.blockPerFoe ? fx.blockPerFoe * living.length : 0);
    b.playerBlock += gain;
    events.push({ kind: 'block', amount: gain });
  }
  if (fx.retainBlock) b.retainBlock = true;
  if (fx.fervour) { b.fervour += fx.fervour; events.push({ kind: 'status', target: 'player', label: `Fervour ${b.fervour}` }); }
  if (fx.energy) b.energy += fx.energy;
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); events.push({ kind: 'heal', amount: fx.heal }); }
  if (fx.gold) { run.gold += fx.gold; run.stats.goldEarned += fx.gold; }
  if (fx.selfHarm) hurtPlayer(run, fx.selfHarm, events, def.name);
  if (killed && fx.killEnergy) b.energy += fx.killEnergy;
  if (fx.draw) drawCards(run, fx.draw);
  if (fx.discardRandom && b.hand.length) {
    const at = run.rng.int(0, b.hand.length - 1);
    b.discard.push(b.hand.splice(at, 1)[0]);
  }
  (fx.exhaustSelf ? b.exhaust : b.discard).push(card);
  say(run, `You play ${def.name}${card.up ? '+' : ''}.`);
  events.push(...checkBattleEnd(run));
  return events;
}
export function endTurn(run) {
  const b = run.battle;
  if (!b || b.over) return [];
  const events = [{ kind: 'endTurn' }];
  b.discard.push(...b.hand);
  b.hand = [];
  for (const foe of b.foes) {
    if (foe.hp <= 0) continue;
    if (foe.burn > 0) {
      hurtFoe(run, foe, foe.burn, events, 'Burn');
      foe.burn = Math.max(0, foe.burn - 1);
      if (foe.hp <= 0) continue;
    }
    const move = foe.intent;
    foe.block = 0;
    if (move.kind === 'attack') {
      let each = move.dmg + foe.fervour;
      if (foe.dimmed > 0) each = Math.floor(each * 0.75);
      for (let h = 0; h < (move.hits || 1); h++) hurtPlayer(run, each, events, foe.name);
      say(run, `${foe.name}: ${move.label} for ${each}${move.hits > 1 ? `×${move.hits}` : ''}.`);
    } else if (move.kind === 'guard') {
      foe.block += move.block;
      events.push({ kind: 'foeBlock', target: foe, amount: move.block });
      say(run, `${foe.name}: ${move.label} (+${move.block} Block).`);
    } else if (move.kind === 'buff') {
      foe.fervour += move.fervour;
      events.push({ kind: 'status', target: foe, label: `Fervour ${foe.fervour}` });
      say(run, `${foe.name}: ${move.label}.`);
    } else {
      if (move.soaked) b.soaked += move.soaked;
      if (move.dimmed) b.dimmed += move.dimmed;
      events.push({ kind: 'status', target: 'player', label: move.label });
      say(run, `${foe.name}: ${move.label}. You are ${move.soaked ? 'Soaked' : 'Dimmed'}.`);
    }
    if (foe.soaked > 0) foe.soaked -= 1;
    if (foe.dimmed > 0) foe.dimmed -= 1;
    rollIntent(run, foe);
    if (run.hp <= 0) break;
  }
  events.push(...checkBattleEnd(run));
  if (b.over) return events;
  b.turn += 1;
  b.energy = b.maxEnergy;
  if (!b.retainBlock) b.playerBlock = 0;
  b.retainBlock = false;
  if (b.soaked > 0) b.soaked -= 1;
  if (b.dimmed > 0) b.dimmed -= 1;
  drawCards(run, 5);
  return events;
}
function checkBattleEnd(run) {
  const b = run.battle;
  if (!b || b.over) return [];
  if (run.hp <= 0) {
    b.over = true; run.hp = 0; run.screen = 'defeat';
    say(run, 'The lantern goes out. The water keeps the rest.');
    return [{ kind: 'defeat' }];
  }
  if (b.foes.every((f) => f.hp <= 0)) {
    b.over = true;
    if (has(run, 'saltPouch')) run.hp = Math.min(run.maxHp, run.hp + 3);
    if (b.nodeType === 'boss') {
      run.screen = 'victory';
      say(run, 'The Keeper sets the light down at last. You carry it up.');
      return [{ kind: 'victory' }];
    }
    let gold = b.nodeType === 'elite' ? run.rng.int(38, 55) : run.rng.int(14, 26);
    if (has(run, 'tideCoin')) gold = Math.round(gold * 1.25);
    run.gold += gold;
    run.stats.goldEarned += gold;
    const unowned = Object.keys(RELICS).filter((r) => !run.relics.includes(r));
    run.reward = {
      gold, choices: rewardChoices(run.rng, 3),
      relic: b.nodeType === 'elite' && unowned.length ? run.rng.pick(unowned) : null,
    };
    run.screen = 'reward';
    say(run, `The room is quiet. +${gold} gold. Choose a prayer for the book.`);
    return [{ kind: 'reward', gold }];
  }
  return [];
}
export function pickReward(run, cardId) {
  if (run.screen !== 'reward') return;
  if (cardId) run.deck.push(makeCard(cardId));
  if (run.reward.relic) run.relics.push(run.reward.relic);
  run.reward = null;
  run.screen = 'map';
  say(run, cardId ? `${CARDS[cardId].name} joins the prayer-book (${run.deck.length} cards).` : 'You leave the prayers where they lie.');
}

// ---------- rest / shop / event ----------
export function restHeal(run) {
  const healed = Math.min(run.maxHp - run.hp, Math.round(run.maxHp * 0.3));
  run.hp += healed;
  run.screen = 'map';
  say(run, `You rest by dry candles. +${healed} HP.`);
  return healed;
}
export function restUpgrade(run, uid) {
  const card = run.deck.find((c) => c.uid === uid && !c.up);
  if (!card) return false;
  card.up = true;
  run.screen = 'map';
  say(run, `${CARDS[card.id].name}+ — the words sit heavier now.`);
  return true;
}
function openShop(run) {
  const unowned = Object.keys(RELICS).filter((r) => !run.relics.includes(r));
  run.shop = {
    cards: rewardChoices(run.rng, 3).map((id) => ({
      id, price: CARDS[id].rarity === 'rare' ? 130 : CARDS[id].rarity === 'uncommon' ? 85 : 55,
      sold: false })),
    relic: unowned.length ? { id: run.rng.pick(unowned), price: 150, sold: false } : null,
    removePrice: 50, removed: false,
  };
  run.screen = 'shop';
  say(run, 'A ferryman sells dry things at wet prices.');
}
export function buyShopCard(run, index) {
  const item = run.shop.cards[index];
  if (!item || item.sold || run.gold < item.price) { run.message = 'Not enough gold.'; return false; }
  run.gold -= item.price; item.sold = true;
  run.deck.push(makeCard(item.id));
  run.message = '';
  say(run, `Bought ${CARDS[item.id].name}.`);
  return true;
}
export function buyShopRelic(run) {
  const item = run.shop.relic;
  if (!item || item.sold || run.gold < item.price) { run.message = 'Not enough gold.'; return false; }
  run.gold -= item.price; item.sold = true;
  run.relics.push(item.id);
  run.message = '';
  say(run, `${RELICS[item.id].name} is yours.`);
  return true;
}
export function removeCardAtShop(run, uid) {
  if (run.shop.removed || run.gold < run.shop.removePrice) { run.message = 'Cannot remove now.'; return false; }
  const at = run.deck.findIndex((c) => c.uid === uid);
  if (at < 0) return false;
  run.gold -= run.shop.removePrice;
  run.shop.removed = true;
  const [gone] = run.deck.splice(at, 1);
  say(run, `The ferryman burns ${CARDS[gone.id].name} for you.`);
  return true;
}
export function leaveToMap(run) { run.shop = null; run.event = null; run.screen = 'map'; }

const EVENTS = [
  { title: 'A Drowned Offering Bowl', body: 'Coins glint under black water. Something below is counting them.',
    choices: [
      { label: 'Take 45 gold, lose 6 HP', apply(run) { run.gold += 45; run.hp = Math.max(1, run.hp - 6); return 'Cold fingers close on your wrist. You keep the coins.'; } },
      { label: 'Leave an offering: lose 20 gold, heal 12', apply(run) { run.gold = Math.max(0, run.gold - 20); run.hp = Math.min(run.maxHp, run.hp + 12); return 'The water stills. Your breathing eases.'; } },
    ] },
  { title: 'The Wax Confessional', body: 'A booth of melted votives. A voice asks what you would confess, and what you would cut out.',
    choices: [
      { label: 'Confess: upgrade a random card', apply(run) {
          const plain = run.deck.filter((c) => !c.up);
          if (!plain.length) return 'Nothing left to confess.';
          const card = run.rng.pick(plain); card.up = true;
          return `${CARDS[card.id].name} comes back heavier: ${CARDS[card.id].name}+.`; } },
      { label: 'Cut it out: remove a random starter card', apply(run) {
          const at = run.deck.findIndex((c) => CARDS[c.id].rarity === 'starter');
          if (at < 0) return 'The book is already lean.';
          const [gone] = run.deck.splice(at, 1);
          return `${CARDS[gone.id].name} melts away.`; } },
    ] },
  { title: 'A Stair of Bells', body: 'Each step rings. Ringing back might wake something — or teach you the tune.',
    choices: [
      { label: 'Ring back: gain a random relic, lose 8 HP', apply(run) {
          const unowned = Object.keys(RELICS).filter((r) => !run.relics.includes(r));
          run.hp = Math.max(1, run.hp - 8);
          if (!unowned.length) return 'Only echoes answer.';
          const relic = run.rng.pick(unowned); run.relics.push(relic);
          return `The echo hands you the ${RELICS[relic].name}.`; } },
      { label: 'Descend quietly: heal 8', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 8); return 'You count steps instead of bells.'; } },
    ] },
];
function openEvent(run) {
  run.event = { ...run.rng.pick(EVENTS), resolved: '' };
  run.screen = 'event';
}
export function chooseEvent(run, index) {
  if (!run.event || run.event.resolved) return;
  run.event.resolved = run.event.choices[index].apply(run);
  say(run, run.event.resolved);
}
