// ASHFALL ISLE — entrypoint. Wires input, state, systems and rendering together.
// ?shot=1..4 stages a screenshot scene. ?selftest=1 runs a scripted play
// session headlessly and reports PASS/FAIL into document.title for the harness.
import { createState } from './state.js';
import { generateWorld } from './world.js';
import { createInput, attachInput } from './input.js';
import { createAudio, sfx, musicTick } from './audio.js';
import { tick, attack, gatherNode, craft, buildStructure, buyUpgrade, useItem, settleStory, feedFire, sleep, isNight } from './systems.js';
import { drawWorld, drawHUD, drawTitle, drawCraft, drawBuild, drawUpgrades, drawStory, drawFeats, drawHelp, drawOver, drawWin, camera } from './render.js';
import { stageShot } from './shots.js';
import { RECIPES, UPGRADES, STORIES, RESOURCES } from './data.js';
import { hashSeed } from './rng.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = hashSeed(params.get('seed') || 'ashfall-isle-1');
let state = createState(seed);
generateWorld(state);
const input = createInput();
const audio = createAudio();

function nearestNode(maxD) {
  const p = state.player;
  let best = null, bd = maxD;
  for (const n of state.nodes) {
    const d = Math.hypot(n.x - p.x, n.y - p.y);
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}

function nearestCastaway() {
  const p = state.player;
  for (const c of state.castaways) {
    if (Math.hypot(c.x - p.x, c.y - p.y) < 90) return c;
  }
  return null;
}

function interact() {
  const c = nearestCastaway();
  if (c && state.stories[c.id] === undefined) {
    state.storyId = c.id;
    state.screen = 'story';
    state.craftSel = 0;
    return;
  }
  const d = Math.hypot(state.player.x - state.wreck.x, state.player.y - state.wreck.y);
  if (d < 120 && state.built.raft > 0 && !state.wreck.looted) {
    state.wreck.looted = true;
    state.stats.wreckLooted = 1;
    state.inv.fish = (state.inv.fish || 0) + 4;
    state.inv.herb = (state.inv.herb || 0) + 3;
    state.inv.flint = (state.inv.flint || 0) + 2;
    state.log.unshift('The wreck gives up its stores: fish, herbs, flint.');
    return;
  }
  if (state.built.shelter > 0 && Math.hypot(state.player.x - state.camp.x, state.player.y - state.camp.y) < 200) {
    sleep(state);
  }
}

function onKey(code, down) {
  if (!down) return;
  if (code === 'KeyM') { audio.muted = !audio.muted; return; }
  if (state.screen === 'title') {
    if (code === 'Enter' || code === 'Space') { state.screen = 'play'; sfx(audio, 'craft'); }
    return;
  }
  if (state.screen === 'over' || state.screen === 'win') {
    if (code === 'KeyR') restart();
    return;
  }
  if (code === 'Escape') {
    if (state.screen !== 'play') state.screen = 'play';
    return;
  }
  if (code === 'KeyP') { state.paused = !state.paused; return; }
  if (code === 'KeyH') { state.screen = state.screen === 'help' ? 'play' : 'help'; return; }
  if (state.screen === 'play') {
    if (code === 'KeyC') { state.screen = 'craft'; state.craftSel = 0; return; }
    if (code === 'KeyB') { state.screen = 'build'; state.buildSel = 0; return; }
    if (code === 'KeyU') { state.screen = 'upgrade'; state.upgSel = 0; return; }
    if (code === 'KeyJ') { state.screen = 'feats'; return; }
    if (code === 'KeyE') { interact(); return; }
    if (code === 'KeyF') { feedFire(state); return; }
    if (code === 'KeyQ') {
      for (const id of ['stew', 'smokedfish', 'fish', 'emberberry']) {
        if (state.inv[id]) { useItem(state, id); break; }
      }
      return;
    }
    if (/^Digit[1-8]$/.test(code)) {
      const ids = Object.keys(state.inv);
      const id = ids[Number(code.slice(5)) - 1];
      if (id) useItem(state, id);
    }
    return;
  }
  // Menu navigation.
  const up = code === 'ArrowUp' || code === 'KeyW';
  const dn = code === 'ArrowDown' || code === 'KeyS';
  if (state.screen === 'craft') {
    if (up) state.craftSel = (state.craftSel + RECIPES.length - 1) % RECIPES.length;
    if (dn) state.craftSel = (state.craftSel + 1) % RECIPES.length;
    if (code === 'Enter') { if (craft(state, RECIPES[state.craftSel].id)) sfx(audio, 'craft'); }
  } else if (state.screen === 'build') {
    const structs = RECIPES.filter((r) => r.kind === 'structure');
    if (up) state.buildSel = (state.buildSel + structs.length - 1) % structs.length;
    if (dn) state.buildSel = (state.buildSel + 1) % structs.length;
    if (code === 'Enter') { if (buildStructure(state, structs[state.buildSel].id)) sfx(audio, 'craft'); }
  } else if (state.screen === 'upgrade') {
    if (up) state.upgSel = (state.upgSel + UPGRADES.length - 1) % UPGRADES.length;
    if (dn) state.upgSel = (state.upgSel + 1) % UPGRADES.length;
    if (code === 'Enter') { if (buyUpgrade(state, UPGRADES[state.upgSel].id)) sfx(audio, 'feat'); }
  } else if (state.screen === 'story') {
    if (up || code === 'Digit1') state.craftSel = 0;
    if (dn || code === 'Digit2') state.craftSel = 1;
    if (code === 'Enter') {
      if (settleStory(state, state.storyId, state.craftSel)) { sfx(audio, 'feat'); state.screen = 'play'; }
    }
  }
}

function restart() {
  state = createState(seed + Math.floor(Math.random() * 100000));
  generateWorld(state);
  state.screen = 'play';
}

attachInput(input, canvas, onKey);
canvas.addEventListener('click', () => {
  if (state.screen === 'title') { state.screen = 'play'; return; }
  if (state.screen !== 'play') return;
  const cam = camera(state);
  const wx = input.clickX + cam.x, wy = input.clickY + cam.y;
  const node = nearestNode(90);
  if (node && Math.hypot(node.x - wx, node.y - wy) < 60) {
    if (gatherNode(state, node)) sfx(audio, 'pickup');
  } else {
    attack(state, wx, wy);
    sfx(audio, 'hit');
  }
});

// --- frame loop ---
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.screen === 'play' && !state.paused) {
    tick(state, dt, input);
    musicTick(audio, dt, isNight(state));
  }
  ctx.clearRect(0, 0, 1280, 800);
  if (state.screen === 'title') drawTitle(ctx, state);
  else {
    drawWorld(ctx, state);
    drawHUD(ctx, state);
    if (state.screen === 'craft') drawCraft(ctx, state);
    else if (state.screen === 'build') drawBuild(ctx, state);
    else if (state.screen === 'upgrade') drawUpgrades(ctx, state);
    else if (state.screen === 'story') drawStory(ctx, state);
    else if (state.screen === 'feats') drawFeats(ctx, state);
    else if (state.screen === 'help') drawHelp(ctx, state);
    else if (state.screen === 'over') drawOver(ctx, state);
    else if (state.screen === 'win') drawWin(ctx, state);
    if (state.paused) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, 1280, 800);
      ctx.fillStyle = '#ffd27b'; ctx.font = 'bold 40px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('PAUSED — press P to go on', 640, 400);
      ctx.textAlign = 'left';
    }
  }
  requestAnimationFrame(frame);
}

// --- headless self-test: ?selftest=1 plays a scripted session and reports ---
function selftest() {
  const out = [];
  const check = (name, ok) => out.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  try {
    state.screen = 'play';
    // Walk and gather: teleport near nodes and harvest.
    const p = state.player;
    let gathered = 0;
    for (let i = 0; i < 12 && state.nodes.length; i++) {
      const n = state.nodes[0];
      p.x = n.x; p.y = n.y;
      if (gatherNode(state, n)) gathered++;
      tick(state, 0.5, input);
    }
    check('gather-works', gathered >= 6 && state.stats.gathered >= 6);
    // Craft a torch from gathered wood/sulfur (top up if the RNG was unkind).
    state.inv.driftwood = (state.inv.driftwood || 0) + 4;
    state.inv.sulfur = (state.inv.sulfur || 0) + 2;
    state.inv.basalt = (state.inv.basalt || 0) + 4;
    check('craft-torch', craft(state, 'torch') && !!state.inv.torch);
    check('craft-campfire', craft(state, 'campfire') && state.built.campfire === 1 && state.fireLit);
    check('feed-fire', feedFire(state) && state.fireFuel > 60);
    tick(state, 0.1, input); // let the expedition checker see the campfire
    check('expedition-1-2-done', state.expedition >= 2);
    // Eat: hunger must rise after eating a berry.
    state.inv.emberberry = (state.inv.emberberry || 0) + 2;
    state.hunger = 50;
    useItem(state, 'emberberry');
    check('eat-restores-hunger', state.hunger > 50);
    // Night + wolves: force night, spawn a wolf, kill it.
    state.clock = 100;
    tick(state, 1, input);
    state.wolves.push({ x: p.x + 30, y: p.y, hp: 30, maxHp: 30, t: 0, flee: 0, biteCd: 0 });
    for (let i = 0; i < 6; i++) { attack(state, p.x + 30, p.y); tick(state, 0.5, input); }
    check('wolf-can-be-driven-off', state.stats.wolvesDriven >= 1);
    // Story: settle one castaway.
    state.inv.sulfur = (state.inv.sulfur || 0) + 2;
    check('story-settles', settleStory(state, 'old', 0) && state.stats.storiesSettled === 1);
    // Upgrade purchase.
    state.inv.flint = (state.inv.flint || 0) + 3;
    state.inv.driftwood = (state.inv.driftwood || 0) + 2;
    check('upgrade-buys', buyUpgrade(state, 'u_axe2') && state.upgrades.includes('u_axe2'));
    // Long soak: 3 game-days of ticks must not kill a fed, fired player at camp.
    state.health = 100; state.hunger = 100;
    state.inv.driftwood = 60;
    state.inv.kelp = (state.inv.kelp || 0) + 6;
    p.x = state.camp.x; p.y = state.camp.y; // home by the fire, under shelter
    if (!state.built.shelter) craft(state, 'shelter');
    if (!state.fireLit) { craft(state, 'campfire'); }
    state.fireFuel = Math.max(state.fireFuel, 60);
    for (let i = 0; i < 900; i++) {
      if (state.fireFuel < 40) feedFire(state);
      if (state.hunger < 40) { state.inv.emberberry = 5; useItem(state, 'emberberry'); }
      tick(state, 0.5, input);
      if (state.dead) break;
    }
    check('survives-3-days-fed', !state.dead && state.day >= 3);
    check('feats-earned', state.feats.length >= 3);
    check('counts', RECIPES.length === 22 && UPGRADES.length === 19);
  } catch (e) {
    out.push(`FAIL exception ${e.message}`);
  }
  const fails = out.filter((l) => l.startsWith('FAIL')).length;
  document.title = `SELFTEST ${fails === 0 ? 'PASS' : 'FAIL'} :: ${out.join(' | ')}`;
  const div = document.createElement('div');
  div.id = 'selftest';
  div.textContent = document.title;
  document.body.appendChild(div);
}

const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4) {
  state.screen = 'play';
  stageShot(state, shot);
  // One tick so floats/logs settle, then render once before the screenshot.
  tick(state, 0.1, input);
}
if (params.get('selftest') === '1') selftest();
requestAnimationFrame(frame);
