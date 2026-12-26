// The four places they meet. The still parts are painted once into layers;
// only the moving parts (lights, rain, crowd, sea) are drawn on every frame.
{
  const { TAU, lerp, rng } = LO;
  const X0 = -850;
  const Y0 = -1000;
  const W = 1700;
  const H = 1170;
  const EDGE = -52; // where the floor meets what stands behind it

  const grad = (c, y0, y1, stops) => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    stops.forEach(([k, v]) => g.addColorStop(k, v));
    return g;
  };
  const glow = (c, x, y, r, color, a = 1) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    c.globalAlpha = a;
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.globalAlpha = 1;
  };
  // The same glow kept as a small picture, for lights that are redrawn each frame.
  const lights = {};
  const shine = (c, x, y, r, color, a) => {
    const cv = (lights[color] ||= (() => {
      const s = LO.canvas(96, 96);
      glow(s.getContext("2d"), 48, 48, 48, color);
      return s;
    })());
    c.globalAlpha = a;
    c.drawImage(cv, x - r, y - r, r * 2, r * 2);
    c.globalAlpha = 1;
  };
  const rect = (c, x, y, w, h, fill) => {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  };
  const path = (c, fill, fn) => {
    c.beginPath();
    fn(c);
    c.fillStyle = fill;
    c.fill();
  };
  const line = (c, color, w, fn) => {
    c.beginPath();
    fn(c);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.lineCap = "round";
    c.stroke();
  };
  const layer = (scale, par, paint) => {
    const cv = LO.canvas(W * scale, H * scale);
    const c = cv.getContext("2d");
    c.scale(scale, scale);
    c.translate(-X0, -Y0);
    paint(c);
    return { cv, par };
  };

  LO.lantern = (c, x, y, r, color, lit = 1, sway = 0) => {
    c.save();
    c.translate(x, y);
    c.rotate(sway);
    rect(c, -r * 0.42, 0, r * 0.84, r * 0.24, "#3a1a22");
    const body = (c) => c.ellipse(0, r * 1.05, r, r * 0.86, 0, 0, TAU);
    path(c, lit > 0 ? color[1] : "#3b3048", body);
    if (lit > 0) {
      c.globalAlpha = lit;
      path(c, color[0], (c) => c.ellipse(r * 0.08, r * 1.0, r * 0.74, r * 0.7, 0, 0, TAU));
      path(c, color[2], (c) => c.ellipse(r * 0.08, r * 1.0, r * 0.36, r * 0.42, 0, 0, TAU));
      c.globalAlpha = 1;
    }
    line(c, lit > 0 ? "rgba(90,16,20,.45)" : "rgba(0,0,0,.3)", Math.max(0.7, r * 0.07), (c) => {
      for (const q of [0.4, 0.8]) c.ellipse(0, r * 1.05, r * q, r * 0.86, 0, 0, TAU), c.moveTo(r * 0.8, r * 1.05);
    });
    rect(c, -r * 0.42, r * 1.82, r * 0.84, r * 0.22, "#3a1a22");
    line(c, lit > 0 ? "#ffcf5a" : "#4a3f58", Math.max(0.8, r * 0.12), (c) => (c.moveTo(0, r * 2.04), c.lineTo(0, r * 2.6)));
    c.restore();
  };
  const RED = ["#ff5a3c", "#c3261f", "#ffd98a"];
  const GOLD = ["#ffc94a", "#d98a1a", "#fff4c8"];
  const TEAL = ["#4fd6c4", "#17857d", "#e4fff4"];
  const PINK = ["#ff7fb4", "#c43277", "#ffe3ee"];
  LO.lanternColors = { RED, GOLD, TEAL, PINK };

  const sag = (a, b, d, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * d];
  const rope = (c, a, b, d, color = "#1a1024", w = 2) =>
    line(c, color, w, (c) => {
      c.moveTo(a[0], a[1]);
      for (let i = 1; i <= 14; i++) c.lineTo(...sag(a, b, d, i / 14));
    });

  // Slabs that run away to a vanishing point behind the fighters.
  const floor = (c, cols, lineColor, step, rows) => {
    rect(c, X0, EDGE, W, 260, grad(c, EDGE, 170, cols));
    c.save();
    c.beginPath();
    c.rect(X0, EDGE, W, 260);
    c.clip();
    line(c, lineColor, 2, (c) => {
      for (let x = -3200; x <= 3200; x += step) {
        c.moveTo(x * 0.42, EDGE);
        c.lineTo(x * 1.25, 170);
      }
      for (const y of rows) {
        c.moveTo(X0, y);
        c.lineTo(-X0, y);
      }
    });
    c.restore();
  };

  const person = (c, x, y, s, color, r) => {
    path(c, color, (c) => {
      c.arc(x, y - 58 * s, 11 * s, 0, TAU);
      c.moveTo(x - 20 * s, y);
      c.bezierCurveTo(x - 22 * s, y - 46 * s, x - 14 * s, y - 45 * s, x, y - 46 * s);
      c.bezierCurveTo(x + 14 * s, y - 45 * s, x + 22 * s, y - 46 * s, x + 20 * s, y);
    });
    if (r > 0.72) path(c, color, (c) => c.ellipse(x, y - 64 * s, 21 * s, 5 * s, 0, 0, TAU));
    if (r < 0.2) line(c, color, 7 * s, (c) => (c.moveTo(x + 15 * s, y - 38 * s), c.lineTo(x + 24 * s, y - 72 * s)));
  };
  const crowd = (color, seed, gap) => {
    const cv = LO.canvas(W, 120);
    const c = cv.getContext("2d");
    c.translate(-X0, 110);
    const r = rng(seed);
    for (let x = X0; x < -X0; x += gap * (0.6 + r() * 0.8)) person(c, x, 0, 0.8 + r() * 0.35, color, r());
    return cv;
  };
  // Two rows of onlookers who bob, and jump when a blow lands.
  const drawCrowd = (c, rows, t, cheer) =>
    rows.forEach((cv, i) => {
      const y = Math.sin(t * 0.06 + i * 2.1) * 2.5 - Math.abs(Math.sin(t * 0.22 + i * 1.6)) * cheer * 11;
      c.drawImage(cv, X0, EDGE - 106 + i * 6 + y);
    });

  const stall = (c, x, w, a, b, goods) => {
    rect(c, x + 8, -238, 8, 190, "#2a1524");
    rect(c, x + w - 16, -238, 8, 190, "#2a1524");
    rect(c, x + 14, -196, w - 28, 90, "#4a1d33");
    glow(c, x + w / 2, -170, w * 0.62, "#ffb84d", 0.75);
    goods(c, x, w);
    rect(c, x, -112, w, 64, "#5a2436");
    rect(c, x, -112, w, 9, "#8e3f45");
    for (let i = 0; i < w / 22; i++) rect(c, x + i * 22 + 4, -98, 14, 44, i % 2 ? "#4a1b2e" : "#672a3c");
    const n = Math.round(w / 26);
    for (let i = 0; i < n; i++) {
      const [x1, x2] = [x - 12 + ((w + 24) * i) / n, x - 12 + ((w + 24) * (i + 1)) / n];
      path(c, i % 2 ? a : b, (c) => {
        c.moveTo(lerp(x + w / 2, x1, 0.8), -286);
        c.lineTo(lerp(x + w / 2, x2, 0.8), -286);
        c.lineTo(x2, -230);
        c.arc((x1 + x2) / 2, -230, (x2 - x1) / 2, 0, Math.PI);
        c.closePath();
      });
    }
    rect(c, x - 12 + (w + 24) * 0.1, -290, (w + 24) * 0.8, 6, "#2a1524");
    line(c, "rgba(30,8,30,.28)", 9, (c) => (c.moveTo(x - 10, -224), c.lineTo(x + w + 10, -224)));
  };
  const bowls = (colors) => (c, x, w) => {
    for (let i = 0; i < Math.floor((w - 30) / 27); i++) {
      const bx = x + 28 + i * 27;
      path(c, colors[i % colors.length], (c) => c.arc(bx, -116, 11, Math.PI, TAU));
      path(c, "#f3e6d0", (c) => (c.moveTo(bx - 12, -116), c.quadraticCurveTo(bx, -98, bx + 12, -116)));
    }
  };

  const house = (c, x, w, h, wall, trim, r) => {
    rect(c, x, EDGE - h, w, h, wall);
    rect(c, x, EDGE - h, w, 14, trim);
    path(c, trim, (c) => (c.moveTo(x, EDGE - h), c.lineTo(x + w * 0.5, EDGE - h - 34), c.lineTo(x + w, EDGE - h), c.closePath()));
    rect(c, x, EDGE - h * 0.52, w, 10, trim);
    const n = Math.max(2, Math.round(w / 62));
    for (let i = 0; i < n; i++) {
      const wx = x + (w * (i + 0.5)) / n;
      const lit = r() < 0.62;
      const y = EDGE - h * 0.6;
      const wh = h * 0.24;
      path(c, lit ? "#ffcf6e" : "#2b1c3f", (c) => {
        c.moveTo(wx - 13, y);
        c.lineTo(wx - 13, y - wh);
        c.arc(wx, y - wh, 13, Math.PI, TAU);
        c.lineTo(wx + 13, y);
        c.closePath();
      });
      rect(c, wx - 25, y - wh, 11, wh, trim);
      rect(c, wx + 14, y - wh, 11, wh, trim);
      line(c, "rgba(20,8,30,.35)", 1.6, (c) => {
        for (let q = 1; q < 7; q++) {
          c.moveTo(wx - 24, y - (wh * q) / 7);
          c.lineTo(wx - 15, y - (wh * q) / 7);
          c.moveTo(wx + 15, y - (wh * q) / 7);
          c.lineTo(wx + 24, y - (wh * q) / 7);
        }
        c.moveTo(wx, y);
        c.lineTo(wx, y - wh - 12);
      });
    }
  };
  const skyline = (c, color, lit, seed, base, tall) => {
    const r = rng(seed);
    for (let x = X0; x < -X0; ) {
      const w = 34 + r() * 60;
      const h = tall * (0.35 + r() * 0.65);
      rect(c, x, base - h, w - 3, h, color);
      if (r() < 0.3) rect(c, x + w / 2 - 2, base - h - 40, 3, 40, color);
      for (let wx = x + 7; wx < x + w - 12; wx += 11)
        for (let y = base - h + 10; y < base - 60; y += 15) if (r() < 0.24) rect(c, wx, y, 5, 7, lit);
      x += w;
    }
  };

  const palm = (c, x, y, h, lean, trunk, leaf, leaf2) => {
    line(c, trunk, 13, (c) => (c.moveTo(x, y), c.quadraticCurveTo(x + lean * 0.2, y - h * 0.6, x + lean, y - h)));
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * 1.12 + (i / 8) * Math.PI * 1.24;
      const L = 92 + (i % 3) * 16;
      const ex = x + lean + Math.cos(a) * L;
      const ey = y - h + Math.sin(a) * L * 0.55 + 38;
      path(c, i % 2 ? leaf : leaf2, (c) => {
        c.moveTo(x + lean, y - h);
        c.quadraticCurveTo(x + lean + Math.cos(a) * L * 0.55, y - h + Math.sin(a) * L * 0.8 - 26, ex, ey);
        c.quadraticCurveTo(x + lean + Math.cos(a) * L * 0.5, y - h + Math.sin(a) * L * 0.8 + 2, x + lean, y - h + 9);
      });
    }
  };

  const stages = {
    market: {
      name: "Lantern Row",
      tint: "#3a1440",
      base: "#2e1335", // the floor nearest the viewer
      build() {
        this.layers = [
          layer(0.7, 0.12, (c) => {
            rect(c, X0, Y0, W, H, grad(c, -820, EDGE, [[0, "#170d33"], [0.5, "#43195a"], [0.82, "#a8365f"], [1, "#ef7a4c"]]));
            const r = rng(4);
            for (let i = 0; i < 110; i++) rect(c, X0 + r() * W, Y0 + r() * 560, 2.4, 2.4, `rgba(255,240,220,${0.25 + r() * 0.6})`);
            glow(c, 210, -560, 170, "#ffe6b0", 0.5);
            path(c, "#fff0cc", (c) => c.arc(210, -560, 52, 0, TAU));
            path(c, "#f1d59c", (c) => (c.arc(196, -572, 9, 0, TAU), c.moveTo(236, -546), c.arc(228, -546, 8, 0, TAU), c.moveTo(212, -530), c.arc(206, -530, 6, 0, TAU)));
          }),
          layer(0.7, 0.35, (c) => {
            skyline(c, "#5b1f58", "#ff9e6a", 7, EDGE, 330);
            skyline(c, "#3d1549", "#ffb86a", 12, EDGE, 220);
          }),
          layer(1.1, 0.7, (c) => {
            const r = rng(9);
            const walls = [["#3f6f7d", "#24485a"], ["#a34a58", "#6b2744"], ["#c08a4c", "#7f4d38"], ["#5d5196", "#3a2d6b"], ["#8d9a5e", "#4f5b44"]];
            let x = X0;
            for (let i = 0; x < -X0; i++) {
              const w = 150 + r() * 70;
              house(c, x, w, 250 + r() * 70, ...walls[i % 5], r);
              x += w;
            }
            rect(c, X0, EDGE - 400, W, 400, grad(c, EDGE - 400, EDGE, [[0, "#2a0f4000"], [0.4, "#2a0f4055"], [1, "#2a0f4000"]]));
          }),
          layer(1.25, 1, (c) => {
            stall(c, -872, 180, "#f4e4c4", "#6a4fb8", bowls(["#f2b62e", "#d8485a"]));
            stall(c, 664, 180, "#f7c744", "#c3261f", bowls(["#9ccf4a", "#e24a2c"]));
            stall(c, -650, 190, "#f4e4c4", "#d8362f", bowls(["#e24a2c", "#f2b62e"]));
            stall(c, -330, 210, "#f7c744", "#23786f", bowls(["#8fbf3c", "#f2b62e", "#d8485a"]));
            stall(c, 60, 200, "#f4e4c4", "#d9447e", bowls(["#d8362f", "#9ccf4a"]));
            stall(c, 390, 230, "#f4e4c4", "#e2742a", bowls(["#7d3f18", "#b8601f"]));
            floor(c, [[0, "#7d3550"], [0.35, "#5a2546"], [1, "#2e1335"]], "rgba(28,8,36,.5)", 170, [-30, 4, 56, 130]);
            for (const [x, k] of [[-560, 0.5], [-225, 0.6], [160, 0.6], [505, 0.5]]) {
              c.save();
              c.translate(x, 12);
              c.scale(1, 0.24);
              glow(c, 0, 0, 190, "#ffb257", k);
              c.restore();
            }
          }),
        ];
        this.crowd = [crowd("#38123a", 3, 40), crowd("#270b2c", 8, 44)];
        const lamps = [];
        for (let i = 0; i < 8; i++) lamps.push([[X0 + i * 240, -350 - (i % 2) * 40], [X0 + (i + 1) * 240, -350 - ((i + 1) % 2) * 40]]);
        this.lamps = lamps;
      },
      live(c, t, cheer) {
        drawCrowd(c, this.crowd, t, cheer);
        const set = [RED, GOLD, RED, PINK];
        this.lamps.forEach(([a, b], i) => {
          rope(c, a, b, 46);
          for (let q = 1; q < 5; q++) {
            const [x, y] = sag(a, b, 46, q / 5);
            shine(c, x, y + 18, 50, "#ff9a4a", 0.42 + Math.sin(t * 0.05 + i * 3 + q) * 0.07);
            LO.lantern(c, x, y, 15, set[(i + q) % 4], 1, Math.sin(t * 0.025 + i + q) * 0.1);
          }
        });
        // smoke off the grill
        for (let i = 0; i < 5; i++) {
          const k = (t * 0.005 + i / 5) % 1;
          c.globalAlpha = 0.16 * (1 - k);
          path(c, "#ffe3c4", (c) => c.arc(500 + Math.sin(k * 7 + i) * 18, -140 - k * 190, 14 + k * 34, 0, TAU));
        }
        c.globalAlpha = 1;
      },
    },

    arcade: {
      name: "Five-Foot Way",
      tint: "#0c2f3a",
      base: "#0b2c3b", // the floor nearest the viewer
      build() {
        this.layers = [
          layer(0.7, 0.12, (c) => {
            rect(c, X0, Y0, W, H, grad(c, -850, EDGE, [[0, "#071c2b"], [0.6, "#114556"], [1, "#2f8b8a"]]));
            for (const [x, y, s] of [[-420, -640, 1], [60, -720, 1.4], [430, -600, 1.1], [-120, -540, 0.8]])
              path(c, "#0d3546", (c) => (c.ellipse(x, y, 190 * s, 44 * s, 0, 0, TAU), c.ellipse(x + 90 * s, y - 28 * s, 110 * s, 44 * s, 0, 0, TAU)));
          }),
          layer(0.7, 0.35, (c) => skyline(c, "#0c3a4a", "#ffcf7a", 21, EDGE, 400)),
          layer(1.1, 0.78, (c) => {
            rect(c, X0, EDGE - 420, W, 420, "#1d6670");
            rect(c, X0, EDGE - 420, W, 16, "#0d3d48");
            rect(c, X0, EDGE - 238, W, 20, "#0d3d48");
            for (let x = X0 + 50; x < -X0; x += 124) {
              rect(c, x, EDGE - 386, 58, 112, "#0e4450");
              rect(c, x + 5, EDGE - 381, 22, 102, "#e8a94a");
              rect(c, x + 31, EDGE - 381, 22, 102, "#c9862f");
              line(c, "#0e4450", 3, (c) => (c.moveTo(x, EDGE - 334), c.lineTo(x + 58, EDGE - 334)));
            }
            // the coffee shop, lit from inside
            rect(c, X0, EDGE - 218, W, 218, grad(c, EDGE - 218, EDGE, [[0, "#ffdf92"], [1, "#e5852f"]]));
            const r = rng(5);
            for (let x = X0 + 40; x < -X0; x += 88) {
              person(c, x + r() * 30, EDGE - 4, 1.0, "#a8521f", r());
              if (r() < 0.6) rect(c, x + 30, EDGE - 46, 58, 6, "#8f4319"), rect(c, x + 56, EDGE - 44, 6, 44, "#8f4319");
            }
            rect(c, X0, EDGE - 218, W, 10, "#8f4319");
          }),
          layer(1.25, 1, (c) => {
            for (let x = -896; x < 1000; x += 256) {
              // pillars and arches
              path(c, "#e9dcc0", (c) => {
                c.moveTo(x - 128, -300);
                c.lineTo(x + 128, -300);
                c.lineTo(x + 128, -210);
                c.lineTo(x + 104, -210);
                c.bezierCurveTo(x + 96, -262, x + 40, -268, x, -268);
                c.bezierCurveTo(x - 40, -268, x - 96, -262, x - 104, -210);
                c.lineTo(x - 128, -210);
                c.closePath();
              });
              rect(c, x + 108, -300, 40, 254, "#e9dcc0");
              rect(c, x + 108, -300, 15, 254, "#a99f92");
              rect(c, x + 102, -84, 52, 38, "#1f8a86");
              rect(c, x + 102, -84, 18, 38, "#13605f");
            }
            rect(c, X0, -318, W, 20, "#1f8a86");
            rect(c, X0, -302, W, 5, "#13605f");
            floor(c, [[0, "#2a7d80"], [0.4, "#17535f"], [1, "#0b2c3b"]], "rgba(5,26,38,.55)", 130, [-34, -8, 34, 96]);
            // light lying on the wet floor
            for (let x = -866; x < 1000; x += 256) {
              c.save();
              c.beginPath();
              c.rect(X0, EDGE, W, 240);
              c.clip();
              c.translate(x + 0, EDGE);
              c.scale(0.4, 1);
              glow(c, 0, 0, 190, "#ffb65a", 0.65);
              c.restore();
            }
          }),
        ];
        this.signs = [[-768, "NASI", "#ffd24a"], [768, "SUP", "#ff5f9e"], [-512, "KOPI", "#ff5f9e"], [-256, "TEH", "#ffd24a"], [0, "ROTI", "#5df0d8"], [256, "MEE", "#ff7a4a"], [512, "AIS", "#7ab8ff"]];
      },
      live(c, t, cheer) {
        c.textAlign = "center";
        c.textBaseline = "middle";
        this.signs.forEach(([x, word, color], i) => {
          const off = (t + i * 97) % 340 < 5;
          line(c, "#0b2430", 3, (c) => (c.moveTo(x - 34, -268), c.lineTo(x - 34, -246), c.moveTo(x + 34, -268), c.lineTo(x + 34, -246)));
          path(c, "#0c2431", (c) => c.roundRect(x - 52, -248, 104, 42, 8));
          if (!off) shine(c, x, -227, 80, color, 0.3);
          line(c, off ? "#33505a" : color, 2.4, (c) => c.roundRect(x - 47, -243, 94, 32, 5));
          c.fillStyle = off ? "#33505a" : color;
          c.font = "22px Bungee, sans-serif";
          c.fillText(word, x, -226);
        });
        c.strokeStyle = "rgba(190,232,240,.34)";
        c.lineWidth = 1.6;
        c.beginPath();
        for (let i = 0; i < 74; i++) {
          const x = ((i * 197.3 + t * 1.6) % W) + X0;
          const y = ((i * 131.7 + t * (15 + (i % 4))) % 1010) - 980;
          c.moveTo(x, y);
          c.lineTo(x - 4, y + 26);
        }
        c.stroke();
        c.beginPath();
        for (let i = 0; i < 16; i++) {
          const k = (t * 0.03 + i * 0.37) % 1;
          const x = ((i * 311 + Math.floor(t * 0.03 + i * 0.37) * 173) % W) + X0;
          c.moveTo(x + k * 18, 30 + ((i * 47) % 110));
          c.ellipse(x, 30 + ((i * 47) % 110), k * 18, k * 5, 0, 0, TAU);
        }
        c.stroke();
      },
    },

    beach: {
      name: "Kite Beach",
      tint: "#4a1c5a",
      base: "#7e3f70", // the floor nearest the viewer
      build() {
        this.layers = [
          layer(0.7, 0.12, (c) => {
            rect(c, X0, Y0, W, H, grad(c, -900, -190, [[0, "#31195f"], [0.4, "#8f2f82"], [0.72, "#f0607a"], [1, "#ffc162"]]));
            glow(c, -60, -210, 330, "#ffe9a0", 0.8);
            path(c, "#fff1b8", (c) => c.arc(-60, -212, 74, 0, TAU));
            for (const [x, y, s] of [[-430, -520, 1], [280, -600, 1.3], [470, -400, 0.8], [-200, -690, 0.8]])
              path(c, "rgba(255,170,150,.42)", (c) => (c.ellipse(x, y, 170 * s, 15 * s, 0, 0, TAU), c.moveTo(x + 210 * s, y + 24 * s), c.ellipse(x + 60 * s, y + 24 * s, 150 * s, 12 * s, 0, 0, TAU)));
          }),
          layer(0.7, 0.3, (c) => {
            path(c, "#9a3a78", (c) => (c.moveTo(X0, -186), c.quadraticCurveTo(-600, -262, -440, -216), c.quadraticCurveTo(-370, -250, -260, -186)));
            path(c, "#83316f", (c) => (c.moveTo(190, -186), c.quadraticCurveTo(300, -280, 430, -240), c.quadraticCurveTo(640, -300, 860, -186)));
            rect(c, X0, -188, W, 300, grad(c, -188, EDGE, [[0, "#ff9a76"], [0.35, "#c24d86"], [1, "#4a2a80"]]));
          }),
          layer(1.25, 1, (c) => {
            for (const [x, col] of [[-520, ["#2f9c93", "#f6c544"]], [330, ["#e0337f", "#fff0d0"]]]) {
              path(c, "#4b1f3d", (c) => (c.moveTo(x - 130, -92), c.quadraticCurveTo(x, -26, x + 150, -112), c.quadraticCurveTo(x + 116, -36, x + 80, -34), c.lineTo(x - 84, -34), c.quadraticCurveTo(x - 122, -48, x - 130, -92)));
              path(c, col[0], (c) => (c.moveTo(x - 126, -84), c.quadraticCurveTo(x, -20, x + 140, -100), c.lineTo(x + 130, -78), c.quadraticCurveTo(x, -2, x - 122, -68)));
              for (let i = 0; i < 7; i++) path(c, col[1], (c) => c.arc(x - 88 + i * 30, -56 + Math.abs(i - 3) * -4.4, 5, 0, TAU));
              rect(c, x - 8, -190, 6, 140, "#4b1f3d");
            }
            palm(c, -300, EDGE + 8, 330, 70, "#5a2547", "#3a1a50", "#532466");
            palm(c, 590, EDGE + 8, 380, -86, "#5a2547", "#3a1a50", "#532466");
            path(c, "#e8a878", (c) => {
              c.moveTo(X0, EDGE);
              for (let x = X0; x <= -X0; x += 70) c.quadraticCurveTo(x + 35, EDGE - 9, x + 70, EDGE);
              c.lineTo(-X0, 200);
              c.lineTo(X0, 200);
            });
            rect(c, X0, EDGE, W, 260, grad(c, EDGE, 170, [[0, "#f0b184"], [0.45, "#cf7f78"], [1, "#7e3f70"]]));
            const r = rng(31);
            for (let i = 0; i < 130; i++) {
              const y = EDGE + 12 + r() * 200;
              path(c, r() < 0.5 ? "rgba(255,214,170,.5)" : "rgba(120,50,90,.3)", (c) => c.ellipse(X0 + r() * W, y, 5 + (y + 60) * 0.12, 1.8, 0, 0, TAU));
            }
          }),
        ];
        this.crowd = [crowd("#5d2650", 17, 92)];
      },
      live(c, t, cheer, cam) {
        // kites far off, slower than the sand
        const kites = [[-360, -470, 0.5, 0], [60, -560, 0.62, 2], [360, -430, 0.42, 4]];
        for (const [x, y, s, o] of kites) {
          const kx = x + cam * 0.75 + Math.sin(t * 0.012 + o) * 34;
          const ky = y + Math.sin(t * 0.02 + o) * 16;
          line(c, "rgba(60,20,80,.4)", 1, (c) => (c.moveTo(kx, ky), c.quadraticCurveTo(kx - 60, ky + 220, kx - 150, -120)));
          c.save();
          c.translate(kx, ky);
          c.rotate(-Math.PI / 2 + Math.sin(t * 0.018 + o) * 0.25);
          LO.moonKite(c, s);
          c.restore();
        }
        c.fillStyle = "rgba(255,226,170,.6)";
        for (let i = 0; i < 26; i++) {
          const y = -180 + ((i * 29) % 120);
          const w = 16 + Math.sin(t * 0.05 + i * 1.7) * 14;
          c.fillRect(-60 + cam * 0.75 + Math.sin(i * 12.9) * (40 + i * 7) - w, y, w * 2, 2.2);
        }
        drawCrowd(c, this.crowd, t, cheer);
        for (let i = 0; i < 6; i++) {
          const [p, q] = [[-1050 + i * 350, -330 + (i % 2) * 30], [-700 + i * 350, -330 + ((i + 1) % 2) * 30]];
          rope(c, p, q, 52, "#4b1f3d");
          for (let k = 1; k < 6; k++) {
            const [x, y] = sag(p, q, 52, k / 6);
            shine(c, x, y + 14, 38, "#ffd27a", 0.4);
            LO.lantern(c, x, y, 11, [GOLD, TEAL, PINK][(i + k) % 3], 1, Math.sin(t * 0.04 + i + k) * 0.18);
          }
        }
      },
    },

    orchard: {
      name: "Durian Hill",
      tint: "#1c4a3c",
      base: "#59391f", // the floor nearest the viewer
      build() {
        const hill = (c, y, a, color, s) =>
          path(c, color, (c) => {
            c.moveTo(X0, 0);
            for (let x = X0; x <= -X0; x += 20) c.lineTo(x, y - Math.sin(x * 0.006 + s) * a - Math.sin(x * 0.017 + s * 2) * a * 0.35);
            c.lineTo(-X0, 0);
          });
        const tree = (c, x, y, s, trunk, a, b, fruit) => {
          line(c, trunk, 20 * s, (c) => (c.moveTo(x, y), c.quadraticCurveTo(x + 8 * s, y - 90 * s, x - 4 * s, y - 180 * s)));
          line(c, trunk, 9 * s, (c) => (c.moveTo(x + 2 * s, y - 110 * s), c.lineTo(x + 62 * s, y - 170 * s), c.moveTo(x, y - 128 * s), c.lineTo(x - 60 * s, y - 186 * s)));
          const puffs = [[0, -250, 78], [-74, -206, 58], [76, -200, 60], [-40, -286, 54], [46, -288, 52]];
          for (const [dx, dy, r] of puffs) path(c, a, (c) => c.arc(x + dx * s, y + dy * s, r * s, 0, TAU));
          for (const [dx, dy, r] of puffs) path(c, b, (c) => c.arc(x + (dx + 10) * s, y + (dy - 12) * s, r * 0.74 * s, 0, TAU));
          if (fruit)
            for (const [dx, dy] of [[-88, -138], [-24, -158], [50, -132], [100, -146], [10, -184]]) {
              line(c, trunk, 3 * s, (c) => (c.moveTo(x + dx * s, y + (dy - 30) * s), c.lineTo(x + dx * s, y + dy * s)));
              c.save();
              c.translate(x + dx * s, y + (dy + 12) * s);
              LO.durianBall(c, 14 * s, dx);
              c.restore();
            }
        };
        this.layers = [
          layer(0.7, 0.12, (c) => {
            rect(c, X0, Y0, W, H, grad(c, -900, -160, [[0, "#2a7196"], [0.45, "#74bdb8"], [0.8, "#f6e2a0"], [1, "#ffcf85"]]));
            glow(c, 260, -300, 300, "#fff6c8", 0.9);
            path(c, "#fffbe0", (c) => c.arc(260, -300, 56, 0, TAU));
            for (const [x, y, s] of [[-380, -600, 1], [80, -700, 1.2], [450, -560, 0.9]])
              path(c, "rgba(255,252,232,.62)", (c) => {
                for (const [dx, dy, r] of [[-70, 8, 34], [-26, -12, 46], [30, -6, 42], [74, 10, 30]]) c.moveTo(x + dx * s + r * s, y), c.arc(x + dx * s, y + dy * s, r * s, 0, TAU);
              });
          }),
          layer(0.7, 0.3, (c) => {
            hill(c, -270, 60, "#9ccdb0", 1);
            hill(c, -205, 46, "#6fb08e", 3);
            rect(c, X0, -330, W, 330, grad(c, -330, EDGE, [[0, "#ffe9a800"], [1, "#ffe9a88c"]]));
          }),
          layer(1, 0.62, (c) => {
            hill(c, -112, 22, "#3f8a63", 5);
            for (const [x, s] of [[-560, 0.72], [-380, 0.6], [-190, 0.7], [20, 0.58], [210, 0.72], [400, 0.62], [580, 0.74]]) tree(c, x, -70, s, "#3b4a34", "#2f6e4c", "#4d9860");
          }),
          layer(1.25, 1, (c) => {
            tree(c, -520, EDGE + 6, 1.35, "#4a3322", "#1f5a3c", "#3f8a4a", true);
            tree(c, 590, EDGE + 6, 1.25, "#4a3322", "#1f5a3c", "#3f8a4a", true);
            // the lorry, heaped with fruit
            const x = 90;
            c.save();
            for (let i = 0; i < 34; i++) {
              const row = i < 14 ? 0 : i < 25 ? 1 : 2;
              const n = [14, 11, 9][row];
              const q = i - [0, 14, 25][row];
              c.save();
              c.translate(x - 190 + row * 18 + (q * (264 - row * 40)) / n, -186 - row * 17 - ((q * 7) % 5));
              LO.durianBall(c, 15, i * 1.7);
              c.restore();
            }
            c.restore();
            rect(c, x - 212, -182, 290, 82, "#b5452c");
            rect(c, x - 212, -182, 290, 12, "#e2683a");
            for (let i = 0; i < 6; i++) rect(c, x - 206 + i * 48, -166, 40, 58, i % 2 ? "#c8542f" : "#d9623a");
            path(c, "#e8b23a", (c) => (c.moveTo(x + 84, -92), c.lineTo(x + 84, -206), c.lineTo(x + 146, -206), c.quadraticCurveTo(x + 176, -200, x + 188, -148), c.lineTo(x + 212, -138), c.lineTo(x + 212, -92)));
            path(c, "#bfe6e4", (c) => (c.moveTo(x + 104, -150), c.lineTo(x + 104, -192), c.lineTo(x + 142, -192), c.quadraticCurveTo(x + 162, -188, x + 170, -150)));
            rect(c, x + 84, -132, 128, 10, "#b8821f");
            rect(c, x - 214, -100, 430, 14, "#33302a");
            path(c, "#fff6cc", (c) => c.arc(x + 204, -116, 8, 0, TAU));
            for (const wx of [-150, -92, 150]) {
              path(c, "#1f1d1c", (c) => c.arc(x + wx, -76, 29, 0, TAU));
              path(c, "#a7a094", (c) => c.arc(x + wx, -76, 13, 0, TAU));
              path(c, "#5a544c", (c) => c.arc(x + wx, -76, 5, 0, TAU));
            }
            rect(c, X0, EDGE, W, 260, grad(c, EDGE, 170, [[0, "#c79a5c"], [0.4, "#a37443"], [1, "#59391f"]]));
            path(c, "#5e9a45", (c) => {
              c.moveTo(X0, EDGE + 14);
              for (let gx = X0; gx < -X0; gx += 11) c.lineTo(gx + 5, EDGE - 12 - ((gx * 7) % 9)), c.lineTo(gx + 11, EDGE + 6 + ((gx * 3) % 7));
              c.lineTo(-X0, EDGE + 14);
            });
            const r = rng(77);
            for (let i = 0; i < 90; i++) {
              const y = EDGE + 26 + r() * 180;
              path(c, r() < 0.5 ? "rgba(238,196,130,.4)" : "rgba(70,40,20,.32)", (c) => c.ellipse(X0 + r() * W, y, 6 + (y + 60) * 0.14, 2.4, 0, 0, TAU));
            }
          }),
        ];
        this.crowd = [crowd("#3a4a30", 23, 118)];
      },
      live(c, t, cheer) {
        drawCrowd(c, this.crowd, t, cheer);
        for (let i = 0; i < 12; i++) {
          const k = (t * (0.0016 + (i % 3) * 0.0004) + i / 12) % 1;
          const x = X0 + ((i * 251) % W) + Math.sin(k * 9 + i) * 46;
          c.save();
          c.translate(x, -520 + k * 560);
          c.rotate(Math.sin(k * 12 + i) * 1.2);
          path(c, i % 2 ? "#6fae4a" : "#d7b53c", (c) => c.ellipse(0, 0, 9, 3.6, 0, 0, TAU));
          c.restore();
        }
      },
    },
  };

  const kept = [];
  LO.stages = stages;
  LO.stageOrder = ["market", "arcade", "orchard", "beach"];
  LO.drawStage = (c, stage, cam, t, cheer) => {
    if (!stage.layers) {
      stage.build();
      // Phones have little memory for pictures, so only two places are kept.
      kept.push(stage);
      if (kept.length > 2) {
        const old = kept.shift();
        for (const cv of [...old.layers.map((l) => l.cv), ...(old.crowd || [])]) cv.width = cv.height = 1;
        old.layers = null;
      }
    }
    for (const l of stage.layers) c.drawImage(l.cv, X0 + cam * (1 - l.par), Y0, W, H);
    rect(c, X0 * 2, 166, W * 2, 700, stage.base);
    stage.live(c, t, cheer, cam);
  };
}
