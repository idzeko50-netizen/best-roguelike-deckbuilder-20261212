// Deterministic screenshot scenes, reached only through real rules:
// a greedy autoplayer clicks through map, battle, reward, rest, shop
// and event screens with the same engine calls a person makes.
import { CARDS, cardFx } from './cards.js';
import { availableNodes } from './reliquary-map.js';
import {
  startDescent, chooseNode, playCard, endTurn, pickReward,
  restHeal, restUpgrade, leaveToMap, chooseEvent, buyShopCard, cardCost,
} from './engine.js';

function incomingDamage(run) {
  return run.battle.foes.filter((f) => f.hp > 0 && f.intent.kind === 'attack')
    .reduce((sum, f) => sum + (f.intent.dmg + f.fervour) * (f.intent.hits || 1), 0);
}
export function autoPlayBattleTurn(run) {
  const b = run.battle;
  let guard = 0;
  while (run.screen === 'battle' && guard++ < 30) {
    const playable = b.hand.map((card, i) => ({ card, i, def: CARDS[card.id], fx: cardFx(card) }))
      .filter(({ card }) => cardCost(run, card) <= b.energy);
    if (!playable.length) break;
    const living = b.foes.map((f, i) => ({ f, i })).filter(({ f }) => f.hp > 0);
    const weakest = living.slice().sort((a, c) => a.f.hp - c.f.hp)[0];
    const score = ({ def, fx }) => {
      let s = (fx.dmg || 0) * (fx.hits || 1) * (def.target === 'all' ? living.length : 1);
      if (fx.dmg && weakest && fx.dmg >= weakest.f.hp + weakest.f.block) s += 30; // lethal
      if (fx.block && incomingDamage(run) > b.playerBlock) s += fx.block * (incomingDamage(run) > b.playerBlock + 7 ? 1.9 : 1.1);
      if (fx.draw) s += fx.draw * 3;
      if (fx.energy) s += fx.energy * 4;
      if (fx.fervour) s += fx.fervour * 4;
      if (fx.soaked || fx.dimmed || fx.burn) s += 4;
      if (def.cost === 0) s += 2;
      return s;
    };
    playable.sort((a, c) => score(c) - score(a));
    const best = playable[0];
    if (score(best) <= 0 && b.energy > 0 && playable.every((p) => p.def.kind === 'guard')) break;
    playCard(run, best.i, weakest ? weakest.i : 0);
  }
  if (run.screen === 'battle') endTurn(run);
}
export function autoPlayBattle(run, maxTurns = 40) {
  let turns = 0;
  while (run.screen === 'battle' && turns++ < maxTurns) autoPlayBattleTurn(run);
}
function chooseRoad(run) {
  const options = availableNodes(run);
  const byType = (type) => options.find((n) => n.type === type);
  if (run.hp < run.maxHp * 0.5 && byType('rest')) return byType('rest');
  if (run.hp > run.maxHp * 0.85 && byType('elite')) return byType('elite');
  return byType('battle') || byType('elite') || byType('rest') || options[0];
}
export function autoAdvance(run, stopWhen, maxSteps = 300) {
  let steps = 0;
  while (!stopWhen(run) && steps++ < maxSteps) {
    if (run.screen === 'title') startDescent(run);
    else if (run.screen === 'map') chooseNode(run, chooseRoad(run).id);
    else if (run.screen === 'battle') autoPlayBattle(run);
    else if (run.screen === 'reward') {
      const best = run.reward.choices.slice().sort((a, b) =>
        ((cardFx({ id: b }).dmg || 0) + (cardFx({ id: b }).block || 0)) -
        ((cardFx({ id: a }).dmg || 0) + (cardFx({ id: a }).block || 0)))[0];
      pickReward(run, best);
    } else if (run.screen === 'rest') {
      if (run.hp < run.maxHp * 0.78) restHeal(run);
      else {
        const plain = run.deck.find((c) => !c.up);
        if (plain) restUpgrade(run, plain.uid); else restHeal(run);
      }
    } else if (run.screen === 'shop') {
      const affordable = run.shop.cards.findIndex((c) => !c.sold && c.price <= run.gold - 20);
      if (affordable >= 0) buyShopCard(run, affordable);
      leaveToMap(run);
    } else if (run.screen === 'event') {
      if (!run.event.resolved) chooseEvent(run, run.hp < run.maxHp * 0.6 ? 1 : 0);
      else leaveToMap(run);
    } else break; // victory / defeat
  }
  return run;
}
export function applyShot(run, shot) {
  if (shot === 'title') return run;
  if (shot === 'map') {
    // Two rooms in: a lit road behind, open rooms ahead, boss below.
    let rooms = 0;
    autoAdvance(run, (r) => r.screen === 'map' && (rooms = r.visited.length) >= 2);
    if (run.screen !== 'map') autoAdvance(run, (r) => r.screen === 'map' || r.screen === 'defeat');
    return run;
  }
  if (shot === 'reward') {
    autoAdvance(run, (r) => r.screen === 'reward' || r.screen === 'defeat');
    return run;
  }
  if (shot === 'boss') {
    autoAdvance(run, (r) => (r.screen === 'battle' && r.battle.nodeType === 'boss')
      || r.screen === 'defeat' || r.screen === 'victory');
    return run;
  }
  // cover: a mid-run battle against two foes, one card already played
  // so Block/statuses show, hand and Candlelight still readable.
  autoAdvance(run, (r) => r.screen === 'defeat' || r.screen === 'victory'
    || (r.screen === 'battle' && r.battle.foes.filter((f) => f.hp > 0).length >= 2 && r.visited.length >= 3));
  if (run.screen === 'battle') {
    const b = run.battle;
    // One card played: a status on a foe if we have it, else Block up.
    const cheap = (c) => CARDS[c.id].cost <= 1;
    const statusAt = b.hand.findIndex((c) => cheap(c) && (() => { const fx = cardFx(c); return fx.soaked || fx.burn || fx.dimmed; })());
    const guardAt = b.hand.findIndex((c) => cheap(c) && CARDS[c.id].kind === 'guard');
    if (statusAt >= 0) playCard(run, statusAt, 0);
    else if (guardAt >= 0) playCard(run, guardAt, 0);
  }
  return run;
}
