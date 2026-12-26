// Plays whole matches without a screen. Run with: node tests/match.test.js
const path = require("path");
for (const f of ["core", "engine", "fighters", "ai"]) require(path.join(__dirname, "../js", f + ".js"));
const LO = globalThis.LO;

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
