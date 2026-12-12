// Rendering: one function per screen, HTML strings, event delegation
// in main.js via data-action attributes. Legibility first: big intent
// badges, card text readable when the screenshot is shrunk.
import { CARDS, cardFx } from './cards.js';
import { RELICS, intentText, intentHint } from './foes.js';
import { NODE_META, availableNodes } from './reliquary-map.js';
import { cardCost, floorOf } from './engine.js';
import { glyph, foePortrait, keeperPortrait } from './art.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function hpBar(hp, max, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${Math.max(0, hp)} / ${max}</span></div>`;
}
function statusChips(list) {
  const chips = list.filter(([, v]) => v > 0)
    .map(([label, v, cls]) => `<span class="chip ${cls}">${label} ${v}</span>`).join('');
  return chips ? `<div class="chips">${chips}</div>` : '';
}
export function cardHtml(run, card, opts = {}) {
  const def = CARDS[card.id];
  const cost = opts.cost !== undefined ? opts.cost : (run.battle ? cardCost(run, card) : def.cost);
  const affordable = !run.battle || cost <= run.battle.energy;
  const classes = ['card', `kind-${def.kind}`, `rarity-${def.rarity}`];
  if (opts.selected) classes.push('selected');
  if (opts.playable && !affordable) classes.push('unaffordable');
  if (opts.big) classes.push('card-big');
  const angle = opts.angle || 0;
  const lift = opts.lift || 0;
  return `<button type="button" class="${classes.join(' ')}" ${opts.attrs || ''}
      style="--angle:${angle}deg;--lift:${lift}px" title="${esc(def.name)} — ${esc(def.text)}">
    <span class="cost">${cost}</span>
    <span class="card-name">${esc(def.name)}${card.up ? '+' : ''}</span>
    <span class="card-art">${glyph(def.icon, opts.big ? 54 : 40)}</span>
    <span class="card-kind">${def.kind} · ${def.rarity}</span>
    <span class="card-text">${esc(def.text)}</span>
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ''}
  </button>`;
}
function hud(run, ui) {
  const relics = run.relics.map((r) =>
    `<span class="relic" title="${esc(RELICS[r].name)} — ${esc(RELICS[r].text)}">${glyph(RELICS[r].icon, 20)}</span>`).join('');
  return `<header class="hud">
    <div class="hud-brand">🕯 Emberline Reliquary</div>
    <div class="hud-stat" title="Health">❤ ${run.hp}/${run.maxHp}</div>
    <div class="hud-stat" title="Gold">◉ ${run.gold} gold</div>
    <div class="hud-stat" title="Depth">Floor ${floorOf(run)} / 12</div>
    <button class="hud-btn" data-action="deck" title="View your prayer-book">📖 Deck ${run.deck.length}</button>
    <div class="hud-relics">${relics || '<span class="hud-none">no relics yet</span>'}</div>
    <button class="hud-btn" data-action="mute" title="Mute (M)">${ui.muted ? '🔇' : '🔊'}</button>
    <button class="hud-btn" data-action="restart" title="New run (R)">↻</button>
  </header>`;
}
function logHtml(run) {
  return `<div class="log">${run.log.slice(0, 3).map((l) => `<div>${esc(l)}</div>`).join('')}</div>`;
}
function titleScreen(run) {
  return `<main class="screen title-screen">
    <div class="title-art">${keeperPortrait()}</div>
    <div class="title-copy">
      <h1>Emberline<br>Reliquary</h1>
      <p class="tagline">You are the lantern-keeper. The reliquary flooded,
      the prayers got wet, and something at the bottom is still ringing.
      Descend twelve floors of rooms, build your prayer-book card by card,
      read every foe's intent — and put the Keeper of Ashes out.</p>
      <button class="big-btn" data-action="start">Light the lantern — descend</button>
      <div class="howto">
        <div><b>Click a card</b>, then a foe (self-cards play at once)</div>
        <div><b>1–9</b> select card · <b>E / Space</b> end turn · <b>Esc</b> cancel</div>
        <div><b>3 Candlelight</b> a turn · Soaked foes take +50% · Burn ticks down</div>
        <div>Seed <b>${run.seed}</b> — add <code>?seed=42</code> for another descent</div>
      </div>
    </div>
  </main>`;
}
function mapScreen(run) {
  const available = new Set(availableNodes(run).map((n) => n.id));
  const W = 860, H = 612;
  const pos = (n) => ({ x: 70 + n.x * (W - 140), y: 34 + n.row * ((H - 68) / 11) });
  let edges = '';
  for (const node of run.map.nodes) {
    for (const nextId of node.next) {
      const a = pos(node), b = pos(run.map.byId[nextId]);
      const lit = run.visited.includes(node.id) && run.visited.includes(nextId);
      const open = run.currentNodeId === node.id && available.has(nextId);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge${lit ? ' edge-lit' : ''}${open ? ' edge-open' : ''}"/>`;
    }
  }
  const nodes = run.map.nodes.map((node) => {
    const p = pos(node);
    const meta = NODE_META[node.type];
    const state = run.currentNodeId === node.id ? 'here'
      : run.visited.includes(node.id) ? 'done'
      : available.has(node.id) ? 'open' : 'locked';
    return `<button type="button" class="map-node node-${node.type} ${state}"
      style="left:${p.x}px;top:${p.y}px" ${state === 'open' ? `data-action="node" data-id="${node.id}"` : 'disabled'}
      title="${meta.label} — floor ${node.row + 1}">
      <span class="node-icon">${meta.icon}</span>
      <span class="node-label">${node.type === 'boss' ? 'KEEPER' : meta.label}</span>
    </button>`;
  }).join('');
  return `<main class="screen map-screen">
    <div class="map-head">
      <h2>The flooded descent</h2>
      <p>Pick a glowing room. Elites guard relics; rest, shop and event rooms
      shape the run. The <b>Keeper of Ashes</b> waits on floor 12 — that room ends the run.</p>
      <div class="map-legend">${Object.entries(NODE_META).map(([k, m]) =>
        `<span class="legend-${k}">${m.icon} ${m.label}</span>`).join('')}</div>
    </div>
    <div class="map-board" style="width:${W}px;height:${H}px">
      <svg class="map-edges" width="${W}" height="${H}">${edges}</svg>${nodes}
    </div>
    ${logHtml(run)}
  </main>`;
}
function foeHtml(run, foe, index, ui) {
  const dead = foe.hp <= 0;
  const targetable = ui.selected !== null && !dead;
  return `<div class="foe ${dead ? 'foe-dead' : ''} ${targetable ? 'foe-targetable' : ''}" data-foe="${index}">
    ${dead ? '<div class="intent intent-dead">put out</div>' : `
    <div class="intent intent-${foe.intent.kind}" title="${esc(foe.name)} ${intentHint(foe.intent)}: ${esc(foe.intent.label)}">
      <span class="intent-main">${intentText(foe.intent, foe)}</span>
      <span class="intent-label">${esc(foe.intent.label)}</span>
    </div>`}
    <button type="button" class="foe-body" data-action="foe" data-index="${index}" ${dead ? 'disabled' : ''}
      title="${esc(foe.blurb)}">
      ${foePortrait(foe.art, foe.tint)}
    </button>
    <div class="foe-name">${esc(foe.name)}</div>
    ${hpBar(foe.hp, foe.maxHp, 'foe-hp')}
    <div class="foe-status">
      ${foe.block > 0 ? `<span class="chip chip-block">🛡 Block ${foe.block}</span>` : ''}
      ${statusChips([['🔥 Burn', foe.burn, 'chip-burn'], ['💧 Soaked', foe.soaked, 'chip-soaked'],
        ['🌫 Dimmed', foe.dimmed, 'chip-dimmed'], ['▲ Fervour', foe.fervour, 'chip-fervour']])}
    </div>
  </div>`;
}
function battleScreen(run, ui) {
  const b = run.battle;
  const hand = b.hand.map((card, i) => {
    const mid = (b.hand.length - 1) / 2;
    return cardHtml(run, card, {
      playable: true, key: i + 1, selected: ui.selected === i,
      angle: (i - mid) * 4.5, lift: Math.abs(i - mid) * 7,
      attrs: `data-action="card" data-index="${i}"`,
    });
  }).join('');
  const selectedCard = ui.selected !== null ? b.hand[ui.selected] : null;
  return `<main class="screen battle-screen">
    <section class="battle-stage">
      <div class="player-panel">
        <div class="player-art">${keeperPortrait()}</div>
        <div class="foe-name">Lantern-Keeper (you)</div>
        ${hpBar(run.hp, run.maxHp, 'player-hp')}
        <div class="foe-status">
          ${b.playerBlock > 0 ? `<span class="chip chip-block">🛡 Block ${b.playerBlock}</span>` : ''}
          ${statusChips([['💧 Soaked', b.soaked, 'chip-soaked'], ['🌫 Dimmed', b.dimmed, 'chip-dimmed'],
            ['▲ Fervour', b.fervour, 'chip-fervour']])}
        </div>
        <div class="turn-label">Turn ${b.turn} · ${b.nodeType === 'boss' ? 'THE KEEPER' : b.nodeType}</div>
      </div>
      <div class="foes">${b.foes.map((foe, i) => foeHtml(run, foe, i, ui)).join('')}</div>
      <div class="battle-log">${logHtml(run)}
        ${run.message ? `<div class="message">${esc(run.message)}</div>` : ''}
        ${selectedCard ? `<div class="message">Choose a foe for <b>${esc(CARDS[selectedCard.id].name)}</b> — Esc to cancel.</div>` : ''}
      </div>
    </section>
    <section class="hand-row">
      <div class="energy-orb" title="Candlelight — your energy this turn">
        <span class="energy-num">${b.energy}</span><span class="energy-max">/ ${b.maxEnergy}</span>
        <span class="energy-label">CANDLELIGHT</span>
      </div>
      <div class="pile pile-draw" title="Draw pile">📚<b>${b.drawPile.length}</b><span>draw</span></div>
      <div class="hand">${hand || '<div class="hand-empty">No cards in hand — end the turn.</div>'}</div>
      <div class="pile pile-discard" title="Discard pile">🗂<b>${b.discard.length}</b><span>discard</span></div>
      <div class="pile pile-exhaust" title="Exhausted (gone this battle)">✦<b>${b.exhaust.length}</b><span>exhaust</span></div>
      <button type="button" class="end-turn" data-action="end-turn">End Turn<span>E / Space</span></button>
    </section>
  </main>`;
}
function rewardScreen(run) {
  const r = run.reward;
  const choices = r.choices.map((id, i) => cardHtml(run, { id, up: false, uid: -i }, {
    big: true, cost: CARDS[id].cost, attrs: `data-action="reward" data-id="${id}"`,
  })).join('');
  return `<main class="screen choice-screen">
    <h2>The room is quiet</h2>
    <p class="choice-sub">+${r.gold} gold${r.relic ? ` · elite relic: <b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}` : ''}
    · Choose <b>one prayer</b> for your book (${run.deck.length} cards), or skip.</p>
    <div class="choice-cards">${choices}</div>
    <button class="ghost-btn" data-action="reward" data-id="">Skip — keep the book lean</button>
    ${logHtml(run)}
  </main>`;
}
function restScreen(run) {
  const upgradable = run.deck.filter((c) => !c.up);
  const cards = upgradable.map((card) => cardHtml(run, { ...card, up: true }, {
    cost: CARDS[card.id].cost, attrs: `data-action="upgrade" data-uid="${card.uid}"`,
  })).join('');
  const heal = Math.round(run.maxHp * 0.3);
  return `<main class="screen choice-screen">
    <h2>🕯 A dry alcove</h2>
    <p class="choice-sub">Rest, or spend the quiet sharpening one prayer. One choice, then back to the water.</p>
    <button class="big-btn" data-action="rest-heal">Rest — heal ${heal} HP (${run.hp}/${run.maxHp})</button>
    <h3>…or upgrade a card (shown upgraded)</h3>
    <div class="choice-cards choice-cards-many">${cards || '<p>Every prayer is already upgraded.</p>'}</div>
  </main>`;
}
function shopScreen(run) {
  const s = run.shop;
  const cards = s.cards.map((item, i) => `
    <div class="shop-item ${item.sold ? 'sold' : ''}">
      ${cardHtml(run, { id: item.id, up: false, uid: -10 - i }, { big: true, cost: CARDS[item.id].cost,
        attrs: item.sold ? 'disabled' : `data-action="buy-card" data-index="${i}"` })}
      <div class="price">${item.sold ? 'SOLD' : `◉ ${item.price} gold`}</div>
    </div>`).join('');
  const removable = run.deck.map((card) =>
    `<button class="mini-card" data-action="remove-card" data-uid="${card.uid}" ${s.removed ? 'disabled' : ''}
      title="Remove for ${s.removePrice} gold">${esc(CARDS[card.id].name)}${card.up ? '+' : ''} · ${CARDS[card.id].cost}</button>`).join('');
  return `<main class="screen choice-screen">
    <h2>⚖ The ferryman's dry goods</h2>
    <p class="choice-sub">You carry <b>◉ ${run.gold} gold</b>. Buy prayers, a relic, or pay to burn a card out of the book.</p>
    ${run.message ? `<div class="message">${esc(run.message)}</div>` : ''}
    <div class="choice-cards">${cards}
      ${s.relic ? `<div class="shop-item ${s.relic.sold ? 'sold' : ''}">
        <button class="relic-card" data-action="buy-relic" ${s.relic.sold ? 'disabled' : ''}>
          ${glyph(RELICS[s.relic.id].icon, 54)}
          <b>${esc(RELICS[s.relic.id].name)}</b><span>${esc(RELICS[s.relic.id].text)}</span>
        </button><div class="price">${s.relic.sold ? 'SOLD' : `◉ ${s.relic.price} gold`}</div></div>` : ''}
    </div>
    <h3>Burn a card from the book — ◉ ${s.removePrice} ${s.removed ? '(done)' : ''}</h3>
    <div class="mini-cards">${removable}</div>
    <button class="big-btn" data-action="leave">Back to the descent</button>
  </main>`;
}
function eventScreen(run) {
  const ev = run.event;
  return `<main class="screen choice-screen">
    <h2>${esc(ev.title)}</h2>
    <p class="event-body">${esc(ev.body)}</p>
    ${ev.resolved
      ? `<p class="event-result">${esc(ev.resolved)}</p>
         <button class="big-btn" data-action="leave">Descend further</button>`
      : `<div class="event-choices">${ev.choices.map((choice, i) =>
          `<button class="event-choice" data-action="event" data-index="${i}">${esc(choice.label)}</button>`).join('')}</div>`}
    ${logHtml(run)}
  </main>`;
}
function endScreen(run, won) {
  return `<main class="screen choice-screen end-screen">
    <div class="title-art small">${keeperPortrait()}</div>
    <h2>${won ? '☀ The light comes up' : '🌊 The lantern goes out'}</h2>
    <p class="choice-sub">${won
      ? 'The Keeper of Ashes sets his light down, and you carry yours up twelve floors of black water. The reliquary can rest.'
      : `The water keeps the rest. You reached floor ${floorOf(run)} of 12.`}</p>
    <div class="end-stats">
      <span>❤ ${run.hp}/${run.maxHp}</span><span>◉ ${run.gold} gold</span>
      <span>📖 ${run.deck.length} cards</span><span>✦ ${run.relics.length} relics</span>
      <span>⚔ ${run.stats.battles} battles</span><span>🃏 ${run.stats.cardsPlayed} cards played</span>
    </div>
    <button class="big-btn" data-action="restart">New descent (R)</button>
  </main>`;
}
function deckOverlay(run) {
  const sorted = run.deck.slice().sort((a, b) =>
    CARDS[a.id].cost - CARDS[b.id].cost || CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<div class="overlay" data-action="close-deck">
    <div class="deck-panel">
      <h2>📖 Your prayer-book — ${run.deck.length} cards</h2>
      <div class="mini-cards">${sorted.map((card) =>
        `<span class="mini-card static" title="${esc(CARDS[card.id].text)}">${CARDS[card.id].cost} · ${esc(CARDS[card.id].name)}${card.up ? '+' : ''}</span>`).join('')}</div>
      <p>Relics: ${run.relics.length ? run.relics.map((r) => `<b>${esc(RELICS[r].name)}</b> (${esc(RELICS[r].text)})`).join(' · ') : 'none yet — elites guard them.'}</p>
      <button class="ghost-btn" data-action="close-deck">Close (Esc)</button>
    </div>
  </div>`;
}
export function render(run, ui) {
  let body = '';
  if (run.screen === 'title') body = titleScreen(run);
  else if (run.screen === 'map') body = mapScreen(run);
  else if (run.screen === 'battle') body = battleScreen(run, ui);
  else if (run.screen === 'reward') body = rewardScreen(run);
  else if (run.screen === 'rest') body = restScreen(run);
  else if (run.screen === 'shop') body = shopScreen(run);
  else if (run.screen === 'event') body = eventScreen(run);
  else if (run.screen === 'victory') body = endScreen(run, true);
  else if (run.screen === 'defeat') body = endScreen(run, false);
  return `${run.screen === 'title' ? '' : hud(run, ui)}${body}${ui.showDeck ? deckOverlay(run) : ''}`;
}
export { cardFx };
