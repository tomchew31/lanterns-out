// Plays whole matches without a screen. Run with: node tests/match.test.js
const path = require("path");
for (const f of ["core", "engine", "fighters", "fighters-more", "ai"]) require(path.join(__dirname, "../js", f + ".js"));
const LO = globalThis.LO;

// A fighter does one move at another who stands still, some way off.
const against = (p1, p2, move, gap, setup) => {
  const g = new LO.Match({ p1, p2, seed: 3 });
  Object.assign(g, { phase: "fight", pt: 0 });
  g.f[0].x = -gap / 2;
  g.f[1].x = gap / 2;
  g.step([{}, {}]);
  setup?.(g);
  g.begin(g.f[0], move);
  return g;
};
const check = (what, ok) => {
  if (!ok) throw new Error(what);
};
const run = (g, n, each) => {
  for (let i = 0; i < n; i++) g.step([{}, {}]), each?.(g);
};
{
  let g = against("gasing", "bara", "d", 240);
  run(g, 60);
  check("the rope pulls a rival in", g.f[1].x - g.f[0].x < 130);
  g = against("ais", "bara", "d", 150);
  run(g, 40);
  check("the cold slows a rival down", g.f[1].pace < g.f[1].def.speed);
  g = against("kilat", "bara", "d", 130);
  let dazed = false;
  run(g, 40, (g) => (dazed ||= g.f[1].state === "dizzy"));
  check("the flash dazzles", dazed);
  g = against("rempah", "bara", "d", 240);
  run(g, 24);
  check("the vanish ends behind the rival", g.f[0].x > g.f[1].x);
  g = against("payung", "duri", "t", 300, (g) => g.shoot(g.f[1], { kind: "durian", x: g.f[0].x + 130, y: 60, vx: -6, vy: 1, life: 170, spin: 0 }));
  run(g, 24);
  check("the umbrella sends a durian back", g.shots[0]?.side === 0 && g.shots[0].vx > 0 && g.f[0].hp === 100);
}

let played = 0;
const wins = {};
const lengths = [];
const used = {};
for (const a of LO.order)
  for (const b of LO.order)
    for (let level = 0; level < 3; level++)
      for (let seed = 1; seed <= 10; seed++) {
        const g = new LO.Match({ p1: a, p2: b, seed });
        const cpu = [new LO.Rival(0, level, seed * 7), new LO.Rival(1, level, seed * 13)];
        let n = 0;
        while (g.phase !== "over") {
          g.step(cpu.map((c) => c.think(g)));
          for (const f of g.f) {
            if (![f.x, f.y, f.vx, f.vy, f.hp, f.spice].every(Number.isFinite)) throw new Error(`${a} v ${b}: a number went missing`);
            if (Math.abs(f.x) > LO.HALF || f.y < 0 || f.hp < 0) throw new Error(`${a} v ${b}: out of bounds`);
          }
          for (const e of g.events) if (e.type === "swing" || e.type === "signature") {
            const k = `${g.f[e.side].def.id}.${e.id || "s"}`;
            used[k] = (used[k] || 0) + 1;
          }
          g.events.length = 0;
          if (++n > 60 * 60 * 12) throw new Error(`${a} v ${b}: the match never ended`);
        }
        played++;
        lengths.push(n / 60 / g.round);
        const w = g.f.find((f) => f.wins >= 2).def.id;
        if (a !== b) wins[w] = (wins[w] || 0) + 1;
      }
for (const id of LO.order)
  for (const m of Object.keys(LO.fighters[id].moves)) if (!used[`${id}.${m}`]) throw new Error(`${id} never used ${m}`);
lengths.sort((x, y) => x - y);
console.log(`${played} matches finished. Seconds a round: ${lengths[0].toFixed(0)} to ${lengths.at(-1).toFixed(0)}, middle ${lengths[lengths.length >> 1].toFixed(0)}.`);
console.log("Wins between different fighters:", wins);
