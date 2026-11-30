// Rendering: canvas 2D, one clear job — draw what the state says.
// The camera follows the player across the 2400x1600 island.
import { RESOURCES, RECIPES, UPGRADES, EXPEDITIONS, FEATS, STORIES, WEATHER, GAME_TITLE, GAME_SUBTITLE } from './data.js';
import { isNight, dayFrac, invCount } from './systems.js';
import { zoneAt, groundColor } from './world.js';
import { makeRng } from './rng.js';

const W = 1280, H = 800;

export function camera(state) {
  const p = state.player;
  return {
    x: Math.max(0, Math.min(2400 - W, p.x - W / 2)),
    y: Math.max(0, Math.min(1600 - H, p.y - H / 2)),
  };
}

function bar(ctx, x, y, w, h, frac, fill, label, text) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 4, y + h - 4);
  if (text) {
    ctx.textAlign = 'right';
    ctx.fillText(text, x + w - 4, y + h - 4);
  }
  ctx.textAlign = 'left';
}

export function drawWorld(ctx, state) {
  const cam = camera(state);
  const rng = makeRng(1234);
  // Ground: painted tile by tile so zones read at a glance.
  const tile = 80;
  for (let ty = 0; ty < 1600 / tile; ty++) {
    for (let tx = 0; tx < 2400 / tile; tx++) {
      const gx = tx * tile, gy = ty * tile;
      if (gx < cam.x - tile || gx > cam.x + W || gy < cam.y - tile || gy > cam.y + H) continue;
      ctx.fillStyle = groundColor(zoneAt(gx + 40, gy + 40), rng);
      ctx.fillRect(gx - cam.x, gy - cam.y, tile, tile);
    }
  }
  // Sea at the south edge and the reef wreck.
  ctx.fillStyle = '#2a6a8a';
  ctx.fillRect(0, 1600 - 90 - cam.y, W, 90);
  ctx.fillStyle = '#3a8ab0';
  for (let i = 0; i < 12; i++) {
    const wx = ((i * 211 + state.time * 22) % 2400) - cam.x;
    ctx.fillRect(wx, 1600 - 60 - cam.y + (i % 3) * 12, 60, 3);
  }
  drawDecor(ctx, state, cam);
  drawStructures(ctx, state, cam);
  drawNodes(ctx, state, cam);
  drawCastaways(ctx, state, cam);
  drawCreatures(ctx, state, cam);
  drawPlayer(ctx, state, cam);
  drawFloats(ctx, state, cam);
  drawLighting(ctx, state);
  drawWeather(ctx, state);
  drawNightEyes(ctx, state, cam);
}

// After the dark falls, the wolves' eyes must still read: two bright dots
// and a faint ember glow, so the threat is on screen even at midnight.
function drawNightEyes(ctx, state, cam) {
  if (!isNight(state)) return;
  for (const w of state.wolves) {
    const x = w.x - cam.x, y = w.y - cam.y;
    const g = ctx.createRadialGradient(x, y, 2, x, y, 34);
    g.addColorStop(0, 'rgba(255,60,20,0.35)'); g.addColorStop(1, 'rgba(255,60,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 34, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffd27b';
    ctx.beginPath(); ctx.arc(x + 12, y - 5, 3, 0, 6.29); ctx.arc(x + 18, y - 5, 3, 0, 6.29); ctx.fill();
  }
}

function drawDecor(ctx, state, cam) {
  for (const d of state.decor) {
    const x = d.x - cam.x, y = d.y - cam.y;
    if (x < -60 || x > W + 60 || y < -60 || y > H + 60) continue;
    if (d.kind === 'palm') {
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 5 * d.s;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8 * d.s, y - 26 * d.s, x + 4 * d.s, y - 44 * d.s); ctx.stroke();
      ctx.fillStyle = '#3f7a3a';
      for (let i = 0; i < 5; i++) {
        const a = -0.4 - i * 0.55;
        ctx.beginPath(); ctx.moveTo(x + 4 * d.s, y - 44 * d.s);
        ctx.quadraticCurveTo(x + 4 * d.s + Math.cos(a) * 26 * d.s, y - 44 * d.s + Math.sin(a) * 16 * d.s, x + 4 * d.s + Math.cos(a) * 34 * d.s, y - 44 * d.s + Math.sin(a) * 26 * d.s);
        ctx.quadraticCurveTo(x + 4 * d.s + Math.cos(a) * 14 * d.s, y - 44 * d.s + Math.sin(a) * 22 * d.s, x + 4 * d.s, y - 44 * d.s);
        ctx.fill();
      }
    } else if (d.kind === 'rock') {
      ctx.fillStyle = '#8a8f98';
      ctx.beginPath(); ctx.ellipse(x, y, 16 * d.s, 11 * d.s, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#a9adb6';
      ctx.beginPath(); ctx.ellipse(x - 4 * d.s, y - 3 * d.s, 8 * d.s, 5 * d.s, 0, 0, 6.29); ctx.fill();
    } else {
      ctx.fillStyle = '#5d4a3c';
      ctx.beginPath(); ctx.moveTo(x - 14 * d.s, y); ctx.lineTo(x, y - 30 * d.s); ctx.lineTo(x + 14 * d.s, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff7a2a';
      ctx.beginPath(); ctx.moveTo(x - 4 * d.s, y - 8 * d.s); ctx.lineTo(x, y - 22 * d.s); ctx.lineTo(x + 4 * d.s, y - 8 * d.s); ctx.closePath(); ctx.fill();
    }
  }
  // The volcano vent: a smoking cone on the summit.
  const vx = state.vent.x - cam.x, vy = state.vent.y - cam.y;
  ctx.fillStyle = '#4a3a30';
  ctx.beginPath(); ctx.moveTo(vx - 90, vy + 40); ctx.lineTo(vx, vy - 70); ctx.lineTo(vx + 90, vy + 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff5a1e';
  ctx.beginPath(); ctx.moveTo(vx - 26, vy - 34); ctx.lineTo(vx, vy - 70); ctx.lineTo(vx + 26, vy - 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(200,200,200,0.5)';
  for (let i = 0; i < 4; i++) {
    const sy = vy - 80 - ((state.time * 14 + i * 40) % 160);
    ctx.beginPath(); ctx.ellipse(vx + Math.sin(state.time + i) * 12, sy, 26 + i * 6, 12, 0, 0, 6.29); ctx.fill();
  }
  // The wreck on the reef.
  const wx = state.wreck.x - cam.x, wy = state.wreck.y - cam.y;
  ctx.fillStyle = '#6b4a2a';
  ctx.save(); ctx.translate(wx, wy); ctx.rotate(-0.35);
  ctx.fillRect(-34, -8, 68, 16);
  ctx.fillRect(-8, -34, 6, 40);
  ctx.restore();
  if (!state.wreck.looted) {
    ctx.fillStyle = '#ffd27b';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('! wreck', wx - 24, wy - 44);
  }
}

function drawStructures(ctx, state, cam) {
  for (const s of state.structures) {
    const x = s.x - cam.x, y = s.y - cam.y;
    if (s.kind === 'campfire') {
      ctx.strokeStyle = '#8a8f98'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 16, 0, 6.29); ctx.stroke();
      if (state.fireLit) {
        const fl = 1 + Math.sin(state.time * 9) * 0.2;
        ctx.fillStyle = '#ff8c1e';
        ctx.beginPath(); ctx.moveTo(x - 10, y + 6); ctx.quadraticCurveTo(x, y - 26 * fl, x + 10, y + 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffd27b';
        ctx.beginPath(); ctx.moveTo(x - 5, y + 6); ctx.quadraticCurveTo(x, y - 14 * fl, x + 5, y + 6); ctx.closePath(); ctx.fill();
        const g = ctx.createRadialGradient(x, y, 6, x, y, 130);
        g.addColorStop(0, 'rgba(255,150,40,0.30)'); g.addColorStop(1, 'rgba(255,150,40,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 130, 0, 6.29); ctx.fill();
      } else {
        ctx.fillStyle = '#3a2a1a';
        ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.29); ctx.fill();
      }
      ctx.fillStyle = '#fff'; ctx.font = '11px Georgia, serif';
      ctx.fillText(state.fireLit ? `fire ${Math.ceil(state.fireFuel)}s` : 'cold fire — press F to feed', x - 34, y + 30);
    } else if (s.kind === 'shelter') {
      ctx.fillStyle = '#a9713f';
      ctx.beginPath(); ctx.moveTo(x - 34, y + 16); ctx.lineTo(x, y - 26); ctx.lineTo(x + 34, y + 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7a5230'; ctx.fillRect(x - 34, y + 12, 68, 6);
      ctx.fillStyle = '#4fae6a';
      ctx.beginPath(); ctx.moveTo(x - 30, y + 12); ctx.lineTo(x, y - 22); ctx.lineTo(x + 30, y + 12); ctx.closePath(); ctx.fill();
    } else if (s.kind === 'spikewall') {
      ctx.strokeStyle = '#c8a06a'; ctx.lineWidth = 4;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(x + i * 14, y + 12); ctx.lineTo(x + i * 14, y - 18); ctx.stroke();
      }
      ctx.fillStyle = '#fff'; ctx.font = '11px Georgia, serif';
      ctx.fillText(`wall ${Math.ceil(s.hp)}hp`, x - 26, y + 28);
    } else if (s.kind === 'snaretrap') {
      ctx.strokeStyle = '#e8d44d'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 12, 0, 6.29); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 12, y); ctx.lineTo(x + 12, y); ctx.moveTo(x, y - 12); ctx.lineTo(x, y + 12); ctx.stroke();
    } else if (s.kind === 'raft') {
      ctx.fillStyle = '#a9713f';
      for (let i = 0; i < 4; i++) ctx.fillRect(x - 30, y - 14 + i * 8, 60, 6);
    } else if (s.kind === 'beacon') {
      ctx.fillStyle = '#8a8f98';
      ctx.fillRect(x - 16, y - 46, 32, 46);
      ctx.fillStyle = state.stats.signaled ? '#ffd27b' : '#5d4a3c';
      ctx.beginPath(); ctx.arc(x, y - 52, 12, 0, 6.29); ctx.fill();
      if (state.stats.signaled || state.smokeSignal) {
        ctx.fillStyle = 'rgba(60,60,60,0.7)';
        ctx.beginPath(); ctx.ellipse(x, y - 150, 22, 90, 0.1, 0, 6.29); ctx.fill();
      }
    }
  }
}

function drawNodes(ctx, state, cam) {
  for (const n of state.nodes) {
    const x = n.x - cam.x, y = n.y - cam.y + Math.sin(state.time * 2 + n.bob) * 2;
    if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
    const r = RESOURCES[n.kind];
    ctx.font = '22px Georgia, serif';
    ctx.textAlign = 'center';
    if (n.kind === 'driftwood') {
      ctx.fillStyle = '#a9713f'; ctx.fillRect(x - 14, y - 4, 28, 7);
      ctx.fillStyle = '#c98d55'; ctx.fillRect(x - 10, y - 8, 20, 5);
    } else if (n.kind === 'basalt') {
      ctx.fillStyle = '#8a8f98';
      ctx.beginPath(); ctx.moveTo(x - 12, y + 8); ctx.lineTo(x, y - 12); ctx.lineTo(x + 12, y + 8); ctx.closePath(); ctx.fill();
    } else if (n.kind === 'flint') {
      ctx.fillStyle = '#c8ccd4';
      ctx.beginPath(); ctx.moveTo(x - 8, y + 8); ctx.lineTo(x - 2, y - 10); ctx.lineTo(x + 8, y + 6); ctx.closePath(); ctx.fill();
    } else if (n.kind === 'emberberry') {
      ctx.fillStyle = '#3f7a3a';
      ctx.beginPath(); ctx.arc(x, y, 12, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ff5a3c';
      ctx.beginPath(); ctx.arc(x - 4, y - 2, 4, 0, 6.29); ctx.arc(x + 4, y + 3, 4, 0, 6.29); ctx.arc(x + 3, y - 5, 3, 0, 6.29); ctx.fill();
    } else if (n.kind === 'kelp') {
      ctx.strokeStyle = '#4fae6a'; ctx.lineWidth = 4;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(x + i * 8, y + 8);
        ctx.quadraticCurveTo(x + i * 8 + 6, y - 6, x + i * 8, y - 16); ctx.stroke();
      }
    } else if (n.kind === 'fish') {
      ctx.fillStyle = '#7fb8c9';
      ctx.beginPath(); ctx.ellipse(x, y, 12, 6, 0, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 10, y); ctx.lineTo(x + 18, y - 6); ctx.lineTo(x + 18, y + 6); ctx.closePath(); ctx.fill();
    } else if (n.kind === 'sulfur') {
      ctx.fillStyle = '#e8d44d';
      ctx.beginPath(); ctx.moveTo(x - 10, y + 6); ctx.lineTo(x - 2, y - 10); ctx.lineTo(x + 8, y - 4); ctx.lineTo(x + 10, y + 8); ctx.closePath(); ctx.fill();
    } else if (n.kind === 'herb') {
      ctx.fillStyle = '#9ed68a';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.ellipse(x - 8 + i * 8, y - 4, 4, 10, (i - 1) * 0.4, 0, 6.29); ctx.fill();
      }
    }
    ctx.textAlign = 'left';
  }
}

function drawCastaways(ctx, state, cam) {
  for (const c of state.castaways) {
    const x = c.x - cam.x, y = c.y - cam.y;
    const settled = state.stories[c.id] !== undefined;
    ctx.fillStyle = settled ? '#7be382' : '#ffd27b';
    ctx.beginPath(); ctx.arc(x, y - 26, 9, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(x - 8, y - 18, 16, 20);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(settled ? '✓' : '?', x, y - 40);
    ctx.font = '11px Georgia, serif';
    ctx.fillText(settled ? 'thank you' : 'talk — press E', x, y + 18);
    ctx.textAlign = 'left';
  }
}

function drawCreatures(ctx, state, cam) {
  for (const w of state.wolves) {
    const x = w.x - cam.x, y = w.y - cam.y;
    ctx.fillStyle = '#b8452a';
    ctx.beginPath(); ctx.ellipse(x, y, 20, 11, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 18, y - 4); ctx.lineTo(x - 28, y - 12); ctx.lineTo(x - 22, y + 2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 14, y - 8); ctx.lineTo(x + 20, y - 18); ctx.lineTo(x + 22, y - 6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 16, y - 6); ctx.lineTo(x + 12, y - 16); ctx.lineTo(x + 8, y - 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd27b';
    ctx.beginPath(); ctx.arc(x + 16, y - 4, 2.4, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ff3b1e';
    ctx.fillRect(x - 20, y - 22, 40 * (w.hp / w.maxHp), 4);
  }
  for (const c of state.crabs) {
    const x = c.x - cam.x, y = c.y - cam.y;
    ctx.fillStyle = '#c96a4a';
    ctx.beginPath(); ctx.ellipse(x, y, 12, 8, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#c96a4a'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 6, y + 6); ctx.lineTo(x + i * 10, y + 13); ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(x - 4, y - 4, 2, 0, 6.29); ctx.arc(x + 4, y - 4, 2, 0, 6.29); ctx.fill();
  }
  for (const g of state.gulls) {
    const x = g.x - cam.x, y = g.y - cam.y;
    ctx.strokeStyle = '#e8e4da'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.quadraticCurveTo(x, y - 6 - Math.sin(g.t * 6) * 4, x + 10, y); ctx.stroke();
  }
}

function drawPlayer(ctx, state, cam) {
  const p = state.player;
  const x = p.x - cam.x, y = p.y - cam.y;
  const bob = p.moving ? Math.sin(state.time * 12) * 2 : 0;
  ctx.save();
  if (p.hurtT > 0) ctx.globalAlpha = 0.6 + 0.4 * Math.sin(state.time * 30);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y + 14, 14, 5, 0, 0, 6.29); ctx.fill();
  // Body: a cartographer in a red coat, satchel and all.
  ctx.fillStyle = '#a33327';
  ctx.beginPath(); ctx.arc(x, y - 2 + bob, 11, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(x, y - 16 + bob, 8, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#6b4a2a';
  ctx.beginPath(); ctx.arc(x, y - 20 + bob, 8, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 8, y - 22 + bob, 16, 3);
  // Spear / tool in hand, swinging on attack.
  const ang = -0.7 + (p.swing > 0 ? (1 - p.swing) * 1.6 : 0);
  ctx.save();
  ctx.translate(x + 10 * p.dir, y - 2 + bob);
  ctx.rotate(p.dir * ang);
  ctx.strokeStyle = state.inv.spear ? '#8a8f98' : '#a9713f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -26); ctx.stroke();
  if (state.inv.spear) {
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath(); ctx.moveTo(-4, -26); ctx.lineTo(0, -36); ctx.lineTo(4, -26); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.restore();
  // Name tag.
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Mara', x, y - 32 + bob);
  ctx.textAlign = 'left';
}

function drawFloats(ctx, state, cam) {
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  for (const f of state.floats) {
    ctx.globalAlpha = Math.min(1, f.t);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x - cam.x, f.y - cam.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

// Night falls over the island: a dark overlay, pierced by firelight and torch.
// The overlay is built on an offscreen canvas (destination-out on the main
// canvas would punch through to the page background and read as a black hole).
let lightCanvas = null;
function drawLighting(ctx, state) {
  const night = isNight(state);
  const frac = dayFrac(state);
  let dark = 0;
  if (night) {
    const nf = frac < 0.5 ? (frac - 0.5) * 2 : (1 - frac) * 2; // 0 at dusk/dawn, 1 at midnight
    dark = 0.25 + 0.45 * Math.sin(Math.min(1, Math.max(0, nf)) * Math.PI / 2);
  } else {
    dark = 0.08 * Math.sin(frac * Math.PI * 2);
  }
  const w = WEATHER[state.weather];
  dark = Math.min(0.85, dark + (1 - w.light) * 0.45);
  if (dark <= 0.01) return;
  if (!lightCanvas) {
    lightCanvas = document.createElement('canvas');
    lightCanvas.width = W; lightCanvas.height = H;
  }
  const lc = lightCanvas.getContext('2d');
  lc.clearRect(0, 0, W, H);
  lc.fillStyle = `rgba(8,10,26,${dark.toFixed(3)})`;
  lc.fillRect(0, 0, W, H);
  // Firelight and torch cut holes in the dark.
  lc.globalCompositeOperation = 'destination-out';
  const cam = camera(state);
  if (state.fireLit) {
    const fx = state.camp.x - cam.x, fy = state.camp.y - cam.y;
    const g = lc.createRadialGradient(fx, fy, 10, fx, fy, 190);
    g.addColorStop(0, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    lc.fillStyle = g; lc.beginPath(); lc.arc(fx, fy, 190, 0, 6.29); lc.fill();
  }
  const px = state.player.x - cam.x, py = state.player.y - cam.y;
  const sight = 170 + (state.inv.torch ? 60 : 0);
  const g2 = lc.createRadialGradient(px, py, 10, px, py, sight);
  g2.addColorStop(0, 'rgba(0,0,0,0.85)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
  lc.fillStyle = g2; lc.beginPath(); lc.arc(px, py, sight, 0, 6.29); lc.fill();
  lc.globalCompositeOperation = 'source-over';
  ctx.drawImage(lightCanvas, 0, 0);
}

function drawWeather(ctx, state) {
  const rng = makeRng(99);
  if (state.weather === 'ashfall' || state.weather === 'storm') {
    ctx.fillStyle = state.weather === 'storm' ? 'rgba(180,170,160,0.85)' : 'rgba(200,195,190,0.7)';
    const n = state.weather === 'storm' ? 90 : 45;
    const drift = state.weather === 'storm' ? 260 : 40;
    for (let i = 0; i < n; i++) {
      const x = ((i * 137 + state.time * drift) % (W + 40)) - 20;
      const y = ((i * 251 + state.time * (state.weather === 'storm' ? 420 : 90)) % (H + 20)) - 10;
      ctx.fillRect(x, y, state.weather === 'storm' ? 3 : 2, state.weather === 'storm' ? 9 : 3);
    }
  } else if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(160,190,220,0.55)'; ctx.lineWidth = 1;
    for (let i = 0; i < 70; i++) {
      const x = ((i * 173 + state.time * 120) % (W + 40)) - 20;
      const y = ((i * 229 + state.time * 520) % (H + 20)) - 10;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14); ctx.stroke();
    }
  }
}

// --- HUD: health, hunger, stamina, morale, clock, inventory, expedition ---
export function drawHUD(ctx, state) {
  // Top bar: parchment strip with the survival readouts.
  ctx.fillStyle = 'rgba(20,12,6,0.82)';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#c9a06a';
  ctx.fillRect(0, 64, W, 2);
  bar(ctx, 16, 12, 210, 18, state.health / state.maxHealth, '#c0392b', '♥ HEALTH', `${Math.ceil(state.health)}/${state.maxHealth}`);
  bar(ctx, 16, 36, 210, 18, state.hunger / state.maxHunger, '#e67e22', '🍖 HUNGER', `${Math.ceil(state.hunger)}/${state.maxHunger}`);
  bar(ctx, 240, 12, 150, 18, state.stamina / 100, '#27ae60', '⚡ STAMINA', `${Math.ceil(state.stamina)}`);
  bar(ctx, 240, 36, 150, 18, state.morale / 100, '#9b59b6', '☺ MOOD', `${Math.ceil(state.morale)}`);
  // Day / night dial.
  const frac = dayFrac(state);
  const night = isNight(state);
  ctx.fillStyle = '#f2e3c9'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`DAY ${state.day} — ${night ? '☾ NIGHT' : '☀ DAY'}`, 410, 26);
  ctx.fillStyle = '#c9a06a'; ctx.font = '13px Georgia, serif';
  ctx.fillText(`Weather: ${WEATHER[state.weather].name}`, 410, 46);
  // Sun/moon arc.
  ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(640, 34, 20, Math.PI, 0); ctx.stroke();
  const ang = Math.PI + frac * Math.PI;
  const sx = 640 + Math.cos(ang) * 20, sy = 34 - Math.sin(ang) * 20;
  ctx.fillStyle = night ? '#e8e4da' : '#ffd27b';
  ctx.beginPath(); ctx.arc(sx, sy, 7, 0, 6.29); ctx.fill();
  // Fire fuel gauge — the fuel planner, always visible.
  ctx.fillStyle = '#f2e3c9'; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(state.fireLit ? `🔥 Campfire ${Math.ceil(state.fireFuel)}s — press F to feed a log` : '🔥 No fire — build a campfire (C)', 700, 26);
  ctx.fillStyle = '#c9a06a'; ctx.font = '13px Georgia, serif';
  const cur = EXPEDITIONS[state.expedition];
  ctx.fillText(cur ? `Expedition ${state.expedition + 1}/8: ${cur.name} — ${cur.goal}` : 'All expeditions done!', 700, 46);
  // Feats + wolves tally, right side.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f2e3c9'; ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`🏆 Feats ${state.feats.length}/22   🐺 Wolves driven off ${state.stats.wolvesDriven}`, W - 16, 26);
  ctx.textAlign = 'left';
  // Inventory strip along the bottom: 12 slots, resource icons + counts.
  const ids = Object.keys(state.inv);
  ctx.fillStyle = 'rgba(20,12,6,0.82)';
  ctx.fillRect(0, H - 58, W, 58);
  ctx.fillStyle = '#c9a06a'; ctx.fillRect(0, H - 58, W, 2);
  const slots = state.pack + 0;
  for (let i = 0; i < slots; i++) {
    const x = 16 + i * 66;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x, H - 48, 58, 40);
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 1;
    ctx.strokeRect(x, H - 48, 58, 40);
    const id = ids[i];
    if (id) {
      const name = RESOURCES[id]?.name || RECIPES.find((r) => r.id === id)?.name || id;
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText(name.slice(0, 10), x + 4, H - 32);
      ctx.fillStyle = '#ffd27b'; ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText(`x${state.inv[id]}`, x + 4, H - 14);
      ctx.fillStyle = '#c9a06a'; ctx.font = '10px Georgia, serif';
      ctx.fillText(`[${i + 1}]`, x + 40, H - 14);
    }
  }
  // Keys hint, bottom-right of the inventory strip.
  ctx.fillStyle = '#c9a06a'; ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('C craft · B build · U upgrades', W - 16, H - 38);
  ctx.fillText('J feats · H help · F feed fire · E talk', W - 16, H - 18);
  ctx.textAlign = 'left';
  // Event log feed, bottom-left above the inventory.
  ctx.font = '13px Georgia, serif';
  state.log.slice(0, 4).forEach((line, i) => {
    ctx.fillStyle = `rgba(242,227,201,${1 - i * 0.22})`;
    ctx.fillText(line, 16, H - 70 - i * 18);
  });
  if (state.msgT > 0) {
    ctx.fillStyle = '#ffd27b'; ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.msg, W / 2, 96);
    ctx.textAlign = 'left';
  }
}

// --- Screens: title, menus, story, victory, defeat ---
function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(16,10,5,0.92)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  if (title) {
    ctx.fillStyle = '#ffd27b'; ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, x + w / 2, y + 34);
    ctx.textAlign = 'left';
  }
}

export function drawTitle(ctx, state) {
  ctx.fillStyle = '#1d130c';
  ctx.fillRect(0, 0, W, H);
  // Painted backdrop: volcano, sea, beach.
  ctx.fillStyle = '#2a6a8a'; ctx.fillRect(0, H - 150, W, 150);
  ctx.fillStyle = '#c8b088'; ctx.fillRect(0, H - 190, W, 40);
  ctx.fillStyle = '#4a3a30';
  ctx.beginPath(); ctx.moveTo(340, H - 190); ctx.lineTo(640, 120); ctx.lineTo(940, H - 190); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff5a1e';
  ctx.beginPath(); ctx.moveTo(600, 190); ctx.lineTo(640, 120); ctx.lineTo(680, 190); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(200,200,200,0.6)';
  ctx.beginPath(); ctx.ellipse(640, 90, 60, 18, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ff8c1e';
  ctx.beginPath(); ctx.arc(200, 640, 26, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffd27b';
  ctx.beginPath(); ctx.arc(200, 640, 14, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#f2e3c9';
  ctx.font = 'bold 64px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(GAME_TITLE, W / 2, 330);
  ctx.fillStyle = '#ffd27b'; ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('Survive the Volcano', W / 2, 368);
  ctx.fillStyle = '#f2e3c9'; ctx.font = '18px Georgia, serif';
  ctx.fillText(GAME_SUBTITLE, W / 2, 410);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#c9a06a';
  ctx.fillText('You are Mara Voss, cartographer. Your ship broke on the reef. The island gives', W / 2, 452);
  ctx.fillText('wood, stone, fish and fire — and at night it sends wolves to take them back.', W / 2, 474);
  ctx.fillText('Gather by day. Build by dusk. Light the beacon and go home.', W / 2, 496);
  ctx.fillStyle = '#ffd27b'; ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Press ENTER or click to begin — WASD move · click gather & fight · C craft · B build', W / 2, 560);
  ctx.fillStyle = '#c9a06a'; ctx.font = '13px Georgia, serif';
  ctx.fillText('An original game: own code, own art, own names. No network, no libraries.', W / 2, 600);
  ctx.textAlign = 'left';
}

export function drawMenuList(ctx, state, title, items, sel, footer) {
  panel(ctx, 240, 90, 800, 620, title);
  ctx.font = '15px Georgia, serif';
  items.forEach((it, i) => {
    const y = 146 + i * 24;
    if (i === sel) {
      ctx.fillStyle = 'rgba(255,210,123,0.18)';
      ctx.fillRect(260, y - 18, 760, 24);
      ctx.fillStyle = '#ffd27b';
    } else ctx.fillStyle = '#f2e3c9';
    ctx.fillText(it, 270, y);
  });
  ctx.fillStyle = '#c9a06a'; ctx.font = '13px Georgia, serif';
  ctx.fillText(footer, 270, 690);
}

export function drawCraft(ctx, state) {
  const items = RECIPES.map((r, i) => {
    const afford = r.kind === 'structure' ? true : Object.entries(r.cost).every(([k, n]) => invCount(state, k) >= n);
    const cost = Object.entries(r.cost).map(([k, n]) => `${n} ${RESOURCES[k]?.name || k}`).join(', ');
    const owned = state.inv[r.id] ? ' [owned]' : '';
    return `${afford ? '●' : '○'} ${r.name} — ${cost} — ${r.desc}${owned}`;
  });
  drawMenuList(ctx, state, 'CRAFT — 22 recipes (↑↓ choose, ENTER craft, ESC close)', items, state.craftSel, 'Tools gather faster. Structures are placed at camp. Food and medicine: press 1–8 to use.');
}

export function drawBuild(ctx, state) {
  const structs = RECIPES.filter((r) => r.kind === 'structure');
  const items = structs.map((r) => {
    const cost = Object.entries(r.cost).map(([k, n]) => `${n} ${RESOURCES[k]?.name || k}`).join(', ');
    return `${r.name} — ${cost} — built: ${state.built[r.id] || 0} — ${r.desc}`;
  });
  drawMenuList(ctx, state, 'BUILD — raise it at camp (↑↓ choose, ENTER build, ESC close)', items, state.buildSel, 'Campfire at camp · shelter at camp · beacon on the summit · raft at the shore.');
}

export function drawUpgrades(ctx, state) {
  const items = UPGRADES.map((u) => {
    const owned = state.upgrades.includes(u.id);
    const cost = Object.entries(u.cost).map(([k, n]) => `${n} ${RESOURCES[k]?.name || k}`).join(', ');
    return `${owned ? '✓' : '○'} ${u.name} — ${cost} — ${u.effect}`;
  });
  drawMenuList(ctx, state, 'UPGRADES — 19 refits at the workbench (↑↓ choose, ENTER buy, ESC close)', items, state.upgSel, 'Upgrades are permanent for this run. Buy them at the campfire.');
}

export function drawStory(ctx, state) {
  const story = STORIES.find((s) => s.id === state.storyId);
  if (!story) return;
  panel(ctx, 240, 130, 800, 540, `${story.name} — ${story.role}`);
  ctx.fillStyle = '#f2e3c9'; ctx.font = '17px Georgia, serif';
  wrapText(ctx, story.text, 270, 200, 740, 26);
  ctx.font = 'bold 16px Georgia, serif';
  story.choices.forEach((c, i) => {
    const y = 420 + i * 60;
    if (i === state.craftSel) {
      ctx.fillStyle = 'rgba(255,210,123,0.18)';
      ctx.fillRect(260, y - 22, 760, 44);
    }
    ctx.fillStyle = '#ffd27b';
    ctx.fillText(`${i + 1}. ${c.label}`, 270, y);
  });
  ctx.fillStyle = '#c9a06a'; ctx.font = '13px Georgia, serif';
  ctx.fillText('↑↓ or 1/2 choose · ENTER decide · ESC walk away', 270, 620);
}

export function drawFeats(ctx, state) {
  const items = FEATS.map((f) => `${state.feats.includes(f.id) ? '🏆' : '·'} ${f.name} — ${f.desc}`);
  drawMenuList(ctx, state, `FEATS — ${state.feats.length}/22 earned (ESC close)`, items, -1, 'Feats are checked live as you play.');
}

export function drawHelp(ctx, state) {
  panel(ctx, 240, 110, 800, 580, 'HOW TO SURVIVE');
  const lines = [
    'Move: WASD or arrows. Sprint: Shift (costs stamina).',
    'Gather: click a node when you stand close to it.',
    'Fight: click near a wolf or crab to swing your spear.',
    'Interact: E — talk to castaways, loot the wreck, sleep in shelter.',
    'Craft: C — 22 recipes. Build: B — campfire, shelter, walls, traps, raft, beacon.',
    'Upgrades: U — 19 refits at the campfire workbench.',
    'Feed the fire: F — one driftwood buys burn time. Plan your nights.',
    'Eat: Q eats the best food you carry; 1–8 use an inventory slot.',
    'Feats: J — 22 to earn. Pause: P. Mute: M.',
    '',
    'The day is 150 seconds: 75 of sun, 75 of dark. Wolves hunt at night.',
    'Hunger falls always; starving hurts. A fed body heals. Fire holds wolves back.',
    'Finish all 8 expeditions: build the beacon on the summit, fire a smoke',
    'signal there, and the ship comes for Mara.',
  ];
  ctx.fillStyle = '#f2e3c9'; ctx.font = '16px Georgia, serif';
  lines.forEach((l, i) => ctx.fillText(l, 270, 170 + i * 28));
  ctx.fillStyle = '#c9a06a'; ctx.font = '13px Georgia, serif';
  ctx.fillText('ESC closes this panel.', 270, 650);
}

export function drawOver(ctx, state) {
  ctx.fillStyle = 'rgba(10,4,2,0.88)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ff6b5e'; ctx.font = 'bold 54px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('THE ISLAND KEEPS YOU', W / 2, 320);
  ctx.fillStyle = '#f2e3c9'; ctx.font = '20px Georgia, serif';
  ctx.fillText(state.deadReason, W / 2, 370);
  ctx.fillText(`You survived ${state.day - 1} day${state.day - 1 === 1 ? '' : 's'}, gathered ${state.stats.gathered} resources, earned ${state.feats.length}/22 feats.`, W / 2, 410);
  ctx.fillStyle = '#ffd27b'; ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Press R to wash ashore again', W / 2, 480);
  ctx.textAlign = 'left';
}

export function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(10,16,8,0.9)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffd27b'; ctx.font = 'bold 54px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('RESCUED', W / 2, 300);
  ctx.fillStyle = '#f2e3c9'; ctx.font = '20px Georgia, serif';
  ctx.fillText('The smoke rose. The ship turned. Mara Voss goes home —', W / 2, 350);
  ctx.fillText('cartographer of one small island that tried, and failed, to keep her.', W / 2, 380);
  ctx.fillText(`Days: ${state.day} · Gathered: ${state.stats.gathered} · Feats: ${state.feats.length}/22 · Wolves driven off: ${state.stats.wolvesDriven}`, W / 2, 430);
  ctx.fillStyle = '#ffd27b'; ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Press R to survive it all over again', W / 2, 500);
  ctx.textAlign = 'left';
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW) { ctx.fillText(line, x, yy); line = ''; yy += lh; }
    line += w + ' ';
  }
  ctx.fillText(line, x, yy);
}
