// World generation: a volcanic island with four zones — beach, palm jungle,
// ash field, and the smoking summit. Deterministic from the seed.
import { makeRng, range } from './rng.js';
import { WORLD_W, WORLD_H } from './data.js';

export function zoneAt(x, y) {
  // Summit cone in the north-centre; beach ring at the south edge.
  const dx = (x - WORLD_W / 2) / 560;
  const dy = (y - 300) / 380;
  const d = Math.sqrt(dx * dx + dy * dy);
  if (d < 0.55) return 'summit';
  if (d < 1.15) return 'ash';
  if (y > WORLD_H - 260) return 'beach';
  return 'jungle';
}

export function groundColor(zone, rng) {
  const j = () => (rng() - 0.5) * 14;
  if (zone === 'summit') return `rgb(${92 + j()},${74 + j()},${66 + j()})`;
  if (zone === 'ash') return `rgb(${112 + j()},${104 + j()},${96 + j()})`;
  if (zone === 'beach') return `rgb(${196 + j()},${172 + j()},${128 + j()})`;
  return `rgb(${74 + j()},${104 + j()},${62 + j()})`;
}

export function generateWorld(state) {
  const rng = makeRng(state.seed);
  const nodes = [];
  const spots = [
    ['driftwood', 46, 'beach'], ['driftwood', 14, 'jungle'],
    ['basalt', 26, 'ash'], ['basalt', 10, 'summit'],
    ['flint', 16, 'ash'], ['flint', 6, 'summit'],
    ['emberberry', 18, 'jungle'], ['emberberry', 8, 'ash'],
    ['kelp', 22, 'beach'], ['fish', 14, 'beach'],
    ['sulfur', 14, 'summit'], ['sulfur', 6, 'ash'],
    ['herb', 16, 'jungle'], ['herb', 6, 'ash'],
  ];
  for (const [kind, count, zone] of spots) {
    for (let i = 0; i < count; i++) {
      let x = 0, y = 0, tries = 0;
      do {
        x = range(rng, 90, WORLD_W - 90);
        y = range(rng, 90, WORLD_H - 90);
        tries++;
      } while (zoneAt(x, y) !== zone && tries < 40);
      nodes.push({ kind, x, y, amt: kind === 'basalt' ? 3 : kind === 'driftwood' ? 3 : 2, max: 3, bob: rng() * 6.28 });
    }
  }
  state.nodes = nodes;
  // Camp: the safe clearing south-centre, where structures go.
  state.camp = { x: WORLD_W / 2, y: WORLD_H / 2 + 220 };
  // The wreck on the reef, east shore — reachable only by raft.
  state.wreck = { x: WORLD_W - 130, y: WORLD_H - 120, looted: false };
  // Castaways, one per zone.
  state.castaways = [
    { id: 'old', x: WORLD_W / 2 + 40, y: 300, found: false },
    { id: 'kid', x: 260, y: WORLD_H / 2, found: false },
    { id: 'doc', x: WORLD_W - 300, y: 620, found: false },
  ];
  // Volcano vent: lava glow at the summit.
  state.vent = { x: WORLD_W / 2, y: 300 };
  // Creatures at start: crabs on the beach, one wolf far north.
  state.crabs = [];
  for (let i = 0; i < 5; i++) {
    state.crabs.push({ x: range(rng, 150, WORLD_W - 150), y: range(rng, WORLD_H - 240, WORLD_H - 80), hp: 14, maxHp: 14, t: rng() * 10 });
  }
  state.wolves = [];
  state.gulls = [];
  for (let i = 0; i < 4; i++) {
    state.gulls.push({ x: range(rng, 100, WORLD_W - 100), y: range(rng, 100, 500), t: rng() * 10, phase: rng() * 6.28 });
  }
  // Decorative palms and rocks, seeded and stable.
  state.decor = [];
  for (let i = 0; i < 90; i++) {
    const x = range(rng, 60, WORLD_W - 60);
    const y = range(rng, 60, WORLD_H - 60);
    const z = zoneAt(x, y);
    state.decor.push({ x, y, kind: z === 'jungle' ? 'palm' : z === 'beach' ? 'rock' : 'crag', s: range(rng, 0.7, 1.4) });
  }
}
