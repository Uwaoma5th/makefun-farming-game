// Boot and the one loop for Bramblewick Farm: input is read every frame,
// the world advances in fixed 1/60 s steps, and the renderer paints what
// is there. The game moves between title, play, day summary, win and
// paused screens, with a shop overlay that freezes the day clock.
//
// ?seed=N fixes the weather. ?shot=start|play|harvest|season (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, CROPS, STEP } from './config.js';
import { createRandom } from './random.js';
import { createSound } from './sound.js';
import { createWorld, EVENT_DAY_END, EVENT_WIN } from './world.js';
import {
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_SUMMARY,
  SCREEN_TITLE,
  SCREEN_WIN,
  createRenderer,
  sellAllHit,
  shopHit,
  toolbeltHit,
} from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}
function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

world.reset(readBest());

if (shot) {
  const scene = stageShot(shot, world);
  let painted = 0;
  (function paint() {
    renderer.draw(world.state, scene.screen, { shopOpen: false });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  })();
} else {
  const input = createInput(canvas);
  const ui = { shopOpen: false };
  let screen = SCREEN_TITLE;
  let savedBest = world.state.best;
  let last = performance.now();
  let accumulator = 0;

  function playEvent(event) {
    if (event === 'till') sound.till();
    else if (event === 'plant') sound.plant();
    else if (event === 'water') sound.water();
    else if (event === 'harvest') sound.harvest();
    else if (event === 'error') sound.error();
    else if (event === 'coin') sound.coin();
  }

  function maybeSaveBest() {
    if (world.state.best > savedBest) {
      savedBest = world.state.best;
      saveBest(savedBest);
    }
  }

  function handleClick(click) {
    if (ui.shopOpen) {
      const hit = shopHit(click.x, click.y);
      if (!hit) return;
      if (hit.action === 'close') {
        ui.shopOpen = false;
        return;
      }
      if (hit.action === 'buy') {
        if (world.buySeed(hit.id)) sound.coin();
        else sound.error();
        return;
      }
      if (hit.action === 'sell') {
        const result = world.sellCrop(hit.id);
        if (result) {
          sound.coin();
          if (result === 'win') {
            screen = SCREEN_WIN;
            sound.win();
          }
        } else sound.error();
      }
      return;
    }
    const tool = toolbeltHit(click.x, click.y);
    if (tool) {
      world.setTool(tool);
      return;
    }
    if (sellAllHit(click.x, click.y)) {
      const result = world.sellAll();
      if (result) {
        sound.coin();
        if (result === 'win') {
          screen = SCREEN_WIN;
          sound.win();
        }
      } else sound.error();
      return;
    }
    world.walkTo(click.x, click.y);
  }

  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    const actions = input.consume();

    if (actions.mute) sound.setMuted(!sound.isMuted());

    if (screen === SCREEN_TITLE) {
      if (actions.confirm) {
        world.start();
        screen = SCREEN_PLAY;
      }
    } else if (screen === SCREEN_SUMMARY) {
      if (actions.confirm) {
        world.dismissSummary();
        screen = SCREEN_PLAY;
      }
    } else if (screen === SCREEN_WIN) {
      if (actions.confirm) screen = SCREEN_PLAY;
    } else if (screen === SCREEN_PAUSED) {
      if (actions.pause) screen = SCREEN_PLAY;
    } else {
      // SCREEN_PLAY
      if (actions.pause) {
        screen = SCREEN_PAUSED;
      } else if (actions.shop) {
        ui.shopOpen = !ui.shopOpen;
      } else if (ui.shopOpen) {
        if (actions.click) handleClick(actions.click);
      } else {
        if (actions.tool) world.setTool(actions.tool);
        if (actions.cycleSeed) {
          world.setSeedIndex((world.state.player.seedIdx + 1) % CROPS.length);
        }
        if (actions.sellAll) {
          const result = world.sellAll();
          if (result) {
            sound.coin();
            if (result === 'win') {
              screen = SCREEN_WIN;
              sound.win();
            }
          } else sound.error();
        }
        if (actions.sleep) {
          if (world.sleep() === EVENT_DAY_END) {
            screen = SCREEN_SUMMARY;
            sound.dayEnd();
          }
        }
        if (actions.click) handleClick(actions.click);
        if (actions.act) {
          const result = world.act();
          playEvent(result.event);
          if (result.event === 'win') {
            screen = SCREEN_WIN;
            sound.win();
          }
        }
        accumulator += dt;
        while (accumulator >= STEP) {
          accumulator -= STEP;
          const event = world.step(STEP, input.held);
          if (event === EVENT_DAY_END) {
            screen = SCREEN_SUMMARY;
            sound.dayEnd();
          } else if (event === EVENT_WIN) {
            screen = SCREEN_WIN;
            sound.win();
          }
        }
      }
    }

    maybeSaveBest();
    renderer.draw(world.state, screen, ui);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
