// The descent: 11 branching rows of rooms, then the Keeper's door.
// Every row connects forward to its nearest neighbours, so the road
// ahead (and the boss at the end of it) is always readable.
export const NODE_META = {
  battle: { icon: '⚔', label: 'Battle' },
  elite:  { icon: '♛', label: 'Elite' },
  rest:   { icon: '🕯', label: 'Rest' },
  shop:   { icon: '⚖', label: 'Shop' },
  event:  { icon: '?', label: 'Event' },
  boss:   { icon: '☠', label: 'Keeper of Ashes' },
};
const ROW_PLAN = [
  ['battle'],
  ['battle', 'event', 'battle'],
  ['battle', 'shop', 'battle'],
  ['elite', 'battle', 'rest'],
  ['battle', 'event', 'battle', 'shop'],
  ['rest', 'battle', 'elite'],
  ['battle', 'shop', 'battle'],
  ['elite', 'battle', 'event'],
  ['battle', 'rest', 'battle'],
  ['shop', 'battle', 'elite'],
  ['rest', 'rest'],
  ['boss'],
];
export function buildMap(rng) {
  const rows = [];
  const nodes = [];
  ROW_PLAN.forEach((plan, row) => {
    const shuffled = row === 0 || row === ROW_PLAN.length - 1 ? plan : rng.shuffle(plan);
    const rowNodes = shuffled.map((type, col) => {
      const spread = shuffled.length === 1 ? 0.5 : 0.16 + (0.68 * col) / (shuffled.length - 1);
      const node = {
        id: `r${row}c${col}`, row, col, type,
        x: Math.min(0.92, Math.max(0.08, spread + (rng.next() - 0.5) * 0.07)),
        next: [],
      };
      nodes.push(node);
      return node;
    });
    rows.push(rowNodes);
  });
  for (let row = 0; row < rows.length - 1; row++) {
    for (const node of rows[row]) {
      const below = rows[row + 1].slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next = [below[0].id];
      if (below[1] && rng.next() < 0.55) node.next.push(below[1].id);
    }
    // No orphan rooms: every room below has at least one road into it.
    for (const target of rows[row + 1]) {
      if (!rows[row].some((n) => n.next.includes(target.id))) {
        const nearest = rows[row].slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { rows, nodes, byId: Object.fromEntries(nodes.map((n) => [n.id, n])) };
}
export function availableNodes(run) {
  if (!run.currentNodeId) return run.map.rows[0];
  const current = run.map.byId[run.currentNodeId];
  return current.next.map((id) => run.map.byId[id]);
}
