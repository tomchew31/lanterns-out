// What the firefighter, the nurse, the fisherman, the postman and the food
// rider look like, and what they bring with them.
{
  const { TAU, lerp, clamp } = LO;
  const { INK, limb, shape, dot, poly, local, inside, strokeLine, ribbon } = LO.draw;
  const { angle, past, torso, foot, fist, face, head, neck, leg, arm, chain, strikeWith } = LO.parts;
  const mid = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const line = (c, color, w, ...pts) => strokeLine(c, color, w, (c) => poly(c, pts));
  const twice = (c, w, color, path, edge = 4) => (strokeLine(c, INK, w + edge, path), strokeLine(c, color, w, path));
  const cuff = (c, a, b, from, to, r0, r1, dark, base) => limb(c, [[mid(a, b, from), r0, mid(a, b, to), r1]], dark, base);
  const box = (c, x, y, w, h, r, dark, base, edge = 3) => {
    const p = (c) => c.roundRect(x, y, w, h, r);
    shape(c, dark, p, edge);
    inside(c, p, (c) => {
      c.fillStyle = base;
      c.fillRect(x + w * 0.22, y + h * 0.16, w, h);
    });
  };
  const moving = (f) => (f.state === "attack" ? f.id : "");

  // --------------------------------------------------------- firefighter
  const COAT = ["#262d47", "#3d4870"];
  const LIME = "#dcf25a";
  const bottle = (c, at, ang) =>
    local(c, at, ang, (c) => {
      box(c, -12, -11, 46, 22, 9, "#8e1a1a", "#dc3a30");
      c.fillStyle = "#fff3d6";
      c.fillRect(4, -10.5, 12, 21);
      line(c, INK, 8, [34, 0], [42, 0]);
      line(c, "#cfd6de", 4, [34, 0], [42, 0]);
      line(c, INK, 6.4, [40, 0], [46, 9]);
      line(c, "#3b3852", 3, [40, 0], [46, 9]);
    });
  const nozzle = (c, at, ang) =>
    local(c, at, ang, (c) => {
      line(c, INK, 13, [-12, 0], [18, 0]);
      line(c, "#c2412d", 8, [-12, 0], [6, 0]);
      shape(c, "#a86a0c", (c) => (poly(c, [[8, -5], [26, -8.4], [26, 8.4], [8, 5]]), c.closePath()), 2.6);
      shape(c, "#ffc93d", (c) => (poly(c, [[9, 0], [25, 0], [25, 7.4], [9, 4.4]]), c.closePath()), 0);
      line(c, INK, 6, [2, 4], [6, 13]);
      line(c, "#cfd6de", 2.8, [2, 4], [6, 13]);
    });

  Object.assign(LO.fighters.padam, {
    art: {
      strike: strikeWith({ q: ["f", 4, 10], q2: ["n", 4, 10], h: ["n", 14, 25], lq: ["ff", 4, 9], lh: ["f", 10, 18], aq: ["nf", 3, 9], ah: ["n", 8, 16] }, 26),
      cloth: [
        { name: "braid", n: 6, len: 8, from: (k) => [k.head[0] - 17, k.head[1] - 8], wind: 0.15 },
        { name: "hose", n: 13, len: 9.4, from: (k) => [k.wn[0] - 3, k.wn[1] - 4], g: 1.1 },
      ],
      draw(c, fig) {
        const { k, f } = fig;
        const B = fig.def.body;
        const [sd, sb] = ["#7d4a2e", "#b87a4e"];
        const id = moving(f);
        const swung = (id === "h" && f.t > 5 && f.t < 34) || id === "ah";
        ribbon(c, chain(fig, "hose"), 4.4, 4.4, "#8e2a1a", "#e0673a", 2.4);
        ribbon(c, chain(fig, "braid"), 5.6, 3.4, "#1c1218", "#3a2830", 2);
        if (!swung && f.state !== "down") bottle(c, [k.neck[0] - k.side[0] * 27 - k.up[0] * 44, k.neck[1] - k.side[1] * 27 - k.up[1] * 44], Math.atan2(k.up[1], k.up[0]));
        arm(c, k, true, B, COAT, COAT);
        cuff(c, k.ef, k.wf, 0.5, 0.64, 11.4, 11, "#a9bf2a", LIME);
        fist(c, k.ef, k.wf, 10.2, "#8a5a2a", "#d99a4a");
        for (const far of [true, false]) {
          leg(c, k, far, B, COAT, COAT, 13);
          const [n, a] = far ? [k.kf, k.af] : [k.kn, k.an];
          cuff(c, n, a, 0.34, 0.46, 13.6, 13.2, "#a9bf2a", LIME);
          foot(c, a, k.toe[far ? 1 : 0], 1.2, "#17131f", "#37303f", "#c9a21c");
          limb(c, [[a, 11.6, mid(a, n, 0.3), 13.4]], "#17131f", "#37303f");
        }
        torso(c, k, B, ...COAT, (c, L) => {
          for (const y of [0.14, 0.58]) {
            c.fillStyle = "#a9bf2a";
            c.fillRect(-60, L * y, 120, 10);
            c.fillStyle = LIME;
            c.fillRect(-8, L * y, 120, 10);
            line(c, "#cfd6de", 2.6, [-60, L * y + 5], [60, L * y + 5]);
          }
          line(c, INK, 2.4, [9, L + 6], [13, L * 0.5], [10, -16]);
          for (const y of [0.4, 0.84]) shape(c, "#ffc93d", (c) => c.rect(7, L * y - 3, 9, 6), 1.8);
        });
        // coat tails
        const tail = (c) => (poly(c, [[k.hip[0] - 24, k.hip[1] + 6], [k.hip[0] + 24, k.hip[1] + 4], [k.hip[0] + 27, k.hip[1] - 17], [k.hip[0] - 27, k.hip[1] - 15]]), c.closePath());
        shape(c, COAT[0], tail);
        inside(c, tail, (c) => ((c.fillStyle = COAT[1]), c.fillRect(k.hip[0] - 6, k.hip[1] - 30, 60, 60), line(c, LIME, 6, [k.hip[0] - 40, k.hip[1] - 12], [k.hip[0] + 40, k.hip[1] - 13])));
        neck(c, k, 9.6, sd, sb);
        head(c, fig, (c, R) => {
          shape(c, "#1c1218", (c) => c.ellipse(-0.34 * R, -0.06 * R, 0.68 * R, 0.8 * R, 0, 0, TAU));
          face(c, fig, R, { dark: sd, base: sb, jaw: 1.06, cheek: "#e0563f", browW: 4.4 });
          line(c, INK, 3.4, [-0.5 * R, 0.4 * R], [-0.36 * R, -0.5 * R], [0.1 * R, -1.04 * R]);
          // helmet: deep back, short peak, a comb along the top
          const dome = (c) => {
            c.moveTo(0.98 * R, 0.42 * R);
            c.bezierCurveTo(1.0 * R, 1.42 * R, -0.5 * R, 1.62 * R, -0.98 * R, 0.62 * R);
            c.quadraticCurveTo(-1.1 * R, 0.34 * R, -1.34 * R, 0.06 * R);
            c.quadraticCurveTo(-0.7 * R, 0.1 * R, -0.5 * R, 0.4 * R);
            c.quadraticCurveTo(0.2 * R, 0.62 * R, 0.98 * R, 0.42 * R);
            c.closePath();
          };
          shape(c, "#c08a10", dome);
          inside(c, dome, (c) => {
            c.translate(0.2 * R, 0.08 * R);
            shape(c, "#ffd23e", dome, 0);
            c.translate(-0.2 * R, -0.08 * R);
            strokeLine(c, "#c2412d", 5.4, (c) => (c.moveTo(-1.1 * R, 0.5 * R), c.quadraticCurveTo(0, 0.94 * R, 1.1 * R, 0.62 * R)));
          });
          twice(c, 5, "#ffe58a", (c) => (c.moveTo(-0.72 * R, 1.14 * R), c.quadraticCurveTo(0, 1.52 * R, 0.62 * R, 1.16 * R)));
          shape(c, "#c08a10", (c) => (c.moveTo(0.3 * R, 0.52 * R), c.quadraticCurveTo(1.0 * R, 0.56 * R, 1.42 * R, 0.24 * R), c.quadraticCurveTo(1.0 * R, 0.3 * R, 0.3 * R, 0.36 * R), c.closePath()), 2.4);
          // a lamp on the front
          dot(c, 0.62 * R, 0.86 * R, 5.6, "#cfd6de", 2.4);
          dot(c, 0.66 * R, 0.87 * R, 3, "#fffbe0");
        });
        arm(c, k, false, B, COAT, COAT);
        cuff(c, k.en, k.wn, 0.5, 0.64, 12, 11.6, "#a9bf2a", LIME);
        const a = angle(k.en, k.wn);
        if (swung) bottle(c, past(k.en, k.wn, 14), a);
        else nozzle(c, past(k.en, k.wn, 10), id === "t" ? 0.02 : id === "s" ? -0.9 : id ? a : f.state === "idle" || f.state === "walk" ? -0.12 : a);
        fist(c, k.en, k.wn, 10.8, "#8a5a2a", "#d99a4a");
      },
    },
  });

  // ---------------------------------------------------------------- nurse
  const board = (c, at, ang) =>
    local(c, at, ang, (c) => {
      box(c, 0, -17, 46, 34, 4, "#7a4a20", "#b0763a");
      shape(c, "#fffdf4", (c) => c.rect(7, -13, 34, 26), 1.4);
      for (const y of [-7, 0, 7]) line(c, "#8fb8c9", 2.2, [12, y], [35, y]);
      shape(c, "#cfd6de", (c) => c.rect(1, -7, 7, 14), 2);
    });
  LO.bandage = (c, r, spin) => {
    dot(c, 0, 0, r, "#d8d2c4", 3);
    dot(c, r * 0.12, r * 0.12, r * 0.82, "#fffdf4");
    strokeLine(c, "#c9bfae", 2, (c) => {
      for (let i = 0; i <= 30; i++) {
        const a = spin + i * 0.42;
        const d = r * 0.86 * (1 - i / 34);
        c[i ? "lineTo" : "moveTo"](Math.cos(a) * d, Math.sin(a) * d);
      }
    });
  };

  Object.assign(LO.fighters.rawat, {
    art: {
      strike: strikeWith({ q: ["f", 3, 9], q2: ["n", 3, 9], h: ["n", 10, 20], lq: ["ff", 4, 9], lh: ["nf", 10, 19], aq: ["f", 3, 9], ah: ["n", 8, 16], t: ["f", 10, 17] }, 26),
      cloth: [
        { name: "cardigan", n: 6, len: 9, from: (k) => [k.hip[0] - 16, k.hip[1] + 14], wind: 0.35, g: 0.5 },
        { name: "tube", n: 4, len: 7, from: (k) => [k.neck[0] + 9, k.neck[1] - 13], g: 0.9 },
      ],
      draw(c, fig) {
        const { k, f } = fig;
        const B = fig.def.body;
        const [sd, sb] = ["#a8704c", "#dda678"];
        const [td, tb] = ["#3f9c88", "#86dcc4"];
        const knit = ["#2a3a66", "#41589a"];
        const id = moving(f);
        ribbon(c, chain(fig, "cardigan"), 10, 13, ...knit);
        arm(c, k, true, B, knit, [sd, sb]);
        const held = !(id === "t" && f.t > 12) && (id === "t" || id === "d" || f.state === "win");
        if (held) local(c, past(k.ef, k.wf, 12), 0, (c) => LO.bandage(c, 9, fig.clock * 0.02));
        fist(c, k.ef, k.wf, 7.8, sd, sb);
        for (const far of [true, false]) {
          leg(c, k, far, B, [td, tb], [td, tb], 11);
          foot(c, far ? k.af : k.an, k.toe[far ? 1 : 0], 0.98, "#b9c4d0", "#ffffff", "#f0608a");
        }
        torso(c, k, B, td, tb, (c, L) => {
          // open cardigan at the back, a pocket, and a watch pinned upside down
          shape(c, knit[0], (c) => (poly(c, [[-40, -14], [-3, -14], [-6, L * 0.5], [-9, L + 8], [-40, L + 8]]), c.closePath()), 2.4);
          c.fillStyle = knit[1];
          c.fillRect(-15, -12, 8, L * 0.9);
          strokeLine(c, td, 3, (c) => (c.moveTo(-2, L + 4), c.lineTo(8, L * 0.74), c.lineTo(15, L + 3)));
          shape(c, "#b8f0de", (c) => c.rect(5, 2, 14, 12), 2);
          line(c, "#e0433a", 3, [9, 12], [9, 18]);
          line(c, "#2f7fb0", 3, [14, 12], [14, 17]);
          line(c, INK, 4, [13, L * 0.68], [13, L * 0.5]);
          line(c, "#ffc93d", 2, [13, L * 0.68], [13, L * 0.5]);
          dot(c, 13, L * 0.46, 4.4, "#fffdf4", 2);
        });
        // tunic hem
        const hem = (c) => (poly(c, [[k.hip[0] - 18, k.hip[1] + 6], [k.hip[0] + 19, k.hip[1] + 4], [k.hip[0] + 23, k.hip[1] - 17], [k.hip[0] - 21, k.hip[1] - 16]]), c.closePath());
        shape(c, td, hem);
        inside(c, hem, (c) => ((c.fillStyle = tb), c.fillRect(k.hip[0] - 6, k.hip[1] - 14, 60, 60)));
        neck(c, k, 6.8, sd, sb);
        // stethoscope round the neck
        const N = k.neck;
        twice(c, 2.8, "#e2557a", (c) => (c.moveTo(N[0] - 10, N[1] - 1), c.quadraticCurveTo(N[0] - 2, N[1] + 5, N[0] + 7, N[1] - 2), c.quadraticCurveTo(N[0] + 11, N[1] - 8, N[0] + 9, N[1] - 14)), 3);
        const tube = chain(fig, "tube");
        twice(c, 2.8, "#e2557a", (c) => poly(c, tube), 3);
        dot(c, ...tube.at(-1), 5, "#cfd6de", 2.4);
        dot(c, ...tube.at(-1), 2.2, "#7d8d99");
        head(c, fig, (c, R) => {
          const hair = "#1d1722";
          shape(c, hair, (c) => c.ellipse(-0.24 * R, 0.3 * R, 0.82 * R, 0.8 * R, 0, 0, TAU));
          face(c, fig, R, { dark: sd, base: sb, jaw: 0.96, browW: 3.8, line: "#7a4630" });
          // a side parting, swept over
          shape(c, hair, (c) => {
            c.moveTo(0.86 * R, 0.52 * R);
            c.bezierCurveTo(1.06 * R, 1.1 * R, 0.5 * R, 1.5 * R, -0.1 * R, 1.36 * R);
            c.bezierCurveTo(-0.8 * R, 1.24 * R, -1.02 * R, 0.6 * R, -0.72 * R, -0.04 * R);
            c.quadraticCurveTo(-0.5 * R, 0.2 * R, -0.46 * R, 0.5 * R);
            c.quadraticCurveTo(0.1 * R, 0.62 * R, 0.4 * R, 0.96 * R);
            c.quadraticCurveTo(0.6 * R, 0.6 * R, 0.86 * R, 0.52 * R);
            c.closePath();
          }, 2);
          strokeLine(c, "#4c4058", 2.4, (c) => (c.moveTo(-0.5 * R, 0.86 * R), c.quadraticCurveTo(-0.06 * R, 1.2 * R, 0.42 * R, 1.14 * R)));
          // square spectacles
          strokeLine(c, "#3a2a34", 1.5, (c) => {
            c.rect(-0.08 * R, -0.24 * R, 0.56 * R, 0.56 * R);
            c.rect(0.54 * R, -0.22 * R, 0.4 * R, 0.52 * R);
            c.moveTo(-0.06 * R, 0.1 * R);
            c.lineTo(-0.44 * R, 0.14 * R);
          });
        });
        arm(c, k, false, B, knit, [sd, sb]);
        const a = angle(k.en, k.wn);
        if (id !== "d") board(c, past(k.en, k.wn, 4), id ? a : f.state === "guard" ? 1.3 : f.state === "win" ? 0.7 : a * 0.6 + 0.4);
        fist(c, k.en, k.wn, 8.2, sd, sb);
      },
    },
  });

  // ------------------------------------------------------------- fisherman
  // The blade sits past the far hand; the near hand holds the other end.
  const oar = (c, a, b) =>
    local(c, b, angle(a, b), (c) => {
      line(c, INK, 10, [-78, 0], [40, 0]);
      line(c, "#d9a662", 5.4, [-78, 0], [40, 0]);
      const blade = (c) => (c.moveTo(30, -4), c.bezierCurveTo(44, -13, 66, -12, 84, -8), c.quadraticCurveTo(88, 0, 84, 8), c.bezierCurveTo(66, 12, 44, 13, 30, 4), c.closePath());
      shape(c, "#8a5526", blade);
      inside(c, blade, (c) => {
        c.fillStyle = "#e2b272";
        c.fillRect(28, -1, 70, 20);
        c.fillStyle = "#e0673a";
        c.fillRect(70, -20, 9, 40);
      });
      line(c, INK, 13, [-80, 0], [-76, 0]);
      line(c, "#8a5526", 8, [-80, 0], [-76, 0]);
    });
  const mesh = (c, path, size = 9, color = "#eadfb8") =>
    inside(c, path, (c) =>
      strokeLine(c, color, 1.7, (c) => {
        for (let i = -16; i < 17; i++) {
          c.moveTo(i * size - 90, -90);
          c.lineTo(i * size + 90, 90);
          c.moveTo(i * size + 90, -90);
          c.lineTo(i * size - 90, 90);
        }
      }),
    );

  Object.assign(LO.fighters.jala, {
    art: {
      strike: strikeWith({ q: ["f", 4, 10], q2: ["f", 4, 10], h: ["f", 15, 26], lq: ["f", 5, 11], lh: ["f", 11, 20], aq: ["f", 3, 10], ah: ["f", 8, 17] }, 72),
      cloth: [
        { name: "sash", n: 6, len: 9, from: (k) => [k.hip[0] - 17, k.hip[1] + 4], wind: 0.25 },
        { name: "towel", n: 5, len: 8, from: (k) => [k.neck[0] - 13, k.neck[1] - 3], wind: 0.3 },
      ],
      draw(c, fig) {
        const { k, f } = fig;
        const B = fig.def.body;
        const [sd, sb] = ["#6b3f26", "#9c6340"];
        const [td, tb] = ["#8fa3ad", "#e6eef0"];
        const cloth = ["#7a2440", "#b83a5c"];
        const id = moving(f);
        const away = id === "t" || id === "d" || (id === "s" && f.t < 74) || f.state === "win";
        const back = [k.neck[0] - k.side[0] * 16 - k.up[0] * 20, k.neck[1] - k.side[1] * 16 - k.up[1] * 20];
        if (away) oar(c, [back[0] - 20, back[1] - 40], [back[0] - 4, back[1] + 4]);
        ribbon(c, chain(fig, "sash"), 5, 8, ...cloth);
        ribbon(c, chain(fig, "towel"), 5, 7, "#b8742a", "#ffc46a");
        // the net, folded over the back shoulder
        if (!(id === "t" && f.t > 15)) {
          const pile = (c) => c.ellipse(0, 0, 15, 25, 0.2, 0, TAU);
          local(c, [k.neck[0] - 17, k.neck[1] - 22], 0, (c) => {
            shape(c, "#5d6b4a", pile);
            mesh(c, pile, 7);
            for (const [x, y] of [[-10, -20], [2, -25], [12, -17]]) dot(c, x, y, 3.2, "#cfd6de", 1.8);
          });
        }
        arm(c, k, true, B, [td, tb], [sd, sb]);
        for (const far of [true, false]) {
          const [h, n, a] = far ? [k.hf, k.kf, k.af] : [k.hn, k.kn, k.an];
          leg(c, k, far, B, ["#39505c", "#58788a"], [sd, sb]);
          limb(c, [[h, 14, past(h, n, 8), 13.6]], "#39505c", "#58788a");
          foot(c, a, k.toe[far ? 1 : 0], 0.98, "#5c2d14", sb, "#c9853a");
          line(c, "#5c2d14", 3, [a[0] - 2, a[1] + 1], [a[0] + 12, a[1] - 4]);
        }
        torso(c, k, B, td, tb, (c, L) => {
          for (const y of [0.2, 0.42, 0.64, 0.86]) line(c, "#4f86a0", 3.6, [-40, L * y], [40, L * y + 2]);
          strokeLine(c, sd, 7, (c) => (c.moveTo(1, L + 6), c.lineTo(11, L * 0.72), c.lineTo(17, L + 3)));
          strokeLine(c, sb, 5, (c) => (c.moveTo(4, L + 6), c.lineTo(11, L * 0.78), c.lineTo(15, L + 3)));
        });
        // checked cloth tied round the hips
        const wrap = (c) => (poly(c, [[k.hip[0] - 23, k.hip[1] + 11], [k.hip[0] + 24, k.hip[1] + 9], [k.hip[0] + 28 + Math.max(0, (k.kf[0] - k.hip[0]) * 0.2), k.hip[1] - 21], [k.hip[0] - 26, k.hip[1] - 19]]), c.closePath());
        shape(c, cloth[0], wrap);
        inside(c, wrap, (c) => {
          c.fillStyle = cloth[1];
          c.fillRect(k.hip[0] - 8, k.hip[1] - 40, 60, 60);
          strokeLine(c, "#ffc46a", 1.8, (c) => {
            for (let i = -4; i < 6; i++) (c.moveTo(k.hip[0] + i * 9, k.hip[1] - 30), c.lineTo(k.hip[0] + i * 9 - 2, k.hip[1] + 16));
            for (const y of [-14, -5, 4]) (c.moveTo(k.hip[0] - 40, k.hip[1] + y), c.lineTo(k.hip[0] + 50, k.hip[1] + y));
          });
        });
        dot(c, k.hip[0] + 15, k.hip[1] + 4, 6, cloth[1], 2.4);
        neck(c, k, 8.6, sd, sb);
        head(c, fig, (c, R) => {
          const grey = ["#8d8f98", "#dfe2e8"];
          shape(c, grey[0], (c) => c.ellipse(-0.3 * R, 0.04 * R, 0.72 * R, 0.76 * R, 0, 0, TAU));
          face(c, fig, R, { dark: sd, base: sb, jaw: 1.06, browW: 4.6, brow: "#dfe2e8", line: "#4a2616" });
          // short white beard
          shape(c, grey[1], (c) => {
            c.moveTo(-0.62 * R, 0.0);
            c.bezierCurveTo(-0.66 * R, -0.84 * R, -0.16 * R, -1.34 * R, 0.34 * R, -1.32 * R);
            c.bezierCurveTo(0.74 * R, -1.28 * R, 0.9 * R, -0.84 * R, 0.88 * R, -0.46 * R);
            c.quadraticCurveTo(0.6 * R, -0.32 * R, 0.2 * R, -0.38 * R);
            c.quadraticCurveTo(-0.24 * R, -0.44 * R, -0.38 * R, 0.04 * R);
            c.closePath();
          }, 2);
          const m = fig.pose.m;
          shape(c, m === "calm" ? "#7a3a2a" : "#5a1420", (c) => (c.moveTo(0.22 * R, -0.58 * R), c.quadraticCurveTo(0.46 * R, -0.64 * R, 0.7 * R, -0.56 * R), c.quadraticCurveTo(0.5 * R, (m === "calm" ? -0.7 : -0.9) * R, 0.22 * R, -0.58 * R)), 1);
          // soft bucket hat with a hook in the band
          const hat = (c) => {
            c.moveTo(-1.42 * R, 0.2 * R);
            c.quadraticCurveTo(-0.96 * R, 0.62 * R, -0.8 * R, 0.76 * R);
            c.lineTo(-0.6 * R, 1.4 * R);
            c.quadraticCurveTo(0, 1.64 * R, 0.62 * R, 1.36 * R);
            c.lineTo(0.84 * R, 0.72 * R);
            c.quadraticCurveTo(1.06 * R, 0.54 * R, 1.46 * R, 0.22 * R);
            c.quadraticCurveTo(0.06 * R, 0.72 * R, -1.42 * R, 0.2 * R);
            c.closePath();
          };
          shape(c, "#b0532f", hat);
          inside(c, hat, (c) => {
            c.translate(0.26 * R, 0.02 * R);
            shape(c, "#f08a56", hat, 0);
            c.translate(-0.26 * R, -0.02 * R);
            strokeLine(c, "#466f8c", 5, (c) => (c.moveTo(-0.9 * R, 0.8 * R), c.quadraticCurveTo(0, 1.02 * R, 0.9 * R, 0.78 * R)));
          });
          strokeLine(c, "#e9f2f5", 2, (c) => (c.moveTo(0.4 * R, 1.06 * R), c.lineTo(0.42 * R, 0.84 * R), c.arc(0.32 * R, 0.8 * R, 0.1 * R, 0, -Math.PI, true)));
        });
        if (!away) oar(c, k.wn, k.wf);
        fist(c, k.ef, k.wf, 8.8, sd, sb);
        if (id === "t" && f.t < 16) {
          const bag = (c) => c.ellipse(0, -14, 13, 21, 0, 0, TAU);
          local(c, past(k.en, k.wn, 6), 0, (c) => (shape(c, "#5d6b4a", bag), mesh(c, bag, 7)));
        }
        arm(c, k, false, B, [td, tb], [sd, sb]);
        fist(c, k.en, k.wn, 9.2, sd, sb);
      },
    },
  });

  // --------------------------------------------------------------- postman
  LO.envelope = (c, s = 1, seal = "#d8362f") => {
    shape(c, "#d9c79a", (c) => c.rect(-16 * s, -10 * s, 32 * s, 20 * s), 2.6);
    shape(c, "#fff8e4", (c) => c.rect(-13 * s, -8 * s, 28 * s, 17 * s), 0);
    line(c, "#b39a63", 1.8, [-15 * s, 9 * s], [0, -2 * s], [15 * s, 9 * s]);
    dot(c, 0, -2 * s, 3.6 * s, seal, 1.2);
  };
  LO.parcel = (c, r) => {
    box(c, -r, -r, r * 2, r * 2, 3, "#8a5a2a", "#c98f4e");
    line(c, INK, r * 0.36, [0, -r], [0, r]);
    line(c, "#f4e2b8", r * 0.2, [0, -r], [0, r]);
    line(c, "#f4e2b8", r * 0.2, [-r, 0], [r, 0]);
    shape(c, "#fff8e4", (c) => c.rect(r * 0.24, r * 0.26, r * 0.54, r * 0.44), 1.2);
    dot(c, 0, 0, r * 0.2, "#d8362f", 1.4);
  };
  const satchel = (c, at, ang, s = 1) =>
    local(c, at, ang, (c) => {
      c.scale(s, s);
      for (const [x, a] of [[-7, 0.16], [3, -0.1], [11, 0.12]]) local(c, [x, 13], a, (c) => shape(c, "#fff8e4", (c) => c.rect(-7, -8, 14, 17), 2));
      box(c, -20, -19, 40, 32, 6, "#5c2d14", "#9a5428");
      shape(c, "#7a4020", (c) => (c.moveTo(-20, 13), c.lineTo(20, 13), c.lineTo(20, 2), c.quadraticCurveTo(0, -10, -20, 2), c.closePath()), 2.4);
      shape(c, "#ffc93d", (c) => c.rect(-4, -7, 8, 8), 2);
    });
  const stamp = (c, at, ang) =>
    local(c, at, ang, (c) => {
      line(c, INK, 11, [-6, 0], [12, 0]);
      line(c, "#b0763a", 6.4, [-6, 0], [12, 0]);
      shape(c, "#5c2d14", (c) => c.rect(12, -12, 8, 24), 2.6);
      shape(c, "#d8362f", (c) => c.rect(20, -11, 4, 22), 1.6);
    });

  Object.assign(LO.fighters.surat, {
    art: {
      strike: strikeWith({ q: ["f", 3, 9], q2: ["n", 3, 9], h: ["n", 12, 22], lq: ["ff", 4, 9], lh: ["f", 10, 18], aq: ["nf", 3, 9], ah: ["n", 8, 16], t: ["f", 5, 11] }, 24),
      cloth: [{ name: "strap", n: 5, len: 8, from: (k) => [k.hip[0] - 15, k.hip[1] + 6], wind: 0.1 }],
      draw(c, fig) {
        const { k, f } = fig;
        const B = fig.def.body;
        const [sd, sb] = ["#8f5636", "#c98a5c"];
        const [td, tb] = ["#8f7038", "#d4b06a"];
        const id = moving(f);
        ribbon(c, chain(fig, "strap"), 2.6, 3, "#5c2d14", "#9a5428", 2);
        const swung = (id === "h" && f.t > 3 && f.t < 33) || id === "ah" || id === "s";
        arm(c, k, true, B, [td, tb], [sd, sb]);
        if (f.state === "win" || (id === "t" && f.t < 8)) local(c, past(k.ef, k.wf, 13), 0.2, (c) => LO.envelope(c, 0.8));
        else if (id === "d" && f.t < 15) local(c, past(k.ef, k.wf, 14), 0, (c) => LO.parcel(c, 14));
        else if (id !== "t" && id !== "d" && id !== "s") stamp(c, past(k.ef, k.wf, 8), angle(k.ef, k.wf));
        fist(c, k.ef, k.wf, 8.4, sd, sb);
        for (const far of [true, false]) {
          const [h, n, a] = far ? [k.hf, k.kf, k.af] : [k.hn, k.kn, k.an];
          // long shorts, long socks
          limb(c, [[n, 9.6, a, 7.6]], sd, sb);
          limb(c, [[mid(n, a, 0.36), 9.8, a, 8]], "#39435c", "#59678c");
          line(c, "#ffc93d", 2.6, mid(n, a, 0.36).map((v, i) => v + [-9, 1][i]), mid(n, a, 0.36).map((v, i) => v + [9, 1][i]));
          limb(c, [[h, B.limb[0], past(h, n, 2), B.limb[1] + 3.4]], "#5c4826", "#9a7a44");
          foot(c, a, k.toe[far ? 1 : 0], 1.04, "#17131f", "#3d2e2a", "#8a5a3a");
        }
        torso(c, k, B, td, tb, (c, L) => {
          strokeLine(c, td, 3, (c) => (c.moveTo(9, L + 4), c.lineTo(12, L * 0.5), c.lineTo(9, -14)));
          for (const y of [0.3, 0.5, 0.7]) dot(c, 12, L * y, 2, "#fff8e4", 1.2);
          shape(c, tb, (c) => c.rect(15, L * 0.5, 13, 12), 1.8);
          line(c, "#2f5fa6", 3, [19, L * 0.5 + 9], [19, L * 0.5 + 17]);
          shape(c, "#39435c", (c) => (poly(c, [[4, L + 4], [12, L + 4], [11, L * 0.72], [8, L * 0.64], [5, L * 0.72]]), c.closePath()), 1.8);
          c.fillStyle = "#5c2d14";
          c.fillRect(-40, -8, 90, 10);
          line(c, INK, 2.2, [-40, 2], [50, 2]);
          shape(c, "#ffc93d", (c) => c.rect(6, -8, 10, 10), 1.8);
        });
        if (!swung) {
          twice(c, 5.4, "#7a4020", (c) => (c.moveTo(k.neck[0] + 10, k.neck[1] - 4), c.quadraticCurveTo(k.hip[0] + 6, lerp(k.neck[1], k.hip[1], 0.5), k.hip[0] - 16, k.hip[1] + 8)));
          satchel(c, [k.hip[0] - 16, k.hip[1] - 7], 0.1);
        }
        neck(c, k, 7.6, sd, sb);
        head(c, fig, (c, R) => {
          shape(c, "#2a1b1e", (c) => c.ellipse(-0.28 * R, 0.08 * R, 0.72 * R, 0.8 * R, 0, 0, TAU));
          face(c, fig, R, { dark: sd, base: sb, jaw: 1, cheek: "#e0563f", browW: 4.2 });
          shape(c, "#2a1b1e", (c) => {
            c.moveTo(0.5 * R, -0.32 * R);
            c.bezierCurveTo(0.24 * R, -0.28 * R, 0.06 * R, -0.44 * R, 0.02 * R, -0.6 * R);
            c.quadraticCurveTo(0.3 * R, -0.54 * R, 0.5 * R, -0.54 * R);
            c.quadraticCurveTo(0.74 * R, -0.54 * R, 0.96 * R, -0.6 * R);
            c.bezierCurveTo(0.92 * R, -0.4 * R, 0.76 * R, -0.28 * R, 0.5 * R, -0.32 * R);
          }, 0);
          // flat-topped cap with an envelope for a badge
          const cap = (c) => (c.moveTo(-0.9 * R, 0.42 * R), c.quadraticCurveTo(0, 0.78 * R, 0.9 * R, 0.46 * R), c.lineTo(1.02 * R, 0.92 * R), c.quadraticCurveTo(1.18 * R, 1.3 * R, 0.6 * R, 1.36 * R), c.quadraticCurveTo(-0.6 * R, 1.44 * R, -1.16 * R, 1.06 * R), c.quadraticCurveTo(-1.1 * R, 0.8 * R, -0.9 * R, 0.42 * R), c.closePath());
          shape(c, "#5c4826", cap);
          inside(c, cap, (c) => {
            c.translate(0.2 * R, 0.06 * R);
            shape(c, "#b8924e", cap, 0);
            c.translate(-0.2 * R, -0.06 * R);
            strokeLine(c, "#39435c", 7, (c) => (c.moveTo(-1.0 * R, 0.52 * R), c.quadraticCurveTo(0, 0.9 * R, 1.0 * R, 0.6 * R)));
          });
          shape(c, "#17131f", (c) => (c.moveTo(0.1 * R, 0.6 * R), c.quadraticCurveTo(0.9 * R, 0.62 * R, 1.36 * R, 0.24 * R), c.quadraticCurveTo(0.9 * R, 0.36 * R, 0.1 * R, 0.4 * R), c.closePath()), 2);
          local(c, [0.52 * R, 0.98 * R], -0.08, (c) => LO.envelope(c, 0.42, "#ffc93d"));
        });
        const a = angle(k.en, k.wn);
        if (swung) satchel(c, past(k.en, k.wn, id === "s" ? 18 : 30), id === "s" ? -0.7 : a - Math.PI / 2, 1.1);
        arm(c, k, false, B, [td, tb], [sd, sb]);
        fist(c, k.en, k.wn, 8.8, sd, sb);
      },
    },
  });

  // ------------------------------------------------------------ food rider
  const PLUM = ["#5a1f5c", "#94389a"];
  const hotBag = (c, at, ang, s = 1) =>
    local(c, at, ang, (c) => {
      c.scale(s, s);
      box(c, -27, -26, 50, 54, 5, "#b88a00", "#ffd83a");
      c.fillStyle = "#2a2434";
      c.fillRect(-26, 13, 48, 6);
      line(c, INK, 2.4, [-26, 13], [22, 13]);
      // a bowl, and the steam off it
      shape(c, "#2a2434", (c) => (c.moveTo(-14, -4), c.lineTo(14, -4), c.quadraticCurveTo(11, -18, 0, -18), c.quadraticCurveTo(-11, -18, -14, -4), c.closePath()), 0);
      strokeLine(c, "#2a2434", 2.6, (c) => {
        for (const x of [-6, 0, 6]) (c.moveTo(x, 0), c.quadraticCurveTo(x + 3, 3, x, 5), c.quadraticCurveTo(x - 3, 7, x, 10));
      });
    });
  const wheel = (c, x, y, spin) => {
    dot(c, x, y, 16, "#231d2c", 3);
    dot(c, x, y, 9, "#cfd6de", 1.6);
    strokeLine(c, "#5f6d7a", 2.4, (c) => {
      for (let i = 0; i < 3; i++) (c.moveTo(x + Math.cos(spin + i * 1.05) * 8, y + Math.sin(spin + i * 1.05) * 8), c.lineTo(x - Math.cos(spin + i * 1.05) * 8, y - Math.sin(spin + i * 1.05) * 8));
    });
    dot(c, x, y, 3, "#ffc93d", 1.4);
  };
  const scooter = (c, spin, tilt) =>
    local(c, [-40, 14], tilt, (c) => {
      c.translate(40, -14);
      wheel(c, -44, 16, spin);
      wheel(c, 52, 16, spin);
      // fork and bars
      line(c, INK, 10, [52, 16], [34, 66]);
      line(c, "#cfd6de", 5, [52, 16], [34, 66]);
      // body in one sweep: seat, floor and front shield
      const body = (c) => {
        c.moveTo(-66, 44);
        c.quadraticCurveTo(-60, 58, -34, 57);
        c.lineTo(-10, 54);
        c.quadraticCurveTo(-6, 26, 6, 22);
        c.lineTo(20, 22);
        c.quadraticCurveTo(26, 48, 24, 70);
        c.lineTo(36, 74);
        c.bezierCurveTo(46, 54, 48, 30, 34, 10);
        c.lineTo(-24, 10);
        c.quadraticCurveTo(-26, 32, -46, 34);
        c.quadraticCurveTo(-62, 32, -66, 44);
        c.closePath();
      };
      shape(c, PLUM[0], body);
      inside(c, body, (c) => {
        c.translate(5, 3);
        shape(c, PLUM[1], body, 0);
        c.translate(-5, -3);
        c.fillStyle = "#ffd83a";
        c.fillRect(-70, 38, 60, 5);
      });
      shape(c, "#2a2434", (c) => c.roundRect(-58, 53, 50, 9, 4), 2.6);
      twice(c, 4.6, "#3b3852", (c) => (c.moveTo(30, 72), c.quadraticCurveTo(28, 82, 18, 82)));
      dot(c, 39, 66, 7, "#fff3b0", 2.6);
      dot(c, -66, 40, 4.4, "#ff5a4a", 2);
    });
  const riding = (f) => {
    const id = moving(f);
    return (id === "t" && f.t > 6 && f.t < 47) || (id === "s" && f.t > 1 && f.t < 86);
  };

  Object.assign(LO.fighters.hantar, {
    art: {
      strike: strikeWith({ q: ["f", 2, 8], q2: ["n", 2, 8], h: ["n", 11, 20], lq: ["ff", 4, 9], aq: ["nf", 3, 9], ah: ["n", 8, 16] }, 22),
      cloth: [{ name: "scarf", n: 6, len: 8.5, from: (k) => [k.neck[0] - 12, k.neck[1] - 3], wind: 0.6, g: 0.38 }],
      draw(c, fig) {
        const { k, f } = fig;
        const B = fig.def.body;
        const [sd, sb] = ["#9a6042", "#d59a72"];
        const [td, tb] = ["#2a2434", "#4a4260"];
        const YEL = ["#b88a00", "#ffd83a"];
        const id = moving(f);
        const swung = (id === "h" && f.t > 4 && f.t < 30) || id === "ah";
        const up = Math.atan2(k.up[1], k.up[0]) - Math.PI / 2;
        const on = riding(f);
        ribbon(c, chain(fig, "scarf"), 5, 7, "#a3195c", "#ff5f9e");
        if (f.state === "down") hotBag(c, [-74, 27], 0.05);
        else if (!swung) hotBag(c, [k.neck[0] - k.side[0] * 41 - k.up[0] * 23, k.neck[1] - k.side[1] * 41 - k.up[1] * 23], up);
        arm(c, k, true, B, YEL, YEL);
        cuff(c, k.ef, k.wf, 0.72, 1, 8.8, 8.4, td, tb);
        fist(c, k.ef, k.wf, 8.2, td, tb);
        const tilt = id === "s" && f.t > 48 && f.t < 68 ? Math.sin(((f.t - 48) / 20) * Math.PI) * 0.5 : 0;
        if (on) local(c, [0, 0], 0, (c) => scooter(c, -f.x * 0.06 * f.face, tilt));
        for (const far of [true, false]) {
          leg(c, k, far, B, ["#2c3a63", "#4a62a0"], ["#2c3a63", "#4a62a0"], 9.4);
          const [n, a] = far ? [k.kf, k.af] : [k.kn, k.an];
          dot(c, n[0] + 3, n[1], 8.4, tb, 2.4);
          foot(c, a, k.toe[far ? 1 : 0], 1.04, "#a3195c", "#ff5f9e", "#fffdf4");
        }
        torso(c, k, B, ...YEL, (c, L) => {
          c.fillStyle = td;
          c.fillRect(-40, L * 0.34, 80, 15);
          c.fillStyle = "#fffdf4";
          for (let i = -5; i < 6; i++) c.fillRect(i * 9 + (i % 2 ? 0 : 0), L * 0.34 + (i % 2 ? 0 : 7.5), 9, 7.5);
          line(c, INK, 2, [-40, L * 0.34], [40, L * 0.34]);
          line(c, INK, 2, [-40, L * 0.34 + 15], [40, L * 0.34 + 15]);
          line(c, td, 3, [10, L + 4], [12, -14]);
          twice(c, 4, td, (c) => (c.moveTo(-12, L + 6), c.quadraticCurveTo(16, L * 0.8, 6, L * 0.5), c.lineTo(-20, L * 0.3)), 2);
        });
        neck(c, k, 7, sd, sb);
        limb(c, [[[k.neck[0] - 10, k.neck[1] - 1], 6, [k.neck[0] + 9, k.neck[1] - 3], 6]], "#a3195c", "#ff5f9e");
        head(c, fig, (c, R) => {
          face(c, fig, R, { dark: sd, base: sb, jaw: 0.94, cheek: "#ff7a6a", browW: 3.4 });
          shape(c, "#2a1b22", (c) => (c.moveTo(0.82 * R, 0.5 * R), c.quadraticCurveTo(0.5 * R, 0.3 * R, 0.24 * R, 0.52 * R), c.quadraticCurveTo(0, 0.24 * R, -0.3 * R, 0.4 * R), c.lineTo(-0.2 * R, 0.9 * R), c.lineTo(0.8 * R, 0.9 * R), c.closePath()), 1.6);
          line(c, INK, 4, [-0.4 * R, 0.1 * R], [-0.26 * R, -0.7 * R], [0.12 * R, -1.02 * R]);
          line(c, "#4a4260", 2, [-0.4 * R, 0.1 * R], [-0.26 * R, -0.7 * R], [0.12 * R, -1.02 * R]);
          const shell = (c) => {
            c.moveTo(0.94 * R, 0.52 * R);
            c.bezierCurveTo(1.06 * R, 1.5 * R, -0.7 * R, 1.72 * R, -1.08 * R, 0.6 * R);
            c.bezierCurveTo(-1.24 * R, 0.06 * R, -1.0 * R, -0.46 * R, -0.66 * R, -0.52 * R);
            c.quadraticCurveTo(-0.34 * R, -0.36 * R, -0.36 * R, 0.1 * R);
            c.quadraticCurveTo(-0.34 * R, 0.62 * R, 0.94 * R, 0.52 * R);
            c.closePath();
          };
          shape(c, PLUM[0], shell);
          inside(c, shell, (c) => {
            c.translate(0.2 * R, 0.1 * R);
            shape(c, PLUM[1], shell, 0);
            c.translate(-0.2 * R, -0.1 * R);
            strokeLine(c, "#ffd83a", 6, (c) => (c.moveTo(-1.2 * R, 0.5 * R), c.quadraticCurveTo(-0.4 * R, 1.34 * R, 1.1 * R, 1.0 * R)));
          });
          // visor, pushed up
          const visor = (c) => (c.moveTo(0.34 * R, 0.76 * R), c.quadraticCurveTo(0.96 * R, 0.86 * R, 1.24 * R, 0.62 * R), c.quadraticCurveTo(1.42 * R, 1.04 * R, 1.0 * R, 1.4 * R), c.quadraticCurveTo(0.6 * R, 1.2 * R, 0.34 * R, 0.76 * R), c.closePath());
          shape(c, "#5fb8d9", visor, 2.6);
          shape(c, "#c4f0ff", (c) => (poly(c, [[0.7 * R, 0.92 * R], [1.0 * R, 0.86 * R], [1.04 * R, 1.16 * R]]), c.closePath()), 0);
          dot(c, -0.4 * R, 0.34 * R, 3.4, "#ffd83a", 1.8);
        });
        if (swung) hotBag(c, past(k.en, k.wn, 30), angle(k.en, k.wn) - Math.PI / 2, 0.92);
        arm(c, k, false, B, YEL, YEL);
        cuff(c, k.en, k.wn, 0.72, 1, 9.2, 8.8, td, tb);
        // the phone, always the phone
        if (id === "d" || f.state === "win")
          local(c, past(k.en, k.wn, 9), 1.1, (c) => {
            shape(c, "#17131f", (c) => c.roundRect(-6, -9, 22, 15, 3), 2.4);
            shape(c, "#aef5dc", (c) => c.rect(-3, -6.4, 16, 10), 0);
          });
        fist(c, k.en, k.wn, 8.6, td, tb);
      },
    },
  });

  // ------------------------------------------------------- thrown and sent
  const WATER = ["#2a78b8", "#6cc6f0", "#e6f8ff"];
  const crab = (c, t, mad) => {
    for (const q of [1, -1])
      for (let i = 0; i < 3; i++) twice(c, 3, "#d8542e", (c) => (c.moveTo(q * 10, 2), c.lineTo(q * (18 + i * 3), 9 - i * 2 + Math.sin(t * 0.7 + i * 2 + q) * 2.4), c.lineTo(q * (22 + i * 4), -8 + Math.max(0, Math.sin(t * 0.7 + i * 2 + q)) * 4)), 3);
    for (const q of [1, -1]) {
      twice(c, 4.4, "#d8542e", (c) => (c.moveTo(q * 11, 6), c.lineTo(q * 20, 17)), 3);
      const snap = 0.24 + Math.abs(Math.sin(t * (mad ? 0.6 : 0.2))) * 0.4;
      local(c, [q * 21, 20], q > 0 ? 0.9 : Math.PI - 0.9, (c) => shape(c, "#f0704a", (c) => (c.moveTo(0, 0), c.arc(0, 0, 10, snap, TAU - snap), c.closePath()), 2.4));
    }
    shape(c, "#a83a1c", (c) => c.ellipse(0, 2, 17, 11, 0, 0, TAU));
    shape(c, "#f0704a", (c) => c.ellipse(2, 4, 13.6, 8, 0, 0, TAU), 0);
    for (const x of [-5, 6]) {
      line(c, INK, 3, [x, 10], [x, 16]);
      dot(c, x, 17, 3.8, "#fff8ec", 1.8);
      dot(c, x + 1, 17, 1.8, INK);
    }
  };
  const fishArt = (c, r, ang, big) =>
    local(c, [0, 0], ang, (c) => {
      const body = (c) => (c.moveTo(r * 1.5, 0), c.bezierCurveTo(r * 1.1, r * 0.9, -r * 0.4, r * 0.86, -r * 1.2, r * 0.16), c.lineTo(-r * 1.8, r * 0.62), c.quadraticCurveTo(-r * 1.56, 0, -r * 1.8, -r * 0.62), c.lineTo(-r * 1.2, -r * 0.16), c.bezierCurveTo(-r * 0.4, -r * 0.86, r * 1.1, -r * 0.9, r * 1.5, 0), c.closePath());
      shape(c, "#8a5a10", (c) => (c.moveTo(-r * 0.5, r * 0.6), c.quadraticCurveTo(0, r * 1.3, r * 0.6, r * 0.7), c.closePath()), 2.6);
      shape(c, big ? "#1f5f8a" : "#3f7f9c", body);
      inside(c, body, (c) => {
        c.fillStyle = big ? "#4fb0d8" : "#7fc4d8";
        c.fillRect(-r * 2, -r * 0.1, r * 4, r * 0.5);
        c.fillStyle = "#e6f4ec";
        c.fillRect(-r * 2, -r, r * 4, r * 0.7);
        for (let i = 0; i < 4; i++) line(c, big ? "#ffc93d" : "#f0a53a", r * 0.13, [r * (0.5 - i * 0.42), r * 0.9], [r * (0.36 - i * 0.42), -r * 0.24]);
        strokeLine(c, INK, 2, (c) => c.arc(r * 0.62, 0, r * 0.5, 1.9, 4.3));
      });
      dot(c, r * 0.98, r * 0.2, r * 0.17, "#fff8ec", 2);
      dot(c, r * 1.02, r * 0.2, r * 0.08, INK);
      line(c, INK, 2.6, [r * 1.46, -r * 0.06], [r * 1.14, -r * 0.2]);
    });
  const flip = (c, x, y, fn, face = 1) => {
    c.save();
    c.translate(x, y);
    c.scale(face, -1);
    fn(c);
    c.restore();
  };
  Object.assign(LO.shotArt, {
    roll(c, s, y, view) {
      const o = view.g.f[s.side];
      const k = view.figs[s.side].k;
      const hx = o.x + k.wf[0] * o.face * o.def.body.scale;
      const hy = -o.y - k.wf[1] * o.def.body.scale;
      if (o.id === "t" && Math.sign(s.x - o.x) === s.face)
        twice(c, 7, "#fffdf4", (c) => (c.moveTo(hx, hy), c.bezierCurveTo(lerp(hx, s.x, 0.35), hy + 16, lerp(hx, s.x, 0.7), y - 14, s.x, y - 7)), 4);
      flip(c, s.x, y, (c) => LO.bandage(c, 13, s.spin), s.face);
    },
    trolley(c, s, y) {
      strokeLine(c, "rgba(230,248,255,.6)", 4, (c) => {
        for (const [q, h] of [[70, -30], [84, -56], [72, -78]]) (c.moveTo(s.x - s.face * q, h), c.lineTo(s.x - s.face * (q + 46), h));
      });
      flip(c, s.x, 0, (c) => {
        for (const x of [-46, 46]) {
          twice(c, 4, "#cfd6de", (c) => (c.moveTo(x, 52), c.lineTo(-x * 0.8, 16)));
          dot(c, x, 9, 8.4, "#231d2c", 3);
          dot(c, x, 9, 3.4, "#cfd6de");
        }
        box(c, -66, 46, 132, 13, 5, "#7d8d99", "#cfd6de");
        box(c, -64, 58, 126, 15, 7, "#b9d8d0", "#ffffff");
        box(c, -62, 72, 38, 14, 7, "#cfe4ff", "#ffffff");
        shape(c, "#2f9e83", (c) => (c.moveTo(-16, 58), c.lineTo(62, 58), c.lineTo(62, 73), c.quadraticCurveTo(20, 82, -16, 74), c.closePath()));
        twice(c, 4, "#cfd6de", (c) => (c.moveTo(-64, 58), c.lineTo(-74, 92), c.lineTo(-82, 92)));
        // a call bell, ringing
        dot(c, 40, 86, 8, "#ffc93d", 2.6);
        dot(c, 40, 95, 2.6, "#e2557a", 1.6);
      }, s.face);
    },
    net(c, s, y) {
      const o = s.flat ? 1 : 0.3 + 0.7 * (s.open || 0);
      const w = 52 * o;
      const h = s.flat ? 11 : 30 * o;
      const p = (c) => (c.moveTo(-w, 0), c.quadraticCurveTo(-w * 0.8, h, 0, h), c.quadraticCurveTo(w * 0.8, h, w, 0), c.quadraticCurveTo(w * 0.5, s.flat ? -3 : 8, 0, s.flat ? -2 : 3), c.quadraticCurveTo(-w * 0.5, s.flat ? -3 : 8, -w, 0), c.closePath());
      c.globalAlpha = s.flat ? clamp((s.life - s.t) / 10, 0, 1) : 1;
      flip(c, s.x, y, (c) => {
        c.beginPath();
        p(c);
        c.strokeStyle = INK;
        c.lineWidth = 6;
        c.stroke();
        c.fillStyle = "rgba(93,107,74,.45)";
        c.fill();
        mesh(c, p, 11, "#f4ecc8");
        strokeLine(c, "#f4ecc8", 2.6, p);
        for (let i = -3; i <= 3; i++) dot(c, (i / 3) * w, s.flat ? 0 : 4 - Math.abs(i), 3.8, "#cfd6de", 2);
      });
      c.globalAlpha = 1;
    },
    crab(c, s, y, view) {
      c.globalAlpha = clamp((s.life - s.t) / 20, 0, 1);
      flip(c, s.x, y + 2, (c) => crab(c, view.t, Math.abs(view.g.f[1 - s.side].x - s.x) < 110));
      c.globalAlpha = 1;
    },
    fish(c, s, y) {
      const w = s.big ? 74 : 46;
      const k = clamp(s.t / 14, 0, 1) * clamp((s.life - s.t) / 12, 0, 1);
      shape(c, WATER[0], (c) => c.ellipse(s.x, 4, w * k, 11 * k, 0, 0, TAU));
      shape(c, WATER[1], (c) => c.ellipse(s.x, 3, w * 0.8 * k, 7.6 * k, 0, 0, TAU), 0);
      strokeLine(c, WATER[2], 2.6, (c) => c.ellipse(s.x, 3, w * (0.3 + ((s.t * 0.03) % 0.5)) * k, 5 * k, 0, 0, TAU));
      if (s.up < 0 || s.up >= 1 || s.up === undefined) return;
      c.save();
      c.beginPath();
      c.rect(s.x - 300, -900, 600, 903);
      c.clip();
      const lean = lerp(1.35, -1.35, s.up);
      flip(c, s.x + s.face * lerp(-20, 26, s.up), y, (c) => fishArt(c, s.big ? 50 : 27, lean, s.big), s.face);
      c.restore();
    },
    letter(c, s, y) {
      strokeLine(c, "rgba(255,248,228,.75)", 3, (c) => (c.moveTo(s.x - s.face * 22, y - 4), c.lineTo(s.x - s.face * 62, y - 4), c.moveTo(s.x - s.face * 20, y + 5), c.lineTo(s.x - s.face * 48, y + 5)));
      flip(c, s.x, y, (c) => (c.rotate(Math.sin(s.spin) * 0.16), LO.envelope(c, 1)), s.face);
    },
    mail(c, s, y) {
      flip(c, s.x, y, (c) => (c.rotate(s.spin * s.face), c.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(s.spin * 1.3))), LO.envelope(c, 0.9, ["#d8362f", "#2f7fb0", "#7fae2c"][s.n % 3])));
    },
    parcel(c, s, y, view) {
      c.fillStyle = "rgba(20,6,26,.35)";
      c.beginPath();
      c.ellipse(s.x, 3, 26, 6, 0, 0, TAU);
      c.fill();
      const late = s.life - s.t < 60;
      const live = s.t > 26;
      const hop = live && s.t % 70 < 14 ? Math.abs(Math.sin((s.t % 70) * 0.45)) * 3 : 0;
      flip(c, s.x + (late ? Math.sin(s.t * 1.4) * 2 : 0), y + 1 - hop, (c) => (c.rotate(hop * 0.03), LO.parcel(c, 18)));
      if (live) dot(c, s.x + 13, y - 22, 4, view.t % 40 < 20 ? "#ff5a3c" : "#7a1c28", 2);
    },
    crate(c, s, y) {
      c.fillStyle = "rgba(20,6,26,.35)";
      c.beginPath();
      c.ellipse(s.x, 3, 46 * clamp(1 - s.y / 600, 0.3, 1), 9, 0, 0, TAU);
      c.fill();
      flip(c, s.x, y, (c) => (c.rotate(Math.sin(s.t * 0.1) * 0.1), LO.parcel(c, 34)));
    },
  });
  Object.assign(LO.shotDust, {
    trolley: (v, s) => v.t % 3 || v.burst(s.x - s.face * 50, 4, 1, "#e9d8c0", { v: 2, r: 5, g: 0, life: 14, kind: "puff" }),
    crate: () => {},
  });

  // ------------------------------------------------- effects tied to a move
  const stars = (c, x, y, n, lit, t) => {
    for (let i = 0; i < n; i++) {
      const on = i < lit;
      const R = 13 + (on ? Math.sin(t * 0.2 + i) * 1.4 : 0);
      c.beginPath();
      for (let q = 0; q < 10; q++) {
        const a = -Math.PI / 2 + (q * TAU) / 10;
        const d = q % 2 ? R * 0.46 : R;
        c[q ? "lineTo" : "moveTo"](x + (i - (n - 1) / 2) * 31 + Math.cos(a) * d, y + Math.abs(i - 2) * 4 + Math.sin(a) * d);
      }
      c.closePath();
      c.strokeStyle = INK;
      c.lineWidth = 6;
      c.stroke();
      c.fillStyle = on ? "#ffd83a" : "rgba(40,26,54,.8)";
      c.fill();
    }
  };
  Object.assign(LO.fxArt, {
    hose(c, { f, fig, behind, at, view }) {
      if (behind || f.t < 13 || f.t > 46) return;
      const from = at(past(fig.k.en, fig.k.wn, 34));
      const foe = view.g.other(f);
      const gap = (foe.x - f.x) * f.face;
      let reach = 262 * clamp((f.t - 12) / 4, 0, 1);
      if (f.connected && gap > 60 && gap < 320) reach = Math.min(reach + 30, gap - foe.def.width * 0.4);
      const tail = clamp((f.t - 39) / 7, 0, 1);
      const x0 = from[0] + f.face * reach * tail;
      const x1 = f.x + f.face * reach;
      if ((x1 - x0) * f.face < 8) return;
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const q = i / 10;
        pts.push([lerp(x0, x1, q), lerp(from[1], -96, q) + Math.sin(q * 11 - view.t * 1.1) * 3 * q]);
      }
      ribbon(c, pts, 6, 14, WATER[0], WATER[1], 3);
      strokeLine(c, WATER[2], 4, (c) => pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1] - 3) : c.moveTo(p[0], p[1] - 3))));
      if (tail < 1) for (let i = 0; i < 7; i++) {
        const a = i * 0.9 + view.t * 0.7;
        dot(c, x1 + Math.cos(a) * (12 + (i % 3) * 7), -96 + Math.sin(a) * (16 + (i % 3) * 8), 4 + (i % 3) * 2.4, i % 2 ? WATER[1] : WATER[2], 2);
      }
    },
    ladder(c, { f, behind }) {
      if (behind || f.t < 9 || f.t > 38) return;
      const s = f.def.body.scale;
      const h = 316 * s * LO.easeOut(clamp((f.t - 8) / 6, 0, 1)) * clamp((39 - f.t) / 11, 0, 1);
      const x = f.x + f.face * 50 * s;
      const top = -h - 8;
      for (const q of [-15, 15]) twice(c, 6, "#cfd6de", (c) => (c.moveTo(x + q, -40), c.lineTo(x + q, Math.min(-42, top))), 5);
      for (let y = 60; y < h; y += 26) twice(c, 4, "#e9a53a", (c) => (c.moveTo(x - 14, -y), c.lineTo(x + 14, -y)), 4);
      if (h > 60) for (const q of [-15, 15]) dot(c, x + q, top, 5, "#c2412d", 2.4);
    },
    flood(c, { f, behind, view }) {
      const g = view.g;
      let h = 0;
      for (const [t, top] of [[14, 30], [26, 34], [38, 38], [58, 62]]) {
        const q = (f.t - t) / (t > 50 ? 24 : 15);
        if (q > 0 && q < 1) h = Math.max(h, Math.sin(Math.min(1, q * 1.5) * Math.PI * (q < 0.67 ? 1 : 1)) * top);
        if (q > 0 && q < 1) h = Math.max(h, (1 - q) * top * 0.5);
      }
      if (h < 1) return;
      const wave = (off, k, col, edge) => {
        c.beginPath();
        c.moveTo(-900, 400);
        for (let x = -900; x <= 900; x += 30) c.lineTo(x, off - h * k - Math.sin(x * 0.045 + view.t * 0.2 * (behind ? 1 : -1)) * h * 0.2 - Math.sin(x * 0.017 - view.t * 0.13) * h * 0.16);
        c.lineTo(900, 400);
        c.closePath();
        if (edge) {
          c.strokeStyle = INK;
          c.lineWidth = 5;
          c.stroke();
        }
        c.fillStyle = col;
        c.fill();
      };
      if (behind) wave(-6, 1, WATER[0], true);
      else {
        c.globalAlpha = 0.82;
        wave(8, 0.62, WATER[1], true);
        c.globalAlpha = 1;
        wave(16, 0.4, "#a9e2fa");
        for (let i = 0; i < 12; i++) dot(c, ((i * 157 + view.t * 5) % 1500) - 750, 8 - h * 0.6 - ((i * 13) % 9), 3 + (i % 3) * 1.6, WATER[2], 1.6);
      }
    },
    mend(c, { f, behind, view }) {
      if (behind || f.t < 6 || f.t > 56) return;
      for (let i = 0; i < 6; i++) {
        const q = (f.t * 0.026 + i / 6) % 1;
        const x = f.x + Math.sin(i * 2.4 + q * 2) * 42;
        const y = -30 - q * 150;
        const s = 6 * Math.sin(q * Math.PI);
        for (const [w, col] of [[5, INK], [2.6, i % 2 ? "#ffffff" : "#86f0cc"]]) strokeLine(c, col, w, (c) => (c.moveTo(x - s, y), c.lineTo(x + s, y), c.moveTo(x, y - s), c.lineTo(x, y + s)));
      }
    },
    alert(c, { f, fig, behind }) {
      if (behind || f.t < 6 || f.t > 26) return;
      const p = [f.x + fig.k.head[0] * f.face, -(fig.k.head[1] + 48)];
      const k = LO.back(clamp((f.t - 5) / 8, 0, 1));
      c.save();
      c.translate(p[0], p[1]);
      c.scale(k, k);
      LO.plain(c, "3 min", 0, 0, 26, "#fff27a", { line: 4, w: 800 });
      c.restore();
    },
    ride(c, { f, behind, view }) {
      if (Math.abs(f.vx) > 4 && behind)
        strokeLine(c, "rgba(255,242,122,.8)", 4, (c) => {
          for (const [q, y] of [[56, -26], [70, -58], [60, -92], [76, -124]]) (c.moveTo(f.x - f.face * q, y), c.lineTo(f.x - f.face * (q + 40 + ((view.t * 9 + y) % 24)), y));
        });
      if (!behind && f.id === "s") {
        let lit = 0;
        for (let i = 0; i < 5; i++) lit += (f.done >> i) & 1;
        c.globalAlpha = clamp((94 - f.t) / 10, 0, 1);
        stars(c, f.x, -232, 5, lit, view.t);
        c.globalAlpha = 1;
      }
    },
  });

  // ------------------------------------------------- what the view hears
  const splash = (v, x, y, n = 10, v0 = 7) => v.burst(x, y, n, [WATER[2], WATER[1], WATER[0]], { a: Math.PI / 2, spread: 2.6, v: v0, r: 4.6 });
  Object.assign(LO.hear, {
    surge(v, e) {
      LO.audio.play("splash", 1, e.big ? 0.7 : 1);
      v.shake = Math.max(v.shake, e.big ? 12 : 5);
      for (let i = -3; i <= 3; i++) splash(v, e.x + i * 95, 12, e.big ? 6 : 3, e.big ? 12 : 8);
    },
    washed(v, e) {
      LO.audio.play("splat", 0.8, 1.2);
      splash(v, e.x, e.y, 12);
    },
    mended(v, e) {
      LO.audio.play("mend", 1, 1.2);
      v.burst(e.x, 90, 14, ["#86f0cc", "#ffffff"], { v: 5, r: 4, g: -0.04, life: 34 });
    },
    rattle: () => LO.audio.play("rattle", 0.8),
    netted(v, e) {
      LO.audio.play("net", 1, 0.8);
      v.burst(e.x, 6, 8, "#e9d8c0", { v: 4, r: 6, g: 0, life: 18, kind: "puff" });
    },
    nipped: () => LO.audio.play("tap", 1, 1.5),
    breach(v, e) {
      LO.audio.play("splash", e.end ? 0.6 : 1, e.big ? 0.75 : 1.15);
      splash(v, e.x, 8, e.big ? 22 : 12, e.big ? 12 : 8);
      if (e.big) v.shake = Math.max(v.shake, 10);
    },
    sprung(v, e) {
      LO.audio.play("split", 0.9, e.big ? 0.8 : 1.2);
      v.burst(e.x, e.y || 22, e.big ? 26 : 16, ["#fff8e4", "#d8362f", "#ffc93d", "#2f7fb0"], { a: Math.PI / 2, spread: 2.8, v: e.big ? 12 : 9, r: 5 });
      if (e.big) v.shake = Math.max(v.shake, 9);
    },
    rush(v, e) {
      LO.audio.play("motor", 0.9, 1.3);
      v.burst(e.x, 40, 16, ["#ffd83a", "#fff27a"], { v: 7, r: 4 });
    },
  });
}
