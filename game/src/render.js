// Bramblewick Farm — everything the eye sees: the field, the crops at each
// growth stage, the farmer and her tools, the HUD, and every overlay.
// It only reads world state; it never changes it.
import {
  CANVAS_H,
  CANVAS_W,
  COLS,
  CROPS,
  DAY_SECONDS,
  FIELD_X,
  FIELD_Y,
  GAP,
  GOAL_COINS,
  PLOT,
  ROWS,
  SEASON_STYLE,
  TOOL_HAND,
  TOOL_HOE,
  TOOL_LABELS,
  TOOL_SEED,
  TOOL_WATER,
  TOOLS,
} from './config.js';
import { plotCenter, seasonForDay } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_SUMMARY = 'summary';
export const SCREEN_WIN = 'win';
export const SCREEN_PAUSED = 'paused';

const PANEL = { x: 8, y: 100, w: 272, h: 596 };
const TOOLBELT_Y = 706;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', bold = true) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? '700' : '400'} ${size}px sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrop(ctx, def, stage, cx, baseY, size, ready) {
  const s = size / 100;
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) {
    leaf(ctx, -3 * s, -4 * s, 16 * s, -0.7, def.leaf);
    leaf(ctx, 3 * s, -4 * s, 16 * s, 0.7, def.leaf);
  } else if (stage === 1) {
    ctx.strokeStyle = def.leaf;
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -26 * s);
    ctx.stroke();
    leaf(ctx, 0, -16 * s, 20 * s, -0.9, def.leaf);
    leaf(ctx, 0, -20 * s, 20 * s, 0.9, def.leaf);
  } else if (stage === 2) {
    ctx.strokeStyle = def.leaf;
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -38 * s);
    ctx.stroke();
    leaf(ctx, 0, -20 * s, 26 * s, -0.8, def.leaf);
    leaf(ctx, 0, -28 * s, 26 * s, 0.8, def.leaf);
    leaf(ctx, 0, -34 * s, 18 * s, -0.4, def.leaf);
    ctx.fillStyle = def.fruit;
    ctx.beginPath();
    ctx.arc(0, -40 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
  } else {
    if (def.id === 'wheat') {
      ctx.strokeStyle = '#c9a227';
      ctx.lineWidth = 3 * s;
      for (const dx of [-14, 0, 14]) {
        ctx.beginPath();
        ctx.moveTo(dx * s, 0);
        ctx.lineTo(dx * s, -42 * s);
        ctx.stroke();
        ctx.fillStyle = def.fruit;
        ctx.beginPath();
        ctx.ellipse(dx * s, -46 * s, 5 * s, 9 * s, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (def.id === 'carrot') {
      leaf(ctx, -4 * s, -14 * s, 26 * s, -0.6, def.leaf);
      leaf(ctx, 4 * s, -14 * s, 26 * s, 0.6, def.leaf);
      leaf(ctx, 0, -18 * s, 26 * s, 0, def.leaf);
      ctx.fillStyle = def.fruit;
      ctx.beginPath();
      ctx.ellipse(0, -2 * s, 10 * s, 7 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (def.id === 'tomato') {
      ctx.strokeStyle = def.leaf;
      ctx.lineWidth = 5 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -30 * s);
      ctx.stroke();
      leaf(ctx, 0, -18 * s, 30 * s, -0.9, def.leaf);
      leaf(ctx, 0, -24 * s, 30 * s, 0.9, def.leaf);
      ctx.fillStyle = def.fruit;
      for (const [dx, dy] of [[-12, -26], [12, -30], [0, -38]]) {
        ctx.beginPath();
        ctx.arc(dx * s, dy * s, 8 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // pumpkin
      ctx.strokeStyle = def.leaf;
      ctx.lineWidth = 4 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-20 * s, -10 * s, -30 * s, -4 * s);
      ctx.stroke();
      leaf(ctx, -12 * s, -10 * s, 22 * s, -0.5, def.leaf);
      ctx.fillStyle = def.fruit;
      ctx.beginPath();
      ctx.ellipse(6 * s, -10 * s, 20 * s, 16 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b85c14';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(6 * s, -26 * s);
      ctx.lineTo(6 * s, -32 * s);
      ctx.stroke();
    }
  }
  if (ready) {
    ctx.strokeStyle = '#fff7ae';
    ctx.lineWidth = 2 * s;
    for (const [dx, dy] of [[-26, -44], [26, -40], [22, -8]]) {
      ctx.beginPath();
      ctx.moveTo(dx * s - 5 * s, dy * s);
      ctx.lineTo(dx * s + 5 * s, dy * s);
      ctx.moveTo(dx * s, dy * s - 5 * s);
      ctx.lineTo(dx * s, dy * s + 5 * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawFarmer(ctx, state) {
  const p = state.player;
  ctx.save();
  ctx.translate(p.x, p.y);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs
  ctx.fillStyle = '#3a5a8c';
  ctx.fillRect(-11, 2, 9, 14);
  ctx.fillRect(2, 2, 9, 14);
  // body (overalls + shirt)
  ctx.fillStyle = '#c0392b';
  rr(ctx, -13, -16, 26, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#3a5a8c';
  ctx.fillRect(-13, -6, 26, 10);
  // head + straw hat
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(0, -24, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c33c';
  ctx.beginPath();
  ctx.ellipse(0, -30, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -31, 8, Math.PI, 0);
  ctx.fill();
  // tool in hand
  const tool = p.tool;
  ctx.strokeStyle = '#5b3a1e';
  ctx.lineWidth = 3;
  if (tool === TOOL_HOE) {
    ctx.beginPath();
    ctx.moveTo(12, -8);
    ctx.lineTo(26, 8);
    ctx.stroke();
    ctx.fillStyle = '#9aa0a6';
    ctx.fillRect(22, 6, 10, 6);
  } else if (tool === TOOL_WATER) {
    ctx.fillStyle = '#2e86c1';
    rr(ctx, 12, -12, 14, 12, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(26, -8);
    ctx.lineTo(34, -2);
    ctx.stroke();
    ctx.fillStyle = '#7ec8f2';
    ctx.beginPath();
    ctx.arc(35, 2, 2.5, 0, Math.PI * 2);
    ctx.arc(31, 6, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (tool === TOOL_SEED) {
    ctx.fillStyle = '#8d6e3f';
    ctx.beginPath();
    ctx.arc(16, -4, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c33c';
    ctx.beginPath();
    ctx.arc(14, -8, 2, 0, Math.PI * 2);
    ctx.arc(19, -6, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawField(ctx, state, season) {
  const style = SEASON_STYLE[season];
  // grass
  ctx.fillStyle = style.grass;
  ctx.fillRect(FIELD_X - 24, FIELD_Y - 24, COLS * (PLOT + GAP) + 24, ROWS * (PLOT + GAP) + 24);
  // fence posts around the field
  ctx.fillStyle = '#7a5233';
  for (let i = 0; i <= COLS; i += 1) {
    const x = FIELD_X - 24 + i * ((COLS * (PLOT + GAP) + 24) / COLS);
    ctx.fillRect(x - 3, FIELD_Y - 24, 6, 10);
    ctx.fillRect(x - 3, FIELD_Y + ROWS * (PLOT + GAP) + 14, 6, 10);
  }
  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    const c = plotCenter(i);
    const x = c.x - PLOT / 2;
    const y = c.y - PLOT / 2;
    ctx.fillStyle = plot.tilled ? (plot.crop && plot.crop.watered ? style.soilWet : style.soil) : '#8a9a5b';
    rr(ctx, x, y, PLOT, PLOT, 10);
    ctx.fill();
    if (plot.tilled) {
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 3;
      for (let f = 1; f <= 3; f += 1) {
        ctx.beginPath();
        ctx.moveTo(x + 8, y + (f * PLOT) / 4);
        ctx.lineTo(x + PLOT - 8, y + (f * PLOT) / 4);
        ctx.stroke();
      }
    }
    if (plot.crop) {
      const def = CROPS.find((d) => d.id === plot.crop.type);
      const stage = Math.min(3, Math.floor(plot.crop.growth * 4));
      drawCrop(ctx, def, stage, c.x, c.y + 34, 100, plot.crop.growth >= 1);
      if (plot.crop.watered) {
        ctx.fillStyle = '#7ec8f2';
        ctx.beginPath();
        ctx.arc(x + 12, y + 12, 3, 0, Math.PI * 2);
        ctx.arc(x + 22, y + 18, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawTopBar(ctx, state) {
  const progress = 1 - state.dayTimeLeft / DAY_SECONDS;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, 8, 8, CANVAS_W - 16, 84, 14);
  ctx.fill();
  text(ctx, `Day ${state.day}`, 28, 52, 30, '#2c3e50');
  text(ctx, seasonForDay(state.day), 150, 52, 22, '#7a5233');
  // day progress dial
  const cx = 330;
  const cy = 50;
  ctx.strokeStyle = '#d5d8dc';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#f39c12';
  ctx.beginPath();
  ctx.arc(cx, cy, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
  ctx.stroke();
  ctx.fillStyle = '#f39c12';
  ctx.beginPath();
  ctx.arc(cx + Math.cos(-Math.PI / 2 + Math.PI * 2 * progress) * 24, cy + Math.sin(-Math.PI / 2 + Math.PI * 2 * progress) * 24, 6, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'daylight', cx + 36, 58, 14, '#7f8c8d', 'left', false);
  // coins + goal
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath();
  ctx.arc(560, 50, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b7950b';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `${state.coins}`, 582, 58, 26, '#2c3e50');
  text(ctx, 'coins', 582 + String(state.coins).length * 15, 58, 16, '#7f8c8d', 'left', false);
  const goalX = 760;
  text(ctx, `Goal ${GOAL_COINS} coins`, goalX, 38, 15, '#7f8c8d', 'left', false);
  ctx.fillStyle = '#d5d8dc';
  rr(ctx, goalX, 46, 220, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#27ae60';
  rr(ctx, goalX, 46, Math.max(16, 220 * Math.min(1, state.coins / GOAL_COINS)), 16, 8);
  ctx.fill();
  text(ctx, `Best ${state.best}`, 1010, 58, 18, '#7f8c8d');
  if (state.rained) text(ctx, 'Rain today — fields watered', 1010, 82, 13, '#2e86c1', 'left', false);
}

function drawPanel(ctx, state) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14);
  ctx.fill();
  let y = PANEL.y + 34;
  text(ctx, 'Inventory', PANEL.x + 16, y, 20, '#2c3e50');
  y += 30;
  text(ctx, 'SEEDS  (B to buy)', PANEL.x + 16, y, 13, '#7f8c8d', 'left', false);
  y += 24;
  for (const crop of CROPS) {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(PANEL.x + 24, y - 5, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, PANEL.x + 38, y, 16, '#2c3e50', 'left', false);
    text(ctx, `x${state.seeds[crop.id]}`, PANEL.x + PANEL.w - 16, y, 16, '#2c3e50', 'right', false);
    y += 26;
  }
  y += 10;
  text(ctx, 'HARVEST  (X to sell all)', PANEL.x + 16, y, 13, '#7f8c8d', 'left', false);
  y += 24;
  let harvestValue = 0;
  for (const crop of CROPS) {
    const value = state.harvest[crop.id] * crop.sellPrice;
    harvestValue += value;
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(PANEL.x + 24, y - 5, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, PANEL.x + 38, y, 16, '#2c3e50', 'left', false);
    text(ctx, `x${state.harvest[crop.id]}  ·  ${value}c`, PANEL.x + PANEL.w - 16, y, 16, '#2c3e50', 'right', false);
    y += 26;
  }
  y += 8;
  ctx.fillStyle = '#eafaf1';
  rr(ctx, PANEL.x + 12, y, PANEL.w - 24, 40, 8);
  ctx.fill();
  text(ctx, `Sell all harvest: ${harvestValue} coins  (X)`, PANEL.x + PANEL.w / 2, y + 26, 15, '#1e8449', 'center');
  y += 50;
  text(ctx, 'HOW TO PLAY', PANEL.x + 16, y, 13, '#7f8c8d', 'left', false);
  y += 24;
  const lines = [
    'WASD / arrows — walk',
    'Click a plot — walk & use tool',
    'Space — use tool here',
    '1-4 — Hoe / Seeds / Water / Harvest',
    'Q — change seed · N — sleep (end day)',
    'B — shop · P — pause · M — mute',
  ];
  for (const line of lines) {
    text(ctx, line, PANEL.x + 16, y, 14, '#5d6d7e', 'left', false);
    y += 20;
  }
  y += 8;
  text(ctx, 'Watered crops grow a full stage', PANEL.x + 16, y, 13, '#2e86c1', 'left', false);
  y += 20;
  text(ctx, 'each day. Dry ones grow half as fast.', PANEL.x + 16, y, 13, '#2e86c1', 'left', false);
  y += 20;
  text(ctx, `Harvested: ${state.stats.harvested}   Planted: ${state.stats.planted}`, PANEL.x + 16, y, 13, '#7f8c8d', 'left', false);
}

function drawToolbelt(ctx, state) {
  const slotW = 150;
  const totalW = slotW * TOOLS.length + 20 * (TOOLS.length - 1) + 240;
  const x0 = (CANVAS_W - totalW) / 2;
  let x = x0;
  TOOLS.forEach((tool, i) => {
    const selected = state.player.tool === tool;
    ctx.fillStyle = selected ? '#fdebd0' : 'rgba(255,255,255,0.92)';
    rr(ctx, x, TOOLBELT_Y, slotW, 64, 12);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#e67e22';
      ctx.lineWidth = 3;
      rr(ctx, x, TOOLBELT_Y, slotW, 64, 12);
      ctx.stroke();
    }
    text(ctx, `${i + 1}`, x + 12, TOOLBELT_Y + 24, 13, '#7f8c8d', 'left', false);
    text(ctx, TOOL_LABELS[tool], x + slotW / 2, TOOLBELT_Y + 40, 17, '#2c3e50', 'center');
    x += slotW + 20;
  });
  const seed = CROPS[state.player.seedIdx];
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, x, TOOLBELT_Y, 220, 64, 12);
  ctx.fill();
  ctx.fillStyle = seed.fruit;
  ctx.beginPath();
  ctx.arc(x + 24, TOOLBELT_Y + 32, 9, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, `Seed: ${seed.name}`, x + 42, TOOLBELT_Y + 28, 15, '#2c3e50', 'left', false);
  text(ctx, 'Q to change', x + 42, TOOLBELT_Y + 50, 12, '#7f8c8d', 'left', false);
}

export function toolbeltHit(x, y) {
  if (y < TOOLBELT_Y || y > TOOLBELT_Y + 64) return null;
  const slotW = 150;
  const totalW = slotW * TOOLS.length + 20 * (TOOLS.length - 1) + 240;
  const x0 = (CANVAS_W - totalW) / 2;
  let cur = x0;
  for (const tool of TOOLS) {
    if (x >= cur && x <= cur + slotW) return tool;
    cur += slotW + 20;
  }
  return null;
}

export function sellAllHit(x, y) {
  // The green "Sell all harvest" strip in the left panel.
  const stripY = PANEL.y + 34 + 30 + 24 + CROPS.length * 26 + 10 + 24 + CROPS.length * 26 + 8;
  return x >= PANEL.x + 12 && x <= PANEL.x + PANEL.w - 12 && y >= stripY && y <= stripY + 40;
}

const SHOP = { x: 340, y: 150, w: 600, h: 500 };
export function shopHit(x, y) {
  if (x < SHOP.x || x > SHOP.x + SHOP.w || y < SHOP.y || y > SHOP.y + SHOP.h) return { action: 'close' };
  let rowY = SHOP.y + 120;
  for (const crop of CROPS) {
    if (y >= rowY && y <= rowY + 44) return { action: 'buy', id: crop.id };
    rowY += 52;
  }
  rowY += 30;
  for (const crop of CROPS) {
    if (y >= rowY && y <= rowY + 44) return { action: 'sell', id: crop.id };
    rowY += 52;
  }
  return null;
}

function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(20,30,20,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fffdf5';
  rr(ctx, SHOP.x, SHOP.y, SHOP.w, SHOP.h, 16);
  ctx.fill();
  text(ctx, 'Market Stall', SHOP.x + SHOP.w / 2, SHOP.y + 44, 26, '#2c3e50', 'center');
  text(ctx, `You have ${state.coins} coins — click a row to buy or sell (Esc to close)`, SHOP.x + SHOP.w / 2, SHOP.y + 72, 14, '#7f8c8d', 'center', false);
  text(ctx, 'BUY SEEDS', SHOP.x + 28, SHOP.y + 112, 14, '#7f8c8d', 'left', false);
  let rowY = SHOP.y + 120;
  for (const crop of CROPS) {
    ctx.fillStyle = '#f8f9f9';
    rr(ctx, SHOP.x + 20, rowY, SHOP.w - 40, 44, 8);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(SHOP.x + 44, rowY + 22, 9, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop.name} seed`, SHOP.x + 64, rowY + 28, 16, '#2c3e50', 'left', false);
    text(ctx, crop.blurb, SHOP.x + 220, rowY + 28, 13, '#7f8c8d', 'left', false);
    text(ctx, `${crop.seedPrice}c`, SHOP.x + SHOP.w - 36, rowY + 28, 16, '#1e8449', 'right');
    rowY += 52;
  }
  text(ctx, 'SELL HARVEST', SHOP.x + 28, rowY + 22, 14, '#7f8c8d', 'left', false);
  rowY += 30;
  for (const crop of CROPS) {
    ctx.fillStyle = '#f8f9f9';
    rr(ctx, SHOP.x + 20, rowY, SHOP.w - 40, 44, 8);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(SHOP.x + 44, rowY + 22, 9, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop.name}`, SHOP.x + 64, rowY + 28, 16, '#2c3e50', 'left', false);
    text(ctx, `you have ${state.harvest[crop.id]}`, SHOP.x + 220, rowY + 28, 13, '#7f8c8d', 'left', false);
    text(ctx, `${crop.sellPrice}c each`, SHOP.x + SHOP.w - 36, rowY + 28, 16, '#1e8449', 'right');
    rowY += 52;
  }
}

function drawOverlayCard(ctx, title, lines, foot) {
  ctx.fillStyle = 'rgba(20,30,20,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 560;
  const h = 120 + lines.length * 34 + 60;
  const x = (CANVAS_W - w) / 2;
  const y = (CANVAS_H - h) / 2;
  ctx.fillStyle = '#fffdf5';
  rr(ctx, x, y, w, h, 18);
  ctx.fill();
  text(ctx, title, CANVAS_W / 2, y + 56, 30, '#2c3e50', 'center');
  let ly = y + 104;
  for (const line of lines) {
    text(ctx, line, CANVAS_W / 2, ly, 17, '#5d6d7e', 'center', false);
    ly += 34;
  }
  text(ctx, foot, CANVAS_W / 2, y + h - 26, 15, '#7f8c8d', 'center', false);
}

function drawScene(ctx, state, screen, ui) {
  const seasonIdx = Math.floor((state.day - 1) / 10) % 4;
  const style = SEASON_STYLE[seasonIdx];
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, style.skyTop);
  sky.addColorStop(1, style.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // hills
  ctx.fillStyle = style.hill;
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.quadraticCurveTo(320, 90, 640, 140);
  ctx.quadraticCurveTo(960, 190, 1280, 120);
  ctx.lineTo(1280, 200);
  ctx.lineTo(0, 200);
  ctx.closePath();
  ctx.fill();
  // sun
  const sunX = 1120;
  const sunY = 60;
  ctx.fillStyle = '#f9e79f';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7dc6f';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
  ctx.fill();

  drawField(ctx, state, seasonIdx);
  drawFarmer(ctx, state);
  drawTopBar(ctx, state);
  drawPanel(ctx, state);
  drawToolbelt(ctx, state);

  if (state.message && state.elapsed < state.messageUntil) {
    const w = ctx.measureText(state.message).width + 36;
    ctx.fillStyle = 'rgba(44,62,80,0.9)';
    rr(ctx, (CANVAS_W - w) / 2, 690, w, 34, 10);
    ctx.fill();
    ctx.font = '400 15px sans-serif';
    text(ctx, state.message, CANVAS_W / 2, 712, 15, '#ffffff', 'center', false);
  }

  if (ui.shopOpen) drawShop(ctx, state);
  if (screen === SCREEN_SUMMARY && state.summary) {
    const s = state.summary;
    drawOverlayCard(
      ctx,
      `Day ${s.day} done`,
      [
        `Harvested ${s.harvested} crop${s.harvested === 1 ? '' : 's'}.`,
        `Earned ${s.earned} coins today.`,
        s.rained ? 'Rain watered every planted plot.' : 'A dry day — water keeps crops growing.',
        `Tomorrow is Day ${s.day + 1} — ${seasonForDay(s.day + 1)}.`,
      ],
      'Press Enter for the next day',
    );
  }
  if (screen === SCREEN_WIN) {
    drawOverlayCard(
      ctx,
      'Harvest Festival!',
      [
        `You reached ${GOAL_COINS} coins — the farm is a success.`,
        `Harvested ${state.stats.harvested} crops in ${state.day} days.`,
        `Best fortune so far: ${state.best} coins.`,
      ],
      'Press Enter to keep farming',
    );
  }
  if (screen === SCREEN_PAUSED) {
    drawOverlayCard(ctx, 'Paused', ['Take a breath — the crops will wait.'], 'Press P to resume');
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  return {
    draw(state, screen, ui) {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      if (screen === SCREEN_TITLE) {
        // Title over a quiet farm: reuse the scene, then veil it.
        const saved = state.phase;
        state.phase = 'play';
        drawScene(ctx, state, SCREEN_PLAY, { shopOpen: false });
        state.phase = saved;
        ctx.fillStyle = 'rgba(20,40,20,0.45)';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        text(ctx, 'BRAMBLEWICK FARM', CANVAS_W / 2, 300, 64, '#ffffff', 'center');
        text(ctx, 'Till it. Plant it. Water it. Sell it.', CANVAS_W / 2, 350, 24, '#fdf3c4', 'center', false);
        text(ctx, 'Reach 500 coins before the seasons turn against you.', CANVAS_W / 2, 386, 17, '#ffffff', 'center', false);
        text(ctx, 'WASD to walk · Space to use your tool · 1-4 to switch tools', CANVAS_W / 2, 440, 17, '#ffffff', 'center', false);
        text(ctx, 'Press Enter to start', CANVAS_W / 2, 500, 22, '#f9e79f', 'center');
        if (state.best > 0) text(ctx, `Best fortune: ${state.best} coins`, CANVAS_W / 2, 540, 16, '#ffffff', 'center', false);
        return;
      }
      drawScene(ctx, state, screen, ui);
    },
  };
}
