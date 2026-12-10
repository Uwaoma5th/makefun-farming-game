// The screenshot scenes behind ?shot=start|play|harvest|season. Each one
// stages the real world into a fixed, readable state — no autopilot
// wandering, no randomness — so the same seed always gives the same frame
// and the frame shows what a real game looks like.
import { COLS, FIELD_X, FIELD_Y, PLOT, GAP } from './config.js';
import { plotCenter } from './world.js';
import { SCREEN_PLAY, SCREEN_SUMMARY, SCREEN_TITLE } from './render.js';

// Till every plot in `rows` and plant the named crops at the given growths.
function plantRows(world, rows) {
  rows.forEach((row, r) => {
    row.forEach((cell, c) => {
      if (!cell) return;
      const index = r * COLS + c;
      world.setPlot(index, {
        tilled: true,
        crop: { type: cell.type, growth: cell.growth, watered: cell.watered || false },
      });
    });
  });
}

function midField() {
  return { x: FIELD_X + 4 * (PLOT + GAP), y: FIELD_Y + 2 * (PLOT + GAP) };
}

export function stageShot(name, world) {
  world.reset(0);
  const state = world.state;
  if (name === 'play') {
    world.setDay(6);
    world.setCoins(132);
    world.setSeeds('wheat', 3);
    world.setSeeds('carrot', 2);
    world.setSeeds('tomato', 1);
    world.setHarvest('wheat', 5);
    world.setHarvest('carrot', 2);
    plantRows(world, [
      [
        { type: 'wheat', growth: 1 },
        { type: 'wheat', growth: 0.7 },
        { type: 'carrot', growth: 0.45 },
        { type: 'carrot', growth: 1 },
        { type: 'tomato', growth: 0.2 },
        { type: 'tomato', growth: 0.7 },
        { type: 'pumpkin', growth: 0.45 },
        { type: 'pumpkin', growth: 0.15 },
      ],
      [
        { type: 'wheat', growth: 0.45, watered: true },
        { type: 'wheat', growth: 1, watered: true },
        { type: 'carrot', growth: 0.7 },
        null,
        { type: 'tomato', growth: 1 },
        { type: 'tomato', growth: 0.45, watered: true },
        { type: 'pumpkin', growth: 0.7 },
        { type: 'pumpkin', growth: 0.2 },
      ],
      [
        { type: 'wheat', growth: 0.2 },
        null,
        { type: 'carrot', growth: 1 },
        { type: 'carrot', growth: 0.2, watered: true },
        null,
        { type: 'tomato', growth: 0.2 },
        { type: 'pumpkin', growth: 1 },
        null,
      ],
      [
        { type: 'wheat', growth: 0.7, watered: true },
        { type: 'carrot', growth: 0.2 },
        { type: 'tomato', growth: 1, watered: true },
        { type: 'pumpkin', growth: 0.45 },
        { type: 'wheat', growth: 1 },
        { type: 'carrot', growth: 0.7, watered: true },
        { type: 'tomato', growth: 0.45 },
        { type: 'pumpkin', growth: 0.2 },
      ],
      [
        { type: 'carrot', growth: 1 },
        { type: 'wheat', growth: 0.45 },
        { type: 'pumpkin', growth: 0.7, watered: true },
        { type: 'tomato', growth: 0.2 },
        { type: 'carrot', growth: 0.45, watered: true },
        { type: 'wheat', growth: 0.7 },
        { type: 'pumpkin', growth: 1 },
        { type: 'tomato', growth: 0.7, watered: true },
      ],
    ]);
    const at = midField();
    world.setPlayer(at.x, at.y + 40, 'water');
    world.setSeedIndex(1);
    state.dayTimeLeft = 42;
    world.setPhase('play');
    return { screen: SCREEN_PLAY, best: 132 };
  }
  if (name === 'harvest') {
    world.setDay(12);
    world.setCoins(287);
    world.setSeeds('pumpkin', 1);
    world.setSeeds('tomato', 2);
    world.setHarvest('wheat', 9);
    world.setHarvest('carrot', 6);
    world.setHarvest('tomato', 4);
    world.setHarvest('pumpkin', 2);
    plantRows(world, [
      [
        { type: 'pumpkin', growth: 1 },
        { type: 'pumpkin', growth: 1 },
        { type: 'tomato', growth: 1 },
        { type: 'tomato', growth: 0.7 },
        { type: 'wheat', growth: 1 },
        { type: 'carrot', growth: 1 },
        null,
        null,
      ],
      [
        { type: 'pumpkin', growth: 0.7 },
        { type: 'tomato', growth: 1 },
        { type: 'tomato', growth: 1 },
        null,
        { type: 'wheat', growth: 0.45 },
        { type: 'carrot', growth: 0.7 },
        null,
        null,
      ],
      [
        { type: 'pumpkin', growth: 1 },
        { type: 'tomato', growth: 1 },
        { type: 'wheat', growth: 1 },
        { type: 'carrot', growth: 0.7 },
        { type: 'pumpkin', growth: 0.7 },
        { type: 'tomato', growth: 1 },
        { type: 'wheat', growth: 0.45 },
        { type: 'carrot', growth: 1 },
      ],
      [
        { type: 'tomato', growth: 1 },
        { type: 'pumpkin', growth: 1 },
        { type: 'carrot', growth: 1 },
        { type: 'wheat', growth: 1 },
        { type: 'tomato', growth: 0.7 },
        { type: 'pumpkin', growth: 1 },
        { type: 'wheat', growth: 0.7 },
        { type: 'carrot', growth: 0.45 },
      ],
      [
        { type: 'pumpkin', growth: 1 },
        { type: 'wheat', growth: 1 },
        { type: 'tomato', growth: 1 },
        { type: 'carrot', growth: 1 },
        { type: 'pumpkin', growth: 0.7 },
        { type: 'tomato', growth: 0.7 },
        { type: 'wheat', growth: 1 },
        { type: 'carrot', growth: 0.7 },
      ],
    ]);
    const c = plotCenter(1);
    world.setPlayer(c.x, c.y + 56, 'hand');
    state.dayTimeLeft = 30;
    world.setPhase('play');
    return { screen: SCREEN_PLAY, best: 287 };
  }
  if (name === 'season') {
    world.setDay(21);
    world.setCoins(410);
    world.setSeeds('wheat', 2);
    world.setHarvest('pumpkin', 3);
    plantRows(world, [
      [
        { type: 'wheat', growth: 0.45 },
        { type: 'wheat', growth: 0.2 },
        { type: 'carrot', growth: 0.7 },
        { type: 'tomato', growth: 0.45 },
        { type: 'pumpkin', growth: 0.2 },
        { type: 'wheat', growth: 0.7 },
        { type: 'carrot', growth: 0.2 },
        { type: 'tomato', growth: 0.7 },
      ],
      [
        { type: 'carrot', growth: 0.45 },
        { type: 'pumpkin', growth: 0.7 },
        { type: 'wheat', growth: 0.2 },
        { type: 'tomato', growth: 1 },
        { type: 'carrot', growth: 1 },
        { type: 'wheat', growth: 0.45 },
        { type: 'pumpkin', growth: 0.45 },
        { type: 'tomato', growth: 0.2 },
      ],
      [
        { type: 'tomato', growth: 0.7 },
        { type: 'wheat', growth: 1 },
        { type: 'carrot', growth: 0.2 },
        { type: 'pumpkin', growth: 1 },
        { type: 'wheat', growth: 0.7 },
        { type: 'tomato', growth: 0.45 },
        { type: 'carrot', growth: 0.7 },
        { type: 'pumpkin', growth: 0.2 },
      ],
      [
        { type: 'wheat', growth: 0.2 },
        { type: 'carrot', growth: 1 },
        { type: 'tomato', growth: 0.2 },
        { type: 'pumpkin', growth: 0.45 },
        { type: 'wheat', growth: 1 },
        { type: 'carrot', growth: 0.45 },
        { type: 'tomato', growth: 0.7 },
        { type: 'pumpkin', growth: 0.7 },
      ],
      [
        { type: 'pumpkin', growth: 0.45 },
        { type: 'tomato', growth: 1 },
        { type: 'wheat', growth: 0.45 },
        { type: 'carrot', growth: 0.7 },
        { type: 'tomato', growth: 0.2 },
        { type: 'wheat', growth: 0.7 },
        { type: 'carrot', growth: 1 },
        { type: 'pumpkin', growth: 1 },
      ],
    ]);
    world.setSummary({ day: 20, earned: 46, harvested: 7, rained: true });
    world.setPhase('summary');
    return { screen: SCREEN_SUMMARY, best: 410 };
  }
  // 'start' and anything else: a fresh morning, title over the field.
  world.setDay(1);
  world.setCoins(40);
  plantRows(world, [
    [
      { type: 'wheat', growth: 0.2 },
      { type: 'wheat', growth: 0.2 },
      null,
      null,
      null,
      null,
      null,
      null,
    ],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
  ]);
  world.setPlot(8, { tilled: true, crop: null });
  world.setPlot(9, { tilled: true, crop: null });
  const at = midField();
  world.setPlayer(at.x, at.y + 120, 'hoe');
  world.setPhase('title');
  return { screen: SCREEN_TITLE, best: 0 };
}

export function shotNames() {
  return ['start', 'play', 'harvest', 'season'];
}
