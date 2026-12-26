// The first four stallholders: how they are built, how they stand and what they do.
//
// A pose is written for a fighter facing right, y up, in body units:
//   h  hip position            l  lean of the back (+ forward)   hd head tilt
//   n  near hand, f far hand   (both measured from the neck)
//   nf near foot, ff far foot  ([x, y, toe angle], measured from the ground)
//   r  turn of the whole body around the hip, oy  drop after that turn
//   m  face: calm, fierce, hurt, glad, out
// An animation is a list of [frame, pose, ease]. Anything a pose leaves out
// comes from the fighter's own stance.
{
  const hit = (from, to, box, dmg, stun, kb, more) => ({ from, to, box, dmg, stun, kb, ...more });

  // Moves in common, so that every fighter answers to the same buttons.
  const base = (o) => ({
    q: { name: "Quick", dur: 17, cancel: ["q", "h", "t", "s"], hits: [hit(5, 8, [0, 95, o.q || 92, 165], 4, 16, [3.2, 0])], ...o.Q },
    h: { name: "Heavy", dur: 36, heavy: true, cancel: ["t", "s"], hits: [hit(13, 17, [0, 30, o.h || 112, 185], 10, 24, [7.5, 0])], ...o.H },
    lq: { name: "Low quick", dur: 19, low: true, cancel: ["q", "h", "t", "s"], hits: [hit(6, 9, [0, 0, o.lq || 96, 60], 3, 15, [3, 0])], ...o.LQ },
    lh: { name: "Low heavy", dur: 38, low: true, heavy: true, cancel: ["s"], hits: [hit(11, 16, [0, 0, o.lh || 104, 150], 8, 26, [3, 10.5], { launch: true })], ...o.LH },
    aq: { name: "Air quick", dur: 24, air: true, hits: [hit(5, 13, [-10, 20, 78, 130], 5, 18, [4, 0])], ...o.AQ },
    ah: { name: "Air heavy", dur: 34, air: true, heavy: true, hits: [hit(9, 17, [-10, -10, 92, 140], 9, 24, [6, 0])], ...o.AH },
  });

  // ---------------------------------------------------------------- Tarik
  const tarik = {
    id: "tarik", name: "Tarik", trade: "Tea puller", means: "Tarik means pull",
    line: "Pours from further away than you think.",
    speed: 3.2, takes: 0.95, width: 27, spark: "#f3c98b", color: "#1f9c94", stage: "arcade",
    stats: { reach: 5, speed: 3, power: 3 },
    body: { scale: 1.05, leg: [50, 49], arm: [38, 37], torso: 55, chest: 21, hip: 17, belly: 17, head: 21, limb: [13, 10, 8, 9, 7.5] },
    stand: { h: [-4, 93], l: 0.04, n: [20, -40], f: [40, -20], nf: [-28, 0, 0], ff: [24, 0, 0] },
    ai: { t: [130, 300], d: [60, 200], s: [0, 260] },
    moves: {
      ...base({ q: 104, h: 122, lq: 104, lh: 100 }),
      t: { name: "Long pour", dur: 50, special: true, fx: "pour", cancel: ["s"], hits: [hit(17, 27, [40, 60, 292, 125], 9, 22, [6, 0], { special: true })] },
      d: {
        name: "Froth floor", dur: 34, special: true, glide: true,
        step(f, t, g) {
          if (t === 9) {
            f.vx = -f.face * 8;
            g.shoot(f, { kind: "froth", x: f.x + f.face * 60, y: 60, vx: f.face * 3.4, vy: 3, life: 330 });
          }
        },
      },
      s: {
        name: "One metre tea", dur: 84, special: true, fx: "metre",
        hits: [8, 17, 26, 35, 44].map((t) => hit(t, t + 5, [-30, 0, 290, 200], 5, 26, [1.4, 0], { special: true, stop: 5 }))
          .concat(hit(56, 64, [-30, 0, 300, 200], 10, 30, [8, 9], { special: true, launch: true, stop: 14 })),
      },
    },
    anims: {
      q: [[0, {}], [3, { h: [-8, 88], n: [-6, -26], f: [18, -16], l: -0.08 }], [5, { h: [14, 86], l: 0.26, f: [73, -6], n: [2, -36], ff: [40, 0, 0], m: "fierce" }], [9, { h: [14, 86], l: 0.26, f: [71, -8], n: [2, -36], ff: [40, 0, 0], m: "fierce" }], [17, {}]],
      q2: [[0, {}], [3, { h: [2, 88], n: [-12, -20], f: [30, -30], l: 0.1 }], [5, { h: [20, 84], l: 0.34, n: [70, -2], f: [10, -40], ff: [44, 0, 0], m: "fierce" }], [9, { h: [20, 84], l: 0.34, n: [68, -4], f: [10, -40], ff: [44, 0, 0], m: "fierce" }], [17, {}]],
      h: [[0, {}], [9, { h: [-12, 88], l: -0.26, n: [-26, 58], f: [30, -8], nf: [-34, 0, 0], ff: [20, 8, 0.2], m: "fierce" }, "out"], [12, { h: [-10, 88], l: -0.28, n: [-30, 58], f: [30, -8], ff: [24, 10, 0.2], m: "fierce" }], [15, { h: [22, 76], l: 0.6, n: [66, -24], f: [-22, -34], nf: [-34, 0, 0.3], ff: [58, 0, 0], m: "fierce" }, "in"], [22, { h: [22, 74], l: 0.64, n: [58, -40], f: [-24, -30], nf: [-34, 0, 0.3], ff: [58, 0, 0], m: "fierce" }], [36, {}]],
      lq: [[0, { h: [-4, 52], l: 0.25 }], [6, { h: [0, 48], l: 0.5, f: [70, -34], n: [-6, -30], ff: [34, 0, 0], m: "fierce" }], [10, { h: [0, 48], l: 0.5, f: [68, -36], n: [-6, -30], ff: [34, 0, 0] }], [19, { h: [-4, 52], l: 0.25 }]],
      lh: [[0, { h: [-4, 52], l: 0.25 }], [8, { h: [-6, 42], l: 0.7, n: [6, -58], f: [-20, -50], m: "fierce" }, "out"], [13, { h: [14, 86], l: -0.1, n: [44, 50], f: [30, 58], ff: [36, 0, 0], nf: [-22, 6, 0.4], m: "fierce" }, "in"], [21, { h: [12, 90], l: -0.18, n: [30, 62], f: [16, 66], ff: [34, 0, 0], nf: [-22, 6, 0.4] }], [38, {}]],
      aq: [[0, {}], [5, { l: 0.3, f: [66, -30], n: [-14, -30], nf: [-26, 34, -0.6], ff: [10, 46, -0.3], m: "fierce" }], [24, { l: 0.2, nf: [-20, 26, -0.4], ff: [14, 36, -0.2] }]],
      ah: [[0, {}], [7, { l: -0.3, n: [-10, 62], f: [6, 62], nf: [-34, 40, -0.8], ff: [0, 50, -0.4], m: "fierce" }], [11, { l: 0.7, n: [54, -40], f: [60, -30], nf: [-40, 44, -0.8], ff: [-4, 40, -0.4], m: "fierce" }, "in"], [34, { l: 0.4, nf: [-20, 26, -0.4], ff: [14, 36, -0.2] }]],
      t: [[0, {}], [12, { h: [-10, 86], l: -0.2, n: [-34, 50], f: [-10, -44], nf: [-34, 0, 0], m: "fierce" }, "out"], [17, { h: [14, 84], l: 0.22, n: [56, 34], f: [44, -44], ff: [44, 0, 0], m: "fierce" }, "in"], [32, { h: [14, 84], l: 0.18, n: [54, 40], f: [44, -46], ff: [44, 0, 0], m: "fierce" }], [50, {}]],
      d: [[0, {}], [7, { h: [-4, 70], l: 0.4, n: [0, -20], f: [20, -40] }], [10, { h: [-10, 74], l: -0.1, n: [54, -40], f: [58, -28], ff: [40, 0, 0.2], m: "fierce" }], [24, { h: [-10, 80], l: -0.16, n: [40, -40], f: [50, -20], ff: [36, 4, 0.2] }], [34, {}]],
      s: [[0, { n: [-30, 56], f: [40, -50], m: "fierce" }], [8, { h: [8, 86], l: 0.2, n: [60, 24], f: [-30, 40], ff: [40, 0, 0], m: "fierce" }], [17, { h: [0, 88], l: -0.2, n: [-40, 30], f: [58, 40], m: "fierce" }], [26, { h: [12, 82], l: 0.3, n: [62, 10], f: [-40, 20], ff: [44, 0, 0], m: "fierce" }], [35, { h: [0, 88], l: -0.2, n: [-30, 54], f: [56, 46], m: "fierce" }], [44, { h: [10, 84], l: 0.2, n: [60, 36], f: [-30, 40], ff: [44, 0, 0], m: "fierce" }], [52, { h: [-14, 84], l: -0.36, n: [-24, 64], f: [-4, 68], m: "fierce" }], [57, { h: [26, 72], l: 0.6, n: [62, -20], f: [66, -8], ff: [62, 0, 0], m: "fierce" }, "in"], [70, { h: [26, 72], l: 0.6, n: [58, -30], f: [62, -16], ff: [62, 0, 0], m: "fierce" }], [84, {}]],
    },
    win: (t) => ({ l: -0.12 + Math.sin(t / 22) * 0.04, h: [0, 92], n: [24, 60], f: [22, -58], m: "glad", hd: -0.14 }),
  };

  // ----------------------------------------------------------------- Duri
  const duri = {
    id: "duri", name: "Duri", trade: "Durian seller", means: "Duri means thorn",
    line: "Slow to arrive. Very hard to move.",
    speed: 2.8, takes: 0.76, width: 38, spark: "#d8e85a", color: "#8bb92e", stage: "orchard",
    stats: { reach: 3, speed: 2, power: 5 },
    body: { scale: 1, leg: [42, 40], arm: [35, 32], torso: 56, chest: 31, hip: 31, belly: 35, head: 23, limb: [20, 15, 11, 14, 11] },
    stand: { h: [-4, 74], l: 0.1, n: [30, -44], f: [48, -30], nf: [-32, 0, 0], ff: [30, 0, 0] },
    ai: { t: [170, 480], d: [0, 90], s: [60, 420] },
    moves: {
      ...base({
        q: 92, h: 108, lq: 88, lh: 96,
        Q: { dur: 17, hits: [hit(5, 9, [0, 70, 92, 165], 5, 17, [3.6, 0])] },
        H: { dur: 42, hits: [hit(17, 22, [0, 10, 112, 200], 13, 28, [9, 0])] },
        LH: { dur: 42, hits: [hit(13, 18, [0, 0, 98, 160], 10, 28, [3, 11], { launch: true })] },
      }),
      t: {
        name: "Bad bounce", dur: 44, special: true, cancel: ["s"],
        step(f, t, g) {
          if (t === 17) g.shoot(f, { kind: "durian", x: f.x + f.face * 62, y: 62, vx: f.face * 6, vy: 5.5, life: 170, spin: 0 });
        },
      },
      d: { name: "Husk up", dur: 46, special: true, brace: [3, 32] },
      counter: { name: "Husk up", dur: 38, special: true, fx: "burst", hits: [hit(4, 10, [-96, 0, 118, 190], 13, 30, [7, 10], { launch: true, special: true, stop: 12 })] },
      s: {
        name: "Season's drop", dur: 74, special: true,
        step(f, t, g) {
          if (t === 14) g.emit("shake", { size: 9 });
          if (t >= 16 && t <= 56 && t % 8 === 0) {
            const foe = g.other(f);
            const i = (t - 16) / 8;
            const x = foe.x + [0, -70, 60, -20, 90, 0][i] + (g.rand() - 0.5) * 30;
            g.shoot(f, { kind: "fall", x, y: 470, vy: -6, life: 130, last: i === 5, spin: i });
          }
        },
      },
    },
    anims: {
      q: [[0, {}], [4, { h: [-8, 72], l: -0.04, n: [4, -30], f: [16, -20] }], [6, { h: [14, 70], l: 0.3, f: [64, -10], n: [10, -34], ff: [42, 0, 0], m: "fierce" }], [10, { h: [14, 70], l: 0.3, f: [62, -12], n: [10, -34], ff: [42, 0, 0], m: "fierce" }], [19, {}]],
      q2: [[0, {}], [4, { h: [0, 72], l: 0.06, n: [-10, -24], f: [30, -30] }], [6, { h: [20, 68], l: 0.36, n: [64, -4], f: [14, -40], ff: [44, 0, 0], m: "fierce" }], [10, { h: [20, 68], l: 0.36, n: [62, -8], f: [14, -40], ff: [44, 0, 0], m: "fierce" }], [19, {}]],
      h: [[0, {}], [11, { h: [-12, 76], l: -0.3, n: [-16, 58], f: [6, 60], ff: [20, 8, 0.2], m: "fierce" }, "out"], [16, { h: [-12, 78], l: -0.34, n: [-20, 58], f: [2, 60], ff: [22, 12, 0.2], m: "fierce" }], [18, { h: [22, 58], l: 0.7, n: [56, -32], f: [60, -24], ff: [54, 0, 0], nf: [-36, 0, 0.2], m: "fierce" }, "in"], [28, { h: [22, 56], l: 0.72, n: [52, -40], f: [56, -34], ff: [54, 0, 0], nf: [-36, 0, 0.2], m: "fierce" }], [42, {}]],
      lq: [[0, { h: [-4, 48], l: 0.25 }], [6, { h: [-6, 44], l: 0.1, ff: [72, 6, 0.6], n: [10, -40], f: [30, -30], m: "fierce" }], [10, { h: [-6, 44], l: 0.1, ff: [70, 6, 0.6], n: [10, -40], f: [30, -30] }], [19, { h: [-4, 48], l: 0.25 }]],
      lh: [[0, { h: [-4, 48], l: 0.25 }], [10, { h: [-10, 40], l: 0.8, n: [-10, -56], f: [10, -58], m: "fierce" }, "out"], [15, { h: [18, 76], l: -0.12, n: [46, 40], f: [50, 34], ff: [40, 0, 0], m: "fierce" }, "in"], [24, { h: [16, 78], l: -0.2, n: [34, 54], f: [38, 50], ff: [40, 0, 0] }], [42, {}]],
      aq: [[0, {}], [5, { l: 0.1, n: [20, -30], f: [40, -20], nf: [4, 26, 0.3], ff: [46, 30, 0.4], m: "fierce" }], [24, { nf: [-16, 26, -0.2], ff: [24, 30, -0.1] }]],
      ah: [[0, {}], [7, { l: 0.2, n: [-30, 30], f: [40, 40], nf: [-26, 40, -0.6], ff: [10, 40, -0.6], m: "fierce" }], [10, { l: 1.15, n: [30, -40], f: [44, -34], nf: [-60, 66, -1.2], ff: [-44, 56, -1.2], h: [0, 70], m: "fierce" }, "in"], [34, { l: 0.5, nf: [-26, 36, -0.6], ff: [14, 30, -0.3] }]],
      t: [[0, {}], [12, { h: [-14, 66], l: 0.3, n: [-46, -34], f: [36, -20], nf: [-40, 0, 0], ff: [26, 0, 0], m: "fierce" }, "out"], [17, { h: [18, 60], l: 0.6, n: [58, -30], f: [-10, -36], ff: [56, 0, 0], nf: [-40, 4, 0.4], m: "fierce" }, "in"], [26, { h: [18, 62], l: 0.5, n: [60, 6], f: [-16, -36], ff: [56, 0, 0], nf: [-40, 4, 0.4] }], [44, {}]],
      d: [[0, {}], [4, { h: [-6, 62], l: 0.3, n: [36, 0], f: [40, 14], m: "fierce" }, "out"], [32, { h: [-6, 61], l: 0.32, n: [36, 0], f: [40, 14], m: "fierce" }], [46, {}]],
      counter: [[0, { h: [-6, 60], l: 0.4, n: [30, 0], f: [34, 14], m: "fierce" }], [4, { h: [4, 80], l: -0.24, n: [-54, 24], f: [60, 22], ff: [42, 0, 0], nf: [-40, 0, 0], m: "fierce" }, "in"], [18, { h: [4, 80], l: -0.24, n: [-54, 24], f: [60, 22], ff: [42, 0, 0], nf: [-40, 0, 0], m: "fierce" }], [38, {}]],
      s: [[0, { h: [-4, 82], l: -0.24, n: [-10, 62], f: [18, 62], m: "fierce" }], [8, { h: [-4, 84], l: -0.3, n: [-14, 62], f: [14, 62], nf: [-32, 6, 0.2], m: "fierce" }], [14, { h: [4, 52], l: 0.7, n: [30, -58], f: [44, -52], m: "fierce" }, "in"], [22, { h: [4, 52], l: 0.7, n: [30, -58], f: [44, -52], m: "fierce" }], [34, { h: [0, 76], l: -0.1, n: [-30, 50], f: [40, 54], m: "glad" }], [60, { h: [0, 76], l: -0.1, n: [-34, 50], f: [44, 54], m: "glad" }], [74, {}]],
    },
    win: (t) => ({ h: [0, 78], l: -0.08, n: [-34, -40 + Math.sin(t / 9) * 2], f: [38, 46 + Math.sin(t / 9) * 6], m: "glad", hd: -0.1 }),
  };

  // --------------------------------------------------------------- Layang
  const layang = {
    id: "layang", name: "Layang", trade: "Kite maker", means: "Layang means to soar",
    line: "Watch the kite. No, the other way.",
    speed: 4, takes: 1.04, width: 25, spark: "#ff9fd0", color: "#e0337f", stage: "beach",
    stats: { reach: 4, speed: 5, power: 2 },
    body: { scale: 0.97, leg: [48, 48], arm: [34, 33], torso: 48, chest: 19, hip: 18, belly: 14, head: 21, limb: [13.5, 9.5, 7, 7.5, 6] },
    stand: { h: [-2, 88], l: 0.12, n: [16, -30], f: [36, -14], nf: [-26, 4, 0.25], ff: [22, 0, 0] },
    ai: { t: [140, 340], d: [0, 120], s: [40, 300] },
    moves: {
      ...base({
        q: 92, h: 118, lq: 100, lh: 116,
        Q: { dur: 15, hits: [hit(4, 7, [0, 95, 92, 165], 3, 16, [3, 0])] },
        H: { dur: 32, hits: [hit(11, 16, [0, 60, 120, 190], 8, 23, [7.5, 0])] },
        LH: { dur: 38, hits: [hit(12, 17, [-20, 0, 106, 56], 7, 26, [3, 8.5], { launch: true })] },
      }),
      t: {
        name: "Wau return", dur: 42, cool: 80, special: true, cancel: ["s"],
        step(f, t, g) {
          if (t === 13) g.shoot(f, { kind: "kite", x: f.x + f.face * 50, y: 112, vx: f.face * 11, life: 130, hitsLeft: 2 });
        },
      },
      d: {
        name: "Updraft", dur: 60, cool: 90, special: true, air: true, through: true,
        hits: [hit(5, 20, [-24, 20, 74, 200], 7, 28, [3.5, 10], { launch: true, special: true })],
        step(f, t) {
          if (t === 1) f.inv = 5;
          if (t === 4) Object.assign(f, { vy: 13.5, y: 0.1, vx: f.face * 4.2 });
          if (t > 22 && f.vy < -2.6) f.vy = -2.6; // the kite opens and holds the fall
        },
      },
      s: {
        name: "Ribbon storm", dur: 92, special: true, air: true, through: true, fx: "ribbon",
        hits: [16, 25, 34, 43].map((t) => hit(t, t + 6, [-90, -40, 100, 170], 4.5, 26, [1.5, 4], { special: true, stop: 5 }))
          .concat(hit(60, 78, [-50, -40, 90, 150], 10, 30, [8, 9], { special: true, launch: true, stop: 14 })),
        step(f, t, g) {
          const foe = g.other(f);
          if (t === 3) Object.assign(f, { vy: 9, y: 0.1, inv: 60 });
          if (t > 12 && t < 54) {
            f.vy = 0.62 + (70 - f.y) * 0.05;
            const side = [1, -1, 1, -1][Math.floor((t - 12) / 10.5)] || 1;
            f.vx = LO.clamp((foe.x + side * 70 * (foe.x > 480 ? -1 : 1) - f.x) * 0.22, -19, 19);
            if (f.vx) f.face = Math.sign(f.vx);
          }
          if (t === 54) {
            f.face = foe.x >= f.x ? 1 : -1;
            Object.assign(f, { vy: 7, vx: f.face * 1 });
          }
          if (t === 62) Object.assign(f, { vy: -11, vx: LO.clamp((foe.x - f.x) / 12, -11, 11) });
        },
      },
    },
    anims: {
      q: [[0, {}], [2, { h: [-6, 88], n: [-4, -20], f: [10, -8], l: 0 }], [4, { h: [12, 84], l: 0.3, f: [65, 2], n: [0, -30], ff: [38, 0, 0], nf: [-28, 6, 0.5], m: "fierce" }], [8, { h: [12, 84], l: 0.3, f: [63, 0], n: [0, -30], ff: [38, 0, 0], nf: [-28, 6, 0.5], m: "fierce" }], [15, {}]],
      q2: [[0, {}], [2, { l: 0.1, h: [4, 88], n: [-10, -10] }], [4, { h: [18, 84], l: 0.36, n: [64, 6], f: [-6, -30], ff: [42, 0, 0], nf: [-24, 8, 0.6], m: "fierce" }], [8, { h: [18, 84], l: 0.36, n: [62, 4], f: [-6, -30], ff: [42, 0, 0], nf: [-24, 8, 0.6], m: "fierce" }], [15, {}]],
      h: [[0, {}], [8, { h: [-6, 90], l: -0.16, n: [-20, -10], f: [30, 10], nf: [14, 60, -0.3], ff: [0, 0, 0], m: "fierce" }, "out"], [12, { h: [10, 92], l: -0.62, n: [-44, -30], f: [20, -40], nf: [102, 122, 1.2], ff: [2, 0, 0], m: "fierce" }, "in"], [18, { h: [10, 92], l: -0.6, n: [-44, -30], f: [20, -40], nf: [100, 118, 1.2], ff: [2, 0, 0], m: "fierce" }], [25, { h: [4, 88], l: -0.1, nf: [40, 40, 0.2], ff: [2, 0, 0] }], [32, {}]],
      lq: [[0, { h: [-4, 50], l: 0.3 }], [6, { h: [-10, 44], l: -0.1, ff: [82, 5, 0.5], n: [-20, -40], f: [30, -10], m: "fierce" }], [10, { h: [-10, 44], l: -0.1, ff: [80, 5, 0.5], n: [-20, -40], f: [30, -10] }], [19, { h: [-4, 50], l: 0.3 }]],
      lh: [[0, { h: [-4, 50], l: 0.3 }], [9, { h: [-6, 40], l: 0.6, n: [16, -50], f: [-30, 0], ff: [-50, 12, 0], nf: [-10, 0, 0], m: "fierce" }, "out"], [13, { h: [-8, 38], l: -0.5, n: [-32, -46], f: [30, 20], nf: [96, 10, 0.3], ff: [4, 0, 0], m: "fierce" }, "in"], [18, { h: [-8, 38], l: -0.5, n: [-32, -46], f: [30, 20], nf: [92, 16, 0.3], ff: [4, 0, 0], m: "fierce" }], [34, {}]],
      aq: [[0, {}], [5, { l: 0.05, n: [-20, 10], f: [36, 20], nf: [60, 56, 0.7], ff: [4, 60, -0.4], m: "fierce" }], [24, { nf: [-16, 30, -0.4], ff: [18, 40, -0.2] }]],
      ah: [[0, {}], [7, { l: 0.3, n: [-30, 30], f: [30, 40], nf: [-20, 70, -0.8], ff: [10, 60, -0.4], m: "fierce" }], [11, { l: -0.3, n: [-46, 20], f: [10, 48], nf: [66, 18, 0.1], ff: [16, 62, -0.5], m: "fierce" }, "in"], [34, { l: 0.1, nf: [-10, 30, -0.4], ff: [18, 40, -0.2] }]],
      t: [[0, {}], [10, { h: [-12, 84], l: -0.24, n: [-48, 26], f: [38, 6], nf: [-34, 0, 0], m: "fierce" }, "out"], [14, { h: [14, 82], l: 0.36, n: [58, 14], f: [-20, -30], ff: [46, 0, 0], nf: [-32, 8, 0.6], m: "fierce" }, "in"], [24, { h: [14, 82], l: 0.3, n: [58, 24], f: [-20, -30], ff: [46, 0, 0], nf: [-32, 8, 0.6] }], [38, {}]],
      d: [[0, { h: [-4, 60], l: 0.4 }], [3, { h: [-4, 50], l: 0.5, n: [-20, -40], f: [10, -50], m: "fierce" }], [8, { h: [0, 96], l: 0.1, n: [30, 58], f: [44, 50], nf: [-24, 20, -0.9], ff: [16, 62, -0.2], m: "fierce" }, "in"], [22, { h: [0, 94], l: 0.05, n: [20, 60], f: [36, 54], nf: [-20, 24, -0.9], ff: [18, 50, -0.3] }], [30, { h: [0, 92], l: 0.1, n: [-10, 62], f: [24, 62], nf: [-14, 18, -0.6], ff: [14, 28, -0.4] }], [60, { h: [0, 92], l: 0.1, n: [-10, 62], f: [24, 62], nf: [-14, 18, -0.6], ff: [14, 28, -0.4] }]],
      s: [[0, { h: [-4, 60], l: 0.5, n: [-30, 30], f: [40, 30], m: "fierce" }], [12, { l: 0.9, h: [0, 90], n: [50, 10], f: [56, 24], nf: [-60, 90, -1.2], ff: [-46, 76, -1.2], m: "fierce" }], [52, { l: 1, h: [0, 90], n: [50, 10], f: [56, 24], nf: [-62, 94, -1.2], ff: [-46, 78, -1.2], m: "fierce" }], [58, { l: 0.1, h: [0, 92], n: [-20, 56], f: [30, 58], nf: [-10, 60, -0.6], ff: [20, 60, -0.4], m: "fierce" }], [64, { l: -0.4, h: [0, 92], n: [-46, 30], f: [6, 54], nf: [48, 6, 0], ff: [20, 56, -0.4], m: "fierce" }, "in"], [92, { l: -0.3, h: [0, 92], n: [-46, 30], f: [6, 54], nf: [48, 6, 0], ff: [20, 56, -0.4], m: "fierce" }]],
    },
    win: (t) => ({ h: [0, 92], l: -0.1, n: [-20, -34], f: [26 + Math.sin(t / 16) * 8, 58], nf: [-10, 0, 0], ff: [14, 0, 0], m: "glad", hd: -0.24 }),
  };

  // ----------------------------------------------------------------- Bara
  const bara = {
    id: "bara", name: "Bara", trade: "Satay griller", means: "Bara means ember",
    line: "Never lets the fire go out.",
    speed: 3.35, width: 32, spark: "#ffb347", color: "#ea5b1c", stage: "market",
    stats: { reach: 3, speed: 4, power: 4 },
    body: { scale: 1.02, leg: [46, 45], arm: [37, 34], torso: 54, chest: 28, hip: 21, belly: 21, head: 21, limb: [16, 12, 10.5, 11.5, 9] },
    stand: { h: [-4, 85], l: 0.12, n: [22, -34], f: [44, -12], nf: [-32, 0, 0.05], ff: [28, 0, 0] },
    ai: { t: [70, 220], d: [110, 250], s: [60, 330] },
    moves: {
      ...base({ q: 98, h: 114, lq: 100, lh: 100 }),
      t: {
        name: "Ember fan", dur: 40, special: true, cancel: ["s"],
        step(f, t, g) {
          if (t === 13) g.shoot(f, { kind: "embers", x: f.x + f.face * 84, y: 92, vx: f.face * 3.1, life: 74, hitsLeft: 3 });
        },
      },
      d: {
        name: "Skewer step", dur: 44, special: true, glide: true, cancel: ["s"],
        hits: [hit(12, 24, [0, 60, 120, 130], 11, 26, [8, 0], { special: true })],
        step(f, t) {
          if (t === 11) f.vx = f.face * 13;
        },
      },
      s: {
        name: "Full grill", dur: 78, special: true,
        step(f, t, g) {
          if (t === 14) g.emit("shake", { size: 8 });
          if (t >= 14 && t <= 54 && (t - 14) % 7 === 0) {
            const i = (t - 14) / 7;
            g.shoot(f, { kind: "flame", x: f.x + f.face * (70 + i * 76), y: 70, life: 34, last: i >= 4, n: i });
          }
        },
      },
    },
    anims: {
      q: [[0, {}], [3, { h: [-8, 80], l: 0, n: [0, -24], f: [16, -8] }], [5, { h: [16, 78], l: 0.32, f: [70, -4], n: [-4, -36], ff: [44, 0, 0], m: "fierce" }], [9, { h: [16, 78], l: 0.32, f: [68, -6], n: [-4, -36], ff: [44, 0, 0], m: "fierce" }], [17, {}]],
      q2: [[0, {}], [3, { h: [2, 80], l: 0.06, n: [-20, -10] }], [5, { h: [20, 76], l: 0.4, n: [68, 4], f: [0, -34], ff: [46, 0, 0], m: "fierce" }], [9, { h: [20, 76], l: 0.4, n: [66, 0], f: [0, -34], ff: [46, 0, 0], m: "fierce" }], [17, {}]],
      h: [[0, {}], [9, { h: [-14, 78], l: -0.2, n: [-56, 34], f: [30, 0], nf: [-40, 0, 0], ff: [22, 4, 0.1], m: "fierce" }, "out"], [12, { h: [-14, 78], l: -0.24, n: [-58, 38], f: [30, 0], nf: [-40, 0, 0], ff: [26, 6, 0.1], m: "fierce" }], [15, { h: [24, 70], l: 0.44, n: [68, 14], f: [-30, -26], ff: [60, 0, 0], nf: [-38, 4, 0.4], m: "fierce" }, "in"], [22, { h: [24, 70], l: 0.5, n: [66, -14], f: [-32, -26], ff: [60, 0, 0], nf: [-38, 4, 0.4], m: "fierce" }], [36, {}]],
      lq: [[0, { h: [-4, 50], l: 0.3 }], [6, { h: [2, 44], l: 0.56, f: [68, -36], n: [-10, -26], ff: [38, 0, 0], m: "fierce" }], [10, { h: [2, 44], l: 0.56, f: [66, -36], n: [-10, -26], ff: [38, 0, 0] }], [19, { h: [-4, 50], l: 0.3 }]],
      lh: [[0, { h: [-4, 50], l: 0.3 }], [8, { h: [-8, 40], l: 0.7, n: [-30, -40], f: [8, -60], m: "fierce" }, "out"], [13, { h: [16, 82], l: -0.1, f: [40, 58], n: [-30, -30], ff: [38, 0, 0], nf: [-24, 8, 0.5], m: "fierce" }, "in"], [21, { h: [16, 84], l: -0.16, f: [30, 62], n: [-30, -30], ff: [38, 0, 0], nf: [-24, 8, 0.5] }], [38, {}]],
      aq: [[0, {}], [5, { l: 0.3, f: [64, -34], n: [-20, -14], nf: [-28, 40, -0.7], ff: [8, 50, -0.3], m: "fierce" }], [24, { nf: [-18, 28, -0.4], ff: [16, 38, -0.2] }]],
      ah: [[0, {}], [7, { l: -0.3, n: [-30, 58], f: [30, 20], nf: [-30, 40, -0.8], ff: [4, 50, -0.4], m: "fierce" }], [11, { l: 0.6, n: [60, -30], f: [-24, -20], nf: [-36, 46, -0.8], ff: [0, 42, -0.4], m: "fierce" }, "in"], [34, { l: 0.3, nf: [-18, 28, -0.4], ff: [16, 38, -0.2] }]],
      t: [[0, {}], [9, { h: [-10, 78], l: -0.16, n: [-40, 44], f: [30, -20], m: "fierce" }, "out"], [13, { h: [14, 76], l: 0.36, n: [66, -6], f: [-16, -34], ff: [48, 0, 0], m: "fierce" }, "in"], [18, { h: [10, 78], l: 0.2, n: [40, 48], f: [-16, -34], ff: [48, 0, 0], m: "fierce" }], [23, { h: [14, 76], l: 0.36, n: [66, -10], f: [-16, -34], ff: [48, 0, 0], m: "fierce" }, "in"], [40, {}]],
      d: [[0, {}], [9, { h: [-16, 66], l: 0.2, f: [-20, -24], n: [30, -10], nf: [-44, 0, 0.2], ff: [18, 0, 0], m: "fierce" }, "out"], [12, { h: [28, 60], l: 0.62, f: [70, -8], n: [-50, -14], ff: [66, 0, 0], nf: [-52, 6, 0.7], m: "fierce" }, "in"], [28, { h: [28, 60], l: 0.6, f: [70, -10], n: [-50, -14], ff: [66, 0, 0], nf: [-52, 6, 0.7], m: "fierce" }], [44, {}]],
      s: [[0, { h: [-4, 84], l: -0.2, n: [-20, 60], f: [30, 50], m: "fierce" }], [8, { h: [-8, 86], l: -0.3, n: [-30, 60], f: [26, 56], ff: [20, 8, 0.2], m: "fierce" }], [14, { h: [16, 48], l: 0.8, n: [46, -50], f: [-26, -20], ff: [54, 0, 0], nf: [-40, 4, 0.4], m: "fierce" }, "in"], [58, { h: [14, 52], l: 0.72, n: [50, -40], f: [-26, -14], ff: [54, 0, 0], nf: [-40, 4, 0.4], m: "fierce" }], [78, {}]],
    },
    win: (t) => ({ h: [0, 86], l: -0.06, n: [34, 6 + Math.sin(t / 4) * 14], f: [-20, -40], nf: [-26, 0, 0], ff: [22, 0, 0], m: "glad" }),
  };

  // Poses every fighter shares, given that fighter's own proportions.
  const shared = {
    crouch: () => ({ h: [-6, 50], l: 0.3, n: [20, -22], f: [38, -8], nf: [-30, 0, 0.1], ff: [28, 0, 0], m: "fierce" }),
    guard: () => ({ h: [-10, 78], l: -0.04, n: [28, 6], f: [36, 18], hd: 0.12, nf: [-34, 0, 0], ff: [20, 0, 0], m: "fierce" }),
    lowguard: () => ({ h: [-10, 48], l: 0.2, n: [28, 4], f: [38, 14], hd: 0.12, nf: [-34, 0, 0.1], ff: [22, 0, 0], m: "fierce" }),
    rise: () => ({ l: 0.16, n: [-30, -16], f: [46, 12], nf: [-22, 20, -0.8], ff: [18, 48, -0.2], m: "fierce" }),
    fall: () => ({ l: 0.08, n: [-38, 6], f: [48, 16], nf: [-20, 26, -0.4], ff: [18, 14, -0.3] }),
    hurtHigh: () => ({ h: [-14, 80], l: -0.4, hd: -0.45, n: [-6, -48], f: [26, -40], nf: [-32, 0, 0], ff: [28, 4, 0.2], m: "hurt" }),
    hurtLow: () => ({ h: [-18, 72], l: 0.6, hd: 0.3, n: [26, -44], f: [34, -36], nf: [-34, 0, 0], ff: [22, 0, 0], m: "hurt" }),
    flying: () => ({ r: 0.95, oy: -30, l: 0.35, hd: -0.2, n: [40, 6], f: [50, -14], nf: [10, 12, 0.2], ff: [34, 24, 0.3], m: "hurt" }),
    down: (b) => ({ r: 1.5, oy: -(b.leg[0] + b.leg[1]) + 8 + b.hip, h: [0, b.leg[0] + b.leg[1] - 4], l: -0.05, hd: -0.15, n: [14, -46], f: [30, -24], nf: [-6, 0, -0.5], ff: [22, 12, -0.4], m: "out" }),
    up: () => ({ h: [-6, 46], l: 0.75, n: [26, -44], f: [38, -40], nf: [-34, 0, 0.3], ff: [22, 0, 0], m: "hurt" }),
    dizzy: (b, t) => ({ h: [-6 + Math.sin(t / 11) * 7, 74], l: 0.24 + Math.sin(t / 11) * 0.16, hd: Math.sin(t / 8) * 0.3, n: [8, -56], f: [26, -54], m: "out" }),
    lose: () => ({ h: [-6, 78], l: 0.4, hd: 0.5, n: [8, -58], f: [20, -56], m: "hurt" }),
  };

  // Anything thrown, spilled or set alight.
  const G = 0.34;
  const shots = {
    froth: {
      under: (s) => s.flat,
      lingers: true,
      step(s, g) {
        if (!s.flat) {
          s.vy -= G;
          s.x += s.vx;
          s.y += s.vy;
          if (s.y <= 0) {
            s.y = 6;
            s.flat = s.t;
            g.emit("splat", { x: s.x });
          }
        }
      },
      hit: (s) => s.flat && { w: 40, h: 14, dmg: 5, stun: 20, kb: [2, 7.5], launch: true, floor: true, special: true, spark: "#fff3dc" },
      after: (s) => (s.dead = true),
    },
    durian: {
      solid: true,
      flip: true,
      step(s, g) {
        s.vy -= G;
        s.x += s.vx;
        s.y += s.vy;
        s.spin += 0.16;
        if (s.y < 20) {
          s.y = 20;
          s.vy = 8 - (s.bounces = (s.bounces || 0) + 1) * 1.1;
          g.emit("bounce", { x: s.x });
          if (s.bounces > 4) s.dead = true;
        }
      },
      hit: () => ({ w: 20, h: 22, dmg: 9, stun: 24, kb: [6, 0], special: true }),
      after(s, g) {
        s.dead = true;
        g.emit("split", { x: s.x, y: s.y });
      },
    },
    fall: {
      step(s, g) {
        s.vy -= G;
        s.y += s.vy;
        s.spin += 0.1;
        if (s.y < 18) {
          s.dead = true;
          g.emit("split", { x: s.x, y: 18, floor: true });
        }
      },
      hit: (s) => ({ w: 24, h: 26, dmg: s.last ? 9 : 6, stun: 26, kb: s.last ? [6, 9] : [1, 0], launch: s.last, special: true, stop: 4 }),
      after(s, g) {
        s.dead = true;
        g.emit("split", { x: s.x, y: s.y });
      },
    },
    kite: {
      solid: true,
      step(s, g, owner) {
        if (s.t < 34) s.vx *= 0.955;
        else {
          s.back = true;
          const dx = owner.x - s.x;
          s.vx += Math.sign(dx) * 0.62;
          s.vx = LO.clamp(s.vx, -12, 12);
          s.y += (110 - s.y) * 0.05;
          if (Math.abs(dx) < 34) s.dead = true;
        }
        s.x += s.vx;
        s.y += Math.sin(s.t / 7) * 1.1;
      },
      hit: (s) => ({ w: 34, h: 30, dmg: s.back ? 3 : 5.6, stun: 20, kb: [3, 0], special: true, gap: 26 }),
    },
    embers: {
      soft: true,
      step(s) {
        s.x += s.vx;
        s.vx *= 0.985;
      },
      hit: () => ({ w: 34, h: 46, dmg: 3, stun: 20, kb: [2.4, 0], special: true, gap: 9, stop: 3 }),
    },
    flame: {
      step(s, g) {
        if (s.t === 1) g.emit("whoomp", { x: s.x });
      },
      hit: (s) => s.t > 3 && s.t < 22 && { w: 34, h: 90, dmg: s.last ? 12 : 8, stun: 26, kb: s.last ? [6, 11] : [2.6, 0], launch: s.last, special: true, gap: 60, stop: 5 },
    },
  };

  LO.kit = { hit, base }; // for the fighters in the next files
  LO.fighters = { bara, tarik, duri, layang };
  LO.order = ["bara", "tarik", "duri", "layang"];
  LO.shared = shared;
  LO.shots = shots;
}
