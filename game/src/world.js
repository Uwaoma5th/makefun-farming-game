// Bramblewick Farm — the world: pure game logic, no DOM, no audio.
// A plot is tilled, planted, watered and harvested; days end, seasons turn,
// coins move through the shop. The renderer only reads this state, and the
// screenshot stager only calls its public actions.
import {
  COLS,
  CROPS,
  DAY_SECONDS,
  DAYS_PER_SEASON,
  FIELD_X,
  FIELD_Y,
  GAP,
  GOAL_COINS,
  PLOT,
  PLAYER_RADIUS,
  PLAYER_SPEED,
  ROWS,
  SEASONS,
  TOOL_HAND,
  TOOL_HOE,
  TOOL_SEED,
  TOOL_WATER,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_DAY_END = 1;
export const EVENT_WIN = 2;

const FIELD_W = COLS * (PLOT + GAP) - GAP;
const FIELD_H = ROWS * (PLOT + GAP) - GAP;

export function seasonForDay(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

export function plotIndexAt(px, py) {
  const lx = px - FIELD_X;
  const ly = py - FIELD_Y;
  if (lx < 0 || ly < 0 || lx >= FIELD_W || ly >= FIELD_H) return -1;
  const col = Math.floor(lx / (PLOT + GAP));
  const row = Math.floor(ly / (PLOT + GAP));
  const inX = lx - col * (PLOT + GAP);
  const inY = ly - row * (PLOT + GAP);
  if (inX > PLOT || inY > PLOT) return -1;
  return row * COLS + col;
}

export function plotCenter(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return {
    x: FIELD_X + col * (PLOT + GAP) + PLOT / 2,
    y: FIELD_Y + row * (PLOT + GAP) + PLOT / 2,
  };
}

function emptyPlot() {
  return { tilled: false, crop: null };
}

function freshState(best) {
  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) {
    seeds[crop.id] = 0;
    harvest[crop.id] = 0;
  }
  seeds.wheat = 4;
  seeds.carrot = 2;
  seeds.tomato = 1;
  return {
    phase: 'title',
    day: 1,
    dayTimeLeft: DAY_SECONDS,
    coins: 40,
    seeds,
    harvest,
    plots: Array.from({ length: COLS * ROWS }, emptyPlot),
    player: {
      x: FIELD_X + FIELD_W / 2,
      y: FIELD_Y + FIELD_H + 46,
      dir: 0,
      tool: TOOL_HOE,
      seedIdx: 0,
      target: null,
      actOnArrive: false,
    },
    stats: { earned: 0, harvested: 0, planted: 0, watered: 0 },
    today: { earned: 0, harvested: 0 },
    summary: null,
    rained: false,
    won: false,
    best: best || 0,
    message: '',
    messageUntil: 0,
    elapsed: 0,
  };
}

export function createWorld(rng) {
  const state = freshState(0);

  function say(text) {
    state.message = text;
    state.messageUntil = state.elapsed + 2.6;
  }

  function cropDef(id) {
    return CROPS.find((c) => c.id === id);
  }

  function playerPlotIndex() {
    const p = state.player;
    let index = plotIndexAt(p.x, p.y);
    if (index !== -1) return index;
    let bestIndex = -1;
    let bestDist = 78;
    for (let i = 0; i < state.plots.length; i += 1) {
      const c = plotCenter(i);
      const d = Math.hypot(c.x - p.x, c.y - p.y);
      if (d < bestDist) {
        bestDist = d;
        bestIndex = i;
      }
    }
    return bestIndex;
  }

  function gainCoins(amount) {
    state.coins += amount;
    state.stats.earned += amount;
    state.today.earned += amount;
    if (state.coins > state.best) state.best = state.coins;
    if (!state.won && state.coins >= GOAL_COINS) {
      state.won = true;
      return EVENT_WIN;
    }
    return EVENT_NONE;
  }

  function actOn(index) {
    const plot = state.plots[index];
    const tool = state.player.tool;
    if (tool === TOOL_HOE) {
      if (plot.crop) return { ok: false, event: 'error', message: 'Already planted here.' };
      if (plot.tilled) return { ok: false, event: 'error', message: 'Already tilled.' };
      plot.tilled = true;
      return { ok: true, event: 'till', message: '' };
    }
    if (tool === TOOL_SEED) {
      const crop = CROPS[state.player.seedIdx];
      if (!plot.tilled) return { ok: false, event: 'error', message: 'Till the soil first (Hoe).' };
      if (plot.crop) return { ok: false, event: 'error', message: 'Something grows here already.' };
      if (state.seeds[crop.id] <= 0) return { ok: false, event: 'error', message: `No ${crop.name} seeds — buy more (B).` };
      state.seeds[crop.id] -= 1;
      plot.crop = { type: crop.id, growth: 0, watered: false };
      state.stats.planted += 1;
      return { ok: true, event: 'plant', message: `${crop.name} planted.` };
    }
    if (tool === TOOL_WATER) {
      if (!plot.crop) return { ok: false, event: 'error', message: 'Nothing to water here.' };
      if (plot.crop.watered) return { ok: false, event: 'error', message: 'Already watered.' };
      plot.crop.watered = true;
      state.stats.watered += 1;
      return { ok: true, event: 'water', message: '' };
    }
    // TOOL_HAND
    if (!plot.crop) return { ok: false, event: 'error', message: 'Nothing to harvest here.' };
    if (plot.crop.growth < 1) return { ok: false, event: 'error', message: 'Not ripe yet — give it time.' };
    const def = cropDef(plot.crop.type);
    state.harvest[def.id] += 1;
    state.stats.harvested += 1;
    state.today.harvested += 1;
    state.plots[index] = emptyPlot();
    return { ok: true, event: 'harvest', message: `${def.name} harvested!` };
  }

  function endDay() {
    const rained = rng.chance(0.25);
    for (const plot of state.plots) {
      if (!plot.crop) continue;
      const def = cropDef(plot.crop.type);
      const gain = plot.crop.watered || rained ? 1 / def.days : 0.45 / def.days;
      plot.crop.growth = Math.min(1, plot.crop.growth + gain);
      plot.crop.watered = rained;
    }
    state.summary = {
      day: state.day,
      earned: state.today.earned,
      harvested: state.today.harvested,
      rained,
    };
    state.today = { earned: 0, harvested: 0 };
    state.day += 1;
    state.dayTimeLeft = DAY_SECONDS;
    state.rained = rained;
    state.phase = 'summary';
    return EVENT_DAY_END;
  }

  return {
    state,

    reset(best) {
      const keep = freshState(best);
      for (const key of Object.keys(state)) delete state[key];
      Object.assign(state, keep);
    },

    // One fixed step of play: move the farmer, run the day clock.
    // Returns EVENT_DAY_END when the day rolls over, else EVENT_NONE.
    step(dt, input) {
      if (state.phase !== 'play') return EVENT_NONE;
      state.elapsed += dt;
      const p = state.player;
      let mx = 0;
      let my = 0;
      if (input.up) my -= 1;
      if (input.down) my += 1;
      if (input.left) mx -= 1;
      if (input.right) mx += 1;
      if (p.target) {
        const dx = p.target.x - p.x;
        const dy = p.target.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 8) {
          p.target = null;
          if (p.actOnArrive) {
            p.actOnArrive = false;
            const result = this.act();
            return result.event === 'win' ? EVENT_WIN : EVENT_NONE;
          }
        } else {
          mx = dx / dist;
          my = dy / dist;
        }
      }
      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my) || 1;
        p.x += (mx / len) * PLAYER_SPEED * dt;
        p.y += (my / len) * PLAYER_SPEED * dt;
        p.dir = mx < 0 ? -1 : mx > 0 ? 1 : p.dir;
        p.x = Math.max(FIELD_X - 70, Math.min(FIELD_X + FIELD_W + 70, p.x));
        p.y = Math.max(FIELD_Y - 60, Math.min(FIELD_Y + FIELD_H + 70, p.y));
      }
      state.dayTimeLeft -= dt;
      if (state.dayTimeLeft <= 0) return endDay();
      return EVENT_NONE;
    },

    // Apply the current tool where the farmer stands.
    act() {
      if (state.phase !== 'play') return { ok: false, event: 'none', message: '' };
      const index = playerPlotIndex();
      if (index === -1) return { ok: false, event: 'error', message: 'Step onto a plot first.' };
      const result = actOn(index);
      if (!result.ok) say(result.message);
      else if (result.message) say(result.message);
      if (result.event === 'error') return result;
      return result;
    },

    // Walk to a plot and act on arrival (mouse play).
    walkTo(px, py) {
      if (state.phase !== 'play') return;
      const index = plotIndexAt(px, py);
      if (index === -1) return;
      const c = plotCenter(index);
      state.player.target = c;
      state.player.actOnArrive = true;
    },

    buySeed(id) {
      const def = cropDef(id);
      if (!def) return false;
      if (state.coins < def.seedPrice) {
        say(`Need ${def.seedPrice} coins for ${def.name} seeds.`);
        return false;
      }
      state.coins -= def.seedPrice;
      state.seeds[id] += 1;
      return true;
    },

    sellCrop(id) {
      const def = cropDef(id);
      if (!def || state.harvest[id] <= 0) return false;
      const amount = state.harvest[id] * def.sellPrice;
      state.harvest[id] = 0;
      return gainCoins(amount) === EVENT_WIN ? 'win' : true;
    },

    sellAll() {
      let total = 0;
      for (const crop of CROPS) {
        total += state.harvest[crop.id] * crop.sellPrice;
        state.harvest[crop.id] = 0;
      }
      if (total <= 0) {
        say('Nothing to sell yet — harvest something first.');
        return false;
      }
      say(`Sold the harvest for ${total} coins!`);
      return gainCoins(total) === EVENT_WIN ? 'win' : true;
    },

    sleep() {
      if (state.phase !== 'play') return EVENT_NONE;
      return endDay();
    },

    dismissSummary() {
      if (state.phase === 'summary') state.phase = 'play';
    },

    start() {
      state.phase = 'play';
    },

    // Test / screenshot helpers: put a plot in an exact state.
    setPlot(index, patch) {
      Object.assign(state.plots[index], patch);
    },
    setCoins(value) {
      state.coins = value;
      if (value > state.best) state.best = value;
    },
    setDay(value) {
      state.day = value;
      state.dayTimeLeft = DAY_SECONDS;
    },
    setSeeds(id, value) {
      state.seeds[id] = value;
    },
    setHarvest(id, value) {
      state.harvest[id] = value;
    },
    setPlayer(x, y, tool) {
      state.player.x = x;
      state.player.y = y;
      if (tool) state.player.tool = tool;
    },
    setTool(tool) {
      state.player.tool = tool;
    },
    setSeedIndex(index) {
      state.player.seedIdx = index;
    },
    setPhase(phase) {
      state.phase = phase;
    },
    setSummary(summary) {
      state.summary = summary;
    },
    season() {
      return seasonForDay(state.day);
    },
    dayProgress() {
      return 1 - state.dayTimeLeft / DAY_SECONDS;
    },
    isReady(plot) {
      return Boolean(plot.crop && plot.crop.growth >= 1);
    },
    stageOf(plot) {
      if (!plot.crop) return -1;
      return Math.min(3, Math.floor(plot.crop.growth * 4));
    },
    playerPlot() {
      return playerPlotIndex();
    },
    _playerRadius() {
      return PLAYER_RADIUS;
    },
  };
}
