// What the six later stallholders look like, and what flies off their stalls.
{
  const { TAU, lerp, clamp } = LO;
  const { INK, limb, shape, dot, poly, local, inside, strokeLine, ribbon } = LO.draw;
  const { angle, past, torso, foot, fist, face, head, neck, leg, arm, chain, strikeWith } = LO.parts;
  const mid = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const line = (c, color, w, ...pts) => strokeLine(c, color, w, (c) => poly(c, pts));
  // A cuff or a band round a forearm or a shin.
  const cuff = (c, a, b, from, to, r0, r1, dark, base) => limb(c, [[mid(a, b, from), r0, mid(a, b, to), r1]], dark, base);
  // The skirt of an apron or a coat, hung from the hip and pushed by the legs.
  const hem = (c, k, [back, front], drop, dark, base, trim) => {
    const kx = (p) => p[0] - k.hip[0];
    const pts = [[k.hip[0] - back, k.hip[1] + 7], [k.hip[0] + front, k.hip[1] + 5], [k.hip[0] + front + 3 + Math.max(0, kx(k.kf) * 0.45), k.hip[1] - drop], [k.hip[0] - back - 3 + Math.min(0, kx(k.kn) * 0.5), k.hip[1] - drop + 3]];
    const path = (c) => {
      c.moveTo(...pts[0]);
      c.lineTo(...pts[1]);
      c.lineTo(...pts[2]);
      c.quadraticCurveTo((pts[2][0] + pts[3][0]) / 2, pts[2][1] - 7, ...pts[3]);
      c.closePath();
    };
    shape(c, dark, path);
    inside(c, path, (c) => {
      c.translate(7, 2);
      shape(c, base, path, 0);
      c.translate(-7, -2);
      if (trim) strokeLine(c, trim, 6, (c) => (c.moveTo(pts[3][0], pts[3][1] + 2), c.quadraticCurveTo((pts[2][0] + pts[3][0]) / 2, pts[2][1] - 5, pts[2][0], pts[2][1] + 2)));
    });
  };
  const upright = (f) => !(f.state === "down" || f.state === "air");

  // ------------------------------------------------------------- umbrella
  const RED = ["#a11d2a", "#e0403a", "#ffd98a"];
  const brolly = (c, at, ang) =>
    local(c, at, ang, (c) => {
      strokeLine(c, INK, 8, (c) => (c.moveTo(8, 0), c.lineTo(-16, 0), c.quadraticCurveTo(-28, 0, -26, -10)));
      strokeLine(c, "#d9a24a", 3.4, (c) => (c.moveTo(8, 0), c.lineTo(-16, 0), c.quadraticCurveTo(-28, 0, -26, -10)));
      const wrap = (c) => (poly(c, [[10, -4]]), c.quadraticCurveTo(22, -10, 34, -7), c.lineTo(80, -2.6), c.lineTo(80, 2.6), c.lineTo(34, 7), c.quadraticCurveTo(22, 10, 10, 4), c.closePath());
      shape(c, RED[0], wrap, 2.8);
      inside(c, wrap, (c) => {
        c.fillStyle = RED[1];
        c.fillRect(6, 0, 80, 14);
        line(c, RED[2], 1.8, [14, 3], [80, 0.6]);
      });
      line(c, "#3b2a52", 3, [38, -7], [38, 7]);
      line(c, INK, 5.4, [80, 0], [92, 0]);
      line(c, "#ffe9b8", 2.2, [80, 0], [92, 0]);
    });
  LO.canopy = (c, turn = 0, size = 1) => {
    c.save();
    c.scale(size, size);
    line(c, INK, 7, [-18, 0], [70, 0]);
    line(c, "#d9a24a", 3, [-18, 0], [70, 0]);
    // inside of the far edge, then the painted dome
    shape(c, "#6e1222", (c) => c.ellipse(44, 0, 11, 72, 0, 0, TAU));
    for (const y of [-44, -16, 16, 44]) line(c, "#c98a3a", 1.8, [22, 0], [44, y * 1.4]);
    const dome = (c) => {
      c.moveTo(44, 72);
      c.bezierCurveTo(66, 58, 84, 26, 88, 0);
      c.bezierCurveTo(84, -26, 66, -58, 44, -72);
      for (let i = 1; i <= 4; i++) {
        const y0 = lerp(-72, 72, (i - 1) / 4);
        const y1 = lerp(-72, 72, i / 4);
        const bow = (y) => 44 + Math.sqrt(Math.max(0, 1 - (y / 72) ** 2)) * 12;
        c.quadraticCurveTo(bow((y0 + y1) / 2) - 9, (y0 + y1) / 2, bow(y1), y1);
      }
      c.closePath();
    };
    shape(c, RED[0], dome);
    inside(c, dome, (c) => {
      c.fillStyle = RED[1];
      c.fillRect(40, -6, 60, 90);
      const rib = (q) => {
        const y = Math.sin(q) * 72;
        if (Math.cos(q) < -0.1) return;
        strokeLine(c, "#8a1526", 2.2, (c) => (c.moveTo(88, 0), c.quadraticCurveTo(76, y * 0.7, 52, y)));
        dot(c, 66, y * 0.72, 5, RED[2]);
        dot(c, 66, y * 0.72, 2.2, "#c3261f");
      };
      for (let i = 0; i < 9; i++) rib((i / 9) * TAU + turn);
      strokeLine(c, RED[2], 3, (c) => (c.moveTo(58, 74), c.quadraticCurveTo(74, 0, 58, -74)));
    });
    dot(c, 89, 0, 4.5, "#ffe9b8", 2.4);
    c.restore();
  };
  const isOpen = (f) => (f.state === "attack" && ((f.id === "t" && f.t > 6 && f.t < 38) || (f.id === "d" && f.t > 5) || (f.id === "s" && f.t > 3 && f.t < 76))) || f.drift || f.state === "win";

  Object.assign(LO.fighters.payung, {
    art: {
      strike: strikeWith({ q: ["n", 4, 10], q2: ["n", 4, 10], h: ["n", 14, 24], lq: ["n", 5, 11], lh: ["n", 11, 20], aq: ["n", 3, 10], ah: ["n", 8, 17] }, 84),
      cloth: [
        { name: "shawl", n: 7, len: 9, from: (k) => [k.neck[0] - 12, k.neck[1] - 5], wind: 0.3, g: 0.5 },
        { name: "sash", n: 5, len: 9, from: (k) => [k.hip[0] - 14, k.hip[1] + 6], wind: 0.2 },
      ],
      draw(c, fig) {
        const { k, f } = fig;
        const B = fig.def.body;
        const [sd, sb] = ["#a56a4c", "#dba37c"];
        const [td, tb] = ["#4a2585", "#7443bd"];
        const legs = ["#2a1c4a", "#43306f"];
        ribbon(c, chain(fig, "shawl"), 6, 9, "#b87a10", "#f3c24a");
        arm(c, k, true, B, [td, tb], [td, tb]);
        cuff(c, k.ef, k.wf, 0.7, 1, 9, 9.6, "#b87a10", "#f3c24a");
        fist(c, k.ef, k.wf, 7.2, sd, sb);
        for (const far of [true, false]) {
          leg(c, k, far, B, legs, legs, 11);
          foot(c, far ? k.af : k.an, k.toe[far ? 1 : 0], 0.92, "#7a1c28", "#c3323a", "#f4e2c0");
        }
        ribbon(c, chain(fig, "sash"), 5, 7, "#b87a10", "#f3c24a");
        if (upright(f)) hem(c, k, [17, 19], 42, td, tb, "#f3c24a");
        torso(c, k, B, td, tb, (c, L) => {
          strokeLine(c, "#f3c24a", 4, (c) => (c.moveTo(4, L + 6), c.quadraticCurveTo(16, L * 0.7, 10, -14)));
          for (const y of [0.3, 0.5, 0.7]) dot(c, 13.5 - y * 2, L * y, 2.6, "#ffe9b8", 1.2);
          for (const [x, y] of [[-10, 38], [-14, 20], [-5, 10], [-3, 46]]) dot(c, x, y, 2.6, "#b48af0");
          c.fillStyle = "#b87a10";
          c.fillRect(-30, 0, 60, 9);
          c.fillStyle = "#f3c24a";
          c.fillRect(-8, 0, 60, 9);
          line(c, INK, 2.2, [-30, 9], [30, 9]);
          line(c, INK, 2.2, [-30, 0], [30, 0]);
        });
        neck(c, k, 6.6, sd, sb);
        head(c, fig, (c, R) => {
          const hair = ["#8d8798", "#d9d4e2"];
          line(c, INK, 6, [-1.5 * R, 1.3 * R], [-0.3 * R, 0.5 * R]);
          line(c, "#f3c24a", 2.6, [-1.5 * R, 1.3 * R], [-0.3 * R, 0.5 * R]);
          dot(c, -1.5 * R, 1.3 * R, 3.6, "#e0403a", 2);
          dot(c, -0.86 * R, 0.86 * R, 0.52 * R, hair[0], 3);
          dot(c, -0.78 * R, 0.94 * R, 0.38 * R, hair[1]);
          shape(c, hair[0], (c) => c.ellipse(-0.12 * R, 0.3 * R, 0.92 * R, 0.84 * R, 0, 0, TAU));
          face(c, fig, R, { dark: sd, base: sb, jaw: 0.88, browW: 3, brow: "#8d8798", eye: "#2a1a30", line: "#6d3d2a" });
          shape(c, hair[1], (c) => {
            c.moveTo(0.84 * R, 0.4 * R);
            c.bezierCurveTo(0.8 * R, 1.24 * R, -0.5 * R, 1.36 * R, -0.92 * R, 0.6 * R);
            c.bezierCurveTo(-0.84 * R, 0.2 * R, -0.7 * R, 0, -0.6 * R, -0.06 * R);
            c.bezierCurveTo(-0.5 * R, 0.6 * R, 0.2 * R, 0.94 * R, 0.84 * R, 0.4 * R);
            c.closePath();
          }, 2);
          strokeLine(c, hair[0], 2, (c) => (c.moveTo(0.5 * R, 0.78 * R), c.quadraticCurveTo(-0.3 * R, 0.98 * R, -0.7 * R, 0.4 * R)));
          // round spectacles
          strokeLine(c, "#f3c24a", 2.2, (c) => {
            c.moveTo(0.46 * R, 0.06 * R);
            c.arc(0.2 * R, 0.06 * R, 0.27 * R, 0, TAU);
            c.moveTo(0.88 * R, 0.06 * R);
            c.arc(0.67 * R, 0.06 * R, 0.21 * R, 0, TAU);
            c.moveTo(-0.07 * R, 0.1 * R);
            c.lineTo(-0.42 * R, 0.14 * R);
          });
          dot(c, -0.46 * R, -0.32 * R, 2.8, "#36c4b4", 1.2);
        });
        // the umbrella, shut or open
        const a = angle(k.en, k.wn);
        const id = f.state === "attack" ? f.id : "";
        const near = () => {
          arm(c, k, false, B, [td, tb], [td, tb]);
          cuff(c, k.en, k.wn, 0.7, 1, 9.4, 10, "#b87a10", "#f3c24a");
          fist(c, k.en, k.wn, 7.8, sd, sb);
        };
        if (isOpen(f)) {
          const way = id === "t" || id === "s" ? 0.06 : f.state === "win" ? 1.72 : 1.5;
          const size = id === "t" ? LO.back(clamp((f.t - 6) / 5, 0.2, 1)) : 1;
          if (f.state !== "win") near();
          local(c, k.wn, way, (c) => LO.canopy(c, fig.clock * (id === "s" ? 0.5 : f.drift || id === "d" ? 0.05 : 0.02), size));
          if (f.state === "win") near();
          else fist(c, k.en, k.wn, 7.8, sd, sb);
        } else {
          const own = { q: 0.02, q2: 0.12, h: a - 0.1, lq: -0.16, lh: a + 0.1, aq: -0.5, ah: -0.9, t: 0, s: 0.7 }[id === "q" && f.chain % 2 ? "q2" : id];
          brolly(c, k.wn, own ?? (f.state === "guard" ? 1.2 : f.state === "idle" || f.state === "walk" ? -0.5 : a));
          near();
        }
      },
    },
  });

  // ----------------------------------------------------------- spinning top
  LO.spinTop = (c, r, spin, gold) => {
    const [d, b, s] = gold ? ["#a86a0c", "#ffc93d", "#c3261f"] : ["#8a4318", "#d9823a", "#2566b8"];
    line(c, INK, r * 0.34, [0, -r * 0.6], [0, -r * 1.02]);
    line(c, "#cfd6de", r * 0.14, [0, -r * 0.6], [0, -r * 1.02]);
    line(c, INK, r * 0.4, [0, r * 0.4], [0, r * 0.92]);
    line(c, "#f4d8a0", r * 0.18, [0, r * 0.4], [0, r * 0.92]);
    const body = (c) => {
      c.moveTo(-r, r * 0.16);
      c.bezierCurveTo(-r * 0.98, r * 0.62, r * 0.98, r * 0.62, r, r * 0.16);
      c.bezierCurveTo(r * 0.9, -r * 0.4, r * 0.3, -r * 0.62, 0, -r * 0.82);
      c.bezierCurveTo(-r * 0.3, -r * 0.62, -r * 0.9, -r * 0.4, -r, r * 0.16);
      c.closePath();
    };
    shape(c, d, body);
    inside(c, body, (c) => {
      c.fillStyle = b;
      c.fillRect(-r * 0.4, -r, r * 2, r * 2);
      c.fillStyle = s;
      c.fillRect(-r, -r * 0.04, r * 2, r * 0.26);
      for (let i = 0; i < 4; i++) dot(c, Math.sin(spin + (i * TAU) / 4) * r * 0.9, r * 0.09, r * 0.1, "#fff3d6");
      shape(c, "rgba(255,255,255,.4)", (c) => c.ellipse(r * 0.3, r * 0.36, r * 0.4, r * 0.08, 0, 0, TAU), 0);
    });
  };
  const coil = (c, at, ang, r) =>
    local(c, at, ang, (c) => {
      for (const [w, color] of [[8, INK], [4.4, "#e2bd7a"]]) strokeLine(c, color, w, (c) => (c.ellipse(0, 0, r, r * 0.62, 0, 0, TAU), c.moveTo(r * 0.7, 0), c.ellipse(0, 0, r * 0.7, r * 0.36, 0, 0, TAU)));
      strokeLine(c, "#a87c3a", 1.4, (c) => c.ellipse(0, 0, r, r * 0.62, 0, 0, TAU));
    });

  Object.assign(LO.fighters.gasing, {
    art: {
      strike: strikeWith({ q: ["f", 3, 9], q2: ["n", 3, 9], lq: ["ff", 4, 9], lh: ["f", 10, 18], aq: ["nf", 3, 9], ah: ["n", 8, 16], t: ["f", 11, 17] }, 16),
      cloth: [
        { name: "vest", n: 4, len: 8, from: (k) => [k.hip[0] - 18, k.hip[1] + 14], wind: 0.2 },
        { name: "cord", n: 7, len: 8, from: (k) => [k.hip[0] - 15, k.hip[1] + 2], g: 0.8 },
      ],
      draw(c, fig) {
        const { k, f } = fig;
        const B = fig.def.body;
        const [sd, sb] = ["#8a5030", "#c07e4f"];
        const tee = ["#c9bfae", "#f4ecdc"];
        const [vd, vb] = ["#1b4685", "#2f74cf"];
        ribbon(c, chain(fig, "cord"), 2.6, 2.6, "#a87c3a", "#e2bd7a", 2);
        ribbon(c, chain(fig, "vest"), 9, 11, vd, vb);
        arm(c, k, true, B, tee, [sd, sb]);
        const id = f.state === "attack" ? f.id : "";
        const thrown = (id === "t" && f.t > 13) || (id === "s" && f.t > 13);
        if (!thrown) local(c, past(k.ef, k.wf, 13), 0.2, (c) => LO.spinTop(c, 15, f.state === "win" ? fig.clock * 0.4 : 0.6));
        cuff(c, k.ef, k.wf, 0.72, 1, 9.4, 9, "#b34a12", "#f0842c");
        fist(c, k.ef, k.wf, 9.4, sd, sb);
        for (const far of [true, false]) {
          leg(c, k, far, B, ["#7a5a34", "#a98350"], ["#7a5a34", "#a98350"], 12);
          const [n, a] = far ? [k.kf, k.af] : [k.kn, k.an];
          cuff(c, n, a, 0.72, 0.9, 11.4, 11.6, "#5c4224", "#8a6a3e");
          dot(c, n[0] + 5, n[1] + 2, 5, "#8a6a3e", 2);
          foot(c, a, k.toe[far ? 1 : 0], 1.08, "#27324a", "#f0842c", "#fff3d6");
        }
        torso(c, k, B, tee[0], tee[1], (c, L) => {
          // open denim waistcoat
          const side = (c) => (poly(c, [[-B.chest - 8, -14], [-2, -14], [-6, L * 0.5], [-10, L + 8], [-B.chest - 8, L + 8]]), c.closePath());
          shape(c, vd, side, 2.4);
          inside(c, side, (c) => {
            c.fillStyle = vb;
            c.fillRect(-20, -14, 40, 90);
            line(c, "#ffd98a", 1.6, [-8, -12], [-12, L * 0.5], [-15, L + 4]);
          });
          shape(c, vb, (c) => (poly(c, [[B.chest - 4, L * 0.92], [B.chest + 10, L * 0.7], [B.belly + 12, -14], [B.belly - 2, -14], [B.belly + 1, L * 0.4]]), c.closePath()), 2.4);
          c.fillStyle = "#5c2d14";
          c.fillRect(-40, -8, 90, 11);
          c.fillStyle = "#9a5428";
          c.fillRect(-8, -8, 90, 11);
          shape(c, "#ffc93d", (c) => c.rect(5, -8, 11, 11), 2);
        });
        // rope over the shoulder
        for (const [w, color] of [[9.5, INK], [5.4, "#e2bd7a"]])
          strokeLine(c, color, w, (c) => {
            c.moveTo(k.neck[0] - 13, k.neck[1] - 1);
            c.quadraticCurveTo(k.neck[0] + 8 + k.side[0] * 14, lerp(k.neck[1], k.hip[1], 0.5), k.hip[0] + B.hip * 0.7, k.hip[1] + 6);
          });
        coil(c, [k.hip[0] - 13, k.hip[1] - 5], 1.2, 12);
        neck(c, k, 9.4, sd, sb);
        head(c, fig, (c, R) => {
          const hair = "#2a1b22";
          for (const [x, y, r] of [[-0.86, 0.2, 0.34], [-0.94, 0.58, 0.36], [-0.7, 0.96, 0.4], [-0.24, 1.18, 0.42], [0.28, 1.16, 0.38], [0.7, 0.92, 0.34]]) dot(c, x * R, y * R, r * R, hair, 3);
          shape(c, hair, (c) => c.ellipse(-0.1 * R, 0.5 * R, 0.86 * R, 0.74 * R, 0, 0, TAU), 0);
          face(c, fig, R, { dark: sd, base: sb, jaw: 1.08, cheek: "#d9603a", browW: 4.6 });
          for (const [x, y, r] of [[-0.62, 0.4, 0.26], [-0.34, 0.74, 0.3], [0.1, 0.84, 0.3], [0.5, 0.74, 0.27], [0.8, 0.56, 0.2]]) dot(c, x * R, y * R, r * R, hair);
          for (const [x, y] of [[-0.3, 1.02], [0.14, 1.12], [0.52, 0.94], [-0.68, 0.78]]) strokeLine(c, "#6b4a4e", 2, (c) => c.arc(x * R, y * R, 0.16 * R, 0.6, 2.6));
          // a pencil behind the ear, and a plaster on the nose
          line(c, INK, 6.4, [-0.94 * R, 0.06 * R], [-0.1 * R, 0.42 * R]);
          line(c, "#ffc93d", 3.4, [-0.94 * R, 0.06 * R], [-0.1 * R, 0.42 * R]);
          line(c, "#fff3d6", 5, [0.46 * R, -0.08 * R], [0.7 * R, -0.03 * R]);
        });
        arm(c, k, false, B, tee, [sd, sb]);
        cuff(c, k.en, k.wn, 0.72, 1, 10, 9.6, "#b34a12", "#f0842c");
        const out = (id === "h" && f.t > 11 && f.t < 30) || (id === "d" && f.t > 12 && f.t < 34);
        if (!out) coil(c, past(k.en, k.wn, 14), angle(k.en, k.wn) + 1.2, 13);
        fist(c, k.en, k.wn, 10, sd, sb);
      },
    },
  });

  // ------------------------------------------------------------ shaved ice
  const FROST = ["#4f9cc9", "#bfe9ff", "#ffffff"];
  const scoop = (c, at, ang, full) =>
    local(c, at, ang, (c) => {
      line(c, INK, 11, [-12, 0], [26, 0]);
      line(c, "#e2557a", 6, [-12, 0], [10, 0]);
      line(c, "#c9d4dc", 5, [12, 0], [26, 0]);
      if (full) {
        dot(c, 42, 10, 13, FROST[1], 3);
        dot(c, 45, 13, 8, FROST[2]);
      }
      const bowl = (c) => (c.moveTo(24, 9), c.lineTo(60, 9), c.bezierCurveTo(60, -20, 26, -20, 24, 9), c.closePath());
      shape(c, "#7d8d99", bowl);
      inside(c, bowl, (c) => {
        c.fillStyle = "#dfe8ed";
        c.fillRect(38, -30, 40, 50);
        line(c, "#ffffff", 3, [52, 6], [50, -8]);
      });
    });
  const mitt = (c, from, at, r) => {
    const p = past(from, at, r * 0.4);
    limb(c, [[p, r, [p[0] + 0.1, p[1]], r]], "#b9c9d6", "#ffffff");
    for (let i = 0; i < 6; i++) dot(c, at[0] - Math.cos(angle(from, at)) * 6 + Math.cos(i * 1.05) * 8, at[1] - Math.sin(angle(from, at)) * 6 + Math.sin(i * 1.05) * 8, 4.4, "#eaf6ff", 1.6);
  };

  Object.assign(LO.fighters.ais, {
    art: {
      strike: strikeWith({ q: ["f", 4, 11], q2: ["n", 4, 11], h: ["n", 16, 27], lq: ["f", 4, 10], lh: ["n", 12, 21], aq: ["f", 3, 9], ah: ["n", 7, 16], t: ["n", 13, 24] }, 38),
      cloth: [
        { name: "scarf", n: 6, len: 9, from: (k) => [k.neck[0] - 20, k.neck[1] - 1], wind: 0.35, g: 0.5 },
        { name: "tie", n: 4, len: 8, from: (k) => [k.hip[0] - 27, k.hip[1] + 14], wind: 0.1 },
      ],
      draw(c, fig) {
        const { k, f } = fig;
        const B = fig.def.body;
        const [sd, sb] = ["#c98a6e", "#f3c3a4"];
        const [td, tb] = ["#2c7aa6", "#58b7e0"];
        const legs = ["#37446b", "#54669a"];
        ribbon(c, chain(fig, "scarf"), 7, 9, "#b02f58", "#f0608a");
        ribbon(c, chain(fig, "tie"), 3.4, 4.6, "#b9c9d6", "#ffffff", 2);
        arm(c, k, true, B, [td, tb], [sd, sb]);
        mitt(c, k.ef, k.wf, 12.5);
        for (const far of [true, false]) {
          leg(c, k, far, B, legs, legs, 14);
          const [n, a] = far ? [k.kf, k.af] : [k.kn, k.an];
          foot(c, a, k.toe[far ? 1 : 0], 1.3, "#1d5a80", "#2f8ec2", "#e9f6ff");
          limb(c, [[a, 12.5, mid(a, n, 0.36), 15]], "#1d5a80", "#2f8ec2");
          limb(c, [[mid(a, n, 0.3), 13.6, mid(a, n, 0.36), 14]], "#b9c9d6", "#ffffff");
        }
        torso(c, k, B, td, tb, (c, L) => {
          for (const x of [-26, -14, -2]) line(c, "#8fd4f5", 3, [x, -16], [x * 1.08, L + 4]);
          const bib = (c) => (poly(c, [[0, L * 0.84], [B.chest + 10, L * 0.8], [B.belly + 14, -22], [-14, -22]]), c.closePath());
          shape(c, "#cfd9e6", bib, 2.4);
          inside(c, bib, (c) => {
            c.fillStyle = "#ffffff";
            c.fillRect(7, -24, 60, L * 0.84 + 24);
            for (let x = 12; x < 52; x += 11) line(c, "#f7a3bd", 4.6, [x, -24], [x - 3, L]);
          });
          // a cup of shaved ice stitched on the pocket
          shape(c, "#fff8ec", (c) => c.rect(11, 6, 23, 17), 2);
          dot(c, 22, 20, 5, "#f0608a");
          shape(c, "#58b7e0", (c) => (poly(c, [[16, 17], [28, 17], [25, 9], [19, 9]]), c.closePath()), 0);
          strokeLine(c, INK, 3, (c) => (c.moveTo(-B.hip - 8, 14), c.quadraticCurveTo(-10, 8, 0, 9)));
        });
        if (upright(f)) hem(c, k, [13, 31], 32, "#cfd9e6", "#ffffff", "#f7a3bd");
        neck(c, k, 11.5, sd, sb);
        head(c, fig, (c, R) => {
          face(c, fig, R, { dark: sd, base: sb, jaw: 1.16, cheek: "#ff6a6a", browW: 5.4, brow: "#f4f7fb", line: "#a05a48", eye: "#23486a" });
          strokeLine(c, "#d8dfe9", 7, (c) => (c.moveTo(-0.74 * R, 0.36 * R), c.quadraticCurveTo(-0.62 * R, 0.14 * R, -0.66 * R, -0.16 * R)));
          // a big white moustache
          shape(c, "#dfe6ef", (c) => {
            c.moveTo(0.5 * R, -0.3 * R);
            c.bezierCurveTo(0.2 * R, -0.24 * R, -0.1 * R, -0.4 * R, -0.2 * R, -0.8 * R);
            c.bezierCurveTo(0.06 * R, -0.66 * R, 0.24 * R, -0.62 * R, 0.5 * R, -0.52 * R);
            c.bezierCurveTo(0.7 * R, -0.62 * R, 0.84 * R, -0.66 * R, 1.02 * R, -0.78 * R);
            c.bezierCurveTo(1.0 * R, -0.42 * R, 0.76 * R, -0.24 * R, 0.5 * R, -0.3 * R);
            c.closePath();
          }, 2);
          strokeLine(c, "#ffffff", 3, (c) => (c.moveTo(0.4 * R, -0.36 * R), c.quadraticCurveTo(0.1 * R, -0.4 * R, -0.02 * R, -0.6 * R)));
          // folded paper hat
          const hat = (c) => (c.moveTo(-0.86 * R, 0.56 * R), c.quadraticCurveTo(0, 0.86 * R, 0.86 * R, 0.5 * R), c.lineTo(0.72 * R, 1.16 * R), c.quadraticCurveTo(0, 1.62 * R, -0.84 * R, 1.24 * R), c.closePath());
          shape(c, "#cfd9e6", hat);
          inside(c, hat, (c) => {
            c.fillStyle = "#ffffff";
            c.fillRect(-0.34 * R, 0, 2 * R, 2 * R);
            strokeLine(c, "#2f9cc9", 5.4, (c) => (c.moveTo(-0.9 * R, 0.76 * R), c.quadraticCurveTo(0, 1.06 * R, 0.9 * R, 0.7 * R)));
          });
        });
        limb(c, [[[k.neck[0] - 20, k.neck[1] - 2], 8.4, [k.neck[0] + 16, k.neck[1] - 6], 8.4]], "#b02f58", "#f0608a");
        arm(c, k, false, B, [td, tb], [sd, sb]);
        const id = f.state === "attack" ? f.id : "";
        const a = angle(k.en, k.wn);
        scoop(c, past(k.en, k.wn, 6), id ? a : f.state === "win" ? 0.4 : a * 0.6 + 0.3, !(id === "t" && f.t > 16) && !(id === "h" && f.t > 17));
        mitt(c, k.en, k.wn, 13);
      },
    },
  });

  // ---------------------------------------------------------------- spices
  const SPICE = ["#e23b2e", "#ffb52e", "#7fae2c", "#ff7a2e", "#b34a12"];
  const pestle = (c, at, ang) =>
    local(c, at, ang, (c) => {
      const p = (c) => (c.moveTo(-16, -4), c.lineTo(20, -6), c.bezierCurveTo(46, -14, 46, 14, 20, 6), c.lineTo(-16, 4), c.bezierCurveTo(-24, 3, -24, -3, -16, -4), c.closePath());
      shape(c, "#5c6472", p);
      inside(c, p, (c) => {
        c.fillStyle = "#9aa4b4";
        c.fillRect(-30, 0, 80, 20);
        for (const [x, y] of [[26, 4], [32, -3], [12, 2], [36, 5], [-4, 1]]) dot(c, x, y, 1.6, "#d3dae4");
        dot(c, 40, 0, 7, "#d9702a");
      });
    });
  const pouch = (c, x, y, r, dark, base, dust) => {
    dot(c, x, y + r * 0.9, r * 0.62, dust, 2);
    shape(c, dark, (c) => (c.moveTo(x - r * 0.62, y + r), c.bezierCurveTo(x - r * 1.5, y - r * 0.7, x + r * 1.5, y - r * 0.7, x + r * 0.62, y + r), c.closePath()), 2.4);
    dot(c, x + r * 0.2, y - r * 0.02, r * 0.52, base);
    line(c, "#f4e2c0", 2.4, [x - r * 0.62, y + r * 0.74], [x + r * 0.62, y + r * 0.74]);
  };

  Object.assign(LO.fighters.rempah, {
    art: {
      strike: strikeWith({ q: ["f", 2, 8], q2: ["n", 2, 8], h: ["n", 10, 19], lq: ["ff", 4, 9], lh: ["n", 10, 18], aq: ["f", 3, 9], ah: ["n", 8, 16], t: ["f", 10, 17], d: ["n", 24, 32] }, 26),
      cloth: [
        { name: "wrap", n: 7, len: 8.5, from: (k) => [k.head[0] - 15, k.head[1] + 4], wind: 0.45, g: 0.42 },
        { name: "coat", n: 6, len: 9, from: (k) => [k.hip[0] - 16, k.hip[1] + 6], wind: 0.35, g: 0.5 },
      ],
      draw(c, fig) {
        const { k, f } = fig;
        const B = fig.def.body;
        const [sd, sb] = ["#6d3f28", "#a4673f"];
        const [td, tb] = ["#b86c0c", "#f7a823"];
        const legs = ["#1c5a44", "#2f8a66"];
        ribbon(c, chain(fig, "wrap"), 5, 8, "#1c5a44", "#36a87c");
        ribbon(c, chain(fig, "coat"), 9, 13, td, tb);
        arm(c, k, true, B, [td, tb], [sd, sb]);
        for (const q of [0.56, 0.7]) cuff(c, k.ef, k.wf, q, q + 0.05, 8, 8, "#a86a0c", "#ffd98a");
        const id = f.state === "attack" ? f.id : "";
        if (f.state === "win" || (id === "t" && f.t < 14)) dot(c, ...past(k.ef, k.wf, 13), 8, SPICE[0], 2.4);
        fist(c, k.ef, k.wf, 7.6, sd, sb);
        for (const far of [true, false]) {
          leg(c, k, far, B, legs, legs, 12.5);
          const [n, a] = far ? [k.kf, k.af] : [k.kn, k.an];
          cuff(c, n, a, 0.76, 0.9, 9, 8, "#a86a0c", "#ffd98a");
          foot(c, a, k.toe[far ? 1 : 0], 0.9, "#7a2a18", "#c9502a", "#ffe9b8");
        }
        if (upright(f)) hem(c, k, [17, 19], 30, td, tb, "#c3261f");
        torso(c, k, B, td, tb, (c, L) => {
          strokeLine(c, "#c3261f", 5, (c) => (c.moveTo(0, L + 6), c.quadraticCurveTo(17, L * 0.7, -8, L * 0.18)));
          strokeLine(c, "#ffe9b8", 1.8, (c) => (c.moveTo(0, L + 6), c.quadraticCurveTo(17, L * 0.7, -8, L * 0.18)));
          for (const [x, y] of [[-12, 34], [-7, 22], [14, 18], [16, 34]]) dot(c, x, y, 2.4, "#c3261f");
          c.fillStyle = "#5c2d14";
          c.fillRect(-40, 0, 80, 9);
          line(c, INK, 2.2, [-40, 9], [40, 9]);
          line(c, INK, 2.2, [-40, 0], [40, 0]);
        });
        const at = (u, v) => [k.hip[0] + k.up[0] * u + k.side[0] * v, k.hip[1] + k.up[1] * u + k.side[1] * v];
        for (const [v, d, b, p] of [[-15, "#7a1c28", "#c3323a", SPICE[1]], [1, "#1c4a6b", "#2f7fb0", SPICE[0]], [16, "#4a2585", "#7a4bc4", SPICE[2]]]) pouch(c, ...at(-7, v), 8.6, d, b, p);
        neck(c, k, 6.6, sd, sb);
        head(c, fig, (c, R) => {
          shape(c, "#22141c", (c) => c.ellipse(-0.34 * R, 0.1 * R, 0.72 * R, 0.86 * R, 0, 0, TAU));
          face(c, fig, R, { dark: sd, base: sb, jaw: 0.9, cheek: "#e0563f", browW: 3.6 });
          dot(c, 0.42 * R, 0.5 * R, 2, "#c3261f");
          strokeLine(c, "#a86a0c", 4.4, (c) => c.arc(-0.48 * R, -0.46 * R, 0.17 * R, 0, TAU));
          strokeLine(c, "#ffd24a", 2.4, (c) => c.arc(-0.48 * R, -0.46 * R, 0.17 * R, 0, TAU));
          // a tall wound headwrap
          const wrap = (c) => {
            c.moveTo(0.9 * R, 0.42 * R);
            c.bezierCurveTo(1.24 * R, 1.2 * R, 0.5 * R, 1.86 * R, -0.32 * R, 1.7 * R);
            c.bezierCurveTo(-1.1 * R, 1.54 * R, -1.24 * R, 0.8 * R, -0.9 * R, 0.2 * R);
            c.quadraticCurveTo(-0.1 * R, 0.86 * R, 0.9 * R, 0.42 * R);
            c.closePath();
          };
          shape(c, "#1c5a44", wrap);
          inside(c, wrap, (c) => {
            c.translate(0.16 * R, 0.08 * R);
            shape(c, "#36a87c", wrap, 0);
            c.translate(-0.16 * R, -0.08 * R);
            strokeLine(c, "#1c5a44", 2.6, (c) => {
              c.moveTo(-1.0 * R, 0.62 * R);
              c.quadraticCurveTo(0, 1.2 * R, 1.0 * R, 0.84 * R);
              c.moveTo(-0.9 * R, 1.02 * R);
              c.quadraticCurveTo(0, 1.54 * R, 0.94 * R, 1.2 * R);
            });
            strokeLine(c, "#ffd24a", 3.4, (c) => (c.moveTo(-1.0 * R, 0.34 * R), c.quadraticCurveTo(0, 0.98 * R, 1.0 * R, 0.56 * R)));
          });
          dot(c, 0.3 * R, 0.86 * R, 5.4, "#e23b2e", 2.2);
          dot(c, 0.34 * R, 0.9 * R, 2, "#ffd98a");
        });
        arm(c, k, false, B, [td, tb], [sd, sb]);
        for (const q of [0.56, 0.7]) cuff(c, k.en, k.wn, q, q + 0.05, 8.4, 8.4, "#a86a0c", "#ffd98a");
        const a = angle(k.en, k.wn);
        pestle(c, past(k.en, k.wn, 6), id ? a : a * 0.6 + 0.2);
        fist(c, k.en, k.wn, 8, sd, sb);
      },
    },
  });

  // ------------------------------------------------------------------ drum
  const barrel = (c, at, ang, hum) =>
    local(c, at, ang, (c) => {
      const wood = (c) => (c.moveTo(-36, -15), c.quadraticCurveTo(-4, -31, 34, -21), c.lineTo(34, 21), c.quadraticCurveTo(-4, 31, -36, 15), c.closePath());
      shape(c, "#5c2410", wood);
      inside(c, wood, (c) => {
        c.fillStyle = "#a84a1c";
        c.fillRect(-50, -4, 100, 40);
        c.fillStyle = "#d9702a";
        c.fillRect(-50, 10, 100, 9);
        // the lacing that keeps the skins tight
        strokeLine(c, "#ffe9b8", 1.9, (c) => {
          for (let i = 0; i < 6; i++) {
            c.moveTo(-34, -20 + i * 8);
            c.lineTo(34, -26 + i * 10);
            c.lineTo(-34, -12 + i * 8);
          }
        });
      });
      shape(c, "#3b1408", (c) => c.ellipse(-36, 0, 5, 16, 0, 0, TAU), 2.4);
      shape(c, "#ffc93d", (c) => c.ellipse(34, 0, 9, 24, 0, 0, TAU));
      shape(c, "#fff3e0", (c) => c.ellipse(36, 0, 7, 19, 0, 0, TAU), 1.6);
      shape(c, "#3b2a30", (c) => c.ellipse(36.5 + hum, 0, 2.8, 8, 0, 0, TAU), 0);
    });
  const beater = (c, at, ang) =>
    local(c, at, ang, (c) => {
      line(c, INK, 8, [-12, 0], [32, 0]);
      line(c, "#f4d8a0", 3.6, [-12, 0], [32, 0]);
      dot(c, 36, 0, 8.4, "#c3261f", 3);
      dot(c, 38, 2.4, 4.4, "#ff7a5a");
    });

  Object.assign(LO.fighters.gendang, {
    art: {
      strike: strikeWith({ q: ["f", 4, 10], q2: ["n", 4, 10], lq: ["f", 4, 10], lh: ["f", 11, 20], aq: ["f", 3, 9], ah: ["f", 7, 16], d: ["f", 28, 36] }, 42),
      cloth: [
        { name: "sash", n: 6, len: 9, from: (k) => [k.hip[0] - 28, k.hip[1] + 8], wind: 0.25 },
        { name: "sash2", n: 5, len: 9, from: (k) => [k.hip[0] - 26, k.hip[1] + 5], wind: 0.15 },
      ],
      draw(c, fig) {
        const { k, f } = fig;
        const B = fig.def.body;
        const [sd, sb] = ["#7a4a2c", "#b87d4c"];
        const [td, tb] = ["#6e1428", "#b02a44"];
        const legs = ["#241a30", "#40304f"];
        ribbon(c, chain(fig, "sash"), 6, 9, "#a86a0c", "#ffc93d");
        ribbon(c, chain(fig, "sash2"), 6, 8, "#a86a0c", "#ffc93d");
        arm(c, k, true, B, [td, tb], [sd, sb]);
        cuff(c, k.ef, k.wf, 0.7, 0.96, 11.6, 11, "#a86a0c", "#ffc93d");
        beater(c, past(k.ef, k.wf, 7), angle(k.ef, k.wf));
        fist(c, k.ef, k.wf, 11, sd, sb);
        for (const far of [true, false]) {
          leg(c, k, far, B, legs, legs, 14);
          foot(c, far ? k.af : k.an, k.toe[far ? 1 : 0], 1.22, "#5c2d14", "#9a5428", "#2a1a16");
        }
        torso(c, k, B, td, tb, (c, L) => {
          strokeLine(c, "#ffc93d", 5, (c) => (c.moveTo(4, L + 6), c.bezierCurveTo(24, L * 0.7, 36, L * 0.4, 26, -14)));
          for (const [x, y] of [[-20, 44], [-26, 26], [-14, 14], [-8, 34], [-10, 52]]) {
            dot(c, x, y, 3.8, "#ffc93d");
            dot(c, x, y, 1.6, "#6e1428");
          }
          c.fillStyle = "#a86a0c";
          c.fillRect(-60, -10, 120, 15);
          c.fillStyle = "#ffc93d";
          c.fillRect(-14, -10, 120, 15);
          line(c, INK, 2.4, [-60, 5], [60, 5]);
        });
        // strap, then the drum itself
        for (const [w, color] of [[10, INK], [6, "#9a5428"]])
          strokeLine(c, color, w, (c) => {
            c.moveTo(k.neck[0] - 17, k.neck[1] - 1);
            c.quadraticCurveTo(k.neck[0] + 4, k.neck[1] - 26, k.hip[0] + k.up[0] * 30 + k.side[0] * 24, k.hip[1] + k.up[1] * 30 + k.side[1] * 24);
          });
        const id = f.state === "attack" ? f.id : "";
        const hum = id === "t" || id === "s" || id === "d" || f.state === "win" ? Math.sin(fig.clock * 1.4) * 2 : 0;
        barrel(c, [k.hip[0] + k.up[0] * 18 + k.side[0] * 33, k.hip[1] + k.up[1] * 18 + k.side[1] * 33], Math.atan2(-k.up[0], k.up[1]) - 0.06, hum);
        neck(c, k, 12, sd, sb);
        head(c, fig, (c, R) => {
          shape(c, "#231620", (c) => c.ellipse(-0.24 * R, 0.16 * R, 0.8 * R, 0.86 * R, 0, 0, TAU));
          face(c, fig, R, { dark: sd, base: sb, jaw: 1.2, cheek: "#e0563f", browW: 5 });
          // side whiskers and a thin moustache
          strokeLine(c, "#231620", 6, (c) => (c.moveTo(-0.66 * R, 0.3 * R), c.quadraticCurveTo(-0.62 * R, -0.3 * R, -0.36 * R, -0.62 * R)));
          strokeLine(c, "#231620", 3.4, (c) => (c.moveTo(0.1 * R, -0.52 * R), c.quadraticCurveTo(0.24 * R, -0.36 * R, 0.5 * R, -0.4 * R), c.quadraticCurveTo(0.74 * R, -0.36 * R, 0.88 * R, -0.5 * R)));
          dot(c, 0.42 * R, -0.92 * R, 3.6, "#231620");
          // gold headcloth folded to a peak
          const cloth = (c) => {
            c.moveTo(0.92 * R, 0.4 * R);
            c.lineTo(0.82 * R, 1.02 * R);
            c.lineTo(0.36 * R, 1.24 * R);
            c.lineTo(-0.02 * R, 1.98 * R);
            c.lineTo(-0.44 * R, 1.26 * R);
            c.bezierCurveTo(-0.86 * R, 1.2 * R, -1.04 * R, 0.8 * R, -0.94 * R, 0.3 * R);
            c.quadraticCurveTo(0, 0.78 * R, 0.92 * R, 0.4 * R);
            c.closePath();
          };
          shape(c, "#a86a0c", cloth);
          inside(c, cloth, (c) => {
            c.translate(0.16 * R, 0.04 * R);
            shape(c, "#ffc93d", cloth, 0);
            c.translate(-0.16 * R, -0.04 * R);
            strokeLine(c, "#b02a44", 5, (c) => (c.moveTo(-1.0 * R, 0.52 * R), c.quadraticCurveTo(0, 0.96 * R, 1.0 * R, 0.6 * R)));
            line(c, "#a86a0c", 2.2, [-0.44 * R, 1.26 * R], [0.36 * R, 1.24 * R]);
          });
        });
        arm(c, k, false, B, [td, tb], [sd, sb]);
        cuff(c, k.en, k.wn, 0.7, 0.96, 12, 11.6, "#a86a0c", "#ffc93d");
        beater(c, past(k.en, k.wn, 7), angle(k.en, k.wn));
        fist(c, k.en, k.wn, 11.6, sd, sb);
      },
    },
  });

  // ------------------------------------------------------------------ neon
  // A glowing tube along some points: a soft halo, then colour, then white.
  const neon = (c, pts, color, w = 5, alpha = 1) => {
    const was = c.globalAlpha;
    for (const [k, a, col] of [[4.2, 0.18, color], [2.6, 0.32, color], [1.5, 1, color], [0.6, 1, "#ffffff"]]) {
      c.globalAlpha = was * a * alpha;
      line(c, col, w * k, ...pts);
    }
    c.globalAlpha = was;
  };
  LO.neonLine = neon;

  Object.assign(LO.fighters.kilat, {
    art: {
      strike: strikeWith({ q: ["f", 2, 8], q2: ["n", 2, 8], h: ["n", 10, 19], lq: ["ff", 4, 9], lh: ["ff", 9, 21], aq: ["nf", 3, 9], ah: ["n", 8, 16], t: ["n", 10, 18] }, 30),
      cloth: [
        { name: "cable", n: 10, len: 8.5, from: (k) => [k.hip[0] - 11, k.hip[1] + 4], wind: 0.3, g: 0.6 },
        { name: "scarf", n: 5, len: 8, from: (k) => [k.neck[0] - 11, k.neck[1] - 3], wind: 0.6, g: 0.35 },
      ],
      draw(c, fig) {
        const { k, f } = fig;
        const B = fig.def.body;
        const [sd, sb] = ["#94604a", "#d29a78"];
        const [td, tb] = ["#141a44", "#2a3a86"];
        const id = f.state === "attack" ? f.id : "";
        const cab = chain(fig, "cable");
        ribbon(c, cab, 2, 2, "#11101c", "#3b3852", 1.6);
        local(c, cab.at(-1), angle(cab.at(-2), cab.at(-1)), (c) => {
          line(c, "#cfd6de", 2, [6, 3], [12, 3]);
          line(c, "#cfd6de", 2, [6, -3], [12, -3]);
          shape(c, "#ff4fc8", (c) => c.rect(-3, -5.4, 10, 10.8), 2.2);
        });
        ribbon(c, chain(fig, "scarf"), 4, 6, "#a3195c", "#ff4fc8");
        arm(c, k, true, B, [td, tb], [sd, sb]);
        // rubber gloves
        cuff(c, k.ef, k.wf, 0.45, 1, 8, 7.4, "#b8501a", "#ff8a3a");
        fist(c, k.ef, k.wf, 7.6, "#b8501a", "#ff8a3a");
        if (id === "d") {
          const p = past(k.ef, k.wf, 18);
          if (f.t >= 14 && f.t < 26) dot(c, ...p, 24, "rgba(255,255,220,.55)");
          dot(c, ...p, 11, f.t >= 15 && f.t < 26 ? "#ffffff" : "#ffe58a", 2.4);
          line(c, "#7d8d99", 6, past(k.ef, k.wf, 5), past(k.ef, k.wf, 10));
        }
        for (const far of [true, false]) {
          leg(c, k, far, B, [td, tb], [td, tb], 8.4);
          const [n, a] = far ? [k.kf, k.af] : [k.kn, k.an];
          cuff(c, n, a, 0.5, 0.58, 9, 9, "#1c9aa6", "#7ff6ff");
          foot(c, a, k.toe[far ? 1 : 0], 1.06, "#a3195c", "#ff4fc8", "#7ff6ff");
        }
        torso(c, k, B, td, tb, (c, L) => {
          line(c, "#7ff6ff", 3.4, [-24, L * 0.52], [24, L * 0.56]);
          line(c, "#cfd6de", 2, [7, L + 4], [8, -10]);
          c.fillStyle = "#8a5a2a";
          c.fillRect(-30, -6, 60, 10);
          line(c, INK, 2.2, [-30, 4], [30, 4]);
          shape(c, "#ff8a3a", (c) => c.rect(-13, -12, 10, 14), 2);
          shape(c, "#ffd24a", (c) => (poly(c, [[-9, L * 0.86], [-3, L * 0.86], [-6, L * 0.74], [-1, L * 0.74], [-10, L * 0.58], [-8, L * 0.7], [-13, L * 0.7]]), c.closePath()), 1.6);
        });
        neck(c, k, 6.2, sd, sb);
        limb(c, [[[k.neck[0] - 9, k.neck[1] - 1], 5.4, [k.neck[0] + 8, k.neck[1] - 3], 5.4]], "#a3195c", "#ff4fc8");
        head(c, fig, (c, R) => {
          const hair = ["#8d1468", "#e636a8"];
          // hair that has met the mains more than once
          const mop = (c) => {
            poly(c, [[0.76 * R, 0.56 * R], [1.2 * R, 1.16 * R], [0.62 * R, 1.16 * R], [0.66 * R, 1.84 * R], [0.12 * R, 1.36 * R], [-0.18 * R, 2.02 * R], [-0.44 * R, 1.3 * R], [-1.04 * R, 1.66 * R], [-0.9 * R, 0.98 * R], [-1.5 * R, 0.9 * R], [-1.0 * R, 0.46 * R], [-1.24 * R, 0.02 * R], [-0.6 * R, 0.1 * R]]);
            c.closePath();
          };
          shape(c, hair[0], mop);
          inside(c, mop, (c) => {
            c.translate(0.22 * R, 0.02 * R);
            shape(c, hair[1], mop, 0);
          });
          face(c, fig, R, { dark: sd, base: sb, jaw: 0.92, browW: 3.4, brow: hair[0], eye: "#1c4a6b" });
          // goggles pushed up
          shape(c, hair[1], (c) => (poly(c, [[0.84 * R, 0.42 * R], [0.74 * R, 0.98 * R], [0, 1.16 * R], [-0.76 * R, 0.82 * R], [-0.62 * R, 0.3 * R], [-0.36 * R, 0.58 * R], [-0.1 * R, 0.42 * R], [0.2 * R, 0.66 * R], [0.5 * R, 0.44 * R]]), c.closePath()), 2);
          strokeLine(c, INK, 8, (c) => (c.moveTo(-0.92 * R, 0.5 * R), c.quadraticCurveTo(0, 1.1 * R, 0.9 * R, 0.8 * R)));
          strokeLine(c, "#3b3852", 4.4, (c) => (c.moveTo(-0.92 * R, 0.5 * R), c.quadraticCurveTo(0, 1.1 * R, 0.9 * R, 0.8 * R)));
          for (const [x, w] of [[0.18, 0.3], [0.72, 0.23]]) {
            shape(c, "#ff8a3a", (c) => c.ellipse(x * R, 0.92 * R, w * R, 0.28 * R, 0, 0, TAU), 2.4);
            shape(c, "#7ff6ff", (c) => c.ellipse(x * R, 0.92 * R, w * 0.7 * R, 0.19 * R, 0, 0, TAU), 1.4);
            dot(c, (x + 0.05) * R, 0.99 * R, 2.2, "#ffffff");
          }
        });
        arm(c, k, false, B, [td, tb], [sd, sb]);
        // the neon tube
        const a = id ? angle(k.en, k.wn) : f.state === "win" ? 1.25 : angle(k.en, k.wn) * 0.5 - 0.3;
        local(c, past(k.en, k.wn, 5), a, (c) => {
          line(c, INK, 11, [-20, 0], [42, 0]);
          neon(c, [[14, 0], [42, 0]], f.id === "s" && id ? "#ff4fc8" : "#3fe6f5", id ? 6 : 4.6, fig.clock % 97 < 4 ? 0.35 : 1);
          line(c, "#7d8d99", 7, [-20, 0], [10, 0]);
        });
        cuff(c, k.en, k.wn, 0.45, 1, 8.4, 7.8, "#b8501a", "#ff8a3a");
        fist(c, k.en, k.wn, 8, "#b8501a", "#ff8a3a");
      },
    },
  });

  // ------------------------------------------------------- thrown and spun
  const block = (c, s, size) => {
    const sq = (c) => (c.roundRect(-size, -size, size * 2, size * 2, size * 0.24));
    shape(c, FROST[0], sq);
    inside(c, sq, (c) => {
      c.fillStyle = "#9fdcf8";
      c.fillRect(-size * 0.7, -size * 2, size * 3, size * 2.7);
      c.fillStyle = "rgba(255,255,255,.75)";
      c.beginPath();
      poly(c, [[-size * 0.5, -size], [size * 0.1, -size], [-size * 0.5, size * 0.4], [-size, size * 0.4]]);
      c.fill();
      dot(c, size * 0.3, size * 0.1, size * 0.24, "#f0608a");
      line(c, "#4a8a3a", 2.4, [size * 0.36, -size * 0.12], [size * 0.52, -size * 0.44]);
    });
  };
  Object.assign(LO.shotArt, {
    top(c, s, y) {
      const r = s.big ? 36 : 21;
      c.fillStyle = "rgba(20,6,26,.35)";
      c.beginPath();
      c.ellipse(s.x, 3, r * 1.1, 6, 0, 0, TAU);
      c.fill();
      strokeLine(c, "rgba(255,243,214,.75)", 2.4, (c) => {
        for (const q of [0, 2.4]) c.moveTo(s.x + Math.cos(s.spin + q) * r * 1.5, 0), c.ellipse(s.x, 0, r * 1.5, 7, 0, s.spin + q, s.spin + q + 1.3);
      });
      c.save();
      c.translate(s.x, y);
      c.rotate(Math.sin(s.t * 0.22) * (s.t > s.life - 26 ? 0.4 : 0.12));
      c.scale(1, -1);
      LO.spinTop(c, r, s.spin, s.gold);
      c.restore();
    },
    iceblock(c, s, y) {
      strokeLine(c, "rgba(223,246,255,.7)", 5, (c) => (c.moveTo(s.x - s.face * 30, -5), c.lineTo(s.x - s.face * (30 + Math.abs(s.vx) * 9), -3)));
      c.save();
      c.translate(s.x, y + 1);
      block(c, s, 24);
      c.restore();
    },
    snowball(c, s, y) {
      c.save();
      c.translate(s.x, y);
      const ball = (c) => {
        for (let i = 0; i <= 20; i++) {
          const a = (i / 20) * TAU;
          const d = s.r * (1 + 0.05 * Math.sin(a * 7 + 1));
          c[i ? "lineTo" : "moveTo"](Math.cos(a) * d, Math.sin(a) * d);
        }
        c.closePath();
      };
      c.rotate(s.spin * s.face);
      shape(c, "#8fc4e6", ball);
      c.rotate(-s.spin * s.face);
      dot(c, s.r * 0.12, -s.r * 0.14, s.r * 0.82, "#f4fbff");
      c.rotate(s.spin * s.face);
      for (const [a, d, col] of [[0.4, 0.6, "#f0608a"], [2.5, 0.52, "#7fae2c"], [4.4, 0.66, "#ffb52e"]]) {
        dot(c, Math.cos(a) * s.r * d, Math.sin(a) * s.r * d, s.r * 0.15, col);
        dot(c, Math.cos(a + 0.5) * s.r * d * 0.8, Math.sin(a + 0.5) * s.r * d * 0.8, s.r * 0.08, col);
      }
      strokeLine(c, "#b9dff3", 3, (c) => (c.moveTo(s.r * 0.4, 0), c.arc(0, 0, s.r * 0.4, 0, 1.6), c.moveTo(-s.r * 0.7, 0), c.arc(0, 0, s.r * 0.7, Math.PI, 4.4)));
      c.restore();
    },
    cloud(c, s, y, view) {
      const k = clamp(s.t / 10, 0.2, 1) * clamp((s.life - s.t) / 22, 0, 1);
      const puffs = [[0, 0, 1], [-0.7, 0.3, 0.7], [0.7, 0.24, 0.74], [-0.36, -0.6, 0.76], [0.42, -0.62, 0.7], [0, 0.66, 0.66]];
      const at = ([px, py, r], i) => [s.x + px * 40 * k + Math.sin(view.t * 0.07 + i * 2) * 3, y + py * 48 * k + Math.cos(view.t * 0.06 + i) * 3, r * 30 * k];
      c.globalAlpha = 0.9;
      for (const [w, col] of [[3, INK], [0, "#b3261c"]]) puffs.forEach((p, i) => { const [a, b, r] = at(p, i); dot(c, a, b, r + w, col); });
      puffs.forEach((p, i) => { const [a, b, r] = at(p, i); dot(c, a + 3, b - 4, r * 0.66, i % 2 ? "#f0563a" : "#ff8a3a"); });
      for (let i = 0; i < 5; i++) dot(c, s.x + Math.sin(i * 2.1 + view.t * 0.05) * 34 * k, y + Math.cos(i * 1.7 + view.t * 0.04) * 38 * k, 2.6, "#ffe07a");
      c.globalAlpha = 1;
    },
    jar(c, s, y, view) {
      const col = SPICE[s.n];
      const w = s.last ? 60 : 44;
      if (s.t < 24) {
        // a shaken mark on the ground says where it will go off
        const k = s.t / 24;
        c.globalAlpha = 0.5 + 0.4 * Math.sin(s.t * 0.9);
        shape(c, col, (c) => c.ellipse(s.x, 3, w * k, 9 * k, 0, 0, TAU), 2);
        c.globalAlpha = 1;
        const h = lerp(330, 16, k * k);
        local(c, [s.x, -h], s.t * 0.3 * s.face, (c) => {
          shape(c, "#8a4318", (c) => c.roundRect(-12, -12, 24, 26, 6));
          c.fillStyle = col;
          c.fillRect(-8, -4, 17, 14);
          line(c, "#ffe9b8", 6, [-11, -14], [11, -14]);
        });
        return;
      }
      const q = (s.t - 24) / 28;
      const R = w * (0.6 + LO.easeOut(clamp(q * 2, 0, 1)) * 0.6);
      c.globalAlpha = 1 - q * q;
      const blobs = 9;
      const each = (grow, color, dx, dy) => {
        for (let i = 0; i < blobs; i++) {
          const a = (i / blobs) * TAU + s.n;
          dot(c, s.x + Math.cos(a) * R * 0.62 + dx, -70 - q * 40 + Math.sin(a) * R * 1.1 + dy, R * 0.46 + grow, color);
        }
        dot(c, s.x + dx, -70 - q * 40 + dy, R * 0.7 + grow, color);
      };
      each(3, INK, 0, 0);
      each(0, col, 0, 0);
      each(-R * 0.2, LO.mixTo(col), 4, -6);
      c.globalAlpha = 1;
    },
    gust(c, s, y, view) {
      const k = clamp(s.t / 6, 0.2, 1) * clamp((s.life - s.t) / 10, 0, 1) * (s.last ? 1.15 : 1);
      c.globalAlpha = k;
      for (const [dx, w, col] of [[0, 15, INK], [0, 10, "#4b7fd0"], [s.face * -2, 4.4, "#d6ecff"]])
        strokeLine(c, col, w, (c) => {
          c.moveTo(s.x - s.face * 26 + dx, -84 - 74 * k);
          c.bezierCurveTo(s.x + s.face * 34 + dx, -84 - 46 * k, s.x + s.face * 34 + dx, -84 + 46 * k, s.x - s.face * 26 + dx, -84 + 76 * k);
        });
      strokeLine(c, "#bfe0ff", 2.6, (c) => {
        for (let i = 0; i < 6; i++) {
          const px = s.x - s.face * (30 + ((i * 37) % 50));
          const py = -20 - ((i * 53 + view.t * 9) % 140);
          c.moveTo(px, py);
          c.lineTo(px - s.face * 16, py - 7);
        }
      });
      c.globalAlpha = 1;
    },
    spark(c, s, y, view) {
      const pts = [];
      for (let i = 0; i <= 6; i++) pts.push([s.x - s.face * (i * 13 - 16), -(i === 6 ? 3 : 12 + ((i + (view.t >> 1)) % 2 ? 11 : -8))]);
      neon(c, pts, "#ff4fc8", 5);
      dot(c, pts[0][0], pts[0][1], 11, "rgba(255,120,220,.5)");
      dot(c, pts[0][0], pts[0][1], 6, "#ffffff");
    },
  });
  // A lighter shade of a colour, for the lit side of a puff.
  LO.mixTo = (hex, to = 255, k = 0.34) => `rgb(${[1, 3, 5].map((i) => Math.round(lerp(parseInt(hex.slice(i, i + 2), 16), to, k))).join()})`;
  Object.assign(LO.shotDust, {
    snowball: (v, s) => v.t % 2 || v.burst(s.x - s.face * s.r * 0.7, 8, 1, ["#ffffff", "#bfe9ff"], { a: s.face > 0 ? 2.5 : 0.6, spread: 1, v: 5, r: 4 }),
    iceblock: (v, s) => v.t % 4 || v.burst(s.x - s.face * 20, 5, 1, ["#ffffff", "#bfe9ff"], { a: s.face > 0 ? 2.6 : 0.5, spread: 0.8, v: 3, r: 3 }),
    spark: (v, s) => v.t % 2 || v.burst(s.x, 12, 1, ["#7ff6ff", "#ff4fc8"], { a: Math.PI / 2, spread: 2, v: 4, r: 2.6, life: 14 }),
    top: (v, s) => v.t % 5 || v.burst(s.x, 4, 1, "#e9d8c0", { v: 1.6, r: 4, g: 0, life: 14, kind: "puff" }),
  });

  // ------------------------------------------------- effects tied to a move
  const cord = (c, pts) => {
    for (const [w, col] of [[8, INK], [4.4, "#e2bd7a"]]) strokeLine(c, col, w, (c) => {
      c.moveTo(...pts[0]);
      for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
      c.lineTo(...pts.at(-1));
    });
  };
  const ring = (c, x, r, k, colors, squash = 0.62) => {
    c.globalAlpha = clamp(k, 0, 1);
    for (const [w, col] of [[15, INK], [10, colors[0]], [4, colors[1]]]) strokeLine(c, col, w * (0.4 + k * 0.6), (c) => c.ellipse(x, -78, r, r * squash, 0, 0, TAU));
    c.globalAlpha = 1;
  };
  Object.assign(LO.fxArt, {
    canopy(c, { f, behind }) {
      if (behind || f.id !== "t" || f.t < 7 || f.t > 20) return;
      const q = (f.t - 7) / 13;
      c.globalAlpha = 1 - q;
      for (const o of [0, 18])
        for (const [w, col] of [[11, INK], [6, o ? "#ffffff" : "#d9b3ff"]]) strokeLine(c, col, w * (1 - q * 0.6), (c) => {
          const x = f.x + f.face * (112 + q * 46 + o);
          c.moveTo(x - f.face * 22, -170);
          c.quadraticCurveTo(x + f.face * 24, -96, x - f.face * 22, -20);
        });
      c.globalAlpha = 1;
    },
    lash(c, { f, fig, behind, at }) {
      if (behind || f.t < 12 || f.t > 29) return;
      const from = at(past(fig.k.en, fig.k.wn, 6));
      const q = clamp((f.t - 11) / 4, 0, 1);
      const fall = clamp((f.t - 18) / 10, 0, 1);
      const L = 88 * q * (1 - fall * 0.3);
      const pts = [];
      for (let i = 0; i <= 6; i++) pts.push([from[0] + f.face * L * (i / 6), from[1] - Math.sin((i / 6) * 5 + f.t * 0.7) * 13 * (1 - q * 0.6) + (i / 6) ** 2 * 60 * fall]);
      cord(c, pts);
      if (f.t < 19) dot(c, ...pts.at(-1), 7, "#fff3d6", 2.4);
    },
    rope(c, { f, fig, behind, at, view }) {
      if (behind || f.t < 13 || f.t > 38) return;
      const from = at(past(fig.k.en, fig.k.wn, 6));
      const foe = view.g.other(f);
      const reach = 250 * clamp((f.t - 12) / 5, 0, 1) * (f.connected ? 1 : clamp((36 - f.t) / 12, 0, 1));
      const caught = f.connected && f.t > 15;
      const to = caught ? [foe.x, -(foe.y + 92)] : [f.x + f.face * Math.max(50, reach), -88];
      const slack = caught ? 3 : 15;
      const pts = [];
      for (let i = 0; i <= 8; i++) pts.push([lerp(from[0], to[0], i / 8), lerp(from[1], to[1], i / 8) - Math.sin((i / 8) * Math.PI * 3 + f.t * 0.5) * slack * Math.sin((i / 8) * Math.PI)]);
      cord(c, pts);
      if (caught) for (const y of [-7, 5]) for (const [w, col] of [[8, INK], [4.4, "#e2bd7a"]]) strokeLine(c, col, w, (c) => c.ellipse(to[0], to[1] + y, foe.def.width * 0.95, 9, 0, 0, TAU));
      else local(c, to, 0, (c) => { for (const [w, col] of [[8, INK], [4.4, "#e2bd7a"]]) strokeLine(c, col, w, (c) => c.ellipse(f.face * 14, 0, 16, 11, 0, 0, TAU)); });
    },
    frost(c, { f, behind, view }) {
      if (behind || f.t < 13 || f.t > 40) return;
      const s = f.def.body.scale;
      const k = clamp((f.t - 12) / 7, 0, 1);
      const out = clamp((40 - f.t) / 10, 0, 1);
      c.globalAlpha = out * 0.92;
      const puff = (grow, col, dx, dy, q) => {
        for (let i = 0; i < 8; i++) {
          const u = (i + 0.6) / 8;
          const a = view.t * 0.08 + i * 1.9;
          dot(c, f.x + f.face * (36 + u * 122 * s * k) + dx, -86 + Math.sin(a) * 50 * u * k + dy, (13 + u * 22) * k * q + grow, col);
        }
      };
      puff(3, INK, 0, 0, 1);
      puff(0, "#8fd0f2", 0, 0, 1);
      puff(0, "#f4fbff", 3, -5, 0.66);
      strokeLine(c, "#ffffff", 3, (c) => {
        for (let i = 0; i < 4; i++) {
          const x = f.x + f.face * (60 + i * 30) * k;
          const y = -60 - ((i * 47 + view.t * 2) % 80);
          for (let q = 0; q < 3; q++) (c.moveTo(x - Math.cos(q * 1.05) * 7, y - Math.sin(q * 1.05) * 7), c.lineTo(x + Math.cos(q * 1.05) * 7, y + Math.sin(q * 1.05) * 7));
        }
      });
      c.globalAlpha = 1;
    },
    boom(c, { f, behind }) {
      if (!behind || f.t < 13 || f.t > 34) return;
      const q = (f.t - 13) / 21;
      for (const lag of [0, 0.22]) if (q > lag) ring(c, f.x + f.face * 34, 36 + LO.easeOut(q - lag) * 118, 1 - q, ["#ff7a5a", "#fff3d6"]);
    },
    song(c, { f, behind }) {
      for (const [t, r] of [[10, 120], [21, 165], [32, 210], [43, 255], [58, 310]]) {
        const q = (f.t - t) / (t > 50 ? 22 : 15);
        if (q < 0 || q > 1) continue;
        if (behind) ring(c, f.x, 40 + LO.easeOut(q) * (r - 40), 1 - q, t > 50 ? ["#ffc93d", "#ffffff"] : ["#ff7a5a", "#ffe9b8"], 0.5);
        else
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * TAU + t;
            const d = 60 + LO.easeOut(q) * r * 0.8;
            c.globalAlpha = 1 - q;
            LO.quaver(c, f.x + Math.cos(a) * d, -110 + Math.sin(a) * d * 0.5, 11);
            c.globalAlpha = 1;
          }
      }
    },
    flash(c, { f, fig, behind, at }) {
      if (behind || f.t < 16 || f.t > 27) return;
      const p = at(past(fig.k.ef, fig.k.wf, 18));
      const q = (f.t - 16) / 11;
      c.globalAlpha = 1 - q;
      const star = (R, col) => {
        c.beginPath();
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * TAU + 0.13;
          const d = i % 2 ? R * 0.42 : R * (i % 4 ? 0.8 : 1.1);
          c[i ? "lineTo" : "moveTo"](p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d);
        }
        c.closePath();
        c.fillStyle = col;
        c.fill();
      };
      star(96 + q * 40, INK);
      star(90 + q * 40, "#ffe58a");
      star(60 + q * 26, "#ffffff");
      c.globalAlpha = 1;
    },
    neon(c, { f, behind, view }) {
      if (!behind || !f.trailAt) return;
      const pts = f.trailAt.map(([x, y]) => [x, -y]);
      if (f.t < 48) pts.push([f.x, -84]);
      if (pts.length < 2) return;
      const lit = f.t >= 60;
      const off = clamp((90 - f.t) / 14, 0, 1);
      line(c, INK, 13, ...pts);
      neon(c, pts, lit ? "#ff4fc8" : "#3fe6f5", lit ? 7 + Math.sin(view.t) * 1.5 : 4.4, off);
      if (!lit || f.t > 80) return;
      const k = 1 - (f.t - 60) / 20;
      for (let i = 0; i < 7; i++) {
        const a = [f.x + (i - 3) * 130, -300];
        const jag = [a, [a[0] + 24, -190], [a[0] - 20, -150], [a[0] + 14, -60], [a[0], 0]];
        neon(c, jag, i % 2 ? "#ff4fc8" : "#3fe6f5", 5 * k + 1, k);
      }
    },
  });
  LO.quaver = (c, x, y, r) => {
    for (const [w, col] of [[7, INK], [3.4, "#ffc93d"]]) {
      line(c, col, w, [x + r * 0.7, y], [x + r * 0.7, y - r * 2.4], [x + r * 1.7, y - r * 1.8]);
      shape(c, col, (c) => c.ellipse(x, y, r * 0.72 + (w > 5 ? 2 : 0), r * 0.54 + (w > 5 ? 2 : 0), -0.3, 0, TAU), 0);
    }
  };

  // ------------------------------------------------- what the view hears
  Object.assign(LO.hear, {
    dazzle(v) {
      v.flash = 0.7;
      LO.audio.play("crack", 0.6, 1.8);
    },
    turned(v, e) {
      LO.audio.play("guard", 1, 0.8);
      LO.audio.play("flap", 0.8, 1.3);
      v.stars.push({ x: e.x, y: Math.max(20, e.y), t: 0, big: true, color: "#d9b3ff", turn: 0.4 });
    },
    shatter(v, e) {
      LO.audio.play("split", 0.6, 1.5);
      LO.audio.play("ice", 1, e.big ? 0.8 : 1.1);
      v.burst(e.x, e.y, e.big ? 26 : 13, ["#ffffff", "#bfe9ff", "#6fb8e0"], { a: Math.PI / 2, spread: 3.6, v: e.big ? 11 : 8, r: e.big ? 7 : 5 });
      if (e.big) v.shake = Math.max(v.shake, 8);
    },
    spice(v, e) {
      LO.audio.play("poof", 1, e.big ? 0.7 : 1);
      v.shake = Math.max(v.shake, e.big ? 9 : 4);
      v.burst(e.x, 60, 14, [SPICE[e.n], "#ffe07a"], { a: Math.PI / 2, spread: 2.6, v: 9, r: 4.4, g: 0.12, life: 34 });
    },
    poof(v, e) {
      LO.audio.play("poof", 1, 1.2);
      v.burst(e.x, e.y, 20, ["#f7a823", "#ffd24a", "#c98a12"], { v: 5, r: 15, g: 0, life: 24, kind: "puff" });
      v.burst(e.x, e.y, 10, ["#ffd24a", "#fff3d6"], { v: 6, r: 3.4, life: 24 });
    },
    tap: () => LO.audio.play("tap", 1),
    beat(v, e) {
      LO.audio.play(e.zap ? "zap" : "boom", 1, e.zap ? 0.7 : e.size > 8 ? 0.8 : 1.1);
      if (e.zap) v.flash = Math.max(v.flash, 0.5);
      v.shake = Math.max(v.shake, e.size);
      v.cheer = Math.max(v.cheer, 1);
    },
  });
}
