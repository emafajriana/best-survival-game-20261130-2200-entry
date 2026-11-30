// Systems: the rules of the island. Pure logic over state; render reads it.
import { RESOURCES, RECIPES, UPGRADES, EXPEDITIONS, FEATS, STORIES, DAY_LENGTH, WORLD_W, WORLD_H } from './data.js';
import { makeRng } from './rng.js';

export function isNight(state) {
  const t = state.clock % DAY_LENGTH;
  return t >= DAY_LENGTH / 2;
}
export function dayFrac(state) {
  return (state.clock % DAY_LENGTH) / DAY_LENGTH;
}
export function hasUpgrade(state, id) {
  return state.upgrades.includes(id);
}
export function upgradeStat(state, key) {
  let v = 0;
  for (const id of state.upgrades) {
    const u = UPGRADES.find((x) => x.id === id);
    if (u && u.apply[key] !== undefined) v += u.apply[key];
  }
  return v;
}
export function invCount(state, id) {
  return state.inv[id] || 0;
}
export function invUsed(state) {
  return Object.keys(state.inv).filter((k) => state.inv[k] > 0).length;
}
export function canCarry(state, id) {
  if (state.inv[id] > 0) return true;
  return invUsed(state) < state.pack + upgradeStat(state, 'pack');
}
export function addItem(state, id, n) {
  if (n <= 0) return 0;
  if (!canCarry(state, id)) { setMsg(state, 'Pack is full!'); return 0; }
  state.inv[id] = (state.inv[id] || 0) + n;
  return n;
}
export function removeItem(state, id, n) {
  if ((state.inv[id] || 0) < n) return false;
  state.inv[id] -= n;
  if (state.inv[id] <= 0) delete state.inv[id];
  return true;
}
export function canAfford(state, cost) {
  return Object.entries(cost).every(([id, n]) => invCount(state, id) >= n);
}
export function payCost(state, cost) {
  if (!canAfford(state, cost)) return false;
  for (const [id, n] of Object.entries(cost)) removeItem(state, id, n);
  return true;
}
export function setMsg(state, msg) {
  state.msg = msg; state.msgT = 3;
}
export function addLog(state, line) {
  state.log.unshift(line);
  if (state.log.length > 5) state.log.pop();
}
export function addFloat(state, x, y, text, color) {
  state.floats.push({ x, y, text, color: color || '#fff', t: 1.4 });
}

// --- gathering: click a node to harvest it ---
export function gatherNode(state, node) {
  const p = state.player;
  const d = Math.hypot(node.x - p.x, node.y - p.y);
  if (d > 70) { setMsg(state, 'Too far — walk closer.'); return false; }
  if (p.gatherT > 0) return false;
  p.gatherT = 0.45;
  let n = 1;
  if (node.kind === 'driftwood') n = hasUpgrade(state, 'u_axe2') ? 3 : (state.inv.stoneaxe ? 2 : 1);
  if (node.kind === 'basalt') n = hasUpgrade(state, 'u_pick2') ? 3 : (state.inv.stonepick ? 2 : 1);
  if (node.kind === 'fish') n = (state.inv.fishnet ? 2 : 1) + upgradeStat(state, 'netBonus');
  if (hasUpgrade(state, 'u_luck') && Math.random() < 0.25) n *= 2;
  node.amt -= 1;
  if (!addItem(state, node.kind, n)) return false;
  state.stats.gathered += n;
  if (node.kind === 'fish') state.stats.fishCaught += n;
  addFloat(state, node.x, node.y - 20, `+${n} ${RESOURCES[node.kind].name}`, RESOURCES[node.kind].color);
  if (node.amt <= 0) {
    state.nodes.splice(state.nodes.indexOf(node), 1);
    // The island regrows: a new node of the same kind sprouts elsewhere.
    const rng = makeRng(state.seed + state.stats.gathered * 7919);
    state.nodes.push({ kind: node.kind, x: 90 + rng() * (WORLD_W - 180), y: 90 + rng() * (WORLD_H - 180), amt: 3, max: 3, bob: 0 });
  }
  return true;
}

// --- crafting ---
export function craft(state, recipeId) {
  const r = RECIPES.find((x) => x.id === recipeId);
  if (!r) return false;
  if (r.kind === 'structure') return buildStructure(state, recipeId);
  if (!canAfford(state, r.cost)) { setMsg(state, `Need ${Object.entries(r.cost).map(([k, v]) => `${v} ${RESOURCES[k]?.name || k}`).join(', ')}`); return false; }
  if (r.kind === 'tool' && state.inv[recipeId]) { setMsg(state, 'You already carry one.'); return false; }
  payCost(state, r.cost);
  addItem(state, recipeId, 1);
  state.stats.crafted += 1;
  state.stats.craftedKinds.add(recipeId);
  addLog(state, `Crafted ${r.name}.`);
  return true;
}

export function buildStructure(state, recipeId) {
  const r = RECIPES.find((x) => x.id === recipeId);
  if (!r || r.kind !== 'structure') return false;
  if (!canAfford(state, r.cost)) { setMsg(state, 'Not enough materials.'); return false; }
  const camp = state.camp;
  if (recipeId === 'beacon') {
    // The beacon belongs on the summit, not at camp.
    const d = Math.hypot(state.player.x - state.vent.x, state.player.y - state.vent.y);
    if (d > 260) { setMsg(state, 'The beacon must be built on the summit, by the vent.'); return false; }
  } else if (recipeId === 'raft') {
    const d = Math.hypot(state.player.x - state.wreck.x, state.player.y - state.wreck.y);
    if (d > 320) { setMsg(state, 'Build the raft at the shore, near the wreck.'); return false; }
  }
  payCost(state, r.cost);
  state.built[recipeId] = (state.built[recipeId] || 0) + 1;
  const px = recipeId === 'beacon' ? state.vent.x : recipeId === 'raft' ? state.wreck.x - 60 : camp.x + (state.built[recipeId] - 1) * 70 - 60;
  const py = recipeId === 'beacon' ? state.vent.y + 60 : recipeId === 'raft' ? state.wreck.y + 40 : camp.y + 90;
  state.structures.push({ kind: recipeId, x: px, y: py, hp: recipeId === 'spikewall' ? 60 * (1 + upgradeStat(state, 'wallHp')) : 100 });
  if (recipeId === 'campfire') { state.fireLit = true; state.fireFuel = Math.max(state.fireFuel, 60); }
  state.stats.crafted += 1;
  state.stats.craftedKinds.add(recipeId);
  addLog(state, `Built ${r.name}.`);
  return true;
}

// --- eating / using items ---
export function useItem(state, id) {
  const p = state.player;
  if (id === 'bandage' || id === 'poultice') {
    if (state.health >= state.maxHealth) { setMsg(state, 'Already at full health.'); return false; }
    const heal = id === 'bandage' ? 25 : 40;
    if (!removeItem(state, id, 1)) return false;
    state.health = Math.min(state.maxHealth, state.health + heal);
    state.stats.healed += 1;
    addFloat(state, p.x, p.y - 30, `+${heal} HP`, '#7be382');
    return true;
  }
  if (id === 'stew' || id === 'smokedfish') {
    const food = id === 'stew' ? 45 : 35;
    if (!removeItem(state, id, 1)) return false;
    state.hunger = Math.min(state.maxHunger, state.hunger + food);
    if (id === 'stew') state.health = Math.min(state.maxHealth, state.health + 10);
    addFloat(state, p.x, p.y - 30, `+${food} food`, '#ffc46b');
    return true;
  }
  if (id === 'emberberry' || id === 'fish') {
    const food = id === 'emberberry' ? 12 : (hasUpgrade(state, 'u_stomach') ? 10 : 8);
    if (!removeItem(state, id, 1)) return false;
    state.hunger = Math.min(state.maxHunger, state.hunger + food);
    addFloat(state, p.x, p.y - 30, `+${food} food`, '#ffc46b');
    return true;
  }
  if (id === 'flare') {
    if (!removeItem(state, id, 1)) return false;
    for (const w of state.wolves) w.flee = 6;
    addLog(state, 'The flare screams white — the wolves scatter.');
    return true;
  }
  if (id === 'smokesignal') {
    if (!state.built.beacon) { setMsg(state, 'You need the signal beacon first.'); return false; }
    if (!removeItem(state, id, 1)) return false;
    state.stats.signaled += 1;
    addLog(state, 'Black smoke climbs into the sky. Somewhere, a ship turns.');
    return true;
  }
  setMsg(state, 'Nothing to do with that here.');
  return false;
}

// --- upgrades ---
export function buyUpgrade(state, id) {
  const u = UPGRADES.find((x) => x.id === id);
  if (!u || state.upgrades.includes(id)) return false;
  // Upgrade costs may name crafted items (stew, poultice) as well as resources.
  const ok = Object.entries(u.cost).every(([k, n]) => invCount(state, k) >= n);
  if (!ok) { setMsg(state, 'Not enough materials for that upgrade.'); return false; }
  for (const [k, n] of Object.entries(u.cost)) removeItem(state, k, n);
  state.upgrades.push(id);
  if (u.apply.maxHealth) state.maxHealth += u.apply.maxHealth;
  if (u.apply.maxHunger) state.maxHunger += u.apply.maxHunger;
  addLog(state, `Upgrade: ${u.name}.`);
  return true;
}

// --- castaway stories ---
export function settleStory(state, storyId, choiceIdx) {
  const story = STORIES.find((x) => x.id === storyId);
  if (!story || state.stories[storyId] !== undefined) return false;
  const choice = story.choices[choiceIdx];
  if (!choice) return false;
  if (!canAfford(state, choice.cost)) { setMsg(state, 'You cannot pay that price yet.'); return false; }
  payCost(state, choice.cost);
  for (const [k, v] of Object.entries(choice.gain)) {
    if (k === 'morale') state.morale = Math.max(0, Math.min(100, state.morale + v));
    else addItem(state, k, v);
  }
  state.stories[storyId] = choiceIdx;
  state.stats.storiesSettled += 1;
  addLog(state, `${story.name}: ${choice.result}`);
  return true;
}

// --- damage model: hits land on health, but also on shelter, walls and tools ---
export function damagePlayer(state, amount, source) {
  if (state.dead || state.won) return;
  // The ember cloak halves storm damage; a lit campfire nearby halves wolf damage at night.
  let dmg = amount;
  if (source === 'storm') dmg *= (1 - upgradeStat(state, 'stormResist'));
  if (source === 'wolf' && state.fireLit && isNight(state)) dmg *= 0.7;
  state.health -= dmg;
  state.player.hurtT = 0.5;
  addFloat(state, state.player.x, state.player.y - 34, `-${Math.round(dmg)}`, '#ff6b5e');
  if (state.health <= 0) {
    state.health = 0;
    state.dead = true;
    state.deadReason = source === 'hunger' ? 'Starved on the ash shore.' : source === 'storm' ? 'Lost to the ash storm.' : 'Taken by the ember wolves.';
    state.screen = 'over';
  }
}

export function damageStructure(state, s, amount) {
  s.hp -= amount;
  if (s.hp <= 0) {
    state.structures.splice(state.structures.indexOf(s), 1);
    state.built[s.kind] = Math.max(0, (state.built[s.kind] || 0) - 1);
    if (s.kind === 'campfire') { state.fireLit = false; state.fireFuel = 0; }
    addLog(state, `Your ${s.kind} was destroyed!`);
  }
}

// --- the tick: one frame of island life ---
export function tick(state, dt, input) {
  if (state.paused || state.dead || state.won) return;
  state.time += dt;
  const prevClock = state.clock;
  state.clock += dt;
  if (state.clock >= DAY_LENGTH) {
    state.clock -= DAY_LENGTH;
    state.day += 1;
    state.stats.nightsSurvived += 1;
    if (state.fireLit && state.fireFuel > 0) state.stats.fireNights += 1;
    addLog(state, `Dawn of day ${state.day}. The volcano smokes on.`);
  }
  // Weather rolls every ~25 seconds.
  state.weatherT -= dt;
  if (state.weatherT <= 0) {
    state.weatherT = 22 + Math.random() * 14;
    const roll = Math.random();
    const next = roll < 0.5 ? 'clear' : roll < 0.7 ? 'ashfall' : roll < 0.88 ? 'rain' : 'storm';
    if (next !== state.weather) { state.weather = next; addLog(state, `Weather: ${next === 'storm' ? 'ASH STORM' : next}.`); }
  }
  const night = isNight(state);
  const p = state.player;
  p.attackCd = Math.max(0, p.attackCd - dt);
  p.gatherT = Math.max(0, p.gatherT - dt);
  p.hurtT = Math.max(0, p.hurtT - dt);
  p.swing = Math.max(0, p.swing - dt * 3);
  // Movement: WASD / arrows, stamina drains on sprint (shift), regen by morale.
  let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const len = Math.hypot(mx, my);
  if (len > 0) { mx /= len; my /= len; }
  const sprint = input.sprint && state.stamina > 5 && len > 0;
  const speed = p.speed * (1 + upgradeStat(state, 'speed')) * (sprint ? 1.45 : 1) * (state.morale < 25 ? 0.9 : 1);
  p.x = Math.max(40, Math.min(WORLD_W - 40, p.x + mx * speed * dt));
  p.y = Math.max(40, Math.min(WORLD_H - 40, p.y + my * speed * dt));
  p.moving = len > 0;
  if (mx !== 0) p.dir = mx > 0 ? 1 : -1;
  if (sprint) state.stamina = Math.max(0, state.stamina - 14 * dt * (1 - upgradeStat(state, 'stamina')));
  else state.stamina = Math.min(100, state.stamina + (6 + state.morale / 20) * dt);
  // Hunger always ticks; faster at night, slower with a full waterskin.
  const hungerRate = 100 / 240 * (night ? 1.25 : 1) * (state.inv.waterskin ? 0.8 : 1);
  state.hunger = Math.max(0, state.hunger - hungerRate * dt);
  if (state.hunger <= 0) damagePlayer(state, 2.2 * dt, 'hunger');
  else if (state.hunger > 60 && state.health < state.maxHealth) {
    state.health = Math.min(state.maxHealth, state.health + 0.8 * dt); // a fed body mends
  }
  // Morale drifts toward the middle; good food and fire lift it.
  const target = state.fireLit ? 62 : 48;
  state.morale += (target - state.morale) * 0.01 * dt;
  // Storm in the open hurts; shelter or fire saves you.
  if (state.weather === 'storm') {
    const nearShelter = state.built.shelter > 0 && Math.hypot(p.x - state.camp.x, p.y - state.camp.y) < 200;
    if (!nearShelter) {
      damagePlayer(state, 1.6 * dt, 'storm');
      state.stats.stormsWeathered = Math.max(state.stats.stormsWeathered, 0);
    } else if (Math.random() < dt * 0.05) state.stats.stormsWeathered += 1;
  }
  // Campfire fuel: the fuel planner's heart. One log ≈ 20s (40s with the ring).
  if (state.fireLit) {
    state.fireFuel -= dt;
    if (state.fireFuel <= 0) {
      state.fireFuel = 0;
      if (hasUpgrade(state, 'u_fire3')) state.fireFuel = 30; // banked coals keep it alive
      else { state.fireLit = false; addLog(state, 'The campfire died. The dark feels closer.'); }
    }
  }
  // Snare traps tick: a chance of a catch every few seconds.
  state.trapT -= dt;
  if (state.trapT <= 0) {
    state.trapT = 6;
    const traps = state.structures.filter((s) => s.kind === 'snaretrap');
    for (const t of traps) {
      const chance = 0.22 * (1 + upgradeStat(state, 'trapRate'));
      if (Math.random() < chance && addItem(state, 'fish', 1)) {
        state.stats.fishCaught += 1;
        addFloat(state, t.x, t.y - 20, '+1 fish (trap)', '#7fb8c9');
      }
    }
  }
  tickCreatures(state, dt, night);
  tickFloats(state, dt);
  checkExpeditions(state);
  checkFeats(state);
  // Rescue: signal fired at a lit beacon ends the game in victory.
  if (state.stats.signaled >= 1 && !state.won) {
    state.won = true;
    state.rescuedT = 0;
    state.screen = 'win';
  }
}

// --- creatures: wolves hunt at night, crabs guard the pools, gulls circle ---
export function tickCreatures(state, dt, night) {
  const p = state.player;
  // Spawn: wolves arrive after dark, up to a pack that grows with the day.
  if (night && state.wolves.length < 1 + Math.min(4, state.day)) {
    if (Math.random() < dt * 0.25) {
      const edge = Math.random() < 0.5 ? 80 : WORLD_W - 80;
      state.wolves.push({ x: edge, y: 120 + Math.random() * 300, hp: 30, maxHp: 30, t: 0, flee: 0, biteCd: 0 });
      addLog(state, 'Eyes in the dark. Wolves.');
    }
  }
  // Wolves: approach, circle the firelight, bite when close; flee from flares and charm.
  const charm = !!state.inv.charm;
  for (const w of [...state.wolves]) {
    w.t += dt;
    w.biteCd = Math.max(0, w.biteCd - dt);
    if (w.flee > 0) {
      w.flee -= dt;
      const dx = w.x - p.x, dy = w.y - p.y, d = Math.hypot(dx, dy) || 1;
      w.x += (dx / d) * 130 * dt; w.y += (dy / d) * 130 * dt;
      if (w.flee <= 0 || Math.hypot(w.x - p.x, w.y - p.y) > 700) {
        state.wolves.splice(state.wolves.indexOf(w), 1);
        state.stats.wolvesDriven += 1;
        addLog(state, 'A wolf breaks off and melts into the dark.');
      }
      continue;
    }
    const dx = p.x - w.x, dy = p.y - w.y, d = Math.hypot(dx, dy) || 1;
    const fireBlock = state.fireLit && Math.hypot(p.x - state.camp.x, p.y - state.camp.y) < 170;
    if (d < 46) {
      if (w.biteCd <= 0) {
        w.biteCd = 1.1;
        const wall = state.structures.find((s) => s.kind === 'spikewall' && Math.hypot(s.x - p.x, s.y - p.y) < 150);
        if (wall) { damageStructure(state, wall, 12); addLog(state, 'A wolf hurls itself at the spike wall!'); }
        else damagePlayer(state, 9, 'wolf');
      }
    } else if (!fireBlock && (!charm || d > 260)) {
      w.x += (dx / d) * 95 * dt; w.y += (dy / d) * 95 * dt;
    } else {
      // Circle the firelight, waiting.
      const ang = w.t * 0.7 + w.x;
      w.x += Math.cos(ang) * 30 * dt; w.y += Math.sin(ang) * 30 * dt;
    }
  }
  // Crabs: shuffle sideways near the pools; bite if stepped on.
  for (const c of state.crabs) {
    c.t += dt;
    c.x += Math.sin(c.t * 0.8) * 12 * dt;
    const d = Math.hypot(p.x - c.x, p.y - c.y);
    if (d < 34 && Math.random() < dt * 0.8) damagePlayer(state, 4, 'crab');
  }
  // Gulls drift and cry; their presence hints wolves are near.
  for (const g of state.gulls) {
    g.t += dt;
    g.x += Math.cos(g.phase + g.t * 0.25) * 42 * dt;
    g.y += Math.sin(g.phase * 2 + g.t * 0.4) * 18 * dt;
    if (g.x < 60) g.x = 60; if (g.x > WORLD_W - 60) g.x = WORLD_W - 60;
  }
  // Daybreak: surviving wolves slink away.
  if (!night && state.wolves.length > 0 && Math.random() < dt * 0.1) {
    state.wolves.shift();
    state.stats.wolvesDriven += 1;
  }
}

export function attack(state, wx, wy) {
  const p = state.player;
  if (p.attackCd > 0 || state.screen !== 'play') return;
  p.attackCd = 0.42;
  p.swing = 1;
  const range = 74 + upgradeStat(state, 'range');
  const dmg = 8 + (state.inv.spear ? 6 : 0) + upgradeStat(state, 'attack') + (state.inv.bow ? 3 : 0);
  let hit = false;
  for (const w of [...state.wolves]) {
    if (Math.hypot(w.x - wx, w.y - wy) < range) {
      w.hp -= dmg; hit = true;
      state.stats.damageDealt += dmg;
      addFloat(state, w.x, w.y - 22, `-${dmg}`, '#ffd27b');
      if (w.hp <= 0) {
        state.wolves.splice(state.wolves.indexOf(w), 1);
        state.stats.wolvesDriven += 1;
        addItem(state, 'emberberry', 1);
        addLog(state, 'Wolf down. It leaves a tooth and a warning.');
      }
    }
  }
  for (const c of [...state.crabs]) {
    if (Math.hypot(c.x - wx, c.y - wy) < range) {
      c.hp -= dmg; hit = true;
      if (c.hp <= 0) {
        state.crabs.splice(state.crabs.indexOf(c), 1);
        addItem(state, 'fish', 1);
        addLog(state, 'Crab cracked. Dinner.');
      }
    }
  }
  if (!hit) addFloat(state, wx, wy - 10, 'whiff', '#aaa');
}

export function tickFloats(state, dt) {
  for (const f of [...state.floats]) {
    f.t -= dt; f.y -= 22 * dt;
    if (f.t <= 0) state.floats.splice(state.floats.indexOf(f), 1);
  }
  if (state.msgT > 0) state.msgT -= dt;
  if (state.particles.length > 400) state.particles.splice(0, state.particles.length - 400);
}

export function checkExpeditions(state) {
  const cur = EXPEDITIONS[state.expedition];
  if (!cur) return;
  if (cur.check(state)) {
    state.expeditionsDone.push(cur.id);
    for (const [k, v] of Object.entries(cur.reward)) addItem(state, k, v);
    addLog(state, `Expedition done: ${cur.name}!`);
    state.expedition += 1;
  }
}

export function checkFeats(state) {
  for (const f of FEATS) {
    if (!state.feats.includes(f.id) && f.check(state)) {
      state.feats.push(f.id);
      addLog(state, `Feat earned: ${f.name}`);
    }
  }
}

// Feed the fire: one driftwood buys burn time — the fuel planner in one key.
export function feedFire(state) {
  if (!state.fireLit) { setMsg(state, 'No fire to feed. Build a campfire first.'); return false; }
  if (!removeItem(state, 'driftwood', 1)) { setMsg(state, 'No driftwood to burn.'); return false; }
  state.fireFuel += 20 * (1 + upgradeStat(state, 'fuelEff'));
  addLog(state, `Fed the fire (+${20 * (1 + upgradeStat(state, 'fuelEff'))}s of light).`);
  return true;
}

// Sleep in the shelter: heals, skips to dawn, costs hunger.
export function sleep(state) {
  if (!state.built.shelter) { setMsg(state, 'You need a shelter to sleep.'); return false; }
  if (isNight(state)) {
    state.clock = 0;
    state.day += 1;
    state.stats.nightsSurvived += 1;
    if (state.fireLit && state.fireFuel > 0) state.stats.fireNights += 1;
  }
  state.health = Math.min(state.maxHealth, state.health + 25 + upgradeStat(state, 'sleepHeal'));
  state.hunger = Math.max(0, state.hunger - 15);
  state.stamina = 100;
  addLog(state, 'You sleep under palm thatch. Dawn comes kinder.');
  return true;
}
