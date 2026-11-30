// Screenshot staging: ?shot=1..4 puts the game in a fixed, readable scene
// so the maker's screenshots show the game at its best. Deterministic per seed.
import { addItem } from './systems.js';

export function stageShot(state, n) {
  const p = state.player;
  state.weatherT = 9999; // staged weather must not roll mid-screenshot
  if (n === 1) {
    // COVER — day, camp built, gathering, wolf in the distance, HUD full.
    state.clock = 30; state.weather = 'clear'; state.day = 2;
    p.x = state.camp.x - 40; p.y = state.camp.y + 30;
    state.built.campfire = 1; state.fireLit = true; state.fireFuel = 87;
    state.built.shelter = 1; state.built.spikewall = 1;
    state.structures.push(
      { kind: 'campfire', x: state.camp.x, y: state.camp.y + 40, hp: 100 },
      { kind: 'shelter', x: state.camp.x + 70, y: state.camp.y + 90, hp: 100 },
      { kind: 'spikewall', x: state.camp.x - 90, y: state.camp.y + 60, hp: 120 },
    );
    addItem(state, 'driftwood', 6); addItem(state, 'basalt', 4); addItem(state, 'flint', 2);
    addItem(state, 'emberberry', 5); addItem(state, 'kelp', 3); addItem(state, 'fish', 2);
    addItem(state, 'stoneaxe', 1); addItem(state, 'torch', 1);
    state.health = 92; state.hunger = 78; state.stamina = 84; state.morale = 71;
    state.expedition = 2; state.feats = ['f_firstwood', 'f_fire', 'f_night1', 'f_builder'];
    state.wolves.push({ x: p.x + 320, y: p.y - 140, hp: 22, maxHp: 30, t: 0, flee: 0, biteCd: 0 });
    state.log.unshift('Expedition done: Kindle the Beacon Fire!');
    state.log.unshift('Crafted Stone Axe.');
    state.log.unshift('A wolf circles the treeline…');
  } else if (n === 2) {
    // NIGHT — campfire glow, wolves closing in, hunger low, flare in hand.
    state.clock = 105; state.weather = 'ashfall'; state.day = 3;
    p.x = state.camp.x; p.y = state.camp.y - 10;
    state.built.campfire = 1; state.fireLit = true; state.fireFuel = 41;
    state.built.shelter = 1; state.built.spikewall = 1;
    state.structures.push(
      { kind: 'campfire', x: state.camp.x, y: state.camp.y + 40, hp: 100 },
      { kind: 'shelter', x: state.camp.x + 70, y: state.camp.y + 90, hp: 100 },
      { kind: 'spikewall', x: state.camp.x - 90, y: state.camp.y + 60, hp: 120 },
    );
    addItem(state, 'driftwood', 3); addItem(state, 'sulfur', 4); addItem(state, 'flare', 1);
    addItem(state, 'spear', 1); addItem(state, 'bandage', 2); addItem(state, 'stew', 1);
    addItem(state, 'torch', 1);
    state.health = 64; state.hunger = 41; state.stamina = 52; state.morale = 38;
    state.expedition = 3; state.feats = ['f_firstwood', 'f_fire', 'f_night1', 'f_wolf', 'f_builder', 'f_cook'];
    state.wolves.push(
      { x: p.x - 180, y: p.y - 90, hp: 30, maxHp: 30, t: 0, flee: 0, biteCd: 0 },
      { x: p.x + 210, y: p.y + 60, hp: 18, maxHp: 30, t: 0, flee: 0, biteCd: 0 },
    );
    state.log.unshift('Eyes in the dark. Wolves.');
    state.log.unshift('Weather: Ashfall.');
    state.log.unshift('Feed the fire before it dies.');
  } else if (n === 3) {
    // CRAFTING — the craft menu open over a busy day camp, storm coming.
    state.clock = 55; state.weather = 'storm'; state.day = 4;
    p.x = state.camp.x - 20; p.y = state.camp.y + 20;
    state.built.campfire = 1; state.fireLit = true; state.fireFuel = 120;
    state.built.shelter = 1; state.built.spikewall = 2; state.built.snaretrap = 1;
    state.structures.push(
      { kind: 'campfire', x: state.camp.x, y: state.camp.y + 40, hp: 100 },
      { kind: 'shelter', x: state.camp.x + 70, y: state.camp.y + 90, hp: 100 },
      { kind: 'spikewall', x: state.camp.x - 90, y: state.camp.y + 60, hp: 120 },
      { kind: 'snaretrap', x: state.camp.x + 150, y: state.camp.y - 40, hp: 100 },
    );
    addItem(state, 'driftwood', 9); addItem(state, 'basalt', 7); addItem(state, 'flint', 5);
    addItem(state, 'kelp', 6); addItem(state, 'sulfur', 5); addItem(state, 'herb', 4);
    addItem(state, 'emberberry', 4); addItem(state, 'fish', 3);
    addItem(state, 'stoneaxe', 1); addItem(state, 'stonepick', 1); addItem(state, 'spear', 1);
    addItem(state, 'rope', 2);
    state.health = 88; state.hunger = 66; state.stamina = 91; state.morale = 64;
    state.expedition = 4; state.upgrades = ['u_axe2', 'u_fire2', 'u_pack'];
    state.feats = ['f_firstwood', 'f_fire', 'f_night1', 'f_wolf', 'f_builder', 'f_cook', 'f_upgrader', 'f_fisher'];
    state.screen = 'craft';
    state.craftSel = 11;
    state.log.unshift('Weather: ASH STORM.');
    state.log.unshift('Upgrade: Keen Axe Edge.');
  } else if (n === 4) {
    // FINALE — the summit beacon, smoke rising, rescue at hand.
    state.clock = 25; state.weather = 'clear'; state.day = 6;
    p.x = state.vent.x + 60; p.y = state.vent.y + 130;
    state.built.beacon = 1; state.built.campfire = 1; state.built.shelter = 1;
    state.structures.push({ kind: 'beacon', x: state.vent.x, y: state.vent.y + 60, hp: 100 });
    addItem(state, 'sulfur', 6); addItem(state, 'smokesignal', 1); addItem(state, 'flare', 1);
    addItem(state, 'driftwood', 4); addItem(state, 'emberberry', 3); addItem(state, 'bandage', 1);
    addItem(state, 'spear', 1); addItem(state, 'bow', 1); addItem(state, 'torch', 1);
    state.health = 96; state.hunger = 82; state.stamina = 95; state.morale = 88;
    state.expedition = 7; state.smokeSignal = true; // smoke column, no win overlay
    state.stats.storiesSettled = 3;
    state.stories = { old: 0, kid: 0, doc: 1 };
    state.feats = ['f_firstwood', 'f_fire', 'f_night1', 'f_night3', 'f_wolf', 'f_pack', 'f_builder', 'f_walled', 'f_story', 'f_story3', 'f_upgrader', 'f_full'];
    state.log.unshift('Black smoke climbs into the sky. Somewhere, a ship turns.');
    state.log.unshift('Expedition done: Smoke on the Summit!');
    state.log.unshift('Peacemaker: all three castaway stories settled.');
  }
}
