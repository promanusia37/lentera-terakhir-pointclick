// random.js — a tiny seeded generator (mulberry32) so the painted scene is
// identical on every load: same stars, same dust motes, same wave sparkles.

export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Build a fixed scatter of points inside a rectangle, once, from a seed.
export function scatter(seed, count, x, y, w, h) {
  const rng = makeRng(seed);
  const points = [];
  for (let i = 0; i < count; i++) {
    points.push({ x: x + rng() * w, y: y + rng() * h, r: 0.6 + rng() * 1.8, a: 0.35 + rng() * 0.65 });
  }
  return points;
}
