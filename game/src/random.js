// random.js — a small seeded random source. The painted scenery (bubbles,
// caustic sparkles, coral branches, stars of plankton) is scattered from a
// fixed seed, so every render of a scene is the same painting and the
// screenshots are stable.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// scatter(count, seed) hands back `count` points in the unit square from a
// seed, ready to be scaled into any rectangle of scenery.
export function scatter(count, seed) {
  const rnd = mulberry32(seed);
  const pts = [];
  for (let i = 0; i < count; i++) pts.push({ x: rnd(), y: rnd(), r: rnd(), s: rnd() });
  return pts;
}
