// What each fighter looks like. All of it is drawn with paths: no pictures.
{
  const { TAU, lerp } = LO;
  const { INK, capsule, limb, shape, dot, poly, local, inside, strokeLine, ribbon } = LO.draw;
  const angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const past = (a, b, d) => {
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [b[0] + ((b[0] - a[0]) / n) * d, b[1] + ((b[1] - a[1]) / n) * d];
  };

  // ------------------------------------------------------------------ parts
  const torsoPath = (B) => (c) => {
    const L = B.torso;
    c.moveTo(-B.hip, -7);
    c.bezierCurveTo(-B.hip - 1, L * 0.3, -B.chest - 1, L * 0.45, -B.chest * 0.96, L * 0.8);
    c.quadraticCurveTo(-B.chest * 0.8, L + 3, -5, L + 4);
    c.lineTo(6, L + 4);
    c.quadraticCurveTo(B.chest * 0.85, L + 2, B.chest * 0.98, L * 0.78);
    c.bezierCurveTo(B.chest + 3, L * 0.55, B.belly + 4, L * 0.42, B.belly, L * 0.2);
    c.quadraticCurveTo(B.belly, 0, B.hip, -7);
    c.quadraticCurveTo(0, -15, -B.hip, -7);
    c.closePath();
  };
  const torso = (c, k, B, dark, base, dress) =>
    local(c, k.hip, Math.atan2(-k.up[0], k.up[1]), (c) => {
      const path = torsoPath(B);
      shape(c, dark, path);
      inside(c, path, (c) => {
        c.translate(5, 3);
        shape(c, base, path, 0);
        c.translate(-5, -3);
        dress?.(c, B.torso);
      });
    });

  const foot = (c, at, toe, size, dark, base, sole) =>
    local(c, at, toe, (c) => {
      c.scale(size, size);
      const path = (c) => {
        c.moveTo(-9, 5);
        c.lineTo(7, 5);
        c.quadraticCurveTo(12, 0, 21, -3);
        c.quadraticCurveTo(26, -9, 20, -10);
        c.lineTo(-10, -10);
        c.quadraticCurveTo(-13, -3, -9, 5);
        c.closePath();
      };
      shape(c, dark, path);
      inside(c, path, (c) => {
        c.fillStyle = base;
        c.fillRect(-14, -5, 44, 14);
        c.fillStyle = sole;
        c.fillRect(-14, -11, 44, 4);
      });
    });

  const fist = (c, from, at, r, dark, base) => {
    const p = past(from, at, r * 0.55);
    limb(c, [[p, r, [p[0] + 0.1, p[1]], r]], dark, base);
    local(c, p, angle(from, at), (c) =>
      strokeLine(c, dark, 1.8, (c) => {
        c.moveTo(r * 0.55, r * 0.5);
        c.lineTo(r * 0.75, -r * 0.1);
        c.moveTo(r * 0.2, r * 0.1);
        c.lineTo(r * 0.7, -r * 0.45);
      }),
    );
    return p;
  };

  // A three-quarter face looking right. R is the head's radius.
  const face = (c, fig, R, o) => {
    const m = fig.pose.m;
    const shut = fig.blink < 0 || m === "out";
    const path = (c) => {
      const j = o.jaw || 1;
      c.moveTo(-0.8 * R, 0.3 * R);
      c.bezierCurveTo(-0.84 * R, 1.12 * R, 0.78 * R, 1.18 * R, 0.86 * R, 0.34 * R);
      c.bezierCurveTo(0.92 * R, 0.08 * R, 0.86 * R, -0.3 * R, 0.78 * R * j, -0.52 * R);
      c.bezierCurveTo(0.68 * R * j, -0.9 * R, 0.46 * R, -1.02 * R, 0.22 * R, -1.02 * R);
      c.bezierCurveTo(-0.24 * R * j, -1.02 * R, -0.72 * R * j, -0.62 * R, -0.8 * R, 0.3 * R);
      c.closePath();
    };
    shape(c, o.dark, path);
    inside(c, path, (c) => {
      c.beginPath();
      c.ellipse(0.24 * R, 0.1 * R, 0.86 * R, 1.06 * R, 0, 0, TAU);
      c.fillStyle = o.base;
      c.fill();
      if (o.cheek) {
        c.globalAlpha = 0.35;
        dot(c, 0.08 * R, -0.3 * R, 0.2 * R, o.cheek);
        dot(c, 0.76 * R, -0.3 * R, 0.14 * R, o.cheek);
        c.globalAlpha = 1;
      }
    });
    // ear
    shape(c, o.base, (c) => c.ellipse(-0.46 * R, 0, 0.17 * R, 0.25 * R, 0.1, 0, TAU), 2);
    strokeLine(c, o.dark, 1.6, (c) => c.arc(-0.45 * R, 0, 0.09 * R, 0.5, 4));
    // eyes
    const squint = m === "fierce" ? 0.72 : m === "glad" ? 0.4 : m === "calm" ? 0.86 : 1;
    for (const [x, w] of [[0.2, 0.19], [0.66, 0.14]]) {
      if (m === "glad" || shut) {
        strokeLine(c, INK, 2.4, (c) =>
          m === "out"
            ? (c.moveTo((x - w) * R, 0.2 * R), c.lineTo((x + w) * R, -0.08 * R), c.moveTo((x - w) * R, -0.08 * R), c.lineTo((x + w) * R, 0.2 * R))
            : m === "glad"
              ? c.arc(x * R, -0.02 * R, w * R, 0.3, Math.PI - 0.3)
              : (c.moveTo((x - w) * R, 0.02 * R), c.lineTo((x + w) * R, 0.02 * R)),
        );
        continue;
      }
      shape(c, "#fff8ec", (c) => c.ellipse(x * R, 0.06 * R, w * R, 0.2 * R * squint, 0, 0, TAU), 1.5);
      dot(c, (x + 0.05) * R, 0.05 * R, 0.1 * R, o.eye || "#2a1610");
      dot(c, (x + 0.08) * R, 0.1 * R, 0.035 * R, "#fff");
    }
    // brows
    const tilt = m === "fierce" ? -0.16 : m === "hurt" ? 0.16 : 0;
    const lift = m === "glad" ? 0.1 : m === "fierce" ? -0.07 : 0;
    strokeLine(c, o.brow || INK, o.browW || 3.4, (c) => {
      c.moveTo(0, (0.36 + lift - tilt) * R);
      c.quadraticCurveTo(0.18 * R, (0.46 + lift - tilt * 0.4) * R, 0.4 * R, (0.34 + lift + tilt) * R);
      c.moveTo(0.56 * R, (0.34 + lift + tilt) * R);
      c.quadraticCurveTo(0.7 * R, (0.44 + lift) * R, 0.84 * R, (0.34 + lift - tilt * 0.8) * R);
    });
    // nose
    strokeLine(c, o.line || INK, 2, (c) => {
      c.moveTo(0.52 * R, 0.02 * R);
      c.quadraticCurveTo(0.62 * R, -0.2 * R, 0.66 * R, -0.24 * R);
      c.quadraticCurveTo(0.6 * R, -0.34 * R, 0.46 * R, -0.3 * R);
    });
    // mouth
    if (m === "fierce" || m === "hurt") {
      shape(c, "#5a1420", (c) => {
        c.moveTo(0.2 * R, -0.52 * R);
        c.quadraticCurveTo(0.44 * R, (m === "hurt" ? -0.4 : -0.5) * R, 0.64 * R, -0.5 * R);
        c.quadraticCurveTo(0.56 * R, (m === "hurt" ? -0.84 : -0.72) * R, 0.4 * R, (m === "hurt" ? -0.84 : -0.74) * R);
        c.quadraticCurveTo(0.24 * R, -0.72 * R, 0.2 * R, -0.52 * R);
      }, 1.4);
      strokeLine(c, "#fff8ec", 2.6, (c) => {
        c.moveTo(0.28 * R, -0.55 * R);
        c.lineTo(0.57 * R, -0.54 * R);
      });
    } else if (m === "glad") {
      shape(c, "#7a1c28", (c) => {
        c.moveTo(0.14 * R, -0.46 * R);
        c.quadraticCurveTo(0.44 * R, -0.56 * R, 0.7 * R, -0.42 * R);
        c.quadraticCurveTo(0.58 * R, -0.84 * R, 0.4 * R, -0.82 * R);
        c.quadraticCurveTo(0.2 * R, -0.78 * R, 0.14 * R, -0.46 * R);
      }, 1.4);
      strokeLine(c, "#fff8ec", 3, (c) => {
        c.moveTo(0.24 * R, -0.52 * R);
        c.lineTo(0.62 * R, -0.5 * R);
      });
    } else
      strokeLine(c, o.line || INK, 2.2, (c) => {
        c.moveTo(0.24 * R, -0.58 * R);
        c.quadraticCurveTo(0.44 * R, -0.66 * R, 0.64 * R, -0.54 * R);
      });
  };
  const head = (c, fig, fn) => local(c, fig.k.head, fig.k.tilt, (c) => fn(c, fig.def.body.head));
  const neck = (c, k, r, dark, base) => limb(c, [[k.neck, r, [lerp(k.neck[0], k.head[0], 0.5), lerp(k.neck[1], k.head[1], 0.5)], r]], dark, base);

  const leg = (c, k, far, B, thigh, shin, cuff) => {
    const [h, n, a] = far ? [k.hf, k.kf, k.af] : [k.hn, k.kn, k.an];
    const [rt, rc] = B.limb;
    const [d1, b1] = thigh;
    const [d2, b2] = shin;
    if (d1 === d2) limb(c, [[h, rt, n, rc + 1.5], [n, rc + 1.5, a, cuff || rc * 0.72]], d1, b1);
    else {
      limb(c, [[n, rc, a, rc * 0.62]], d2, b2);
      limb(c, [[h, rt, past(h, n, 5), rc + 3]], d1, b1);
    }
  };
  const arm = (c, k, far, B, upper, fore) => {
    const [s, e, w] = far ? [k.sf, k.ef, k.wf] : [k.sn, k.en, k.wn];
    const [, , ra, rf, rw] = B.limb;
    if (upper[0] === fore[0]) limb(c, [[s, ra, e, rf * 0.88], [e, rf * 0.95, w, rw * 0.8]], upper[0], upper[1]);
    else {
      limb(c, [[e, rf * 0.9, w, rw * 0.8]], fore[0], fore[1]);
      const mid = [lerp(s[0], e[0], 0.62), lerp(s[1], e[1], 0.62)];
      limb(c, [[s, ra * 0.86, e, rf * 0.88]], fore[0], fore[1]);
      limb(c, [[s, ra + 1.5, mid, ra + 2.5]], upper[0], upper[1]);
    }
  };
  const chain = (fig, name) => {
    const c = fig.chains.find((c) => c.name === name);
    return fig.clothFor(c);
  };

  // ----------------------------------------------------------------- props
  const mug = (c, at, ang, full = true) =>
    local(c, at, ang, (c) => {
      strokeLine(c, INK, 7, (c) => c.arc(-11, 2, 8, 1.2, 5));
      strokeLine(c, "#b9c4cc", 2.6, (c) => c.arc(-11, 2, 8, 1.2, 5));
      const body = (c) => poly(c, [[-9, -13], [9, -13], [12, 16], [-12, 16]]);
      shape(c, "#8494a1", (c) => (body(c), c.closePath()));
      shape(c, "#d9e2e7", (c) => (poly(c, [[1, -13], [9, -13], [12, 16], [2, 16]]), c.closePath()), 0);
      strokeLine(c, "#5f6d7a", 1.6, (c) => (c.moveTo(-10, 6), c.lineTo(11, 6)));
      shape(c, full ? "#b06a34" : "#4d5a66", (c) => c.ellipse(0, 16, 12, 4, 0, 0, TAU), 2);
      if (full) shape(c, "#f0d2a4", (c) => c.ellipse(-2, 16.6, 6, 1.8, 0, 0, TAU), 0);
    });

  LO.durianBall = (c, r, spin = 0) => {
    const n = 15;
    const spike = (R, q) => (c) => {
      for (let i = 0; i < n * 2; i++) {
        const a = (i / (n * 2)) * TAU + spin;
        const d = i % 2 ? R : R * q;
        c[i ? "lineTo" : "moveTo"](Math.cos(a) * d, Math.sin(a) * d);
      }
      c.closePath();
    };
    shape(c, "#5c7a1d", spike(r * 0.92, 1.34));
    shape(c, "#9dbb35", (c) => c.arc(r * 0.16, r * 0.18, r * 0.76, 0, TAU), 0);
    for (const [q, m, o] of [[0.62, 9, 0], [0.3, 5, 0.5]])
      for (let i = 0; i < m; i++) {
        const a = (i / m) * TAU + spin + o;
        local(c, [Math.cos(a) * r * q, Math.sin(a) * r * q], a, (c) => {
          shape(c, "#6f8f22", (c) => (poly(c, [[-r * 0.12, -r * 0.17], [r * 0.24, 0], [-r * 0.12, r * 0.17]]), c.closePath()), 0);
          shape(c, "#d2e268", (c) => (poly(c, [[-r * 0.12, r * 0.02], [r * 0.24, 0], [-r * 0.12, r * 0.17]]), c.closePath()), 0);
        });
      }
  };

  // The moon kite, about 100 units across, flying to the right.
  LO.moonKite = (c, s = 1, flap = 0) => {
    c.save();
    c.scale(s, s);
    strokeLine(c, INK, 6, (c) => (c.moveTo(-34, 0), c.lineTo(46, 0)));
    // lower crescent
    const moon = (c) => {
      c.moveTo(-14, 40);
      c.bezierCurveTo(-52, 34, -52, -34, -14, -40);
      c.bezierCurveTo(-26, -22, -26, 22, -14, 40);
      c.closePath();
    };
    shape(c, "#8d1457", moon);
    inside(c, moon, (c) => {
      dot(c, -38, 0, 9, "#ffc93d");
      dot(c, -38, 0, 4, "#e0337f");
      for (const y of [-26, 26]) dot(c, -28, y, 4.5, "#36c4b4");
    });
    // main wing
    const wing = (c) => {
      c.moveTo(46, 0);
      c.bezierCurveTo(40, 12, 28, 30 + flap, 2, 58 + flap);
      c.bezierCurveTo(-4, 34, -10, 14, -12, 0);
      c.bezierCurveTo(-10, -14, -4, -34, 2, -58 - flap);
      c.bezierCurveTo(28, -30 - flap, 40, -12, 46, 0);
      c.closePath();
    };
    shape(c, "#e0337f", wing);
    inside(c, wing, (c) => {
      c.fillStyle = "#ff6aa8";
      c.fillRect(-20, 0, 80, 80);
      for (const q of [1, -1]) {
        shape(c, "#ffc93d", (c) => c.ellipse(8, 27 * q, 6, 13, 0.4 * q, 0, TAU), 0);
        shape(c, "#5b1a7a", (c) => c.ellipse(8, 27 * q, 2.6, 7, 0.4 * q, 0, TAU), 0);
        dot(c, 22, 13 * q, 4.5, "#36c4b4");
      }
      dot(c, 8, 0, 8, "#ffc93d");
      dot(c, 8, 0, 4, "#5b1a7a");
    });
    strokeLine(c, "#f4d8a0", 2.4, (c) => (c.moveTo(-34, 0), c.lineTo(46, 0)));
    c.restore();
  };

  const fan = (c, at, ang) =>
    local(c, at, ang, (c) => {
      limb(c, [[[-6, 0], 3, [14, 0], 3]], "#6b3f1c", "#a8692f", 2.4);
      const leaf = (c) => {
        c.moveTo(8, 0);
        c.bezierCurveTo(8, 26, 34, 36, 54, 20);
        c.quadraticCurveTo(62, 4, 58, -8);
        c.bezierCurveTo(50, -34, 12, -30, 8, 0);
        c.closePath();
      };
      shape(c, "#b98532", leaf);
      inside(c, leaf, (c) => {
        c.fillStyle = "#e9bd5d";
        c.fillRect(0, 0, 70, 50);
        strokeLine(c, "#94651f", 1.7, (c) => {
          for (let i = -4; i <= 4; i++) {
            c.moveTo(8, 0);
            c.lineTo(66, i * 11);
          }
        });
        strokeLine(c, "#ea5b1c", 3.4, (c) => c.arc(8, 0, 43, -1.2, 1.2));
      });
    });

  const skewers = (c, at, ang, hot) =>
    local(c, at, ang, (c) => {
      for (const a of [-0.17, 0.17, 0]) {
        c.save();
        c.rotate(a);
        strokeLine(c, INK, 5, (c) => (c.moveTo(-10, 0), c.lineTo(50, 0)));
        strokeLine(c, "#e8cf9a", 2, (c) => (c.moveTo(-10, 0), c.lineTo(50, 0)));
        for (let i = 0; i < 4; i++) {
          shape(c, i % 2 ? "#8a4318" : "#a95a20", (c) => c.ellipse(16 + i * 8.4, 0, 5.4, 5, 0, 0, TAU), 1.8);
          dot(c, 17 + i * 8.4, 1.8, 1.7, hot ? "#ffd36b" : "#e39a4a");
        }
        c.restore();
      }
    });

  // --------------------------------------------------------------- fighters
  const strikeWith = (map, reach) => (f, k) => {
    const id = f.id === "q" && f.chain % 2 === 1 ? "q2" : f.id;
    const m = map[id];
    if (!m) return null;
    const [part, from, to] = m;
    if (f.t < from || f.t > to) return null;
    const [a, b] = { n: [k.en, k.wn], f: [k.ef, k.wf], nf: [k.kn, k.an], ff: [k.kf, k.af] }[part];
    return past(a, b, reach);
  };

  LO.parts = { angle, past, torso, torsoPath, foot, fist, face, head, neck, leg, arm, chain, strikeWith };
  // Drawings, sounds and dust that later files add for their own fighters.
  Object.assign(LO, { shotArt: {}, fxArt: {}, shotDust: {}, hear: {} });

  Object.assign(LO.fighters.tarik, {
    art: {
      strike: strikeWith({ q: ["f", 3, 9], q2: ["n", 3, 9], h: ["n", 12, 21], lq: ["f", 4, 9], lh: ["n", 10, 18], aq: ["f", 3, 9], ah: ["n", 8, 16] }, 18),
      cloth: [
        { name: "front", n: 5, len: 9, from: (k) => [k.neck[0] + 11, k.neck[1] - 6], w: 6 },
        { name: "back", n: 6, len: 9, from: (k) => [k.neck[0] - 13, k.neck[1] - 5], w: 6, wind: 0.2 },
      ],
      draw(c, fig) {
        const { k, f } = fig;
        const B = fig.def.body;
        const [sd, sb] = ["#7a4528", "#ab6a40"];
        const cloth = ["#2b4a78", "#3f6fa6"];
        const pouring = f.state === "win" || (f.id === "t" && f.t > 13 && f.t < 34) || f.id === "s";
        const a = angle(k.ef, k.wf);
        ribbon(c, chain(fig, "back"), 7, 8, "#b8322c", "#f2ead8");
        arm(c, k, true, B, ["#c9bfae", "#f4ecdc"], [sd, sb]);
        mug(c, past(k.ef, k.wf, 11), f.state === "win" ? 0 : a * 0.5, true);
        fist(c, k.ef, k.wf, 8.5, sd, sb);
        for (const far of [true, false]) {
          leg(c, k, far, B, ["#27324a", "#3a4a69"], ["#27324a", "#3a4a69"], 8);
          foot(c, far ? k.af : k.an, k.toe[far ? 1 : 0], 1, "#2a1a16", "#5a3a2a", "#e8d9b8");
        }
        torso(c, k, B, "#c9bfae", "#f7f0e2", (c, L) => {
          // checked apron
          shape(c, cloth[0], (c) => (poly(c, [[-3, L * 0.72], [B.chest, L * 0.72], [B.belly + 9, -16], [-10, -16]]), c.closePath()), 2);
          c.fillStyle = cloth[1];
          c.fillRect(4, -16, 40, L * 0.72 + 14);
          strokeLine(c, "#9fc4e6", 1.5, (c) => {
            for (let y = -8; y < L * 0.7; y += 9) (c.moveTo(-10, y), c.lineTo(40, y));
            for (let x = 0; x < 34; x += 9) (c.moveTo(x, -16), c.lineTo(x, L * 0.7));
          });
          strokeLine(c, INK, 3, (c) => (c.moveTo(-B.hip - 6, L * 0.2), c.quadraticCurveTo(0, L * 0.12, B.belly + 8, L * 0.2)));
        });
        // hem of the apron, over the legs
        const hem = [[k.hip[0] - 4, k.hip[1] + 6], [k.hip[0] + 21, k.hip[1] + 4], [lerp(k.hip[0], k.kf[0], 0.75) + 13, lerp(k.hip[1], k.kf[1], 0.78)], [lerp(k.hip[0], k.kn[0], 0.6) + 4, lerp(k.hip[1], k.kn[1], 0.78)]];
        shape(c, cloth[0], (c) => (poly(c, hem), c.closePath()));
        inside(c, (c) => (poly(c, hem), c.closePath()), (c) => {
          c.translate(5, 2);
          shape(c, cloth[1], (c) => (poly(c, hem), c.closePath()), 0);
          strokeLine(c, "#9fc4e6", 1.5, (c) => {
            for (let i = 1; i < 4; i++) {
              const q = i / 4;
              c.moveTo(lerp(hem[0][0], hem[1][0], q), hem[0][1]);
              c.lineTo(lerp(hem[3][0], hem[2][0], q), hem[3][1]);
              c.moveTo(lerp(hem[0][0], hem[3][0], q), lerp(hem[0][1], hem[3][1], q));
              c.lineTo(lerp(hem[1][0], hem[2][0], q), lerp(hem[1][1], hem[2][1], q));
            }
          });
        });
        neck(c, k, 7.5, sd, sb);
        head(c, fig, (c, R) => {
          // hair, swept back
          shape(c, "#241822", (c) => {
            c.moveTo(0.78 * R, 0.56 * R);
            c.bezierCurveTo(0.7 * R, 1.42 * R, -0.5 * R, 1.42 * R, -0.98 * R, 0.62 * R);
            c.bezierCurveTo(-1.16 * R, 0.1 * R, -0.98 * R, -0.34 * R, -0.62 * R, -0.42 * R);
            c.lineTo(-0.3 * R, 0.4 * R);
            c.closePath();
          });
          face(c, fig, R, { dark: sd, base: sb, jaw: 0.94, browW: 4 });
          shape(c, "#241822", (c) => {
            c.moveTo(0.82 * R, 0.5 * R);
            c.bezierCurveTo(0.84 * R, 1.26 * R, -0.3 * R, 1.34 * R, -0.86 * R, 0.66 * R);
            c.bezierCurveTo(-0.7 * R, 0.4 * R, -0.62 * R, 0.24 * R, -0.52 * R, 0.24 * R);
            c.bezierCurveTo(-0.36 * R, 0.66 * R, 0.3 * R, 0.78 * R, 0.82 * R, 0.5 * R);
            c.closePath();
          }, 2);
          strokeLine(c, "#5b4660", 2.4, (c) => (c.moveTo(-0.5 * R, 0.86 * R), c.quadraticCurveTo(0, 1.12 * R, 0.5 * R, 0.86 * R)));
          // moustache with turned-up ends
          shape(c, "#241822", (c) => {
            c.moveTo(0.48 * R, -0.36 * R);
            c.quadraticCurveTo(0.2 * R, -0.36 * R, 0.02 * R, -0.5 * R);
            c.quadraticCurveTo(-0.08 * R, -0.5 * R, -0.06 * R, -0.34 * R);
            c.quadraticCurveTo(-0.22 * R, -0.62 * R, 0.1 * R, -0.64 * R);
            c.quadraticCurveTo(0.36 * R, -0.62 * R, 0.5 * R, -0.5 * R);
            c.quadraticCurveTo(0.72 * R, -0.62 * R, 0.92 * R, -0.52 * R);
            c.quadraticCurveTo(1.04 * R, -0.42 * R, 0.96 * R, -0.3 * R);
            c.quadraticCurveTo(0.86 * R, -0.44 * R, 0.76 * R, -0.42 * R);
            c.quadraticCurveTo(0.62 * R, -0.34 * R, 0.48 * R, -0.36 * R);
          }, 0);
        });
        // towel round the neck
        limb(c, [[[k.neck[0] - 13, k.neck[1] - 3], 6.5, [k.neck[0] + 12, k.neck[1] - 4], 6.5]], "#b8322c", "#f2ead8");
        ribbon(c, chain(fig, "front"), 7, 7.5, "#b8322c", "#f2ead8");
        arm(c, k, false, B, ["#c9bfae", "#f4ecdc"], [sd, sb]);
        const an = angle(k.en, k.wn);
        mug(c, past(k.en, k.wn, 11), pouring ? an - 2.5 : an * 0.5, !pouring);
        fist(c, k.en, k.wn, 9, sd, sb);
      },
    },
  });

  Object.assign(LO.fighters.duri, {
    art: {
      strike: strikeWith({ q: ["f", 4, 10], q2: ["n", 4, 10], h: ["f", 15, 26], lq: ["ff", 4, 9], lh: ["f", 12, 21], aq: ["ff", 3, 9], ah: ["f", 7, 16], counter: ["f", 1, 12] }, 14),
      cloth: [
        { name: "scarf", n: 5, len: 9, from: (k) => [k.neck[0] - 20, k.neck[1] - 2], wind: 0.25 },
        { name: "scarf2", n: 4, len: 9, from: (k) => [k.neck[0] - 18, k.neck[1] - 5], wind: 0.1 },
      ],
      draw(c, fig) {
        const { k, f } = fig;
        const B = fig.def.body;
        const [sd, sb] = ["#a8673f", "#d9985f"];
        const [td, tb] = ["#7c1f4a", "#b8336a"];
        const gauntlet = (from, at) => {
          const p = past(from, at, 7);
          local(c, p, angle(from, at), (c) => LO.durianBall(c, 17, 0.2));
          local(c, past(at, from, -6), angle(from, at), (c) => shape(c, "#6b4a22", (c) => c.rect(-6, -11, 9, 22), 2.6));
        };
        ribbon(c, chain(fig, "scarf"), 5, 8, "#b87a10", "#f6b92c");
        ribbon(c, chain(fig, "scarf2"), 5, 7, "#b87a10", "#f6b92c");
        arm(c, k, true, B, [td, tb], [sd, sb]);
        gauntlet(k.ef, k.wf);
        for (const far of [true, false]) {
          leg(c, k, far, B, ["#2c3a30", "#46604a"], ["#2c3a30", "#46604a"], 14);
          const a = far ? k.af : k.an;
          foot(c, a, k.toe[far ? 1 : 0], 1.25, "#9b7a12", "#f2c62e", "#6b4a12");
          const kn = far ? k.kf : k.kn;
          // rubber boot shaft
          const top = [lerp(a[0], kn[0], 0.42), lerp(a[1], kn[1], 0.42)];
          limb(c, [[a, 12, top, 15]], "#b8901a", "#f2c62e");
        }
        torso(c, k, B, td, tb, (c, L) => {
          for (const [x, y] of [[-20, 40], [-26, 18], [-12, 52], [4, 58], [-30, 34]]) dot(c, x, y, 3.6, "#ff9cc0");
          shape(c, "#c99a1c", (c) => (poly(c, [[0, L * 0.86], [B.chest + 10, L * 0.8], [B.belly + 14, -20], [-14, -20]]), c.closePath()), 2.4);
          c.fillStyle = "#ffd84a";
          c.fillRect(8, -22, 60, L * 0.84 + 20);
          shape(c, "#e9b62a", (c) => c.rect(12, 2, 22, 15), 2);
          strokeLine(c, INK, 3, (c) => (c.moveTo(-B.hip - 6, 12), c.quadraticCurveTo(-10, 6, 0, 8)));
        });
        const hem = [[k.hip[0] - 12, k.hip[1] - 2], [k.hip[0] + 32, k.hip[1] - 2], [k.hip[0] + 30 + (k.kf[0] - k.hip[0]) * 0.4, k.hip[1] - 32], [k.hip[0] - 8 + (k.kn[0] - k.hip[0]) * 0.2, k.hip[1] - 34]];
        const hp = (c) => {
          c.moveTo(...hem[0]);
          c.lineTo(...hem[1]);
          c.lineTo(...hem[2]);
          for (let i = 1; i <= 4; i++) {
            const x = lerp(hem[2][0], hem[3][0], i / 4);
            const y = lerp(hem[2][1], hem[3][1], i / 4);
            c.quadraticCurveTo(x + (hem[2][0] - hem[3][0]) / 8, y - 8, x, y);
          }
          c.closePath();
        };
        if (!(f.state === "down" || f.state === "air")) {
          shape(c, "#c99a1c", hp);
          inside(c, hp, (c) => (c.translate(8, 0), shape(c, "#ffd84a", hp, 0)));
        }
        neck(c, k, 11, sd, sb);
        head(c, fig, (c, R) => {
          // bun and hair
          dot(c, -0.86 * R, 0.2 * R, 0.46 * R, "#2b2230", 3);
          shape(c, "#2b2230", (c) => c.ellipse(-0.16 * R, 0.3 * R, 0.9 * R, 0.86 * R, 0, 0, TAU));
          face(c, fig, R, { dark: sd, base: sb, jaw: 1.12, cheek: "#e0563f", browW: 3.6, eye: "#2a1a10" });
          strokeLine(c, "#d8d0d4", 2, (c) => (c.moveTo(-0.7 * R, 0.4 * R), c.quadraticCurveTo(-0.6 * R, 0.1 * R, -0.62 * R, -0.12 * R)));
          dot(c, -0.46 * R, -0.34 * R, 3, "#ffd84a", 1.4);
          // wide straw hat
          shape(c, "#a9742a", (c) => c.ellipse(0.06 * R, 0.52 * R, 1.72 * R, 0.36 * R, 0.05, 0, TAU));
          shape(c, "#e6b75a", (c) => c.ellipse(0.12 * R, 0.6 * R, 1.62 * R, 0.27 * R, 0.05, 0, TAU), 0);
          shape(c, "#c9933e", (c) => {
            c.moveTo(-0.72 * R, 0.6 * R);
            c.bezierCurveTo(-0.7 * R, 1.34 * R, -0.4 * R, 1.5 * R, 0.1 * R, 1.48 * R);
            c.bezierCurveTo(0.62 * R, 1.48 * R, 0.86 * R, 1.24 * R, 0.86 * R, 0.62 * R);
            c.quadraticCurveTo(0.06 * R, 0.38 * R, -0.72 * R, 0.6 * R);
          });
          shape(c, "#efc66c", (c) => c.ellipse(0.3 * R, 1.06 * R, 0.42 * R, 0.28 * R, -0.2, 0, TAU), 0);
          strokeLine(c, "#b8336a", 5.4, (c) => (c.moveTo(-0.7 * R, 0.74 * R), c.quadraticCurveTo(0.06 * R, 0.54 * R, 0.84 * R, 0.76 * R)));
        });
        // knotted scarf
        limb(c, [[[k.neck[0] - 19, k.neck[1] - 3], 7, [k.neck[0] + 14, k.neck[1] - 6], 7]], "#b87a10", "#f6b92c");
        arm(c, k, false, B, [td, tb], [sd, sb]);
        gauntlet(k.en, k.wn);
      },
    },
  });

  Object.assign(LO.fighters.layang, {
    art: {
      strike: strikeWith({ q: ["f", 2, 8], q2: ["n", 2, 8], h: ["nf", 9, 18], lq: ["ff", 4, 9], lh: ["nf", 9, 17], aq: ["nf", 3, 9], ah: ["nf", 8, 16], d: ["ff", 4, 18], s: ["ff", 62, 80] }, 14),
      cloth: [
        { name: "sash", n: 8, len: 9.5, from: (k) => [k.hip[0] - 15, k.hip[1] + 6], wind: 0.5, g: 0.42 },
        { name: "sash2", n: 7, len: 9, from: (k) => [k.hip[0] - 13, k.hip[1] + 3], wind: 0.3, g: 0.5 },
        { name: "band", n: 6, len: 8, from: (k) => [k.head[0] - 17, k.head[1] + 7], wind: 0.6, g: 0.4 },
      ],
      draw(c, fig) {
        const { k, f } = fig;
        const B = fig.def.body;
        const [sd, sb] = ["#96583a", "#c98656"];
        const [td, tb] = ["#2e1a5e", "#4b2f94"];
        // The kite rides on the back until it is thrown.
        const away = (f.id === "t" && f.t > 12) || fig.kiteOut;
        if (!away) {
          const open = f.id === "d" || f.id === "s" ? 1 : 0;
          const up = Math.atan2(k.up[1], k.up[0]);
          local(c, [k.neck[0] - k.side[0] * (open ? 0 : 17) + k.up[0] * (open ? 26 : -14), k.neck[1] - k.side[1] * (open ? 0 : 17) + k.up[1] * (open ? 26 : -14)], up + (open ? 0.2 : 0.42), (c) => LO.moonKite(c, open ? 1.05 : 0.78, Math.sin(fig.clock / 4) * open * 4));
        }
        ribbon(c, chain(fig, "band"), 3.4, 4.6, "#b87a10", "#ffc93d", 2);
        ribbon(c, chain(fig, "sash2"), 5, 8, "#0f7f78", "#36c4b4");
        arm(c, k, true, B, [td, tb], [sd, sb]);
        limb(c, [[[lerp(k.ef[0], k.wf[0], 0.45), lerp(k.ef[1], k.wf[1], 0.45)], 7.6, k.wf, 6.6]], "#b87a10", "#ffc93d");
        fist(c, k.ef, k.wf, 7.6, sd, sb);
        for (const far of [true, false]) {
          const [n, a] = far ? [k.kf, k.af] : [k.kn, k.an];
          leg(c, k, far, B, ["#a3195c", "#e0337f"], [sd, sb]);
          limb(c, [[[lerp(n[0], a[0], 0.5), lerp(n[1], a[1], 0.5)], 8.4, a, 6.6]], "#b87a10", "#ffc93d");
          foot(c, a, k.toe[far ? 1 : 0], 0.9, "#1c5f5c", "#2f9c93", "#f4e2c0");
        }
        torso(c, k, B, td, tb, (c, L) => {
          strokeLine(c, "#ffc93d", 3, (c) => (c.moveTo(2, L + 6), c.quadraticCurveTo(12, L * 0.6, -2, L * 0.24)));
          for (const y of [0.42, 0.62, 0.82]) dot(c, 8 + (0.62 - y) * -4, L * y, 2.6, "#36c4b4");
          c.fillStyle = "#0f7f78";
          c.fillRect(-30, -4, 60, 15);
          c.fillStyle = "#36c4b4";
          c.fillRect(-12, -4, 60, 15);
          strokeLine(c, INK, 2.4, (c) => (c.moveTo(-30, 11), c.lineTo(30, 11), c.moveTo(-30, -4), c.lineTo(30, -4)));
        });
        ribbon(c, chain(fig, "sash"), 6, 9, "#0f7f78", "#36c4b4");
        neck(c, k, 6.6, sd, sb);
        head(c, fig, (c, R) => {
          shape(c, "#1f1830", (c) => {
            c.moveTo(0.6 * R, 0.9 * R);
            c.bezierCurveTo(0, 1.5 * R, -1.16 * R, 1.14 * R, -1.14 * R, 0.1 * R);
            c.bezierCurveTo(-1.2 * R, -0.5 * R, -1.06 * R, -0.78 * R, -1.16 * R, -1.02 * R);
            c.quadraticCurveTo(-0.5 * R, -0.96 * R, -0.34 * R, -0.5 * R);
            c.lineTo(0.2 * R, 0.4 * R);
            c.closePath();
          });
          face(c, fig, R, { dark: sd, base: sb, jaw: 0.9, cheek: "#e0337f", browW: 2.8 });
          // fringe cut on the slant
          shape(c, "#1f1830", (c) => {
            c.moveTo(0.9 * R, 0.38 * R);
            c.bezierCurveTo(1.0 * R, 1.2 * R, -0.1 * R, 1.44 * R, -0.8 * R, 0.9 * R);
            c.bezierCurveTo(-0.94 * R, 0.4 * R, -0.78 * R, -0.1 * R, -0.7 * R, -0.48 * R);
            c.quadraticCurveTo(-0.5 * R, 0.1 * R, -0.42 * R, 0.42 * R);
            c.lineTo(-0.2 * R, 0.62 * R);
            c.quadraticCurveTo(0.2 * R, 0.62 * R, 0.52 * R, 0.4 * R);
            c.lineTo(0.62 * R, 0.62 * R);
            c.closePath();
          }, 2);
          strokeLine(c, "#5a4a8c", 2.4, (c) => (c.moveTo(-0.44 * R, 0.98 * R), c.quadraticCurveTo(0.1 * R, 1.2 * R, 0.54 * R, 0.94 * R)));
          strokeLine(c, INK, 8, (c) => (c.moveTo(-0.86 * R, 0.42 * R), c.quadraticCurveTo(0, 1.02 * R, 0.86 * R, 0.6 * R)));
          strokeLine(c, "#ffc93d", 4.4, (c) => (c.moveTo(-0.86 * R, 0.42 * R), c.quadraticCurveTo(0, 1.02 * R, 0.86 * R, 0.6 * R)));
          dot(c, -0.46 * R, -0.32 * R, 2.6, "#36c4b4", 1.2);
        });
        arm(c, k, false, B, [td, tb], [sd, sb]);
        limb(c, [[[lerp(k.en[0], k.wn[0], 0.45), lerp(k.en[1], k.wn[1], 0.45)], 8, k.wn, 7]], "#b87a10", "#ffc93d");
        fist(c, k.en, k.wn, 8, sd, sb);
      },
    },
  });

  Object.assign(LO.fighters.bara, {
    art: {
      strike: strikeWith({ q: ["f", 3, 9], q2: ["n", 3, 9], h: ["n", 12, 22], lq: ["f", 4, 9], lh: ["f", 10, 18], aq: ["f", 3, 9], ah: ["n", 8, 16], t: ["n", 10, 26], d: ["f", 10, 26] }, 34),
      cloth: [
        { name: "tail", n: 6, len: 8.5, from: (k) => [k.head[0] - 19, k.head[1] + 5], wind: 0.45, g: 0.45 },
        { name: "tail2", n: 5, len: 8, from: (k) => [k.head[0] - 18, k.head[1] + 3], wind: 0.25, g: 0.55 },
        { name: "wrap", n: 5, len: 9, from: (k) => [k.hip[0] - 18, k.hip[1] + 2], wind: 0.1 },
      ],
      draw(c, fig) {
        const { k, f } = fig;
        const B = fig.def.body;
        const [sd, sb] = ["#643722", "#95583a"];
        const hot = f.id === "d" || f.id === "s" || f.id === "lh";
        ribbon(c, chain(fig, "tail"), 4.6, 6, "#a11d1d", "#e23b2e", 2.2);
        ribbon(c, chain(fig, "tail2"), 4.6, 6, "#a11d1d", "#e23b2e", 2.2);
        arm(c, k, true, B, [sd, sb], [sd, sb]);
        skewers(c, past(k.ef, k.wf, 8), angle(k.ef, k.wf), hot);
        limb(c, [[[lerp(k.ef[0], k.wf[0], 0.62), lerp(k.ef[1], k.wf[1], 0.62)], 10, k.wf, 9.2]], "#a11d1d", "#e23b2e");
        fist(c, k.ef, k.wf, 10, sd, sb);
        for (const far of [true, false]) {
          leg(c, k, far, B, ["#33302f", "#514c4a"], ["#33302f", "#514c4a"], 11);
          foot(c, far ? k.af : k.an, k.toe[far ? 1 : 0], 1.1, "#5c2d14", "#9a5428", "#2a1a16");
        }
        ribbon(c, chain(fig, "wrap"), 8, 11, "#b34a12", "#f0842c");
        torso(c, k, B, sd, sb, (c, L) => {
          // chest line, then a singlet cut wide at the shoulder
          strokeLine(c, sd, 2, (c) => (c.moveTo(2, L * 0.74), c.quadraticCurveTo(14, L * 0.62, 26, L * 0.72)));
          const vest = (c) => {
            poly(c, [[-B.chest - 6, -20], [B.chest + 12, -20], [B.chest + 8, L * 0.5], [B.chest * 0.62, L * 0.7], [B.chest * 0.5, L + 8], [B.chest * 0.2, L + 8]]);
            c.quadraticCurveTo(3, L * 0.62, -9, L + 8);
            poly2(c, [[-B.chest * 0.62, L + 8], [-B.chest * 0.66, L * 0.66], [-B.chest - 6, L * 0.44]]);
            c.closePath();
          };
          shape(c, "#26222c", vest, 2.4);
          inside(c, vest, (c) => {
            c.fillStyle = "#3f3949";
            c.fillRect(2, -20, 60, 100);
            strokeLine(c, "#f0842c", 2.6, (c) => {
              c.moveTo(14, L * 0.2);
              c.bezierCurveTo(4, L * 0.34, 18, L * 0.36, 13, L * 0.56);
              c.bezierCurveTo(26, L * 0.44, 26, L * 0.28, 14, L * 0.2);
            });
          });
          c.fillStyle = "#b34a12";
          c.fillRect(-40, -10, 80, 15);
          c.fillStyle = "#f0842c";
          c.fillRect(-10, -10, 80, 15);
          strokeLine(c, INK, 2.4, (c) => (c.moveTo(-40, 5), c.lineTo(50, 5)));
        });
        neck(c, k, 10, sd, sb);
        head(c, fig, (c, R) => {
          face(c, fig, R, { dark: sd, base: sb, jaw: 1.1, browW: 5 });
          // short boxed beard
          const beard = (c) => {
            c.moveTo(-0.66 * R, 0.02 * R);
            c.bezierCurveTo(-0.68 * R, -0.8 * R, -0.2 * R, -1.24 * R, 0.26 * R, -1.22 * R);
            c.bezierCurveTo(0.68 * R, -1.18 * R, 0.86 * R, -0.8 * R, 0.86 * R, -0.42 * R);
            c.quadraticCurveTo(0.66 * R, -0.36 * R, 0.5 * R, -0.38 * R);
            c.quadraticCurveTo(0.2 * R, -0.36 * R, 0.1 * R, -0.46 * R);
            c.quadraticCurveTo(-0.24 * R, -0.5 * R, -0.36 * R, -0.12 * R);
            c.lineTo(-0.4 * R, 0.1 * R);
            c.closePath();
          };
          shape(c, "#1c1218", beard, 1.6);
          const m = fig.pose.m;
          shape(c, m === "glad" || m === "fierce" ? "#fff3e0" : "#6b2a24", (c) => {
            c.moveTo(0.2 * R, -0.58 * R);
            c.quadraticCurveTo(0.44 * R, -0.62 * R, 0.68 * R, -0.54 * R);
            c.quadraticCurveTo(0.5 * R, (m === "glad" ? -0.86 : -0.74) * R, 0.2 * R, -0.58 * R);
          }, 1);
          // knotted headcloth
          const wrap = (c) => {
            c.moveTo(0.9 * R, 0.4 * R);
            c.bezierCurveTo(0.96 * R, 1.3 * R, -0.5 * R, 1.44 * R, -0.94 * R, 0.62 * R);
            c.quadraticCurveTo(-1.0 * R, 0.36 * R, -0.86 * R, 0.16 * R);
            c.quadraticCurveTo(0, 0.74 * R, 0.9 * R, 0.4 * R);
            c.closePath();
          };
          shape(c, "#a11d1d", wrap);
          inside(c, wrap, (c) => {
            c.translate(0.14 * R, 0.1 * R);
            shape(c, "#e23b2e", wrap, 0);
            for (const [x, y] of [[0.5, 0.74], [0.08, 0.94], [-0.36, 0.84], [-0.68, 0.5]]) dot(c, x * R, y * R, 2.6, "#ffd36b");
          });
          dot(c, -0.92 * R, 0.24 * R, 5.4, "#e23b2e", 2.4);
        });
        arm(c, k, false, B, [sd, sb], [sd, sb]);
        fan(c, past(k.en, k.wn, 6), angle(k.en, k.wn));
        limb(c, [[[lerp(k.en[0], k.wn[0], 0.62), lerp(k.en[1], k.wn[1], 0.62)], 10.4, k.wn, 9.6]], "#a11d1d", "#e23b2e");
        fist(c, k.en, k.wn, 10.4, sd, sb);
      },
    },
  });
  function poly2(c, pts) {
    pts.forEach((p) => c.lineTo(p[0], p[1]));
  }
}
