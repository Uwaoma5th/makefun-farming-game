// Tiny synthesised sounds for Bramblewick Farm: short WebAudio blips, no
// audio files, no network. A page with no audio context yet just stays
// silent instead of throwing.
export function createSound() {
  let ctx = null;
  let muted = false;
  function audio() {
    if (muted) return null;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') void ctx.resume();
      return ctx;
    } catch {
      return null;
    }
  }
  function tone(freq, dur, type, vol, when = 0) {
    const ac = audio();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      const t0 = ac.currentTime + when;
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(gain).connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      // Sound is garnish; a failure never breaks the game.
    }
  }
  return {
    setMuted(value) {
      muted = value;
    },
    isMuted() {
      return muted;
    },
    till() {
      tone(130, 0.09, 'square', 0.08);
      tone(90, 0.12, 'triangle', 0.1, 0.03);
    },
    plant() {
      tone(520, 0.07, 'sine', 0.1);
      tone(760, 0.09, 'sine', 0.08, 0.06);
    },
    water() {
      tone(900, 0.16, 'sine', 0.05);
      tone(620, 0.2, 'sine', 0.05, 0.08);
    },
    harvest() {
      tone(660, 0.08, 'triangle', 0.1);
      tone(880, 0.12, 'triangle', 0.1, 0.07);
    },
    coin() {
      tone(988, 0.07, 'sine', 0.09);
      tone(1319, 0.14, 'sine', 0.09, 0.06);
    },
    error() {
      tone(180, 0.12, 'sawtooth', 0.05);
    },
    dayEnd() {
      tone(392, 0.12, 'triangle', 0.09);
      tone(523, 0.12, 'triangle', 0.09, 0.11);
      tone(659, 0.2, 'triangle', 0.09, 0.22);
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, i * 0.12));
    },
  };
}
