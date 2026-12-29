// Five who work the town rather than the market: a firefighter, a nurse, a
// fisherman, a postman and a food rider. Poses and moves are written the same
// way as in fighters.js, which explains the short names.
{
  const { hit, base } = LO.kit;
  const lowIn = { h: [-4, 50], l: 0.28 };

  // --------------------------------------------------------------- Padam
  const padam = {
    id: "padam", name: "Padam", trade: "Firefighter", means: "Padam means to put out",
    line: "Washes your chilli away, then puts out your lanterns.",
    speed: 3, takes: 0.92, width: 33, spark: "#8fe3ff", color: "#c22a2a", stage: "market",
    stats: { reach: 4, speed: 2, power: 4 },
    body: { scale: 1.05, leg: [46, 45], arm: [37, 35], torso: 55, chest: 29, hip: 23, belly: 23, head: 21, limb: [17, 13, 11.5, 12.5, 9.5] },
    stand: { h: [-6, 86], l: 0.06, n: [28, -36], f: [46, -30], nf: [-34, 0, 0], ff: [28, 0, 0] },
    ai: { t: [110, 260], d: [0, 90], s: [60, 500], when: (id, me, foe) => id !== "d" || !foe.grounded || foe.state === "attack" },
    sfx: { t: [["hose", 1]], d: [["clank", 0.8]], s: [["hose", 1, 0.7]] },
    moves: {
      ...base({
        q: 98, lq: 98, lh: 102,
        Q: { dur: 18, hits: [hit(5, 9, [0, 80, 98, 165], 4.2, 17, [3.4, 0])] },
        H: { dur: 40, hits: [hit(15, 20, [0, 10, 116, 200], 10, 26, [8, 0])] },
      }),
      t: {
        name: "Full pressure", dur: 62, special: true, cool: 80, fx: "hose", cancel: ["s"], wash: [12, 40, 270],
        hits: [15, 22, 29, 36].map((t) => hit(t, t + 4, [40, 62, 256, 126], 2, 19, [4.4, 0], { special: true, stop: 2, douse: 5 })),
        step(f, t) {
          if (t > 13 && t < 40) f.vx = -f.face * 0.8;
        },
      },
      d: { name: "Ladder up", dur: 46, special: true, cool: 70, fx: "ladder", close: true, cancel: ["s"], hits: [hit(11, 20, [-6, 40, 100, 330], 9, 27, [2.4, 11], { special: true, launch: true })] },
      s: {
        name: "Flash flood", dur: 88, special: true, fx: "flood",
        hits: [16, 28, 40].map((t) => hit(t, t + 5, [-1300, 0, 1300, 26], 6, 32, [1.6, 0], { special: true, stop: 5, douse: 12 }))
          .concat(hit(60, 67, [-1300, 0, 1300, 34], 13, 30, [6, 11], { special: true, launch: true, stop: 13, douse: 12 })),
        step(f, t, g) {
          if ([14, 26, 38, 58].includes(t)) g.emit("surge", { x: f.x, big: t === 58 });
        },
      },
    },
    anims: {
      q: [[0, {}], [3, { h: [-8, 84], l: 0, f: [16, -14], n: [14, -30] }], [6, { h: [14, 80], l: 0.3, f: [70, -4], n: [12, -34], ff: [44, 0, 0], m: "fierce" }], [10, { h: [14, 80], l: 0.3, f: [68, -6], n: [12, -34], ff: [44, 0, 0], m: "fierce" }], [18, {}]],
      q2: [[0, {}], [3, { h: [0, 84], l: 0.06, n: [-10, -20] }], [6, { h: [18, 78], l: 0.36, n: [70, 2], f: [16, -36], ff: [46, 0, 0], m: "fierce" }], [10, { h: [18, 78], l: 0.36, n: [68, 0], f: [16, -36], ff: [46, 0, 0], m: "fierce" }], [18, {}]],
      h: [[0, {}], [11, { h: [-14, 86], l: -0.26, n: [-26, 60], f: [0, 58], ff: [20, 8, 0.2], m: "fierce" }, "out"], [14, { h: [-14, 86], l: -0.3, n: [-30, 60], f: [-4, 58], ff: [22, 10, 0.2], m: "fierce" }], [17, { h: [22, 70], l: 0.56, n: [64, -22], f: [60, -30], ff: [58, 0, 0], nf: [-38, 0, 0.3], m: "fierce" }, "in"], [26, { h: [22, 68], l: 0.6, n: [58, -36], f: [54, -42], ff: [58, 0, 0], nf: [-38, 0, 0.3], m: "fierce" }], [40, {}]],
      lq: [[0, lowIn], [6, { h: [-8, 46], l: 0.1, ff: [74, 6, 0.5], n: [4, -44], f: [32, -26], m: "fierce" }], [10, { h: [-8, 46], l: 0.1, ff: [72, 6, 0.5], n: [4, -44], f: [32, -26] }], [19, lowIn]],
      lh: [[0, lowIn], [8, { h: [-8, 44], l: 0.66, f: [6, -58], n: [20, -46], m: "fierce" }, "out"], [13, { h: [16, 84], l: -0.1, f: [42, 54], n: [4, -20], ff: [38, 0, 0], nf: [-24, 8, 0.5], m: "fierce" }, "in"], [21, { h: [14, 86], l: -0.18, f: [32, 62], n: [4, -20], ff: [38, 0, 0], nf: [-24, 8, 0.5] }], [38, {}]],
      aq: [[0, {}], [5, { l: 0.06, n: [-10, -10], f: [40, 0], nf: [56, 36, 0.4], ff: [12, 46, -0.4], m: "fierce" }], [24, { nf: [-18, 28, -0.4], ff: [18, 36, -0.2] }]],
      ah: [[0, {}], [7, { l: -0.24, n: [-20, 60], f: [6, 60], nf: [-30, 40, -0.8], ff: [6, 48, -0.4], m: "fierce" }], [11, { l: 0.6, n: [54, -40], f: [50, -46], nf: [-36, 46, -0.8], ff: [4, 42, -0.4], m: "fierce" }, "in"], [34, { l: 0.3, nf: [-18, 28, -0.4], ff: [18, 36, -0.2] }]],
      t: [[0, {}], [10, { h: [-12, 80], l: 0.1, n: [6, -30], f: [28, -34], nf: [-42, 0, 0], ff: [28, 0, 0], m: "fierce" }, "out"], [14, { h: [-4, 78], l: 0.12, n: [44, -22], f: [60, -20], nf: [-46, 0, 0], ff: [40, 0, 0], m: "fierce" }], [25, { h: [-8, 77], l: 0.06, n: [42, -20], f: [58, -18], nf: [-46, 0, 0], ff: [40, 0, 0], m: "fierce" }], [40, { h: [-10, 78], l: 0.02, n: [42, -22], f: [58, -20], nf: [-46, 0, 0], ff: [40, 0, 0], m: "fierce" }], [62, {}]],
      d: [[0, {}], [8, { h: [-4, 60], l: 0.36, n: [24, -44], f: [44, -40], m: "fierce" }, "out"], [13, { h: [6, 88], l: -0.06, n: [28, 56], f: [40, 50], ff: [34, 0, 0], m: "fierce" }, "in"], [24, { h: [6, 88], l: -0.08, n: [26, 58], f: [38, 54], ff: [34, 0, 0], m: "fierce" }], [46, {}]],
      s: [[0, { h: [-6, 90], l: -0.16, n: [10, 60], f: [30, 56], m: "fierce" }], [12, { h: [-8, 90], l: -0.22, n: [4, 62], f: [24, 60], m: "fierce" }], [16, { h: [4, 70], l: 0.3, n: [34, -50], f: [52, -48], nf: [-44, 0, 0], ff: [40, 0, 0], m: "fierce" }, "in"], [44, { h: [2, 72], l: 0.26, n: [32, -48], f: [50, -46], nf: [-44, 0, 0], ff: [40, 0, 0], m: "fierce" }], [54, { h: [-10, 86], l: -0.24, n: [0, 58], f: [20, 56], m: "fierce" }], [60, { h: [8, 60], l: 0.44, n: [38, -54], f: [56, -50], nf: [-48, 0, 0], ff: [46, 0, 0], m: "fierce" }, "in"], [72, { h: [8, 60], l: 0.44, n: [38, -54], f: [56, -50], nf: [-48, 0, 0], ff: [46, 0, 0], m: "fierce" }], [88, {}]],
    },
    win: (t) => ({ h: [0, 90], l: -0.06, n: [30, -34], f: [48, 30 + Math.sin(t / 12) * 3], nf: [-26, 0, 0], ff: [24, 0, 0], m: "glad", hd: -0.08 }),
  };

  // --------------------------------------------------------------- Rawat
  const rawat = {
    id: "rawat", name: "Rawat", trade: "Nurse", means: "Rawat means to care for",
    line: "Has seen worse on a night shift.",
    speed: 3.6, takes: 0.88, width: 27, spark: "#aef5dc", color: "#2f9e83", stage: "arcade",
    stats: { reach: 3, speed: 4, power: 2 },
    body: { scale: 1.01, leg: [50, 49], arm: [37, 35], torso: 52, chest: 21, hip: 19, belly: 16, head: 20.5, limb: [13.5, 9.8, 7.8, 8.4, 7] },
    stand: { h: [-6, 92], l: 0.03, n: [20, -32], f: [44, -14], nf: [-26, 0, 0], ff: [22, 0, 0] },
    ai: { t: [110, 330], d: [170, 700], s: [60, 460], when: (id, me, foe, gap) => (id === "d" ? me.hp < 82 && me.kits > 0 && gap > 160 : !foe.bound) },
    sfx: { t: [["whip", 0.6, 1.3]], d: [["mend", 1]], s: [["rattle", 1]] },
    moves: {
      ...base({
        q: 98, h: 114, lq: 100, lh: 108,
        Q: { dur: 16, hits: [hit(4, 8, [0, 90, 98, 165], 3.8, 17, [3.2, 0])] },
        H: { dur: 35, hits: [hit(12, 17, [0, 40, 114, 190], 9.5, 24, [7, 0])] },
      }),
      t: {
        name: "Bandage roll", dur: 40, special: true, cool: 85, cancel: ["s"],
        step(f, t, g) {
          if (t === 13) g.shoot(f, { kind: "roll", x: f.x + f.face * 62, y: 92, vx: f.face * 9.4, life: 40, spin: 0 });
        },
      },
      d: {
        name: "Patch up", dur: 58, special: true, cool: 110, fx: "mend", close: true,
        ready: (f) => f.kits > 0 && f.hp < 100,
        note: (f) => `: ${f.kits - 1} left`,
        step(f, t, g) {
          if (t !== 36) return;
          f.kits--;
          f.hp = Math.min(100, f.hp + 8);
          f.shown = Math.max(f.shown, f.hp);
          g.emit("mended", { x: f.x, side: f.side });
        },
      },
      s: {
        name: "Night shift", dur: 74, special: true,
        step(f, t, g) {
          if (t === 10) g.shoot(f, { kind: "trolley", x: LO.clamp(f.x - f.face * 330, -760, 760), y: 44, vx: f.face * 9.6, life: 130, hitsLeft: 5 });
        },
      },
    },
    anims: {
      q: [[0, {}], [2, { h: [-8, 90], n: [6, -24], f: [14, -6], l: 0 }], [5, { h: [14, 86], l: 0.26, f: [70, 4], n: [4, -30], ff: [42, 0, 0], nf: [-28, 4, 0.3], m: "fierce" }], [9, { h: [14, 86], l: 0.26, f: [68, 2], n: [4, -30], ff: [42, 0, 0], nf: [-28, 4, 0.3], m: "fierce" }], [16, {}]],
      q2: [[0, {}], [2, { h: [2, 90], l: 0.06, n: [-14, -14] }], [5, { h: [18, 84], l: 0.32, n: [68, 4], f: [6, -34], ff: [44, 0, 0], nf: [-26, 4, 0.4], m: "fierce" }], [9, { h: [18, 84], l: 0.32, n: [66, 2], f: [6, -34], ff: [44, 0, 0], nf: [-26, 4, 0.4], m: "fierce" }], [16, {}]],
      h: [[0, {}], [9, { h: [-12, 90], l: -0.22, n: [-40, 46], f: [34, 0], nf: [-36, 0, 0], ff: [18, 6, 0.1], m: "fierce" }, "out"], [13, { h: [20, 80], l: 0.44, n: [68, 4], f: [-26, -26], ff: [56, 0, 0], nf: [-34, 4, 0.4], m: "fierce" }, "in"], [21, { h: [20, 78], l: 0.5, n: [62, -22], f: [-28, -26], ff: [56, 0, 0], nf: [-34, 4, 0.4], m: "fierce" }], [35, {}]],
      lq: [[0, lowIn], [6, { h: [-6, 46], l: 0.06, ff: [80, 5, 0.5], n: [-6, -42], f: [32, -14], m: "fierce" }], [10, { h: [-6, 46], l: 0.06, ff: [78, 5, 0.5], n: [-6, -42], f: [32, -14] }], [19, lowIn]],
      lh: [[0, lowIn], [8, { h: [-6, 48], l: 0.3, n: [-10, -44], f: [30, -30], ff: [18, 0, 0], m: "fierce" }, "out"], [13, { h: [6, 92], l: -0.4, n: [-34, -20], f: [26, 10], nf: [84, 104, 1], ff: [2, 0, 0], m: "fierce" }, "in"], [20, { h: [6, 92], l: -0.4, n: [-34, -20], f: [26, 10], nf: [80, 108, 1], ff: [2, 0, 0] }], [30, { h: [2, 88], nf: [30, 34, 0.2], ff: [4, 0, 0] }], [38, {}]],
      aq: [[0, {}], [5, { l: 0.24, n: [-14, -10], f: [62, -26], nf: [-24, 42, -0.7], ff: [12, 52, -0.3], m: "fierce" }], [24, { nf: [-16, 30, -0.4], ff: [18, 40, -0.2] }]],
      ah: [[0, {}], [7, { l: -0.24, n: [-28, 54], f: [30, 24], nf: [-28, 44, -0.8], ff: [6, 54, -0.4], m: "fierce" }], [11, { l: 0.58, n: [58, -34], f: [-18, -16], nf: [-34, 48, -0.8], ff: [4, 46, -0.4], m: "fierce" }, "in"], [34, { l: 0.3, nf: [-16, 30, -0.4], ff: [18, 40, -0.2] }]],
      t: [[0, {}], [9, { h: [-12, 88], l: -0.12, f: [-6, 40], n: [24, -20], nf: [-36, 0, 0], ff: [20, 6, 0.1], m: "fierce" }, "out"], [13, { h: [16, 84], l: 0.32, f: [68, -10], n: [-20, -28], ff: [48, 0, 0], nf: [-32, 4, 0.4], m: "fierce" }, "in"], [24, { h: [14, 84], l: 0.26, f: [64, 0], n: [-20, -28], ff: [48, 0, 0], nf: [-32, 4, 0.4], m: "fierce" }], [40, {}]],
      d: [[0, {}], [10, { h: [-8, 62], l: 0.24, n: [26, -26], f: [38, -30], nf: [-34, 0, 0], ff: [22, 0, 0] }], [22, { h: [-8, 60], l: 0.3, n: [20, -30], f: [40, -20], nf: [-34, 0, 0], ff: [22, 0, 0] }], [30, { h: [-8, 60], l: 0.3, n: [34, -20], f: [24, -32], nf: [-34, 0, 0], ff: [22, 0, 0] }], [38, { h: [-6, 72], l: 0.1, n: [30, -10], f: [40, 0], nf: [-32, 0, 0], ff: [22, 0, 0], m: "glad" }], [58, {}]],
      s: [[0, { h: [-8, 92], l: -0.14, n: [-24, 44], f: [40, 30], m: "fierce" }], [9, { h: [-10, 92], l: -0.18, n: [-30, 50], f: [36, 34], m: "fierce" }], [15, { h: [10, 86], l: 0.2, n: [-20, -20], f: [68, 20], ff: [42, 0, 0], m: "fierce" }, "in"], [50, { h: [8, 88], l: 0.14, n: [-20, -24], f: [66, 26], ff: [42, 0, 0], m: "fierce" }], [74, {}]],
    },
    win: (t) => ({ h: [-2, 94], l: -0.04, n: [28, -18], f: [46, -4 + Math.sin(t / 16) * 3], nf: [-14, 0, 0], ff: [14, 0, 0], m: "glad", hd: 0.04 }),
  };

  // ---------------------------------------------------------------- Jala
  const jala = {
    id: "jala", name: "Jala", trade: "Fisherman", means: "Jala means casting net",
    line: "Patient. The net comes down when you jump.",
    speed: 3.2, takes: 0.72, width: 30, spark: "#ffcf9e", color: "#466f8c", stage: "beach",
    stats: { reach: 5, speed: 2, power: 4 },
    body: { scale: 1, leg: [45, 44], arm: [38, 36], torso: 54, chest: 25, hip: 21, belly: 21, head: 21, limb: [14, 10.5, 9.5, 10.5, 8.6] },
    stand: { h: [-6, 80], l: 0.14, n: [20, -30], f: [50, -20], nf: [-34, 0, 0], ff: [28, 0, 0] },
    ai: { t: [180, 380], d: [200, 620], s: [40, 460], when: (id, me, foe, gap, g) => id !== "d" || !g.shots.some((s) => s.kind === "crab" && s.side === me.side) },
    sfx: { t: [["net", 1]], d: [["bounce", 0.7, 1.4]], s: [["splash", 0.9]] },
    moves: {
      ...base({
        q: 112, h: 142, lq: 122, lh: 112,
        Q: { dur: 19, hits: [hit(6, 9, [0, 80, 112, 160], 4.4, 17, [3.4, 0])] },
        H: { dur: 42, hits: [hit(16, 21, [10, 10, 142, 190], 11, 26, [8, 0])] },
        LQ: { dur: 21, hits: [hit(7, 10, [0, 0, 122, 56], 3.4, 15, [3, 0])] },
        LH: { dur: 41, hits: [hit(12, 17, [0, 0, 114, 170], 8.5, 27, [3, 10.5], { launch: true })] },
        AH: { hits: [hit(9, 17, [0, -20, 116, 140], 8.6, 24, [6, 0])] },
      }),
      t: {
        name: "Cast the net", dur: 42, special: true, cool: 95, cancel: ["s"],
        step(f, t, g) {
          if (t === 16) g.shoot(f, { kind: "net", x: f.x + f.face * 60, y: 120, vx: f.face * 6, vy: 7.6, life: 120, spin: 0 });
        },
      },
      d: {
        name: "Crab loose", dur: 32, special: true, cool: 150,
        step(f, t, g) {
          if (t === 15) g.shoot(f, { kind: "crab", x: f.x + f.face * 62, y: 16, vx: f.face * 2, life: 300 });
        },
      },
      s: {
        name: "Big catch", dur: 82, special: true,
        step(f, t, g) {
          const i = [12, 26, 44].indexOf(t);
          if (i >= 0) g.shoot(f, { kind: "fish", x: LO.clamp(g.other(f).x + (i === 1 ? 26 : 0), -LO.HALF, LO.HALF), y: -80, life: 74, big: i === 2, n: i });
        },
      },
    },
    anims: {
      q: [[0, {}], [4, { h: [-10, 78], l: 0, n: [-10, -14], f: [24, -14] }], [6, { h: [14, 74], l: 0.32, n: [46, -14], f: [72, -8], ff: [46, 0, 0], m: "fierce" }], [10, { h: [14, 74], l: 0.32, n: [44, -16], f: [70, -10], ff: [46, 0, 0], m: "fierce" }], [19, {}]],
      q2: [[0, {}], [4, { h: [-2, 78], l: 0.08, n: [-6, 10], f: [26, 0] }], [6, { h: [18, 72], l: 0.36, n: [50, 0], f: [72, 6], ff: [48, 0, 0], m: "fierce" }], [10, { h: [18, 72], l: 0.36, n: [48, -2], f: [70, 4], ff: [48, 0, 0], m: "fierce" }], [19, {}]],
      h: [[0, {}], [12, { h: [-14, 80], l: -0.24, n: [-34, 40], f: [-4, 60], nf: [-42, 0, 0], ff: [22, 6, 0.1], m: "fierce" }, "out"], [15, { h: [-14, 80], l: -0.28, n: [-38, 40], f: [-8, 60], nf: [-42, 0, 0], ff: [24, 8, 0.1], m: "fierce" }], [18, { h: [22, 68], l: 0.5, n: [40, -14], f: [70, -18], ff: [60, 0, 0], nf: [-40, 0, 0.3], m: "fierce" }, "in"], [27, { h: [22, 66], l: 0.56, n: [34, -26], f: [64, -34], ff: [60, 0, 0], nf: [-40, 0, 0.3], m: "fierce" }], [42, {}]],
      lq: [[0, lowIn], [7, { h: [-2, 46], l: 0.44, n: [40, -34], f: [68, -40], ff: [40, 0, 0], m: "fierce" }], [11, { h: [-2, 46], l: 0.44, n: [38, -36], f: [66, -42], ff: [40, 0, 0], m: "fierce" }], [21, lowIn]],
      lh: [[0, lowIn], [9, { h: [-8, 44], l: 0.6, n: [-14, -40], f: [14, -58], m: "fierce" }, "out"], [14, { h: [14, 80], l: -0.08, n: [20, 24], f: [46, 50], ff: [40, 0, 0], nf: [-24, 6, 0.4], m: "fierce" }, "in"], [23, { h: [12, 82], l: -0.16, n: [10, 34], f: [34, 60], ff: [40, 0, 0], nf: [-24, 6, 0.4] }], [41, {}]],
      aq: [[0, {}], [5, { l: 0.3, n: [36, -34], f: [64, -34], nf: [-26, 38, -0.7], ff: [12, 48, -0.3], m: "fierce" }], [24, { l: 0.2, nf: [-20, 28, -0.4], ff: [18, 36, -0.2] }]],
      ah: [[0, {}], [7, { l: -0.24, n: [-24, 44], f: [4, 62], nf: [-30, 42, -0.8], ff: [6, 50, -0.4], m: "fierce" }], [11, { l: 0.56, n: [34, -30], f: [62, -36], nf: [-36, 46, -0.8], ff: [4, 44, -0.4], m: "fierce" }, "in"], [34, { l: 0.3, nf: [-20, 28, -0.4], ff: [18, 36, -0.2] }]],
      t: [[0, {}], [12, { h: [-14, 72], l: 0.1, n: [-40, -18], f: [-6, -34], nf: [-44, 0, 0], ff: [22, 0, 0], m: "fierce" }, "out"], [17, { h: [14, 82], l: 0, n: [40, 48], f: [62, 40], ff: [46, 0, 0], nf: [-34, 6, 0.4], m: "fierce" }, "in"], [28, { h: [12, 80], l: 0.06, n: [44, 24], f: [64, 14], ff: [46, 0, 0], nf: [-34, 6, 0.4], m: "fierce" }], [42, {}]],
      d: [[0, {}], [10, { h: [-6, 62], l: 0.5, n: [0, -40], f: [30, -46], m: "calm" }], [15, { h: [2, 54], l: 0.66, n: [6, -40], f: [58, -52], ff: [36, 0, 0], m: "glad" }], [24, { h: [2, 58], l: 0.5, n: [6, -40], f: [54, -40], ff: [36, 0, 0], m: "glad" }], [32, {}]],
      s: [[0, { h: [-8, 82], l: -0.1, n: [10, 40], f: [38, 50], m: "fierce" }], [12, { h: [-12, 76], l: -0.1, n: [20, 0], f: [48, 10], nf: [-44, 0, 0], ff: [34, 0, 0], m: "fierce" }], [26, { h: [-18, 74], l: -0.24, n: [10, 10], f: [40, 24], nf: [-48, 0, 0], ff: [34, 0, 0], m: "fierce" }], [40, { h: [-8, 72], l: 0.14, n: [26, -10], f: [54, -4], nf: [-46, 0, 0], ff: [34, 0, 0], m: "fierce" }], [54, { h: [-24, 70], l: -0.4, n: [0, 34], f: [30, 56], nf: [-50, 0, 0], ff: [36, 0, 0], m: "fierce" }, "in"], [68, { h: [-20, 74], l: -0.3, n: [0, 34], f: [30, 56], nf: [-50, 0, 0], ff: [36, 0, 0], m: "glad" }], [82, {}]],
    },
    win: (t) => ({ h: [-2, 84], l: -0.04, n: [24, -24], f: [46, 26 + Math.sin(t / 14) * 3], nf: [-24, 0, 0], ff: [20, 0, 0], m: "glad", hd: -0.1 }),
  };

  // --------------------------------------------------------------- Surat
  const surat = {
    id: "surat", name: "Surat", trade: "Postman", means: "Surat means letter",
    line: "Every letter arrives. So does the parcel.",
    speed: 3.65, takes: 0.85, width: 28, spark: "#ffe9b0", color: "#8a6a3c", stage: "orchard",
    stats: { reach: 4, speed: 4, power: 3 },
    body: { scale: 1.01, leg: [48, 47], arm: [36, 34], torso: 53, chest: 23, hip: 20, belly: 21, head: 21, limb: [13.5, 10, 8.6, 9.2, 7.6] },
    stand: { h: [-4, 86], l: 0.08, n: [16, -36], f: [42, -14], nf: [-30, 0, 0], ff: [24, 0, 0] },
    ai: { t: [130, 460], d: [120, 420], s: [80, 460], when: (id, me, foe, gap, g) => id !== "d" || !g.shots.some((s) => s.kind === "parcel" && s.side === me.side) },
    sfx: { q: [["tap", 0.7, 1.3]], t: [["paper", 1]], d: [["bounce", 0.6, 0.8]], s: [["paper", 1, 0.8]] },
    moves: {
      ...base({
        q: 96, h: 120, lq: 98, lh: 104,
        Q: { dur: 16, hits: [hit(5, 8, [0, 90, 96, 165], 3.8, 17, [3.2, 0])] },
        H: { dur: 38, hits: [hit(14, 19, [0, 20, 120, 170], 9.5, 25, [7.5, 0])] },
      }),
      t: {
        name: "Express letter", dur: 25, special: true, cool: 30, cancel: ["s"],
        step(f, t, g) {
          if (t === 8) g.shoot(f, { kind: "letter", x: f.x + f.face * 60, y: 134, vx: f.face * 11.5, life: 56, spin: 0 });
        },
      },
      d: {
        name: "Parcel drop", dur: 36, special: true, cool: 120,
        step(f, t, g) {
          if (t !== 14) return;
          for (const s of g.shots) if (s.kind === "parcel" && s.side === f.side) s.dead = true;
          g.shoot(f, { kind: "parcel", x: LO.clamp(f.x + f.face * 70, -LO.HALF + 30, LO.HALF - 30), y: 20, life: 520 });
        },
      },
      s: {
        name: "Monday mailbag", dur: 84, special: true,
        step(f, t, g) {
          if (t >= 12 && t <= 48 && (t - 12) % 4 === 0) {
            const i = (t - 12) / 4;
            g.shoot(f, { kind: "mail", x: f.x + f.face * 50, y: 120, vx: f.face * (5 + (i % 3) * 1.6), vy: 5 - (i % 4) * 2.4, life: 80, spin: i, n: i });
          }
          if (t === 46) g.shoot(f, { kind: "crate", x: LO.clamp(g.other(f).x, -LO.HALF + 30, LO.HALF - 30), y: 470, vy: -4, life: 90 });
        },
      },
    },
    anims: {
      q: [[0, {}], [3, { h: [-8, 84], n: [0, -28], f: [12, 10], l: 0 }], [5, { h: [14, 82], l: 0.3, f: [68, 0], n: [-2, -34], ff: [42, 0, 0], nf: [-30, 4, 0.3], m: "fierce" }], [9, { h: [14, 82], l: 0.3, f: [66, -4], n: [-2, -34], ff: [42, 0, 0], nf: [-30, 4, 0.3], m: "fierce" }], [16, {}]],
      q2: [[0, {}], [3, { h: [2, 84], l: 0.08, n: [-16, -12] }], [5, { h: [18, 80], l: 0.36, n: [66, 4], f: [6, -34], ff: [44, 0, 0], nf: [-28, 4, 0.4], m: "fierce" }], [9, { h: [18, 80], l: 0.36, n: [64, 2], f: [6, -34], ff: [44, 0, 0], nf: [-28, 4, 0.4], m: "fierce" }], [16, {}]],
      h: [[0, {}], [10, { h: [-14, 82], l: -0.1, n: [-56, -8], f: [30, -4], nf: [-40, 0, 0], ff: [20, 4, 0.1], m: "fierce" }, "out"], [13, { h: [-14, 82], l: -0.14, n: [-58, -4], f: [30, -4], nf: [-40, 0, 0], ff: [22, 6, 0.1], m: "fierce" }], [16, { h: [22, 74], l: 0.4, n: [66, -4], f: [-30, -20], ff: [58, 0, 0], nf: [-36, 4, 0.4], m: "fierce" }, "in"], [24, { h: [22, 74], l: 0.4, n: [62, 16], f: [-32, -20], ff: [58, 0, 0], nf: [-36, 4, 0.4], m: "fierce" }], [38, {}]],
      lq: [[0, lowIn], [6, { h: [-8, 44], l: 0.04, ff: [78, 5, 0.5], n: [-14, -40], f: [30, -12], m: "fierce" }], [10, { h: [-8, 44], l: 0.04, ff: [76, 5, 0.5], n: [-14, -40], f: [30, -12] }], [19, lowIn]],
      lh: [[0, lowIn], [8, { h: [-8, 42], l: 0.64, n: [-30, -40], f: [10, -56], m: "fierce" }, "out"], [13, { h: [14, 84], l: -0.12, f: [42, 56], n: [-24, -26], ff: [36, 0, 0], nf: [-22, 10, 0.5], m: "fierce" }, "in"], [21, { h: [12, 86], l: -0.18, f: [30, 62], n: [-24, -26], ff: [36, 0, 0], nf: [-22, 10, 0.5] }], [38, {}]],
      aq: [[0, {}], [5, { l: 0.02, n: [-24, 6], f: [36, 18], nf: [58, 50, 0.6], ff: [8, 54, -0.4], m: "fierce" }], [24, { nf: [-18, 30, -0.4], ff: [18, 40, -0.2] }]],
      ah: [[0, {}], [7, { l: -0.26, n: [-34, 46], f: [28, 24], nf: [-30, 44, -0.8], ff: [4, 54, -0.4], m: "fierce" }], [11, { l: 0.6, n: [58, -34], f: [-22, -14], nf: [-36, 48, -0.8], ff: [2, 46, -0.4], m: "fierce" }, "in"], [34, { l: 0.3, nf: [-18, 30, -0.4], ff: [18, 40, -0.2] }]],
      t: [[0, {}], [5, { h: [-8, 84], l: -0.06, f: [-10, 24], n: [22, -34], ff: [20, 0, 0], m: "fierce" }, "out"], [8, { h: [12, 82], l: 0.24, f: [68, 12], n: [12, -38], ff: [40, 0, 0], nf: [-30, 4, 0.3], m: "fierce" }, "in"], [15, { h: [12, 82], l: 0.24, f: [66, 6], n: [12, -38], ff: [40, 0, 0], nf: [-30, 4, 0.3], m: "fierce" }], [25, {}]],
      d: [[0, {}], [9, { h: [-4, 60], l: 0.4, n: [20, -44], f: [40, -40] }], [14, { h: [4, 50], l: 0.62, n: [44, -50], f: [60, -50], ff: [38, 0, 0] }], [22, { h: [4, 56], l: 0.44, n: [36, -36], f: [50, -30], ff: [38, 0, 0], m: "glad" }], [36, {}]],
      s: [[0, { h: [-8, 88], l: -0.2, n: [-20, 56], f: [16, 60], m: "fierce" }], [10, { h: [-10, 88], l: -0.26, n: [-24, 58], f: [10, 62], m: "fierce" }], [14, { h: [12, 80], l: 0.22, n: [42, 26], f: [64, 14], ff: [48, 0, 0], nf: [-34, 0, 0.2], m: "fierce" }, "in"], [32, { h: [10, 82], l: 0.14, n: [40, 34], f: [62, 22], ff: [48, 0, 0], nf: [-34, 0, 0.2], m: "fierce" }], [52, { h: [12, 80], l: 0.24, n: [42, 24], f: [64, 12], ff: [48, 0, 0], nf: [-34, 0, 0.2], m: "fierce" }], [64, { h: [0, 88], l: -0.04, n: [10, -36], f: [34, 34], m: "glad" }], [84, {}]],
    },
    win: (t) => ({ h: [-2, 88], l: -0.04, n: [12, -40], f: [40, 26 + Math.sin(t / 10) * 3], nf: [-20, 0, 0], ff: [16, 0, 0], m: "glad", hd: 0.04 }),
  };

  // -------------------------------------------------------------- Hantar
  const hantar = {
    id: "hantar", name: "Hantar", trade: "Food rider", means: "Hantar means to deliver",
    line: "Four minutes away. Three, now.",
    speed: 3.7, takes: 0.84, width: 27, spark: "#fff27a", color: "#d9a900", stage: "arcade",
    stats: { reach: 2, speed: 5, power: 3 },
    body: { scale: 0.98, leg: [47, 46], arm: [35, 33], torso: 50, chest: 22, hip: 19, belly: 16, head: 20.5, limb: [13.5, 10, 8.4, 9, 7.4] },
    stand: { h: [-4, 84], l: 0.14, n: [18, -28], f: [44, -10], nf: [-32, 0, 0.05], ff: [26, 0, 0] },
    ai: { t: [100, 300], d: [220, 700], s: [40, 380], when: (id, me) => id !== "d" || !me.rush },
    sfx: { t: [["motor", 1]], d: [["horn", 0.8]], s: [["motor", 1, 0.85], ["horn", 0.6, 1.2]] },
    moves: {
      ...base({
        q: 92, h: 112, lq: 98, lh: 98,
        Q: { dur: 15, hits: [hit(4, 7, [0, 90, 92, 165], 3.4, 16, [3, 0])] },
        H: { dur: 34, hits: [hit(12, 16, [0, 30, 112, 180], 9, 24, [7, 0])] },
      }),
      t: {
        name: "Shortcut", dur: 50, special: true, cool: 85, fx: "ride", cancel: ["s"],
        hits: [hit(13, 34, [-10, 0, 84, 140], 9, 25, [8.5, 0], { special: true, stop: 8 })],
        step(f, t) {
          if (t >= 12 && t <= 32) f.vx = f.connected ? f.face * 3 : f.face * 10.5;
        },
      },
      d: {
        name: "Rush hour", dur: 27, special: true, cool: 40, fx: "alert", close: true,
        ready: (f) => !f.rush,
        step(f, t, g) {
          if (t !== 18) return;
          f.rush = 320;
          g.emit("rush", { x: f.x });
        },
      },
      s: {
        name: "Five stars", dur: 96, special: true, fx: "ride",
        hits: [12, 21, 30, 39].map((t) => hit(t, t + 8, [-20, 0, 92, 150], 5.2, 34, [10, 0], { special: true, stop: 4 }))
          .concat(hit(54, 62, [-20, 0, 116, 210], 13, 30, [7, 11], { special: true, launch: true, stop: 14 })),
        step(f, t) {
          if (t === 1) f.starsLit = 0;
          if (t >= 11 && t <= 48) f.vx = f.face * 9.4;
          if (t > 48 && t < 60) f.vx = f.face * 5;
          if (t < 62) f.inv = Math.max(f.inv, 2);
        },
      },
    },
    anims: {
      q: [[0, {}], [2, { h: [-8, 82], n: [0, -22], f: [10, -6], l: 0.04 }], [4, { h: [12, 78], l: 0.32, f: [66, 2], n: [0, -30], ff: [40, 0, 0], nf: [-32, 4, 0.4], m: "fierce" }], [8, { h: [12, 78], l: 0.32, f: [64, 0], n: [0, -30], ff: [40, 0, 0], nf: [-32, 4, 0.4], m: "fierce" }], [15, {}]],
      q2: [[0, {}], [2, { l: 0.1, h: [2, 82], n: [-16, -12] }], [4, { h: [18, 76], l: 0.38, n: [64, 4], f: [0, -32], ff: [44, 0, 0], nf: [-30, 4, 0.5], m: "fierce" }], [8, { h: [18, 76], l: 0.38, n: [62, 2], f: [0, -32], ff: [44, 0, 0], nf: [-30, 4, 0.5], m: "fierce" }], [15, {}]],
      h: [[0, {}], [9, { h: [-12, 80], l: -0.24, n: [-30, 50], f: [-6, 56], nf: [-38, 0, 0], ff: [20, 8, 0.2], m: "fierce" }, "out"], [13, { h: [20, 70], l: 0.5, n: [60, -14], f: [66, -22], ff: [56, 0, 0], nf: [-36, 4, 0.4], m: "fierce" }, "in"], [20, { h: [20, 68], l: 0.54, n: [54, -32], f: [60, -38], ff: [56, 0, 0], nf: [-36, 4, 0.4], m: "fierce" }], [34, {}]],
      lq: [[0, lowIn], [6, { h: [-8, 42], l: 0.02, ff: [78, 5, 0.5], n: [-16, -38], f: [30, -10], m: "fierce" }], [10, { h: [-8, 42], l: 0.02, ff: [76, 5, 0.5], n: [-16, -38], f: [30, -10] }], [19, lowIn]],
      lh: [[0, lowIn], [9, { h: [-8, 40], l: 0.7, n: [-20, -34], f: [10, -46], m: "fierce" }, "out"], [13, { h: [18, 92], l: 0.3, hd: 0.2, n: [-30, -30], f: [-10, -40], ff: [26, 12, -0.4], nf: [-16, 8, -0.4], m: "fierce" }, "in"], [21, { h: [18, 92], l: 0.16, hd: 0, n: [-30, -30], f: [-10, -40], ff: [30, 4, 0], nf: [-16, 6, -0.2] }], [38, {}]],
      aq: [[0, {}], [5, { l: 0.06, n: [-20, 0], f: [36, 10], nf: [56, 40, 0.5], ff: [10, 50, -0.4], m: "fierce" }], [24, { nf: [-18, 28, -0.4], ff: [16, 38, -0.2] }]],
      ah: [[0, {}], [7, { l: -0.24, n: [-18, 54], f: [6, 54], nf: [-30, 42, -0.8], ff: [4, 50, -0.4], m: "fierce" }], [11, { l: 0.6, n: [52, -34], f: [56, -30], nf: [-36, 46, -0.8], ff: [2, 44, -0.4], m: "fierce" }, "in"], [34, { l: 0.3, nf: [-18, 28, -0.4], ff: [16, 38, -0.2] }]],
      t: [[0, {}], [8, { h: [-10, 78], l: 0.1, n: [40, -26], f: [48, -26], nf: [4, 20, 0], ff: [18, 20, 0], m: "fierce" }], [12, { h: [-14, 76], l: 0.36, n: [50, -30], f: [56, -30], nf: [4, 20, 0], ff: [18, 20, 0], m: "fierce" }], [32, { h: [-12, 76], l: 0.4, n: [50, -32], f: [56, -32], nf: [4, 20, 0], ff: [18, 20, 0], m: "fierce" }], [42, { h: [-14, 76], l: -0.06, n: [44, -24], f: [52, -24], nf: [4, 20, 0], ff: [18, 20, 0] }], [50, {}]],
      d: [[0, {}], [7, { h: [-6, 84], l: 0.02, n: [30, -10], f: [38, 2], hd: 0.16 }], [16, { h: [-6, 84], l: 0.02, n: [30, -8], f: [36, 4], hd: 0.16, m: "hurt" }], [20, { h: [0, 78], l: 0.2, n: [-20, -20], f: [40, 30], m: "fierce" }], [27, {}]],
      s: [[0, { h: [-14, 78], l: 0.2, n: [48, -26], f: [54, -26], nf: [4, 20, 0], ff: [18, 20, 0], m: "fierce" }], [11, { h: [-14, 76], l: 0.4, n: [50, -32], f: [56, -32], nf: [4, 20, 0], ff: [18, 20, 0], m: "fierce" }], [48, { h: [-14, 76], l: 0.44, n: [50, -34], f: [56, -34], nf: [4, 20, 0], ff: [18, 20, 0], m: "fierce" }], [56, { h: [-26, 84], l: -0.3, n: [46, -4], f: [52, -4], nf: [-10, 32, 0.5], ff: [4, 38, 0.5], m: "glad" }], [68, { h: [-16, 78], l: 0, n: [46, -22], f: [52, -22], nf: [4, 20, 0], ff: [18, 20, 0], m: "glad" }], [96, {}]],
    },
    win: (t) => ({ h: [-2, 86], l: -0.04, n: [34, -20], f: [44, -16 + Math.sin(t / 12) * 2], nf: [-20, 0, 0], ff: [18, 0, 0], m: "glad", hd: -0.04 }),
  };

  // ------------------------------------------------- what they send ahead
  const G = 0.34;
  Object.assign(LO.shots, {
    // A bandage that ties the legs: the rival can still guard and strike.
    roll: {
      solid: true,
      flip: true,
      step(s) {
        s.x += s.vx;
        s.spin += 0.5;
      },
      hit: () => ({ w: 20, h: 18, dmg: 6, stun: 20, kb: [0.8, 0], special: true, bind: 85, spark: "#ffffff" }),
      after: (s) => (s.dead = true),
    },
    // Comes from behind the nurse, collects the rival and rolls on.
    trolley: {
      step(s) {
        s.x += s.vx;
      },
      hit: (s) => ({ w: 58, h: 44, dmg: s.hitsLeft === 1 ? 11 : 4.6, stun: 32, kb: s.hitsLeft === 1 ? [7, 10] : [10.4, 0], launch: s.hitsLeft === 1, special: true, gap: 9, stop: 4 }),
      after(s, g) {
        const f = g.f[s.side];
        f.hp = Math.min(100, f.hp + 1.6);
        g.emit("rattle", { x: s.x });
      },
    },
    // Opens as it falls, and pins whoever is under it, jumping or not.
    net: {
      soft: true,
      step(s, g) {
        s.x += s.vx;
        s.vy -= G;
        s.y += s.vy;
        s.open = Math.min(1, s.t / 26);
        if (s.y <= 8 && !s.flat) {
          s.flat = s.t;
          s.y = 8;
          s.vx = s.vy = 0;
          s.life = s.t + 26;
          g.emit("netted", { x: s.x });
        }
        if (s.flat) s.y = 8;
      },
      hit: (s) => s.t > 12 && !(s.flat && s.t - s.flat > 5) && { w: 26 + 22 * s.open, h: 24, dmg: 9.5, stun: 24, kb: [1, 0], special: true, slam: true, stop: 8 },
      after(s, g) {
        s.life = s.t + 22;
        s.held = true;
        s.flat ||= s.t;
        g.emit("netted", { x: s.x });
      },
    },
    // Walks towards the rival, wherever they go.
    crab: {
      solid: true,
      flip: true,
      step(s, g, owner, foe) {
        const dir = Math.sign(foe.x - s.x) || 1;
        s.vx = s.t < 12 ? s.vx : dir * 2.5;
        s.x += s.vx;
        s.y = s.t < 12 ? 16 + Math.sin((s.t / 12) * Math.PI) * 20 : 16;
      },
      hit: (s) => s.t > 12 && { w: 20, h: 16, dmg: 7, stun: 23, kb: [1, 0], special: true, floor: true, spark: "#ff8a5a" },
      after(s, g) {
        s.dead = true;
        g.emit("nipped", { x: s.x });
      },
    },
    // A ripple shows the spot, then the fish comes up through it.
    fish: {
      step(s, g) {
        if (s.t === 24) g.emit("breach", { x: s.x, big: s.big });
        const q = (s.t - 24) / (s.big ? 48 : 38);
        s.up = q;
        s.y = q < 0 ? -90 : Math.sin(Math.min(1, q) * Math.PI) * (s.big ? 170 : 130) - 20;
        if (q >= 1 && !s.done) {
          s.done = true;
          g.emit("breach", { x: s.x, end: true });
        }
      },
      hit: (s) => s.t > 25 && s.up < 0.7 && { w: s.big ? 58 : 34, h: s.big ? 90 : 60, dmg: s.big ? 14 : 6.5, stun: 30, kb: s.big ? [6, 11] : [0.6, 0], launch: s.big, special: true, gap: 80, stop: s.big ? 13 : 6 },
    },
    // Flies at head height, so a crouch lets it by.
    letter: {
      solid: true,
      flip: true,
      step(s) {
        s.x += s.vx;
        s.spin += 0.2;
      },
      hit: () => ({ w: 18, h: 9, dmg: 5, stun: 18, kb: [2.6, 0], special: true, stop: 4 }),
      after: (s) => (s.dead = true),
    },
    mail: {
      soft: true,
      step(s, g, owner, foe) {
        s.spin += 0.24;
        const dx = foe.x - s.x;
        const dy = foe.y + 90 - s.y;
        const d = Math.hypot(dx, dy) || 1;
        if (s.t > 8) {
          s.vx += (dx / d) * 0.95;
          s.vy += (dy / d) * 0.95;
        }
        s.vx *= 0.95;
        s.vy *= 0.95;
        s.x += s.vx;
        s.y = Math.max(8, s.y + s.vy);
      },
      hit: () => ({ w: 15, h: 13, dmg: 2.3, stun: 24, kb: [0.5, 0], special: true, stop: 2 }),
      after: (s) => (s.dead = true),
    },
    // Sits and waits. Springs when stepped on.
    parcel: {
      trap: true,
      step(s, g) {
        if (s.t === s.life - 1) g.emit("sprung", { x: s.x, late: true });
      },
      hit: (s) => s.t > 26 && { w: 18, h: 20, dmg: 9.5, stun: 27, kb: [2, 10], launch: true, floor: true, special: true, stop: 9 },
      after(s, g) {
        s.dead = true;
        g.emit("sprung", { x: s.x });
      },
    },
    crate: {
      step(s, g) {
        s.vy -= G;
        s.y += s.vy;
        if (s.y < 26) {
          s.dead = true;
          g.emit("sprung", { x: s.x, big: true });
        }
      },
      hit: () => ({ w: 34, h: 32, dmg: 11, stun: 28, kb: [5, 9.5], launch: true, special: true, stop: 12 }),
      after(s, g) {
        s.dead = true;
        g.emit("sprung", { x: s.x, y: s.y, big: true });
      },
    },
  });

  Object.assign(LO.fighters, { padam, rawat, jala, surat, hantar });
  LO.order.push("padam", "rawat", "jala", "surat", "hantar");
}
