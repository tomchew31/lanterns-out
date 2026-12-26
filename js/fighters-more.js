// Six more stallholders. Poses and moves are written the same way as in
// fighters.js, which explains the short names.
{
  const { hit, base } = LO.kit;

  // Poses that differ little from one fighter to the next.
  const lowIn = { h: [-4, 50], l: 0.28 };

  // -------------------------------------------------------------- Payung
  const payung = {
    id: "payung", name: "Payung", trade: "Umbrella maker", means: "Payung means umbrella",
    line: "Keeps everything at the end of the point.",
    speed: 3, takes: 0.93, width: 26, high: 74, spark: "#d9b3ff", color: "#6d3bb0", stage: "arcade",
    stats: { reach: 5, speed: 2, power: 3 },
    body: { scale: 1.03, leg: [52, 50], arm: [37, 36], torso: 53, chest: 20, hip: 20, belly: 16, head: 20, limb: [12.5, 9, 7.5, 8, 6.4] },
    stand: { h: [-6, 96], l: 0, n: [26, -30], f: [-18, -46], nf: [-24, 0, 0], ff: [20, 0, 0] },
    ai: { t: [0, 130], d: [90, 260], s: [80, 420] },
    sfx: { t: [["flap", 0.9]], d: [["flap", 0.8, 1.2]], s: [["gust", 1]] },
    moves: {
      ...base({
        Q: { dur: 20, hits: [hit(6, 9, [0, 90, 138, 150], 3.6, 16, [3.6, 0])] },
        H: { dur: 40, hits: [hit(15, 19, [10, 20, 148, 200], 9.5, 24, [7.5, 0])] },
        LQ: { dur: 22, hits: [hit(7, 10, [0, 0, 138, 54], 3, 15, [3.2, 0])] },
        LH: { dur: 40, hits: [hit(12, 17, [0, 0, 118, 190], 7.5, 26, [3, 10], { launch: true })] },
        AQ: { hits: [hit(5, 13, [0, 0, 112, 110], 4.5, 18, [4, 0])] },
        AH: { hits: [hit(9, 17, [0, -30, 120, 130], 8, 24, [6, 0])] },
      }),
      t: { name: "Open up", dur: 44, special: true, fx: "canopy", close: true, cool: 60, cancel: ["s"], reflect: [5, 34], hits: [hit(8, 16, [0, 10, 112, 190], 7.5, 22, [11.5, 0], { special: true })] },
      d: {
        name: "Drift", dur: 40, special: true, air: true, cool: 80, fx: "canopy", close: true,
        step(f, t) {
          if (t === 5) Object.assign(f, { vy: 11.5, y: 0.1, vx: f.face * 3.6 });
          if (t === 16) f.set("jump", { drift: true });
        },
      },
      s: {
        name: "Monsoon", dur: 84, special: true, fx: "canopy", close: true, reflect: [4, 70],
        step(f, t, g) {
          if (t === 10) g.emit("shake", { size: 5 });
          if (t >= 12 && t <= 57 && (t - 12) % 9 === 0) {
            const i = (t - 12) / 9;
            g.shoot(f, { kind: "gust", x: f.x + f.face * 96, y: 84, vx: f.face * 8.4, life: 60, last: i === 5, n: i });
          }
        },
      },
    },
    anims: {
      q: [[0, {}], [4, { h: [-12, 94], l: -0.06, n: [2, -18], f: [-30, -40] }], [6, { h: [14, 88], l: 0.24, n: [72, -4], f: [-40, -14], ff: [44, 0, 0], nf: [-28, 0, 0.2], m: "fierce" }], [10, { h: [14, 88], l: 0.24, n: [70, -6], f: [-40, -14], ff: [44, 0, 0], nf: [-28, 0, 0.2], m: "fierce" }], [20, {}]],
      q2: [[0, {}], [4, { h: [-4, 92], l: 0.06, n: [6, -40], f: [-34, -20] }], [6, { h: [18, 84], l: 0.34, n: [70, 14], f: [-44, -4], ff: [48, 0, 0], nf: [-28, 0, 0.3], m: "fierce" }], [10, { h: [18, 84], l: 0.34, n: [68, 12], f: [-44, -4], ff: [48, 0, 0], nf: [-28, 0, 0.3], m: "fierce" }], [20, {}]],
      h: [[0, {}], [11, { h: [-10, 94], l: -0.24, n: [-16, 62], f: [2, 58], ff: [18, 8, 0.2], m: "fierce" }, "out"], [14, { h: [-10, 94], l: -0.28, n: [-20, 62], f: [-2, 58], ff: [20, 10, 0.2], m: "fierce" }], [17, { h: [20, 78], l: 0.5, n: [68, -10], f: [54, -22], ff: [58, 0, 0], nf: [-34, 0, 0.3], m: "fierce" }, "in"], [25, { h: [20, 76], l: 0.54, n: [64, -26], f: [50, -34], ff: [58, 0, 0], nf: [-34, 0, 0.3], m: "fierce" }], [40, {}]],
      lq: [[0, lowIn], [7, { h: [-2, 48], l: 0.44, n: [66, -36], f: [-34, -20], ff: [38, 0, 0], m: "fierce" }], [11, { h: [-2, 48], l: 0.44, n: [64, -38], f: [-34, -20], ff: [38, 0, 0], m: "fierce" }], [22, lowIn]],
      lh: [[0, lowIn], [9, { h: [-8, 44], l: 0.6, n: [-6, -60], f: [14, -56], m: "fierce" }, "out"], [14, { h: [12, 88], l: -0.1, n: [44, 54], f: [30, 40], ff: [36, 0, 0], nf: [-24, 6, 0.4], m: "fierce" }, "in"], [23, { h: [10, 90], l: -0.16, n: [30, 64], f: [20, 50], ff: [36, 0, 0], nf: [-24, 6, 0.4] }], [40, {}]],
      aq: [[0, {}], [5, { l: 0.3, n: [62, -34], f: [-30, 10], nf: [-26, 40, -0.6], ff: [8, 52, -0.3], m: "fierce" }], [24, { l: 0.2, nf: [-20, 30, -0.4], ff: [14, 40, -0.2] }]],
      ah: [[0, {}], [7, { l: -0.2, n: [-14, 62], f: [6, 60], nf: [-30, 46, -0.8], ff: [4, 56, -0.4], m: "fierce" }], [11, { l: 0.5, n: [50, -48], f: [40, -50], nf: [-36, 50, -0.8], ff: [0, 46, -0.4], m: "fierce" }, "in"], [34, { l: 0.3, nf: [-20, 30, -0.4], ff: [14, 40, -0.2] }]],
      t: [[0, {}], [5, { h: [-12, 90], l: -0.08, n: [8, -16], f: [14, -26], m: "fierce" }, "out"], [9, { h: [12, 84], l: 0.2, n: [58, -6], f: [44, -14], ff: [42, 0, 0], nf: [-32, 0, 0.1], m: "fierce" }, "in"], [32, { h: [10, 84], l: 0.18, n: [54, -6], f: [40, -14], ff: [42, 0, 0], nf: [-32, 0, 0.1], m: "fierce" }], [44, {}]],
      d: [[0, { h: [-6, 62], l: 0.3 }], [4, { h: [-6, 56], l: 0.36, n: [20, -20], f: [0, -40], m: "fierce" }], [9, { h: [0, 96], l: 0.02, n: [18, 62], f: [30, 50], nf: [-18, 22, -0.7], ff: [14, 34, -0.3], m: "fierce" }], [40, { h: [0, 96], l: 0.02, n: [18, 62], f: [30, 50], nf: [-18, 22, -0.7], ff: [14, 34, -0.3] }]],
      s: [[0, { h: [-8, 96], l: -0.12, n: [14, 64], f: [0, 56], m: "fierce" }], [6, { h: [-10, 94], l: -0.16, n: [10, 64], f: [-4, 56], ff: [20, 8, 0.2], m: "fierce" }], [11, { h: [14, 80], l: 0.3, n: [60, 0], f: [46, -10], ff: [50, 0, 0], nf: [-36, 0, 0.2], m: "fierce" }, "in"], [66, { h: [12, 80], l: 0.26, n: [58, 2], f: [44, -8], ff: [50, 0, 0], nf: [-36, 0, 0.2], m: "fierce" }], [84, {}]],
    },
    win: (t) => ({ h: [-2, 98], l: -0.05, n: [36, 26 + Math.sin(t / 24) * 2], f: [-24, -44], nf: [-12, 0, 0], ff: [12, 0, 0], m: "glad", hd: -0.05 }),
  };

  // -------------------------------------------------------------- Gasing
  const gasing = {
    id: "gasing", name: "Gasing", trade: "Top spinner", means: "Gasing means spinning top",
    line: "Pulls the rope. You come with it.",
    speed: 3.55, takes: 0.89, width: 30, spark: "#7fd0ff", color: "#2566b8", stage: "orchard",
    stats: { reach: 4, speed: 4, power: 3 },
    body: { scale: 0.98, leg: [44, 43], arm: [36, 34], torso: 52, chest: 27, hip: 21, belly: 19, head: 21.5, limb: [16, 12, 10, 11, 8.6] },
    stand: { h: [-4, 78], l: 0.16, n: [20, -28], f: [44, -22], nf: [-34, 0, 0], ff: [30, 0, 0] },
    ai: { t: [120, 420], d: [110, 250], s: [120, 420] },
    sfx: { h: [["whip", 0.9]], t: [["whirr", 1]], d: [["whip", 1, 0.8]], s: [["whirr", 1, 0.8]] },
    moves: {
      ...base({
        q: 94, lq: 96, lh: 104,
        H: { dur: 38, fx: "lash", close: true, hits: [hit(14, 18, [0, 60, 150, 150], 8.5, 23, [6.5, 0])] },
      }),
      t: {
        name: "Let it spin", dur: 40, special: true, cool: 95, cancel: ["s"],
        step(f, t, g) {
          if (t === 14) g.shoot(f, { kind: "top", x: f.x + f.face * 66, y: 40, vx: f.face * 7.4, vy: 0, life: 190, hitsLeft: 2, spin: 0 });
        },
      },
      d: {
        name: "Reel in", dur: 46, special: true, cool: 70, fx: "rope", cancel: ["q", "h", "s"],
        hits: [hit(15, 20, [30, 50, 262, 125], 5, 34, [0, 0], { special: true, pull: true, stop: 8 })],
      },
      s: {
        name: "Three at once", dur: 72, special: true,
        step(f, t, g) {
          const x = f.x + f.face * 66;
          if (t === 14) g.shoot(f, { kind: "top", x, y: 40, vx: f.face * 11, vy: 0, life: 110, hitsLeft: 2, spin: 0, gold: true });
          if (t === 27) g.shoot(f, { kind: "top", x, y: 90, vx: f.face * 7.2, vy: 7, hop: true, life: 130, hitsLeft: 2, spin: 0, gold: true });
          if (t === 42) g.shoot(f, { kind: "top", x, y: 60, vx: f.face * 9, vy: 0, life: 130, hitsLeft: 1, spin: 0, gold: true, big: true });
        },
      },
    },
    anims: {
      q: [[0, {}], [3, { h: [-8, 76], l: 0.04, n: [2, -22], f: [14, -14] }], [5, { h: [14, 74], l: 0.34, f: [68, 0], n: [0, -34], ff: [44, 0, 0], m: "fierce" }], [9, { h: [14, 74], l: 0.34, f: [66, -2], n: [0, -34], ff: [44, 0, 0], m: "fierce" }], [17, {}]],
      q2: [[0, {}], [3, { h: [0, 76], l: 0.1, n: [-16, -14] }], [5, { h: [18, 72], l: 0.42, n: [66, 8], f: [6, -36], ff: [46, 0, 0], m: "fierce" }], [9, { h: [18, 72], l: 0.42, n: [64, 6], f: [6, -36], ff: [46, 0, 0], m: "fierce" }], [17, {}]],
      h: [[0, {}], [10, { h: [-14, 76], l: -0.18, n: [-50, 42], f: [30, -10], nf: [-42, 0, 0], ff: [22, 6, 0.1], m: "fierce" }, "out"], [14, { h: [20, 70], l: 0.4, n: [66, 10], f: [-24, -30], ff: [56, 0, 0], nf: [-38, 4, 0.4], m: "fierce" }, "in"], [22, { h: [20, 70], l: 0.44, n: [62, -14], f: [-26, -30], ff: [56, 0, 0], nf: [-38, 4, 0.4], m: "fierce" }], [38, {}]],
      lq: [[0, lowIn], [6, { h: [-8, 44], l: 0.06, ff: [76, 5, 0.5], n: [-10, -44], f: [30, -20], m: "fierce" }], [10, { h: [-8, 44], l: 0.06, ff: [74, 5, 0.5], n: [-10, -44], f: [30, -20] }], [19, lowIn]],
      lh: [[0, lowIn], [8, { h: [-6, 42], l: 0.7, f: [-10, -56], n: [20, -40], m: "fierce" }, "out"], [13, { h: [16, 82], l: -0.1, f: [36, 58], n: [-20, -30], ff: [38, 0, 0], nf: [-22, 14, 0.6], m: "fierce" }, "in"], [21, { h: [14, 84], l: -0.16, f: [26, 60], n: [-20, -30], ff: [38, 0, 0], nf: [-22, 14, 0.6] }], [38, {}]],
      aq: [[0, {}], [5, { l: 0.1, n: [-20, 0], f: [40, 14], nf: [58, 40, 0.5], ff: [10, 50, -0.4], m: "fierce" }], [24, { nf: [-18, 28, -0.4], ff: [16, 38, -0.2] }]],
      ah: [[0, {}], [7, { l: -0.3, n: [-20, 56], f: [10, 56], nf: [-30, 40, -0.8], ff: [4, 50, -0.4], m: "fierce" }], [11, { l: 0.66, n: [54, -40], f: [60, -30], nf: [-38, 46, -0.8], ff: [0, 42, -0.4], m: "fierce" }, "in"], [34, { l: 0.3, nf: [-18, 28, -0.4], ff: [16, 38, -0.2] }]],
      t: [[0, {}], [11, { h: [-14, 74], l: -0.24, f: [-10, 56], n: [30, -20], nf: [-40, 0, 0], ff: [24, 14, 0.2], m: "fierce" }, "out"], [14, { h: [20, 66], l: 0.56, f: [62, -26], n: [-30, 6], ff: [58, 0, 0], nf: [-40, 4, 0.4], m: "fierce" }, "in"], [22, { h: [14, 70], l: 0.36, f: [44, -40], n: [-44, 26], ff: [56, 0, 0], nf: [-40, 4, 0.4], m: "fierce" }], [40, {}]],
      d: [[0, {}], [10, { h: [-12, 74], l: -0.14, n: [-44, 34], f: [34, -4], ff: [24, 0, 0], m: "fierce" }, "out"], [15, { h: [18, 70], l: 0.36, n: [68, 0], f: [10, -34], ff: [54, 0, 0], nf: [-38, 4, 0.4], m: "fierce" }, "in"], [20, { h: [18, 70], l: 0.36, n: [66, -4], f: [30, -20], ff: [54, 0, 0], nf: [-38, 4, 0.4], m: "fierce" }], [27, { h: [-20, 64], l: -0.4, n: [-26, -16], f: [-6, -20], ff: [34, 0, 0], nf: [-46, 0, 0], m: "fierce" }, "in"], [46, {}]],
      s: [[0, { h: [-4, 80], l: -0.2, n: [-20, 56], f: [26, 56], m: "fierce" }], [11, { h: [-12, 78], l: -0.28, f: [-14, 58], n: [20, 10], ff: [24, 12, 0.2], m: "fierce" }], [14, { h: [18, 66], l: 0.56, f: [62, -26], n: [-30, 6], ff: [56, 0, 0], m: "fierce" }, "in"], [23, { h: [-6, 76], l: -0.24, n: [-20, 58], f: [30, -10], ff: [50, 0, 0], m: "fierce" }], [27, { h: [18, 72], l: 0.36, n: [58, 34], f: [-10, -30], ff: [56, 0, 0], m: "fierce" }, "in"], [37, { h: [-14, 76], l: -0.36, n: [-26, 58], f: [-6, 62], ff: [30, 14, 0.3], m: "fierce" }], [42, { h: [24, 58], l: 0.7, n: [58, -24], f: [62, -18], ff: [62, 0, 0], nf: [-40, 4, 0.4], m: "fierce" }, "in"], [56, { h: [24, 58], l: 0.66, n: [54, -30], f: [58, -26], ff: [62, 0, 0], nf: [-40, 4, 0.4], m: "fierce" }], [72, {}]],
    },
    win: (t) => ({ h: [0, 80], l: -0.08, n: [-30, -38], f: [54, 26], nf: [-26, 0, 0], ff: [24, 0, 0], m: "glad", hd: -0.16 + Math.sin(t / 14) * 0.04 }),
  };

  // ----------------------------------------------------------------- Ais
  const ais = {
    id: "ais", name: "Ais", trade: "Shaved ice seller", means: "Ais means ice",
    line: "Cools you down until you can hardly walk.",
    speed: 2.7, takes: 0.75, width: 40, spark: "#a8e6ff", color: "#2f9cc9", stage: "beach",
    stats: { reach: 3, speed: 1, power: 5 },
    body: { scale: 1.09, leg: [45, 43], arm: [40, 36], torso: 60, chest: 33, hip: 29, belly: 35, head: 23, limb: [20, 15, 13.5, 14, 10.5] },
    stand: { h: [-4, 80], l: 0.06, n: [28, -40], f: [50, -26], nf: [-34, 0, 0], ff: [32, 0, 0] },
    ai: { t: [130, 420], d: [0, 150], s: [100, 460] },
    sfx: { t: [["ice", 1]], d: [["ice", 0.9, 0.7], ["gust", 0.6, 1.3]], s: [["ice", 1, 0.6]] },
    moves: {
      ...base({
        q: 96, lq: 92, lh: 102,
        Q: { dur: 19, hits: [hit(6, 10, [0, 80, 96, 160], 4.6, 17, [3.8, 0])] },
        H: { dur: 42, hits: [hit(17, 22, [0, 10, 120, 200], 12, 28, [8.5, 0])] },
        LH: { dur: 42, hits: [hit(13, 18, [0, 0, 104, 170], 9, 28, [3, 10.5], { launch: true })] },
      }),
      t: {
        name: "Ice block", dur: 46, special: true, cool: 75, cancel: ["s"],
        step(f, t, g) {
          if (t === 17) g.shoot(f, { kind: "iceblock", x: f.x + f.face * 72, y: 24, vx: f.face * 6.6, life: 120, spin: 0 });
        },
      },
      d: { name: "Cold front", dur: 48, special: true, cool: 75, fx: "frost", close: true, cancel: ["s"], hits: [hit(14, 30, [20, 0, 168, 170], 6, 24, [3.5, 0], { special: true, chill: 150 })] },
      s: {
        name: "Brain freeze", dur: 76, special: true,
        step(f, t, g) {
          if (t === 22) {
            g.emit("shake", { size: 8 });
            g.shoot(f, { kind: "snowball", x: f.x + f.face * 80, y: 30, vx: f.face * 4.6, life: 130, hitsLeft: 5, spin: 0, r: 26 });
          }
        },
      },
    },
    anims: {
      q: [[0, {}], [4, { h: [-8, 78], l: -0.02, f: [18, -16], n: [12, -34] }], [7, { h: [14, 76], l: 0.26, f: [72, -6], n: [16, -36], ff: [44, 0, 0], m: "fierce" }], [11, { h: [14, 76], l: 0.26, f: [70, -8], n: [16, -36], ff: [44, 0, 0], m: "fierce" }], [19, {}]],
      q2: [[0, {}], [4, { h: [0, 78], l: 0.04, n: [-14, -20], f: [36, -24] }], [7, { h: [20, 74], l: 0.32, n: [70, 0], f: [20, -40], ff: [46, 0, 0], m: "fierce" }], [11, { h: [20, 74], l: 0.32, n: [68, -4], f: [20, -40], ff: [46, 0, 0], m: "fierce" }], [19, {}]],
      h: [[0, {}], [12, { h: [-12, 82], l: -0.24, n: [-30, 62], f: [34, 10], ff: [22, 8, 0.2], m: "fierce" }, "out"], [16, { h: [-12, 82], l: -0.28, n: [-34, 62], f: [34, 10], ff: [24, 10, 0.2], m: "fierce" }], [19, { h: [22, 66], l: 0.56, n: [66, -26], f: [-10, -36], ff: [56, 0, 0], nf: [-38, 0, 0.2], m: "fierce" }, "in"], [28, { h: [22, 64], l: 0.6, n: [60, -40], f: [-10, -36], ff: [56, 0, 0], nf: [-38, 0, 0.2], m: "fierce" }], [42, {}]],
      lq: [[0, lowIn], [6, { h: [-2, 48], l: 0.36, f: [70, -40], n: [6, -34], ff: [40, 0, 0], m: "fierce" }], [10, { h: [-2, 48], l: 0.36, f: [68, -42], n: [6, -34], ff: [40, 0, 0] }], [19, lowIn]],
      lh: [[0, lowIn], [10, { h: [-8, 44], l: 0.66, n: [10, -62], f: [30, -50], m: "fierce" }, "out"], [15, { h: [16, 82], l: -0.1, n: [48, 48], f: [30, 0], ff: [40, 0, 0], m: "fierce" }, "in"], [24, { h: [14, 84], l: -0.18, n: [36, 60], f: [30, 0], ff: [40, 0, 0] }], [42, {}]],
      aq: [[0, {}], [5, { l: 0.24, n: [30, -30], f: [66, -36], nf: [-26, 34, -0.5], ff: [14, 42, -0.3], m: "fierce" }], [24, { nf: [-20, 28, -0.4], ff: [20, 34, -0.2] }]],
      ah: [[0, {}], [7, { l: -0.2, n: [-20, 62], f: [20, 60], nf: [-28, 36, -0.7], ff: [8, 44, -0.4], m: "fierce" }], [10, { l: 0.5, n: [56, -40], f: [62, -30], nf: [-30, 44, -0.8], ff: [30, 40, 0.2], m: "fierce" }, "in"], [34, { l: 0.3, nf: [-22, 30, -0.4], ff: [18, 32, -0.2] }]],
      t: [[0, {}], [12, { h: [-12, 70], l: 0.3, n: [-44, -40], f: [36, -30], nf: [-42, 0, 0], ff: [26, 0, 0], m: "fierce" }, "out"], [17, { h: [18, 58], l: 0.66, n: [62, -44], f: [-6, -40], ff: [58, 0, 0], nf: [-42, 4, 0.4], m: "fierce" }, "in"], [28, { h: [18, 60], l: 0.56, n: [66, -16], f: [-10, -40], ff: [58, 0, 0], nf: [-42, 4, 0.4] }], [46, {}]],
      d: [[0, {}], [11, { h: [-10, 78], l: -0.2, n: [-10, 20], f: [10, 24], m: "fierce" }, "out"], [15, { h: [12, 74], l: 0.24, n: [58, 0], f: [66, -14], ff: [46, 0, 0], m: "fierce" }, "in"], [32, { h: [12, 74], l: 0.24, n: [58, -4], f: [66, -18], ff: [46, 0, 0], m: "fierce" }], [48, {}]],
      s: [[0, { h: [-4, 84], l: -0.2, n: [0, 64], f: [28, 62], m: "fierce" }], [13, { h: [-8, 84], l: -0.28, n: [-6, 66], f: [24, 64], ff: [26, 10, 0.2], m: "fierce" }], [20, { h: [18, 62], l: 0.6, n: [60, -34], f: [66, -24], ff: [58, 0, 0], nf: [-40, 0, 0.3], m: "fierce" }, "in"], [40, { h: [18, 64], l: 0.5, n: [64, -14], f: [70, -6], ff: [58, 0, 0], nf: [-40, 0, 0.3], m: "fierce" }], [76, {}]],
    },
    win: (t) => ({ h: [0, 82], l: -0.06, n: [40, 20 + Math.sin(t / 12) * 3], f: [44, -36], m: "glad", hd: -0.08 }),
  };

  // -------------------------------------------------------------- Rempah
  const rempah = {
    id: "rempah", name: "Rempah", trade: "Spice seller", means: "Rempah means spice",
    line: "Gone in a pinch, and behind you in two.",
    speed: 3.8, takes: 1.02, width: 25, spark: "#ffd24a", color: "#c98a12", stage: "market",
    stats: { reach: 3, speed: 5, power: 3 },
    body: { scale: 0.99, leg: [49, 48], arm: [35, 33], torso: 49, chest: 20, hip: 20, belly: 15, head: 21, limb: [13.5, 9.5, 7.4, 8, 6.4] },
    stand: { h: [-6, 86], l: 0.1, n: [12, -34], f: [40, -10], nf: [-30, 0, 0.05], ff: [22, 2, 0.15] },
    ai: { t: [90, 240], d: [90, 420], s: [40, 420] },
    sfx: { t: [["poof", 0.9, 1.2]], s: [["poof", 1, 0.7]] },
    moves: {
      ...base({
        q: 92, h: 110, lq: 94, lh: 98,
        Q: { dur: 15, hits: [hit(4, 7, [0, 95, 92, 165], 3.4, 16, [3, 0])] },
        H: { dur: 33, hits: [hit(12, 16, [0, 40, 110, 190], 9, 23, [7, 0])] },
      }),
      t: {
        name: "Pinch of chilli", dur: 38, special: true, cool: 110, cancel: ["s"],
        step(f, t, g) {
          if (t === 13) g.shoot(f, { kind: "cloud", x: f.x + f.face * 70, y: 96, vx: f.face * 6.4, life: 105, hitsLeft: 3 });
        },
      },
      d: {
        name: "Vanish in turmeric", dur: 50, special: true, through: true, cool: 120, hide: [9, 21],
        hits: [hit(25, 30, [-6, 20, 98, 165], 7.5, 24, [6, 0], { special: true })],
        step(f, t, g) {
          const foe = g.other(f);
          if (t === 7) f.inv = 16;
          if (t === 9) g.emit("poof", { x: f.x, y: 80 });
          if (t === 15) {
            const away = Math.sign(foe.x - f.x) || f.face;
            const x = foe.x + away * 74;
            f.x = Math.abs(x) < LO.HALF - 40 ? x : foe.x - away * 74;
          }
          if (t === 21) {
            f.face = foe.x >= f.x ? 1 : -1;
            g.emit("poof", { x: f.x, y: 80 });
          }
        },
      },
      s: {
        name: "Whole pantry", dur: 78, special: true,
        step(f, t, g) {
          if (t >= 12 && t <= 52 && (t - 12) % 10 === 0) {
            const i = (t - 12) / 10;
            g.shoot(f, { kind: "jar", x: LO.clamp(g.other(f).x + (i % 2 ? 24 : -14), -LO.HALF, LO.HALF), y: 80, life: 52, last: i === 4, n: i });
          }
        },
      },
    },
    anims: {
      q: [[0, {}], [2, { h: [-8, 86], n: [-6, -24], f: [12, -6], l: 0.02 }], [4, { h: [12, 82], l: 0.3, f: [66, 2], n: [-10, -30], ff: [38, 0, 0], nf: [-30, 6, 0.4], m: "fierce" }], [8, { h: [12, 82], l: 0.3, f: [64, 0], n: [-10, -30], ff: [38, 0, 0], nf: [-30, 6, 0.4], m: "fierce" }], [15, {}]],
      q2: [[0, {}], [2, { l: 0.08, h: [2, 86], n: [-20, -14] }], [4, { h: [18, 80], l: 0.36, n: [64, 2], f: [-8, -34], ff: [42, 0, 0], nf: [-28, 6, 0.5], m: "fierce" }], [8, { h: [18, 80], l: 0.36, n: [62, 0], f: [-8, -34], ff: [42, 0, 0], nf: [-28, 6, 0.5], m: "fierce" }], [15, {}]],
      h: [[0, {}], [9, { h: [-10, 86], l: -0.24, n: [-34, 50], f: [34, 0], nf: [-36, 0, 0], ff: [18, 8, 0.2], m: "fierce" }, "out"], [13, { h: [20, 74], l: 0.5, n: [64, -8], f: [-30, -20], ff: [54, 0, 0], nf: [-36, 4, 0.4], m: "fierce" }, "in"], [20, { h: [20, 72], l: 0.54, n: [56, -30], f: [-32, -20], ff: [54, 0, 0], nf: [-36, 4, 0.4], m: "fierce" }], [33, {}]],
      lq: [[0, lowIn], [6, { h: [-6, 44], l: 0.02, ff: [80, 5, 0.5], n: [-24, -36], f: [28, -6], m: "fierce" }], [10, { h: [-6, 44], l: 0.02, ff: [78, 5, 0.5], n: [-24, -36], f: [28, -6] }], [19, lowIn]],
      lh: [[0, lowIn], [8, { h: [-6, 42], l: 0.66, n: [0, -58], f: [-20, -20], m: "fierce" }, "out"], [13, { h: [14, 88], l: -0.12, n: [40, 52], f: [-26, -10], ff: [34, 0, 0], nf: [-20, 16, 0.6], m: "fierce" }, "in"], [21, { h: [12, 90], l: -0.18, n: [28, 60], f: [-26, -10], ff: [34, 0, 0], nf: [-20, 16, 0.6] }], [38, {}]],
      aq: [[0, {}], [5, { l: 0.24, n: [-24, 0], f: [60, -30], nf: [-24, 44, -0.7], ff: [12, 54, -0.3], m: "fierce" }], [24, { nf: [-16, 30, -0.4], ff: [18, 40, -0.2] }]],
      ah: [[0, {}], [7, { l: -0.3, n: [-26, 52], f: [24, 30], nf: [-30, 46, -0.8], ff: [4, 56, -0.4], m: "fierce" }], [11, { l: 0.62, n: [56, -34], f: [-20, -10], nf: [-34, 50, -0.8], ff: [2, 48, -0.4], m: "fierce" }, "in"], [34, { l: 0.3, nf: [-16, 30, -0.4], ff: [18, 40, -0.2] }]],
      t: [[0, {}], [9, { h: [-12, 82], l: 0.06, f: [-14, -40], n: [-10, -44], nf: [-36, 0, 0], m: "fierce" }, "out"], [13, { h: [12, 82], l: 0.26, f: [66, 8], n: [-26, -30], ff: [44, 0, 0], nf: [-32, 6, 0.4], m: "fierce" }, "in"], [22, { h: [12, 82], l: 0.24, f: [64, 14], n: [-26, -30], ff: [44, 0, 0], nf: [-32, 6, 0.4], m: "fierce" }], [38, {}]],
      d: [[0, {}], [7, { h: [-6, 62], l: 0.4, n: [-8, 40], f: [14, 46], m: "fierce" }], [20, { h: [-6, 60], l: 0.4, n: [-30, 40], f: [14, 46], m: "fierce" }], [24, { h: [-6, 74], l: -0.1, n: [-36, 40], f: [30, 0], m: "fierce" }], [27, { h: [16, 74], l: 0.46, n: [64, -4], f: [-30, -20], ff: [48, 0, 0], nf: [-34, 4, 0.4], m: "fierce" }, "in"], [34, { h: [16, 74], l: 0.46, n: [60, -14], f: [-30, -20], ff: [48, 0, 0], nf: [-34, 4, 0.4], m: "fierce" }], [50, {}]],
      s: [[0, { h: [-4, 90], l: -0.2, n: [-20, 54], f: [30, 54], m: "fierce" }], [10, { h: [-6, 88], l: -0.1, n: [-30, -40], f: [0, -48], m: "fierce" }], [16, { h: [4, 88], l: 0.1, n: [40, 54], f: [58, 30], m: "fierce" }], [24, { h: [-4, 86], l: 0, n: [-46, 30], f: [10, -46], m: "fierce" }], [34, { h: [6, 86], l: 0.12, n: [50, 40], f: [-40, 30], m: "fierce" }], [44, { h: [-4, 88], l: -0.1, n: [-20, 60], f: [40, 50], m: "fierce" }], [54, { h: [2, 76], l: 0.3, n: [44, -40], f: [58, -30], ff: [36, 0, 0], m: "glad" }], [78, {}]],
    },
    win: (t) => ({ h: [-2, 90], l: -0.08, n: [-26, -36], f: [34, 14 + Math.sin(t / 10) * 5], nf: [-16, 0, 0], ff: [12, 0, 0], m: "glad", hd: 0.06 }),
  };

  // ------------------------------------------------------------- Gendang
  const gendang = {
    id: "gendang", name: "Gendang", trade: "Drummer", means: "Gendang means drum",
    line: "You feel it before you hear it.",
    speed: 3, takes: 0.78, width: 41, spark: "#ffb0a0", color: "#a3263c", stage: "arcade",
    stats: { reach: 2, speed: 3, power: 5 },
    body: { scale: 1.04, leg: [41, 39], arm: [37, 34], torso: 58, chest: 33, hip: 33, belly: 40, head: 24, limb: [20, 15, 12.5, 13.5, 10.5] },
    stand: { h: [-6, 73], l: 0.02, n: [30, -34], f: [52, -24], nf: [-34, 0, 0], ff: [30, 0, 0] },
    ai: { t: [0, 135], d: [20, 150], s: [0, 200] },
    sfx: { t: [["boom", 1]], d: [["tap", 1]], s: [["boom", 1, 0.8]] },
    moves: {
      ...base({
        q: 100, lq: 96, lh: 100,
        Q: { dur: 18, hits: [hit(5, 9, [0, 70, 100, 165], 4.4, 17, [3.6, 0])] },
        H: {
          dur: 40, glide: true, hits: [hit(14, 22, [0, 10, 98, 150], 11, 26, [9, 0])],
          step(f, t) {
            if (t === 13) f.vx = f.face * 6.5;
          },
        },
        LH: { dur: 41, hits: [hit(12, 17, [0, 0, 100, 180], 9, 28, [3, 10.5], { launch: true })] },
      }),
      t: { name: "Boom", dur: 44, special: true, cool: 65, fx: "boom", close: true, cancel: ["s"], hits: [hit(14, 21, [-60, 0, 160, 190], 8.8, 25, [8.5, 0], { special: true, stop: 11 })] },
      d: {
        name: "Drumroll", dur: 48, special: true, glide: true, cool: 70, cancel: ["s"],
        hits: [8, 13, 18, 23].map((t) => hit(t, t + 3, [0, 40, 108, 160], 2.8, 20, [1.6, 0], { special: true, stop: 3 })).concat(hit(30, 34, [0, 40, 112, 160], 5, 24, [7, 0], { special: true, stop: 8 })),
        step(f, t, g) {
          if (t > 5 && t < 30) f.vx = f.face * 2.7;
          if ([13, 18, 23, 30].includes(t)) g.emit("tap", { x: f.x });
        },
      },
      s: {
        name: "Last song", dur: 82, special: true, fx: "song",
        hits: [[10, 120], [21, 165], [32, 210], [43, 255]].map(([t, r]) => hit(t, t + 6, [-r, 0, r, 210], 6, 28, [1, 0], { special: true, stop: 6 }))
          .concat(hit(58, 66, [-300, 0, 300, 230], 12, 30, [9, 10], { special: true, launch: true, stop: 14 })),
        step(f, t, g) {
          if ([10, 21, 32, 43, 58].includes(t)) g.emit("beat", { x: f.x, size: t > 50 ? 12 : 6 });
        },
      },
    },
    anims: {
      q: [[0, {}], [3, { h: [-10, 72], l: -0.04, f: [24, 20], n: [20, -30] }], [6, { h: [10, 70], l: 0.24, f: [68, -8], n: [20, -30], ff: [42, 0, 0], m: "fierce" }], [10, { h: [10, 70], l: 0.24, f: [66, -12], n: [20, -30], ff: [42, 0, 0], m: "fierce" }], [18, {}]],
      q2: [[0, {}], [3, { h: [-2, 72], l: 0.02, n: [4, 30], f: [44, -30] }], [6, { h: [16, 68], l: 0.3, n: [68, -4], f: [36, -34], ff: [44, 0, 0], m: "fierce" }], [10, { h: [16, 68], l: 0.3, n: [64, -10], f: [36, -34], ff: [44, 0, 0], m: "fierce" }], [18, {}]],
      h: [[0, {}], [10, { h: [-20, 68], l: 0.16, n: [-34, 6], f: [-10, 20], nf: [-44, 0, 0], ff: [16, 0, 0], m: "fierce" }, "out"], [14, { h: [24, 72], l: -0.3, n: [-40, 20], f: [-14, 34], ff: [54, 0, 0], nf: [-30, 8, 0.5], m: "fierce" }, "in"], [24, { h: [24, 72], l: -0.28, n: [-40, 20], f: [-14, 34], ff: [54, 0, 0], nf: [-30, 8, 0.5], m: "fierce" }], [40, {}]],
      lq: [[0, lowIn], [6, { h: [-6, 46], l: 0.3, f: [70, -40], n: [16, -26], ff: [38, 0, 0], m: "fierce" }], [10, { h: [-6, 46], l: 0.3, f: [66, -44], n: [16, -26], ff: [38, 0, 0] }], [19, lowIn]],
      lh: [[0, lowIn], [9, { h: [-10, 42], l: 0.5, n: [10, -56], f: [34, -52], m: "fierce" }, "out"], [14, { h: [12, 76], l: -0.16, n: [36, 56], f: [52, 50], ff: [38, 0, 0], m: "fierce" }, "in"], [23, { h: [10, 78], l: -0.22, n: [26, 62], f: [42, 58], ff: [38, 0, 0] }], [41, {}]],
      aq: [[0, {}], [5, { l: 0.1, n: [30, -10], f: [64, -34], nf: [-24, 34, -0.4], ff: [26, 36, 0], m: "fierce" }], [24, { nf: [-20, 26, -0.3], ff: [22, 30, -0.1] }]],
      ah: [[0, {}], [7, { l: -0.1, n: [-10, 60], f: [20, 62], nf: [-24, 38, -0.6], ff: [16, 42, -0.4], m: "fierce" }], [10, { l: 0.5, n: [50, -44], f: [62, -36], nf: [-30, 44, -0.6], ff: [10, 40, -0.4], m: "fierce" }, "in"], [34, { l: 0.2, nf: [-20, 28, -0.3], ff: [22, 30, -0.1] }]],
      t: [[0, {}], [10, { h: [-10, 78], l: -0.2, n: [-24, 60], f: [54, 50], ff: [28, 8, 0.2], m: "fierce" }, "out"], [14, { h: [0, 62], l: 0.08, n: [14, -40], f: [58, -38], nf: [-42, 0, 0], ff: [40, 0, 0], m: "fierce" }, "in"], [26, { h: [0, 64], l: 0.04, n: [6, -30], f: [62, -28], nf: [-42, 0, 0], ff: [40, 0, 0], m: "fierce" }], [44, {}]],
      d: [[0, {}], [6, { h: [0, 70], l: 0.2, n: [30, 30], f: [60, -20], m: "fierce" }], ...[8, 13, 18, 23].map((t, i) => [t + 1, { h: [6, 68], l: 0.26, n: i % 2 ? [66, -16] : [34, 30], f: i % 2 ? [40, 30] : [70, -16], ff: [40, 0, 0], m: "fierce" }]), [27, { h: [-6, 72], l: -0.1, n: [10, 54], f: [34, 52], ff: [34, 4, 0.1], m: "fierce" }], [31, { h: [18, 64], l: 0.4, n: [62, -20], f: [70, -14], ff: [50, 0, 0], m: "fierce" }, "in"], [37, { h: [18, 64], l: 0.4, n: [58, -28], f: [66, -22], ff: [50, 0, 0], m: "fierce" }], [48, {}]],
      s: [[0, { h: [-6, 80], l: -0.2, n: [-16, 60], f: [50, 54], m: "fierce" }], ...[10, 21, 32, 43].flatMap((t) => [[t, { h: [0, 64], l: 0.08, n: [12, -40], f: [58, -38], nf: [-42, 0, 0], ff: [40, 0, 0], m: "fierce" }, "in"], [t + 6, { h: [-4, 76], l: -0.12, n: [-14, 56], f: [54, 46], nf: [-42, 0, 0], ff: [40, 0, 0], m: "glad" }]]), [54, { h: [-8, 82], l: -0.26, n: [-10, 66], f: [34, 64], nf: [-38, 6, 0.2], ff: [30, 6, 0.2], m: "fierce" }], [58, { h: [4, 56], l: 0.2, n: [20, -44], f: [60, -42], nf: [-46, 0, 0], ff: [46, 0, 0], m: "fierce" }, "in"], [70, { h: [4, 56], l: 0.2, n: [20, -44], f: [60, -42], nf: [-46, 0, 0], ff: [46, 0, 0], m: "fierce" }], [82, {}]],
    },
    win: (t) => ({ h: [Math.sin(t / 10) * 4 - 4, 74 + Math.abs(Math.sin(t / 10)) * 3], l: Math.sin(t / 10) * 0.06, n: [20, Math.sin(t / 5) > 0 ? 14 : -20], f: [56, Math.sin(t / 5) > 0 ? -20 : 14], m: "glad", hd: Math.sin(t / 10) * 0.1 }),
  };

  // --------------------------------------------------------------- Kilat
  const kilat = {
    id: "kilat", name: "Kilat", trade: "Neon sign maker", means: "Kilat means lightning",
    line: "Already on the other side of the street.",
    speed: 4.15, takes: 0.86, width: 24, spark: "#7ff6ff", color: "#1b2f7a", stage: "market",
    stats: { reach: 4, speed: 5, power: 2 },
    body: { scale: 1.02, leg: [51, 50], arm: [38, 37], torso: 49, chest: 18.5, hip: 15, belly: 13, head: 20, limb: [11.5, 8.6, 6.8, 7.2, 6] },
    stand: { h: [-4, 88], l: 0.18, n: [8, -40], f: [38, -18], nf: [-34, 2, 0.15], ff: [26, 0, 0] },
    ai: { t: [120, 360], d: [0, 110], s: [40, 320] },
    sfx: { h: [["zap", 0.5, 1.3]], t: [["zap", 0.8]], d: [["zap", 0.7, 0.7]], s: [["zap", 1, 0.8]] },
    moves: {
      ...base({
        q: 96, lq: 104, lh: 118,
        Q: { dur: 15, hits: [hit(4, 7, [0, 95, 96, 165], 3.6, 16, [3, 0])] },
        H: { dur: 34, hits: [hit(12, 16, [0, 30, 126, 195], 9.5, 23, [7, 0])] },
        LH: {
          dur: 40, glide: true, hits: [hit(10, 19, [0, 0, 96, 60], 8.5, 26, [3, 9], { launch: true })],
          step(f, t) {
            if (t === 9) f.vx = f.face * 7.5;
          },
        },
      }),
      t: {
        name: "Short circuit", dur: 38, special: true, cool: 62, cancel: ["s"],
        step(f, t, g) {
          if (t === 12) g.shoot(f, { kind: "spark", x: f.x + f.face * 60, y: 18, vx: f.face * 10.5, life: 58 });
        },
      },
      d: { name: "Flash bulb", dur: 46, special: true, cool: 170, fx: "flash", close: true, hits: [hit(17, 20, [10, 50, 150, 185], 5, 20, [1, 0], { special: true, dazzle: 58, stop: 10 })] },
      s: {
        name: "Grand opening", dur: 92, special: true, through: true, fx: "neon",
        hits: [12, 24, 36].map((t) => hit(t, t + 8, [-44, 0, 60, 170], 5.6, 34, [0.4, 0], { special: true, stop: 5 })).concat(hit(62, 70, [-420, 0, 420, 220], 13, 30, [7, 10], { special: true, launch: true, stop: 14 })),
        step(f, t, g) {
          const foe = g.other(f);
          if (t === 1) f.trailAt = [[f.x, 90]];
          if (t < 48) f.inv = Math.max(f.inv, 2);
          if (t === 10 || t === 22 || t === 34) {
            f.face = foe.x >= f.x ? 1 : -1;
            const to = LO.clamp(foe.x + f.face * 120, -LO.HALF + 40, LO.HALF - 40);
            f.dash = (to - f.x) / 7;
          }
          const k = (t - 10) % 12;
          if (t >= 10 && t < 46 && k < 7) f.x += f.dash;
          if (t >= 10 && t < 46 && k === 7) f.trailAt.push([f.x, [150, 40, 120][Math.floor((t - 10) / 12)]]);
          if (t === 48) f.face = foe.x >= f.x ? 1 : -1;
          if (t === 60) g.emit("beat", { x: f.x, size: 9, zap: true });
        },
      },
    },
    anims: {
      q: [[0, {}], [2, { h: [-8, 86], n: [-8, -24], f: [10, -10], l: 0.06 }], [4, { h: [12, 82], l: 0.34, f: [72, 0], n: [-4, -34], ff: [40, 0, 0], nf: [-34, 6, 0.4], m: "fierce" }], [8, { h: [12, 82], l: 0.34, f: [70, -2], n: [-4, -34], ff: [40, 0, 0], nf: [-34, 6, 0.4], m: "fierce" }], [15, {}]],
      q2: [[0, {}], [2, { l: 0.14, h: [2, 86], n: [-18, -10] }], [4, { h: [18, 80], l: 0.4, n: [62, 4], f: [-6, -34], ff: [44, 0, 0], nf: [-32, 6, 0.5], m: "fierce" }], [8, { h: [18, 80], l: 0.4, n: [60, 2], f: [-6, -34], ff: [44, 0, 0], nf: [-32, 6, 0.5], m: "fierce" }], [15, {}]],
      h: [[0, {}], [9, { h: [-10, 88], l: -0.2, n: [-46, 36], f: [36, 4], nf: [-40, 0, 0], ff: [20, 6, 0.1], m: "fierce" }, "out"], [13, { h: [18, 78], l: 0.46, n: [68, 16], f: [-34, -16], ff: [56, 0, 0], nf: [-38, 6, 0.5], m: "fierce" }, "in"], [20, { h: [18, 78], l: 0.5, n: [66, -20], f: [-34, -16], ff: [56, 0, 0], nf: [-38, 6, 0.5], m: "fierce" }], [34, {}]],
      lq: [[0, lowIn], [6, { h: [-10, 44], l: 0, ff: [86, 5, 0.5], n: [-26, -40], f: [30, -8], m: "fierce" }], [10, { h: [-10, 44], l: 0, ff: [84, 5, 0.5], n: [-26, -40], f: [30, -8] }], [19, lowIn]],
      lh: [[0, lowIn], [8, { h: [-10, 46], l: 0.3, n: [-20, -30], f: [30, -20], m: "fierce" }, "out"], [11, { h: [-6, 28], l: -0.7, n: [-40, -10], f: [20, 20], nf: [20, 12, 0.2], ff: [84, 14, 0.3], m: "fierce" }, "in"], [22, { h: [-6, 28], l: -0.7, n: [-40, -10], f: [20, 20], nf: [20, 12, 0.2], ff: [80, 16, 0.3], m: "fierce" }], [40, {}]],
      aq: [[0, {}], [5, { l: 0, n: [-26, 14], f: [36, 24], nf: [62, 60, 0.7], ff: [6, 60, -0.4], m: "fierce" }], [24, { nf: [-18, 32, -0.4], ff: [18, 42, -0.2] }]],
      ah: [[0, {}], [7, { l: -0.3, n: [-30, 56], f: [30, 30], nf: [-32, 48, -0.8], ff: [4, 58, -0.4], m: "fierce" }], [11, { l: 0.6, n: [58, -36], f: [-24, -10], nf: [-38, 52, -0.8], ff: [0, 50, -0.4], m: "fierce" }, "in"], [34, { l: 0.3, nf: [-18, 32, -0.4], ff: [18, 42, -0.2] }]],
      t: [[0, {}], [9, { h: [-12, 84], l: -0.1, n: [-20, 58], f: [30, 0], m: "fierce" }, "out"], [12, { h: [10, 58], l: 0.7, n: [54, -52], f: [-28, -10], ff: [50, 0, 0], nf: [-42, 4, 0.4], m: "fierce" }, "in"], [22, { h: [10, 58], l: 0.7, n: [52, -54], f: [-28, -10], ff: [50, 0, 0], nf: [-42, 4, 0.4], m: "fierce" }], [38, {}]],
      d: [[0, {}], [12, { h: [-12, 86], l: -0.14, f: [10, 10], n: [-14, -30], hd: 0.2, m: "fierce" }, "out"], [17, { h: [12, 84], l: 0.26, f: [70, 10], n: [-24, 20], ff: [42, 0, 0], hd: -0.2, m: "glad" }, "in"], [28, { h: [12, 84], l: 0.26, f: [68, 8], n: [-24, 20], ff: [42, 0, 0], hd: -0.2, m: "glad" }], [46, {}]],
      s: [[0, { h: [-8, 70], l: 0.4, n: [-30, 20], f: [40, -10], nf: [-46, 0, 0.3], m: "fierce" }], [9, { h: [-12, 62], l: 0.5, n: [-40, 20], f: [40, -20], nf: [-50, 0, 0.3], m: "fierce" }], ...[10, 22, 34].flatMap((t) => [[t + 2, { h: [10, 70], l: 0.8, n: [60, 0], f: [-40, 10], nf: [-60, 26, 0.7], ff: [50, 10, 0], m: "fierce" }], [t + 9, { h: [0, 74], l: 0.3, n: [40, -30], f: [-36, 20], nf: [-40, 0, 0.2], ff: [44, 0, 0], m: "fierce" }]]), [52, { h: [-4, 90], l: -0.14, n: [-20, 60], f: [30, 50], nf: [-24, 0, 0], ff: [20, 0, 0], m: "glad" }], [61, { h: [4, 78], l: 0.1, n: [-46, -10], f: [66, 24], nf: [-36, 0, 0], ff: [38, 0, 0], m: "fierce" }, "in"], [76, { h: [4, 78], l: 0.1, n: [-46, -10], f: [66, 24], nf: [-36, 0, 0], ff: [38, 0, 0], m: "glad" }], [92, {}]],
    },
    win: (t) => ({ h: [-2, 92], l: -0.12, n: [-22, 58 + Math.sin(t / 7) * 4], f: [28, -40], nf: [-22, 0, 0], ff: [16, 0, 0], m: "glad", hd: -0.12 }),
  };

  // ------------------------------------------------- what they throw about
  Object.assign(LO.shots, {
    // Rolls out, slows, then spins on the spot until something meets it.
    top: {
      solid: true,
      flip: true,
      step(s, g) {
        s.spin += 0.5;
        s.x += s.vx;
        if (!s.gold) s.vx *= 0.957;
        const rest = s.big ? 34 : 20;
        if (s.y > rest || s.vy > 0) {
          s.vy -= 0.4;
          s.y += s.vy;
        }
        if (s.y <= rest) {
          s.y = rest;
          s.vy = s.hop ? 6.5 : 0;
          if (s.hop) g.emit("bounce", { x: s.x });
        }
      },
      hit: (s) =>
        s.big
          ? { w: 34, h: 38, dmg: 11, stun: 28, kb: [6, 10], launch: true, special: true, stop: 12 }
          : { w: 19, h: 22, dmg: s.gold ? 5.5 : 5.1, stun: 21, kb: [s.gold ? 1.4 : 2.6, 0], special: true, gap: s.gold ? 12 : 34 },
      after(s) {
        if (s.hitsLeft <= 0) s.dead = true;
      },
    },
    iceblock: {
      solid: true,
      flip: true,
      step(s) {
        s.x += s.vx;
        s.vx *= 0.99;
      },
      hit: () => ({ w: 25, h: 24, dmg: 7, stun: 23, kb: [5, 0], special: true, chill: 130 }),
      after(s, g) {
        s.dead = true;
        g.emit("shatter", { x: s.x, y: s.y });
      },
    },
    snowball: {
      step(s, g) {
        s.x += s.vx;
        s.r = Math.min(62, s.r + 0.62);
        s.y = s.r;
        s.spin += 0.09;
        if (s.t === 129) g.emit("shatter", { x: s.x, y: s.y, big: true });
      },
      hit: (s) => ({ w: s.r * 0.82, h: s.r, dmg: s.hitsLeft === 1 ? 11 : 5.4, stun: 30, kb: s.hitsLeft === 1 ? [7, 10] : [5, 0], launch: s.hitsLeft === 1, special: true, gap: 11, stop: 5, chill: 150 }),
      after(s, g) {
        if (s.hitsLeft > 0) return;
        s.dead = true;
        g.emit("shatter", { x: s.x, y: s.y, big: true });
      },
    },
    cloud: {
      soft: true,
      lingers: true,
      step(s) {
        s.x += s.vx;
        s.vx *= 0.9;
        s.y += (78 - s.y) * 0.05;
      },
      hit: (s) => s.t > 3 && { w: 42, h: 54, dmg: 2.7, stun: 19, kb: [1.6, 0], special: true, gap: 26, stop: 3, nerve: 11, spark: "#ff6a3a" },
    },
    jar: {
      step(s, g) {
        if (s.t === 24) g.emit("spice", { x: s.x, n: s.n, big: s.last });
      },
      hit: (s) => s.t >= 24 && s.t < 32 && { w: s.last ? 58 : 44, h: 84, dmg: s.last ? 11 : 6.4, stun: 27, kb: s.last ? [6, 10] : [1, 0], launch: s.last, special: true, gap: 60, stop: 5, nerve: 6 },
    },
    gust: {
      step(s) {
        s.x += s.vx;
      },
      hit: (s) => ({ w: 34, h: 78, dmg: s.last ? 10 : 4.6, stun: 25, kb: s.last ? [9, 9] : [4.4, 0], launch: s.last, special: true, stop: 4 }),
      after: (s) => (s.dead = true),
    },
    spark: {
      solid: true,
      flip: true,
      step(s) {
        s.x += s.vx;
      },
      hit: () => ({ w: 20, h: 18, dmg: 6.6, stun: 20, kb: [3, 0], special: true, floor: true, spark: "#ff7ae0" }),
      after: (s) => (s.dead = true),
    },
  });

  Object.assign(LO.fighters, { payung, gasing, ais, rempah, gendang, kilat });
  LO.order.push("payung", "gasing", "ais", "rempah", "gendang", "kilat");
}
