// Shared helpers. Everything in the game hangs off the one global, LO.
const LO = (globalThis.LO = {});

LO.TAU = Math.PI * 2;
LO.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
LO.lerp = (a, b, k) => a + (b - a) * k;
LO.smooth = (k) => k * k * (3 - 2 * k);
LO.easeOut = (k) => 1 - (1 - k) ** 3;
LO.back = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;

// Seeded random numbers, so that a match can be replayed exactly in a test.
LO.rng = (seed) => {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

LO.canvas = (w, h) => {
  const c = document.createElement("canvas");
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  return c;
};

// Remembers small preferences where the browser allows it.
LO.store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem("lanterns-out." + key);
      return v === null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem("lanterns-out." + key, JSON.stringify(value));
    } catch {}
  },
};
