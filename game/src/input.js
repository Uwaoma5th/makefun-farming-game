// Bramblewick Farm — keyboard and mouse: turns raw browser events into the
// small input object the world steps with, plus one-shot actions the main
// loop consumes (act, tool switches, shop, sleep, pause).
import { CROPS, TOOLS } from './config.js';

const KEYMAP = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
};

export function createInput(canvas) {
  const held = { up: false, down: false, left: false, right: false };
  const pressed = new Set();
  let click = null;

  function onKeyDown(event) {
    if (event.repeat) return;
    const dir = KEYMAP[event.code];
    if (dir) {
      held[dir] = true;
      event.preventDefault();
      return;
    }
    pressed.add(event.code);
    if (event.code === 'Space') event.preventDefault();
  }
  function onKeyUp(event) {
    const dir = KEYMAP[event.code];
    if (dir) held[dir] = false;
  }
  function onClick(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    click = {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('click', onClick);

  return {
    // Held movement keys, read every frame.
    held,
    // One-shot actions since the last consume(); each is cleared as read.
    consume() {
      const out = {
        act: pressed.has('Space') || pressed.has('Enter'),
        confirm: pressed.has('Enter'),
        pause: pressed.has('KeyP') || pressed.has('Escape'),
        shop: pressed.has('KeyB'),
        sleep: pressed.has('KeyN'),
        sellAll: pressed.has('KeyX'),
        mute: pressed.has('KeyM'),
        cycleSeed: pressed.has('KeyQ'),
        tool: null,
        click,
      };
      for (let i = 0; i < TOOLS.length; i += 1) {
        if (pressed.has(`Digit${i + 1}`)) out.tool = TOOLS[i];
      }
      pressed.clear();
      click = null;
      return out;
    },
    seedCount() {
      return CROPS.length;
    },
  };
}
