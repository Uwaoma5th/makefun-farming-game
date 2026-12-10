// Seeded randomness for Bramblewick Farm: one small generator so a ?seed=N
// run always deals the same weather and the same screenshot scenes.
export function createRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  function nextUint() {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    // Float in [0, 1).
    next: nextUint,
    // Integer in [min, max] inclusive.
    int(min, max) {
      return min + Math.floor(nextUint() * (max - min + 1));
    },
    // One element of an array, uniformly.
    pick(list) {
      return list[Math.floor(nextUint() * list.length)];
    },
    // True with the given probability.
    chance(p) {
      return nextUint() < p;
    },
  };
}
