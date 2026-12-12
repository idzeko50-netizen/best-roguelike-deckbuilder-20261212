// Boot, input (mouse + keyboard), effect floaters and sound wiring.
import { CARDS } from './cards.js';
import {
  newRun, startDescent, chooseNode, playCard, endTurn, pickReward,
  restHeal, restUpgrade, buyShopCard, buyShopRelic, removeCardAtShop,
  leaveToMap, chooseEvent, floorOf,
} from './engine.js';
import { render } from './render.js';
import { sounds, setMuted, isMuted } from './audio.js';
import { seedFromUrl } from './random.js';
import { applyShot } from './shots.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let run = newRun(seedFromUrl());
const ui = { selected: null, showDeck: false, muted: false };
if (params.get('shot')) applyShot(run, params.get('shot'));

function draw() {
  ui.muted = isMuted();
  app.innerHTML = render(run, ui);
}
function floater(text, anchorEl, cls) {
  if (!anchorEl) return;
  const rect = anchorEl.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${rect.left + rect.width / 2}px`;
  el.style.top = `${rect.top + rect.height * 0.3}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}
function showEvents(events) {
  for (const ev of events) {
    if (ev.kind === 'damage' && ev.target) {
      const index = run.battle ? run.battle.foes.indexOf(ev.target) : -1;
      const el = app.querySelector(`[data-foe="${index}"]`);
      floater(ev.amount > 0 ? `-${ev.amount}` : 'blocked', el, 'floater-damage');
      if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
      sounds.hit();
    } else if (ev.kind === 'playerDamage') {
      floater(ev.amount > 0 ? `-${ev.amount}` : 'blocked', app.querySelector('.player-panel'), 'floater-hurt');
      if (ev.amount > 0) sounds.hurt(); else sounds.block();
    } else if (ev.kind === 'block' || ev.kind === 'foeBlock') {
      const el = ev.target
        ? app.querySelector(`[data-foe="${run.battle.foes.indexOf(ev.target)}"]`)
        : app.querySelector('.player-panel');
      floater(`🛡 +${ev.amount}`, el, 'floater-block');
      sounds.block();
    } else if (ev.kind === 'heal') {
      floater(`+${ev.amount} HP`, app.querySelector('.player-panel'), 'floater-heal');
      sounds.heal();
    } else if (ev.kind === 'status') {
      const el = ev.target === 'player' ? app.querySelector('.player-panel')
        : app.querySelector(`[data-foe="${run.battle ? run.battle.foes.indexOf(ev.target) : -1}"]`);
      floater(ev.label, el, 'floater-status');
    } else if (ev.kind === 'play') sounds.card();
    else if (ev.kind === 'endTurn') sounds.turn();
    else if (ev.kind === 'reward') sounds.coin();
    else if (ev.kind === 'victory') sounds.win();
    else if (ev.kind === 'defeat') sounds.lose();
    else if (ev.kind === 'battleStart') sounds.bell();
  }
}
function act(events) {
  ui.selected = null;
  draw();
  showEvents(events || []);
}
function tryPlayCard(index, targetIndex = 0) {
  const card = run.battle && run.battle.hand[index];
  if (!card) return;
  if (CARDS[card.id].target === 'foe' && targetIndex === null) {
    ui.selected = ui.selected === index ? null : index;
    draw();
    return;
  }
  act(playCard(run, index, targetIndex || 0));
}
function restart() {
  const seed = params.get('seed') ? seedFromUrl() : Math.floor(Math.random() * 900000) + 1;
  run = newRun(seed);
  ui.selected = null;
  ui.showDeck = false;
  startDescent(run);
  draw();
}
app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = el.dataset.action;
  if (action === 'start') { startDescent(run); sounds.bell(); draw(); }
  else if (action === 'node') act(chooseNode(run, el.dataset.id));
  else if (action === 'card') {
    const index = Number(el.dataset.index);
    const card = run.battle.hand[index];
    if (CARDS[card.id].target === 'foe') tryPlayCard(index, null);
    else tryPlayCard(index, 0);
  } else if (action === 'foe') {
    if (ui.selected !== null) tryPlayCard(ui.selected, Number(el.dataset.index));
  } else if (action === 'end-turn') act(endTurn(run));
  else if (action === 'reward') { pickReward(run, el.dataset.id || null); sounds.card(); draw(); }
  else if (action === 'rest-heal') { restHeal(run); sounds.heal(); draw(); }
  else if (action === 'upgrade') { restUpgrade(run, Number(el.dataset.uid)); sounds.bell(); draw(); }
  else if (action === 'buy-card') { if (buyShopCard(run, Number(el.dataset.index))) sounds.coin(); draw(); }
  else if (action === 'buy-relic') { if (buyShopRelic(run)) sounds.coin(); draw(); }
  else if (action === 'remove-card') { removeCardAtShop(run, Number(el.dataset.uid)); draw(); }
  else if (action === 'event') { chooseEvent(run, Number(el.dataset.index)); draw(); }
  else if (action === 'leave') { leaveToMap(run); draw(); }
  else if (action === 'deck') { ui.showDeck = true; draw(); }
  else if (action === 'close-deck') { ui.showDeck = false; draw(); }
  else if (action === 'mute') { setMuted(!isMuted()); draw(); }
  else if (action === 'restart') restart();
});
document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape') { ui.selected = null; ui.showDeck = false; draw(); return; }
  if (key === 'm') { setMuted(!isMuted()); draw(); return; }
  if (key === 'r' && run.screen !== 'title') { restart(); return; }
  if (key === 'd') { ui.showDeck = !ui.showDeck; draw(); return; }
  if (run.screen === 'title' && (key === 'enter' || key === ' ')) {
    event.preventDefault(); startDescent(run); draw(); return;
  }
  if (run.screen !== 'battle') return;
  if (key === 'e' || key === ' ') { event.preventDefault(); act(endTurn(run)); return; }
  if (key === 'enter' && ui.selected !== null) {
    const first = run.battle.foes.findIndex((f) => f.hp > 0);
    tryPlayCard(ui.selected, first);
    return;
  }
  const digit = Number(key);
  if (digit >= 1 && digit <= 9 && run.battle.hand[digit - 1]) {
    const card = run.battle.hand[digit - 1];
    if (CARDS[card.id].target === 'foe') tryPlayCard(digit - 1, null);
    else tryPlayCard(digit - 1, 0);
  }
});
draw();
window.__ember = {
  run: () => run,
  state: () => ({
    screen: run.screen, hp: run.hp, gold: run.gold, floor: floorOf(run),
    deck: run.deck.length, relics: run.relics.length, visited: run.visited.length,
    hand: run.battle ? run.battle.hand.length : null,
    energy: run.battle ? run.battle.energy : null,
    foes: run.battle ? run.battle.foes.map((f) => ({ name: f.name, hp: f.hp, intent: f.intent && f.intent.label })) : null,
    draw: run.battle ? run.battle.drawPile.length : null,
    discard: run.battle ? run.battle.discard.length : null,
  }),
};
window.__shotReady = true;
