// Game state: one plain object, created fresh per run. No DOM here.
import { DAY_LENGTH, WORLD_W, WORLD_H } from './data.js';

export function createState(seed) {
  return {
    seed,
    time: 0,            // seconds since run start
    clock: 20,          // seconds into the current day (starts mid-morning)
    day: 1,
    weather: 'clear',
    weatherT: 0,
    player: {
      x: WORLD_W / 2, y: WORLD_H / 2 + 220,
      vx: 0, vy: 0, dir: 1, moving: false,
      speed: 165, attackCd: 0, swing: 0, hurtT: 0, gatherT: 0,
    },
    health: 100, maxHealth: 100,
    hunger: 100, maxHunger: 100,
    stamina: 100,
    morale: 55,         // 0-100: mood; low morale slows stamina regen
    inv: {},            // resource id -> count
    pack: 12,           // inventory slots (count of distinct stacks is capped by slots)
    built: { campfire: 0, shelter: 0, spikewall: 0, snaretrap: 0, raft: 0, beacon: 0 },
    fireFuel: 0,        // seconds of campfire left
    fireLit: false,
    upgrades: [],       // bought upgrade ids
    feats: [],          // earned feat ids
    expedition: 0,      // index of current expedition
    expeditionsDone: [],
    stories: {},        // story id -> choice index taken
    wolves: [], crabs: [], gulls: [],
    nodes: [],          // gatherable nodes in the world
    structures: [],     // placed structures with x,y,hp
    floats: [],         // floating combat/pickup text
    particles: [],
    log: [],            // last event lines for the HUD feed
    stats: {
      gathered: 0, crafted: 0, craftedKinds: new Set(),
      wolvesDriven: 0, fishCaught: 0, healed: 0,
      fireNights: 0, stormsWeathered: 0, wreckLooted: 0,
      storiesSettled: 0, signaled: 0, damageDealt: 0, nightsSurvived: 0,
    },
    won: false, dead: false, deadReason: '',
    rescuedT: 0,
    paused: false, muted: false,
    screen: 'title',    // title | play | craft | build | upgrade | story | feats | over | win | help
    storyId: null,
    craftSel: 0, buildSel: 0, upgSel: 0,
    msg: '', msgT: 0,
    trapT: 0,
  };
}
