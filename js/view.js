// Shows a match: camera, stage, fighters, everything that flies or sparks,
// and the lantern strings that stand for health.
{
  const { TAU, clamp, lerp, HALF } = LO;
  const { INK, shape, dot, poly, strokeLine, local, ribbon } = LO.draw;
  const KNOCK = 24;

  const text = (c, s, x, y, size, fill, o = {}) => {
    c.font = `${o.w || ""} ${size}px ${o.face || "Bungee"}, Impact, sans-serif`.trim();
    c.textAlign = o.align || "center";
    c.textBaseline = o.base || "middle";
    c.lineJoin = "round";
    if (o.line) {
      c.strokeStyle = o.ink || INK;
      c.lineWidth = o.line * 2;
      c.strokeText(s, x, y);
    }
    c.fillStyle = fill;
    c.fillText(s, x, y);
  };
  const plain = (c, s, x, y, size, fill, o = {}) => text(c, s, x, y, size, fill, { face: '"Barlow Condensed"', w: 600, ...o });
  // Shrinks a line of text until it fits.
  const fit = (c, s, size, max, face = "Bungee", w = "") => {
    c.font = `${w} ${size}px ${face}, Impact, sans-serif`.trim();
    const m = c.measureText(s).width;
    return m > max ? (size * max) / m : size;
  };
  Object.assign(LO, { text, plain, fit });

  class View {
    constructor(match, stage) {
      this.g = match;
      this.stage = LO.stages[stage];
      this.figs = match.f.map((f) => new LO.Figure(f.def));
      this.t = 0;
      this.cam = { x: 0, w: 0 };
      this.bits = [];
      this.stars = [];
      this.pops = [];
      this.shake = 0;
      this.cheer = 0;
      this.flash = 0;
      this.banner = null;
      this.tag = [null, null];
      this.combo = [null, null];
      this.ghosts = [];
      this.rand = LO.rng(5);
    }

    burst(x, y, n, color, o = {}) {
      const r = this.rand;
      for (let i = 0; i < n; i++) {
        const a = (o.a ?? 0) + (r() - 0.5) * (o.spread ?? TAU);
        const v = (o.v ?? 6) * (0.35 + r() * 0.8);
        this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + (o.up || 0), g: o.g ?? 0.3, r: (o.r ?? 4) * (0.5 + r() * 0.8), life: (o.life ?? 28) * (0.6 + r() * 0.7), t: 0, color: Array.isArray(color) ? color[Math.floor(r() * color.length)] : color, kind: o.kind });
      }
    }
    say(words, color, life = 80, sub) {
      this.banner = { words, color, life, sub, t: 0 };
      LO.announce?.(words + (sub ? ". " + sub : ""));
    }

    hear(e) {
      const A = LO.audio;
      const g = this.g;
      switch (e.type) {
        case "round":
          this.say(g.f.every((f) => f.wins === g.need - 1) && g.need > 1 ? "Last round" : "Round " + e.round, "#fff3d6", 62, this.stage.name);
          A.play("gong", 0.7);
          this.bits.length = 0;
          break;
        case "ready":
          this.say("Light up!", "#ffd24a", 42);
          A.play("go", 1);
          break;
        case "swing":
          A.play(e.heavy ? "swingBig" : "swing", 0.6, 0.9 + this.rand() * 0.25);
          if (e.id === "t" && g.f[e.side].def.id === "tarik") A.play("pour", 1);
          LO.fighters[g.f[e.side].def.id].sfx?.[e.id]?.forEach((s) => A.play(...s));
          if ("td".includes(e.id) && g.f[e.side].def.id === "layang") A.play("flap", 0.9);
          if (e.id === "t" && g.f[e.side].def.id === "bara") A.play("sizzle", 0.9);
          break;
        case "named":
          this.tag[e.side] = { words: e.name, t: 0 };
          break;
        case "signature":
          this.sig = { side: e.side, name: e.name, t: 0 };
          A.play("sig", 1);
          this.cheer = 1.2;
          LO.announce?.(e.name);
          break;
        case "jump":
          A.play("jump", 0.7);
          this.burst(e.x, 3, 5, "#e9d8c0", { v: 2.4, r: 6, g: 0, life: 18, kind: "puff" });
          break;
        case "land":
          A.play("land", 0.5);
          this.burst(e.x, 3, 6, "#e9d8c0", { v: 3, r: 6, g: 0, life: 18, kind: "puff" });
          break;
        case "thud":
          A.play("thud", 1);
          this.shake = Math.max(this.shake, 6);
          this.burst(e.x, 4, 12, "#e9d8c0", { v: 5, r: 9, g: 0, life: 26, kind: "puff" });
          break;
        case "hit": {
          A.play(e.heavy ? "heavy" : "quick", 1, 0.92 + this.rand() * 0.16);
          this.stars.push({ x: e.x, y: e.y, t: 0, big: e.heavy, color: e.spark, turn: this.rand() * 3 });
          this.burst(e.x, e.y, e.heavy ? 16 : 8, [e.spark, "#fff6dc", "#ffcf5a"], { a: e.dir > 0 ? 0 : Math.PI, spread: 2.4, v: e.heavy ? 11 : 7, up: 2, r: e.heavy ? 5 : 3.6 });
          this.shake = Math.max(this.shake, e.heavy ? 8 : 2.5);
          this.cheer = Math.max(this.cheer, e.heavy ? 1 : 0.4);
          const out = Math.ceil(e.before / 10) - Math.ceil(e.after / 10);
          if (out > 0) A.play("lamp", 0.9);
          for (let i = 0; i < out; i++) this.pops.push({ side: e.side, i: Math.ceil(e.after / 10) + i, t: 0 });
          if (e.combo > 1) this.combo[e.by] = { n: e.combo, t: 0 };
          break;
        }
        case "guard":
          A.play("guard", 0.9);
          this.stars.push({ x: e.x, y: e.y, t: 0, guard: true, color: "#bfe9ff", dir: e.dir });
          break;
        case "brace":
          A.play("guard", 1, 0.6);
          this.stars.push({ x: e.x, y: e.y, t: 0, big: true, color: "#d8e85a", turn: 0 });
          break;
        case "crack":
          A.play("crack", 1);
          this.shake = 10;
          this.cheer = 1;
          this.tag[e.side] = { words: "Guard broken", t: 0 };
          this.burst(e.x, e.y, 22, ["#bfe9ff", "#ffffff"], { v: 11, r: 5, up: 3 });
          break;
        case "clash":
          A.play("crack", 0.7, 1.4);
          this.stars.push({ x: e.x, y: e.y, t: 0, big: true, color: "#fff0b0", turn: 1 });
          break;
        case "splat":
          A.play("splat", 0.9);
          this.burst(e.x, 8, 12, ["#f6e3c0", "#c98a4e"], { a: Math.PI / 2, spread: 2.4, v: 5, r: 4 });
          break;
        case "bounce":
          A.play("bounce", 0.8);
          this.burst(e.x, 6, 5, "#e9d8c0", { v: 3, r: 6, g: 0, life: 16, kind: "puff" });
          break;
        case "split":
          A.play("split", 0.9);
          this.burst(e.x, e.y, 12, ["#9dbb35", "#5c7a1d", "#fff0a8"], { a: Math.PI / 2, spread: 3.4, v: 8, r: 5 });
          if (e.floor) this.shake = Math.max(this.shake, 4);
          break;
        case "whoomp":
          A.play("whoomp", 1);
          this.shake = Math.max(this.shake, 5);
          this.burst(e.x, 10, 10, ["#ffcf5a", "#ff7a2e"], { a: Math.PI / 2, spread: 1.2, v: 10, r: 4, g: -0.02, life: 36 });
          break;
        case "shake":
          this.shake = Math.max(this.shake, e.size);
          A.play("thud", 1);
          break;
        case "tick":
          A.play("tick", 0.8);
          break;
        case "ko":
          this.cheer = 2;
          if (e.timeup) this.say("Market’s closed!", "#fff3d6", 90, e.side < 0 ? "Even. Play the round again" : null);
          else {
            this.flash = 1;
            this.shake = 14;
            this.say("Lanterns out!", "#ff6a4a", 100, e.clean ? "All ten still lit" : null);
          }
          A.play("gong", 1, 0.8);
          break;
        case "roundwon":
          if (e.side >= 0) {
            this.say(g.f[e.side].def.name, g.f[e.side].def.spark, 150, g.f[e.side].wins >= g.need ? "wins the match" : "takes the round");
            A.play("win", 1);
          }
          this.cheer = 2;
          break;
        default:
          LO.hear[e.type]?.(this, e);
      }
    }

    step() {
      const g = this.g;
      this.t++;
      for (const e of g.events) this.hear(e);
      g.events.length = 0;
      const still = g.freeze > 0;
      g.f.forEach((f, i) => {
        this.figs[i].kiteOut = g.shots.some((s) => s.side === i && s.kind === "kite");
        if (!still) this.figs[i].step(f, this.t);
      });
      // colour echoes behind a signature
      if (!still && this.t % 4 === 0)
        for (const f of g.f) if ((f.id === "s" && f.state === "attack" && Math.abs(f.vx) > 5) || (f.rush > 0 && (f.state === "walk" || f.state === "jump"))) this.ghosts.push({ side: f.side, x: f.x, y: f.y, face: f.face, t: 0, k: structuredCloneSafe(this.figs[f.side].k) });
      this.ghosts.forEach((h) => h.t++);
      this.ghosts = this.ghosts.filter((h) => h.t < 14);
      for (const p of this.bits) {
        p.t++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy = p.vy * 0.96 - p.g;
        if (p.y < 0 && p.g > 0) {
          p.y = 0;
          p.vy *= -0.4;
        }
      }
      this.bits = this.bits.filter((p) => p.t < p.life);
      if (this.bits.length > 220) this.bits.splice(0, this.bits.length - 220);
      this.stars.forEach((s) => s.t++);
      this.stars = this.stars.filter((s) => s.t < 14);
      this.pops.forEach((p) => p.t++);
      this.pops = this.pops.filter((p) => p.t < KNOCK);
      for (const f of g.f) if (f.chill > 0 && this.t % 6 === 0) this.burst(f.x + (this.rand() - 0.5) * 50, f.y + this.rand() * 130, 1, ["#dff6ff", "#8fd4f5"], { v: 1, r: 3.4, g: 0.05, life: 34 });
      for (const s of g.shots) {
        LO.shotDust[s.kind]?.(this, s);
        if (s.kind === "embers" && this.t % 2 === 0) this.burst(s.x, s.y - 20 + this.rand() * 50, 2, ["#ffcf5a", "#ff7a2e", "#e23b2e"], { a: s.face > 0 ? 0.4 : 2.7, spread: 1.6, v: 3, r: 3.4, g: -0.05, life: 26 });
        if (s.kind === "flame" && s.t < 20) this.burst(s.x, 30 + this.rand() * 80, 1, ["#ffcf5a", "#ff7a2e"], { a: Math.PI / 2, spread: 1, v: 6, r: 3.4, g: -0.05, life: 24 });
      }
      this.track();
      this.shake *= 0.86;
      this.cheer *= 0.965;
      this.flash *= 0.86;
      if (this.banner && ++this.banner.t > this.banner.life) this.banner = null;
      if (this.sig && ++this.sig.t > 74) this.sig = null;
      this.tag = this.tag.map((t) => (t && ++t.t < 56 ? t : null));
      this.combo = this.combo.map((t) => (t && ++t.t < 64 ? t : null));
    }

    // Keeps both fighters in view, and leans in on a signature.
    track() {
      const { g, aspect } = this;
      if (!aspect) return;
      const [a, b] = g.f;
      const gap = Math.abs(a.x - b.x);
      let vw = Math.max(gap + (this.margin || 270), 372 * aspect, 440);
      vw = Math.min(vw, 1330);
      const high = Math.max(...g.f.map((f) => f.y + (f.drift ? 84 : 0))); // room for an open umbrella
      if (vw / aspect < high + 290) vw = Math.min(1330, (high + 290) * aspect);
      const lim = HALF + (this.margin ? 215 : 60) - vw / 2; // clear of the touch buttons
      let tx = clamp((a.x + b.x) / 2, -Math.max(0, lim), Math.max(0, lim));
      if (g.cine) {
        const f = g.f[g.cine.side];
        const k = Math.sin((Math.min(1, (58 - g.cine.left) / 14) * Math.PI) / 2);
        vw = lerp(vw, Math.max(330, 262 * aspect), k * 0.8);
        tx = lerp(tx, clamp(f.x + f.face * 40, -(HALF + 170 - vw / 2), HALF + 170 - vw / 2), k * 0.8);
      }
      if (!this.cam.w) Object.assign(this.cam, { x: tx, w: vw });
      this.cam.x = lerp(this.cam.x, tx, 0.14);
      this.cam.w = lerp(this.cam.w, vw, 0.11);
    }

    // Draws into a box of the screen, in CSS pixels.
    draw(c, box, opt = {}) {
      const { g, t } = this;
      const [a, b] = g.f;
      this.aspect = box.w / box.h;
      this.margin = opt.margin;
      if (!this.cam.w) this.track();
      const z = box.w / this.cam.w;
      const sx = (Math.sin(t * 2.7) * this.shake) / 1.6;
      const sy = (Math.cos(t * 3.3) * this.shake) / 1.6;

      c.save();
      c.beginPath();
      c.rect(box.x, box.y, box.w, box.h);
      c.clip();
      c.translate(box.x + box.w / 2, box.y + box.h * (opt.floor ?? 0.85));
      c.scale(z, z);
      c.translate(-this.cam.x + sx, sy);
      LO.drawStage(c, this.stage, this.cam.x, t, this.cheer);

      if (g.cine || (this.sig && g.f[this.sig.side].id === "s")) {
        c.fillStyle = this.stage.tint;
        c.globalAlpha = g.cine ? 0.72 : 0.36;
        c.fillRect(-900, -1100, 1800, 1400);
        c.globalAlpha = 1;
      }
      // shadows on the floor
      for (const f of g.f) {
        if (f.hidden) continue;
        if (f.chill > 0) {
          c.globalAlpha = Math.min(0.8, f.chill / 30);
          shape(c, "#bfe9ff", (c) => c.ellipse(f.x, 4, f.def.width * 2.1, 10, 0, 0, TAU), 1.6);
          c.globalAlpha = 1;
        }
        c.fillStyle = "rgba(20,6,26,.38)";
        c.beginPath();
        const lying = f.state === "down" ? 1.7 : 1;
        c.ellipse(f.x, 3, f.def.width * 1.75 * lying * (1 - Math.min(0.5, f.y / 320)), 8 * (1 - Math.min(0.5, f.y / 320)), 0, 0, TAU);
        c.fill();
      }
      const under = (s) => LO.shots[s.kind].under?.(s);
      for (const s of g.shots) if (under(s)) this.shot(c, s);
      for (const h of this.ghosts) this.ghost(c, h);
      // whoever is striking stands in front
      const order = b.state === "attack" && a.state !== "attack" ? [0, 1] : [1, 0];
      for (const i of order) this.fighter(c, i);
      for (const s of g.shots) if (!under(s)) this.shot(c, s);
      this.sparks(c);
      c.restore();

      if (this.flash > 0.03) {
        c.globalAlpha = this.flash * 0.8;
        c.fillStyle = "#fff4dc";
        c.fillRect(box.x, box.y, box.w, box.h);
        c.globalAlpha = 1;
      }
      this.hud(c, box, opt);
    }

    fighter(c, i) {
      const { g, t } = this;
      const f = g.f[i];
      const fig = this.figs[i];
      if (!fig.k) fig.step(f, t);
      if (f.hidden) return;
      const rattle = g.freeze > 0 && (f.state === "hurt" || f.state === "air") ? Math.sin(t * 2.6) * 4 : 0;
      this.swing(c, fig);
      this.special(c, f, fig, true);
      const wink = f.inv > 0 && (f.state === "getup" || f.state === "idle" || f.state === "walk") && t % 6 < 3;
      if (wink) c.globalAlpha = 0.6;
      fig.draw(c, { dx: rattle });
      c.globalAlpha = 1;
      this.special(c, f, fig, false);
      // legs tied by a bandage
      if (f.bound > 0 && f.grounded && f.state !== "down") {
        const s = f.def.body.scale;
        const w = f.def.width;
        c.globalAlpha = Math.min(1, f.bound / 14);
        for (const y of [20, 31, 42]) for (const [q, color] of [[12, INK], [7.6, "#fffdf4"]]) strokeLine(c, color, q, (c) => (c.moveTo(f.x - w - 8, -y * s - 3), c.quadraticCurveTo(f.x, -y * s + 7, f.x + w + 8, -y * s + 2)));
        c.globalAlpha = 1;
      }
      if (f.state === "dizzy") {
        const h = fig.k.head;
        for (let q = 0; q < 4; q++) {
          const a = t * 0.12 + (q * TAU) / 4;
          c.save();
          c.translate(f.x + h[0] * f.face * f.def.body.scale + Math.cos(a) * 32, -(h[1] + 28) * f.def.body.scale + Math.sin(a) * 9);
          LO.lantern(c, 0, -6, 5, LO.lanternColors.GOLD, 1);
          c.restore();
        }
      }
    }
    ghost(c, h) {
      const f = this.g.f[h.side];
      c.save();
      c.globalAlpha = 0.4 * (1 - h.t / 14);
      c.translate(h.x, -h.y);
      c.scale(h.face * f.def.body.scale, -f.def.body.scale);
      c.fillStyle = f.def.spark;
      const k = h.k;
      const B = f.def.body;
      c.beginPath();
      for (const [p, r, q, s] of [[k.hip, B.hip, k.neck, B.chest], [k.hn, B.limb[0], k.kn, B.limb[1]], [k.kn, B.limb[1], k.an, 8], [k.hf, B.limb[0], k.kf, B.limb[1]], [k.kf, B.limb[1], k.af, 8], [k.sn, B.limb[2], k.wn, 8], [k.head, B.head, [k.head[0] + 0.1, k.head[1]], B.head]]) LO.draw.capsule(c, p, r, q, s);
      c.fill();
      c.restore();
    }

    // The sweep left behind by a striking hand or foot.
    swing(c, fig) {
      const p = fig.trail;
      if (p.length < 3) return;
      const pts = p.map((q) => [q.x, -q.y]);
      const n = pts.length;
      c.globalAlpha = 0.72;
      for (const [w, color] of [[21, fig.def.spark], [10, "#fffaf0"]]) {
        const L = [];
        const R = [];
        for (let i = 0; i < n; i++) {
          const a = pts[Math.max(0, i - 1)];
          const b = pts[Math.min(n - 1, i + 1)];
          const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          const k = (i / (n - 1)) * w;
          L.push([pts[i][0] - ((b[1] - a[1]) / d) * k, pts[i][1] + ((b[0] - a[0]) / d) * k]);
          R.unshift([pts[i][0] + ((b[1] - a[1]) / d) * k, pts[i][1] - ((b[0] - a[0]) / d) * k]);
        }
        c.beginPath();
        poly(c, [...L, ...R]);
        c.closePath();
        c.fillStyle = color;
        c.fill();
      }
      c.globalAlpha = 1;
    }

    // Tea, husk spikes and ribbons that belong to a move and not to a thing thrown.
    special(c, f, fig, behind) {
      const fx = f.state === "win" && f.def.id === "tarik" ? "treat" : f.state === "attack" && f.move.fx;
      if (!fx) return;
      const s = f.def.body.scale;
      const k = fig.k;
      const at = (p) => [f.x + p[0] * f.face * s, -p[1] * s - f.y];
      const tea = (pts, w0, w1) => {
        ribbon(c, pts, w0, w1, "#8a4a22", "#d08a4c", 2.6);
        strokeLine(c, "#f7dcb0", 2.4, (c) => pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1] - w0 * 0.3) : c.moveTo(p[0], p[1] - w0 * 0.3))));
      };
      if (LO.fxArt[fx]) return LO.fxArt[fx](c, { f, fig, behind, at, view: this });
      if (fx === "treat" && !behind && f.t > 20) {
        const a = at([k.wn[0] + 13, k.wn[1] + 6]);
        const b = at([k.wf[0] + 12, k.wf[1] + 14]);
        const pts = [];
        for (let i = 0; i <= 12; i++) {
          const q = i / 12;
          pts.push([lerp(a[0], b[0], q) + f.face * Math.sin(q * Math.PI) * 26 + Math.sin(this.t * 0.3 + q * 6) * 1.5, lerp(a[1], b[1], q ** 1.5)]);
        }
        tea(pts, 4.5, 3);
      }
      if (fx === "pour" && !behind && f.t > 13 && f.t < 36) {
        const from = at([k.wn[0] + 14, k.wn[1]]);
        const reach = 278 * s * clamp((f.t - 12) / 6, 0, 1);
        const tail = clamp((f.t - 27) / 9, 0, 1);
        const pts = [];
        for (let i = 0; i <= 14; i++) {
          const q = lerp(tail, 1, i / 14);
          pts.push([from[0] + f.face * reach * q, from[1] + (q * 1.0 - 0.32) ** 2 * 64 - 6 + Math.sin(q * 14 - this.t * 0.7) * 3 * q]);
        }
        tea(pts, 8 * (1 - tail * 0.6), 13 * (1 - tail * 0.6));
        if (f.t < 30) {
          const e = pts.at(-1);
          for (let i = 0; i < 5; i++) dot(c, e[0] + Math.cos(i * 1.7 + this.t) * 15, e[1] + Math.sin(i * 2.3 + this.t) * 15, 4 + (i % 3) * 2, i % 2 ? "#d08a4c" : "#f7dcb0", 2);
        }
      }
      if (fx === "metre") {
        const on = clamp(f.t / 10, 0, 1) * clamp((80 - f.t) / 12, 0, 1);
        const w = f.t * 0.36;
        const pts = [];
        for (let i = 0; i <= 46; i++) {
          const q = i / 46;
          const a = q * 13 - w;
          const front = Math.cos(a) > 0;
          pts.push({ p: [f.x + f.face * (30 + q * 262 * on), -(104 + Math.sin(a) * (30 + q * 58) * on) + Math.cos(a) * 9], front });
        }
        let run = [];
        const flush = () => (run.length > 1 && tea(run, 9 * on + 1, 9 * on + 1), (run = []));
        for (const q of pts) {
          if (q.front === !behind) run.push(q.p);
          else {
            if (run.length) run.push(q.p);
            flush();
          }
        }
        flush();
      }
      if (fx === "burst" && !behind && f.t < 18) {
        const q = f.t / 18;
        const r = 40 + LO.easeOut(q) * 82;
        c.globalAlpha = 1 - q * q;
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU + 0.1;
          const L = i % 2 ? 30 : 20;
          c.beginPath();
          c.moveTo(f.x + Math.cos(a) * (r + L), -90 + Math.sin(a) * (r + L) * 0.86);
          c.lineTo(f.x + Math.cos(a + 0.12) * (r - L), -90 + Math.sin(a + 0.12) * (r - L) * 0.86);
          c.lineTo(f.x + Math.cos(a - 0.12) * (r - L), -90 + Math.sin(a - 0.12) * (r - L) * 0.86);
          c.closePath();
          c.strokeStyle = INK;
          c.lineWidth = 5;
          c.stroke();
          c.fillStyle = i % 2 ? "#d8e85a" : "#7fa02a";
          c.fill();
        }
        c.globalAlpha = 1;
      }
      if (fx === "ribbon" && f.t > 8 && f.t < 84) {
        for (const [o, d, b] of [[0, "#a3195c", "#ff7fb4"], [Math.PI, "#0f7f78", "#5fe6d4"]]) {
          const pts = [];
          for (let i = 0; i <= 12; i++) {
            const a = -this.t * 0.42 + o + i * 0.2;
            pts.push([f.x + Math.cos(a) * 92, -(f.y + 84) + Math.sin(a) * 44]);
          }
          const front = Math.sin(-this.t * 0.42 + o + 1.2) > 0;
          if (front !== behind) ribbon(c, pts, 1, 9, d, b, 2.4);
        }
      }
    }

    shot(c, s) {
      const y = -s.y;
      if (LO.shotArt[s.kind]) return LO.shotArt[s.kind](c, s, y, this);
      switch (s.kind) {
        case "froth":
          if (!s.flat) {
            shape(c, "#f6e3c0", (c) => c.ellipse(s.x, y, 15, 12, s.t * 0.2, 0, TAU));
            dot(c, s.x - 9, y + 8, 6, "#fff8ea", 2);
          } else {
            const k = Math.min(1, (s.t - s.flat) / 8) * clamp((s.life - s.t) / 20, 0, 1);
            shape(c, "#b87a42", (c) => c.ellipse(s.x, 6, 50 * k, 10 * k, 0, 0, TAU));
            shape(c, "#f6e3c0", (c) => c.ellipse(s.x - 2, 4, 42 * k, 7 * k, 0, 0, TAU), 0);
            for (let i = 0; i < 7; i++) dot(c, s.x + Math.sin(i * 2.4) * 34 * k, 4 + Math.cos(i * 1.9) * 5 * k, (3 + (i % 3) + Math.sin(this.t * 0.1 + i)) * k, "#fffaf0", 1.2);
          }
          break;
        case "durian":
        case "fall":
          c.save();
          c.translate(s.x, y);
          c.scale(1, -1);
          LO.durianBall(c, 21, -s.spin * s.face);
          c.restore();
          if (s.kind === "fall") {
            c.fillStyle = "rgba(20,6,26,.35)";
            c.beginPath();
            c.ellipse(s.x, 3, 30 * clamp(1 - s.y / 600, 0.3, 1), 6, 0, 0, TAU);
            c.fill();
          }
          break;
        case "kite": {
          const o = this.g.f[s.side];
          const k = this.figs[s.side].k;
          const hx = o.x + k.wn[0] * o.face * o.def.body.scale;
          const hy = -o.y - k.wn[1] * o.def.body.scale;
          strokeLine(c, "#fff3d6", 1.6, (c) => (c.moveTo(hx, hy), c.quadraticCurveTo((hx + s.x) / 2, Math.max(hy, y) + 26, s.x, y)));
          c.save();
          c.translate(s.x, y);
          c.rotate(s.t * 0.34 * s.face);
          LO.moonKite(c, 0.74);
          c.restore();
          break;
        }
        case "embers": {
          const k = clamp(s.t / 10, 0, 1) * clamp((s.life - s.t) / 16, 0, 1);
          c.save();
          c.translate(s.x, y);
          for (const [r, color] of [[1, "#c22a1a"], [0.74, "#ff7a2e"], [0.44, "#ffd45e"]]) {
            c.beginPath();
            for (let i = 0; i <= 22; i++) {
              const a = (i / 22) * TAU;
              const d = (1 + 0.24 * Math.sin(a * 5 + this.t * 0.42) + 0.13 * Math.sin(a * 3 - this.t * 0.6)) * r * k;
              c[i ? "lineTo" : "moveTo"](Math.cos(a) * 42 * d - s.face * (1 - r) * -8, Math.sin(a) * 50 * d);
            }
            c.closePath();
            if (r === 1) {
              c.strokeStyle = INK;
              c.lineWidth = 5;
              c.stroke();
            }
            c.fillStyle = color;
            c.fill();
          }
          c.restore();
          break;
        }
        case "flame": {
          const k = Math.sin(clamp(s.t / s.life, 0, 1) * Math.PI) ** 0.6;
          const h = 176 * k * (s.last ? 1.2 : 1);
          for (const [r, color] of [[1, "#c22a1a"], [0.72, "#ff7a2e"], [0.42, "#ffe07a"]]) {
            const w = 38 * r;
            const wob = (q) => Math.sin(this.t * 0.55 + q * 5 + s.n) * 9 * q;
            c.beginPath();
            c.moveTo(s.x - w, 6);
            c.bezierCurveTo(s.x - w * 1.3 + wob(0.4), -h * r * 0.4, s.x - w * 0.3 + wob(0.7), -h * r * 0.6, s.x + wob(1), -h * r);
            c.bezierCurveTo(s.x + w * 0.5 + wob(0.7), -h * r * 0.6, s.x + w * 1.3 + wob(0.4), -h * r * 0.4, s.x + w, 6);
            c.closePath();
            if (r === 1) {
              c.strokeStyle = INK;
              c.lineWidth = 6;
              c.stroke();
            }
            c.fillStyle = color;
            c.fill();
          }
          break;
        }
      }
    }

    sparks(c) {
      for (const p of this.bits) {
        const k = 1 - p.t / p.life;
        if (p.kind === "puff") {
          c.globalAlpha = k * 0.6;
          dot(c, p.x, -p.y - 4, p.r * (1.6 - k * 0.6), p.color);
          c.globalAlpha = 1;
        } else dot(c, p.x, -p.y, p.r * k, p.color, 1.6 * k);
      }
      for (const s of this.stars) {
        const k = s.t / 14;
        c.save();
        c.translate(s.x, -s.y);
        if (s.guard) {
          // a curved ripple, like tapping a tin sign
          c.globalAlpha = 1 - k;
          for (const r of [26, 40]) {
            c.beginPath();
            const mid = s.dir > 0 ? Math.PI : 0;
            c.arc(s.dir * -14, 0, r + k * 26, mid - 0.9, mid + 0.9);
            c.strokeStyle = r === 26 ? "#ffffff" : s.color;
            c.lineWidth = 8 * (1 - k);
            c.stroke();
          }
        } else {
          c.rotate(s.turn);
          const R = (s.big ? 74 : 44) * (0.55 + LO.easeOut(Math.min(1, k * 2.2)) * 0.6);
          const hole = Math.max(0, k * 1.6 - 0.5);
          const star = (q) => {
            for (let i = 0; i < 18; i++) {
              const a = (i / 18) * TAU;
              const d = i % 2 ? 0.42 : i % 4 ? 0.74 : 1;
              c[i ? "lineTo" : "moveTo"](Math.cos(a) * R * d * q, Math.sin(a) * R * d * q);
            }
            c.closePath();
          };
          for (const [q, color] of [[1.12, INK], [1, s.color], [0.62, "#fffbe8"]]) {
            if (q * 1.12 < hole) continue;
            c.beginPath();
            star(q * (1 - k * 0.2));
            c.arc(0, 0, Math.max(0.01, R * hole * 0.8), 0, TAU, true);
            c.fillStyle = color;
            c.globalAlpha = 1 - Math.max(0, k - 0.5) * 2;
            c.fill();
          }
        }
        c.restore();
      }
      c.globalAlpha = 1;
    }

    // ------------------------------------------------ lanterns, clock, names
    hud(c, box, opt) {
      const { g, t } = this;
      const pad = box.w < 520 ? 8 : 18;
      const clockW = clamp(box.w * 0.13, 46, 78);
      const top = box.y + (opt.top || 0) + 5;
      const each = Math.min(46, (box.w / 2 - clockW / 2 - pad - 4) / 10);
      const r = each * 0.41;
      const cx = box.x + box.w / 2;

      // a soft dark band so the strings read against any sky
      const fade = c.createLinearGradient(0, box.y, 0, top + r * 2.6 + 52);
      fade.addColorStop(0, "rgba(20,6,30,.72)");
      fade.addColorStop(1, "rgba(20,6,30,0)");
      c.fillStyle = fade;
      c.fillRect(box.x, box.y, box.w, top - box.y + r * 2.6 + 52);

      g.f.forEach((f, side) => {
        const dir = side ? 1 : -1;
        const from = cx + (dir * clockW) / 2;
        const X = (i) => from + dir * (each * (i + 0.5) + 2);
        const Y = (i) => top + Math.sin(((i + 0.5) / 10) * Math.PI) * r * 0.9;
        c.beginPath();
        c.moveTo(from, top);
        for (let i = 0; i < 10; i++) c.lineTo(X(i), Y(i));
        c.lineTo(from + dir * (each * 10 + 4), top);
        c.strokeStyle = "#f0d9b0";
        c.lineWidth = 1.4;
        c.stroke();
        const low = f.hp <= 30 && f.hp > 0;
        for (let i = 0; i < 10; i++) {
          const lit = clamp(f.hp / 10 - i, 0, 1);
          const was = clamp(f.shown / 10 - i, 0, 1);
          const sway = Math.sin(t * 0.05 + i * 0.8 + side) * 0.06;
          if (lit > 0) {
            const beat = low ? 0.5 + 0.5 * Math.sin(t * 0.25) : 0;
            c.globalAlpha = 0.5 * lit;
            c.fillStyle = low ? "#ff5a3c" : "#ffb14a";
            c.beginPath();
            c.arc(X(i), Y(i) + r, r * (1.45 + beat * 0.3), 0, TAU);
            c.fill();
            c.globalAlpha = 1;
          }
          LO.lantern(c, X(i), Y(i), r, low ? LO.lanternColors.RED : LO.lanternColors.GOLD, lit > 0 ? 0.35 + lit * 0.65 : 0, sway);
          if (was > lit && t % 6 < 3) {
            c.globalAlpha = 0.6;
            c.fillStyle = "#ff5a3c";
            c.beginPath();
            c.ellipse(X(i), Y(i) + r * 1.05, r, r * 0.86, 0, 0, TAU);
            c.fill();
            c.globalAlpha = 1;
          }
        }
        for (const p of this.pops)
          if (p.side === side) {
            const k = p.t / KNOCK;
            c.globalAlpha = 1 - k;
            for (let q = 0; q < 4; q++) {
              c.fillStyle = q % 2 ? "#ffd98a" : "#d8cfe0";
              c.beginPath();
              c.arc(X(p.i) + Math.sin(q * 2 + p.i) * r * (0.4 + k), Y(p.i) + r * 0.6 - k * r * (2 + q * 0.7), r * (0.24 + k * 0.4), 0, TAU);
              c.fill();
            }
            c.globalAlpha = 1;
          }
        // name, rounds won and the chilli that fills with spice
        const edge = from + dir * (each * 10 + 2);
        const y = top + r * 3.7 + 7;
        const size = clamp(box.w * 0.032, 13, 20);
        const label = opt.names?.[side] ?? f.def.name;
        text(c, label, edge, y, size, "#fff3d6", { align: side ? "right" : "left", line: 2.4 });
        const nameW = c.measureText(label).width;
        for (let i = 0; i < g.need; i++) {
          const mx = from + dir * (10 + i * 19);
          c.beginPath();
          c.roundRect(mx - 7.5, y - 8, 15, 15, 3);
          c.fillStyle = i < f.wins ? "#e23b2e" : "rgba(20,6,30,.55)";
          c.fill();
          c.strokeStyle = "#f0d9b0";
          c.lineWidth = 1.3;
          c.stroke();
          if (i < f.wins) {
            c.strokeStyle = "#fff3d6";
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(mx - 3.6, y - 1);
            c.lineTo(mx - 0.8, y + 2.6);
            c.lineTo(mx + 4, y - 4);
            c.stroke();
          }
        }
        this.chilli(c, edge - dir * (nameW + 10), y, side ? -1 : 1, clamp(box.w * 0.13, 44, 92), f.spice / 100);
        if (f.nerve < 99) {
          const w = nameW;
          c.fillStyle = "rgba(20,6,30,.6)";
          c.fillRect(side ? edge - w : edge, y + size * 0.72, w, 4);
          c.fillStyle = f.nerve < 35 ? "#ff5a3c" : "#bfe9ff";
          const q = (w * Math.max(0, f.nerve)) / 100;
          c.fillRect(side ? edge - q : edge, y + size * 0.72, q, 4);
        }
        const tag = this.tag[side];
        if (tag) {
          const k = clamp(tag.t / 6, 0, 1) * clamp((56 - tag.t) / 10, 0, 1);
          c.globalAlpha = k;
          text(c, tag.words, edge - dir * (1 - k) * 20, y + size * 2, size * 0.92, f.def.spark, { align: side ? "right" : "left", line: 2.6 });
          c.globalAlpha = 1;
        }
        const combo = this.combo[side];
        if (combo) {
          const k = clamp((64 - combo.t) / 12, 0, 1);
          const s = 1 + Math.max(0, 1 - combo.t / 7) * 0.5;
          c.globalAlpha = k;
          text(c, combo.n + " hits", edge, y + size * 4.1, size * 1.5 * s, "#ffd24a", { align: side ? "right" : "left", line: 3 });
          c.globalAlpha = 1;
        }
      });

      // the clock hangs between the two strings
      const secs = Math.ceil(Math.max(0, g.clock) / 60);
      const late = secs <= 10 && g.phase === "fight";
      c.strokeStyle = "#f0d9b0";
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(cx - clockW * 0.3, box.y);
      c.lineTo(cx - clockW * 0.3, top);
      c.moveTo(cx + clockW * 0.3, box.y);
      c.lineTo(cx + clockW * 0.3, top);
      c.stroke();
      c.beginPath();
      c.roundRect(cx - clockW / 2 + 2, top - 3, clockW - 4, clockW * 0.66, 6);
      c.fillStyle = late ? "#c3261f" : "#23786f";
      c.fill();
      c.strokeStyle = "#f0d9b0";
      c.lineWidth = 2;
      c.stroke();
      text(c, String(secs), cx, top - 2 + clockW * 0.33, clockW * 0.46, "#fff3d6");

      if (this.sig) this.signboard(c, box);
      if (this.banner) this.cloth(c, box);
    }

    chilli(c, x, y, dir, w, k) {
      const h = Math.min(8, w * 0.12);
      const body = (c) => {
        c.moveTo(0, -h);
        c.quadraticCurveTo(w * 0.5, -h * 1.5, w, h * 0.9);
        c.quadraticCurveTo(w * 0.45, h * 1.3, 0, h);
        c.quadraticCurveTo(-h * 0.7, 0, 0, -h);
      };
      c.save();
      c.translate(x, y);
      c.scale(dir, 1);
      strokeLine(c, "#7fbf4a", 3, (c) => (c.moveTo(-1, 0), c.quadraticCurveTo(-6, -1, -7, -7)));
      c.beginPath();
      body(c);
      c.fillStyle = "rgba(20,6,30,.62)";
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = k >= 1 ? (this.t % 16 < 8 ? "#ffd24a" : "#ff5a3c") : "#e23b2e";
      c.fillRect(-h, -h * 2, (w + h) * k, h * 4);
      c.fillStyle = "rgba(255,255,255,.35)";
      c.fillRect(-h, -h * 0.62, (w + h) * k, h * 0.4);
      c.restore();
      c.beginPath();
      body(c);
      c.strokeStyle = "#f0d9b0";
      c.lineWidth = 1.4;
      c.stroke();
      c.restore();
    }

    // The name of a signature move, painted on a shop board that swings in.
    signboard(c, box) {
      const { t, name, side } = this.sig;
      const f = this.g.f[side];
      const k = LO.back(clamp(t / 12, 0, 1)) * clamp((74 - t) / 10, 0, 1);
      const w = Math.min(box.w * 0.8, box.h * 0.95, 470);
      const h = w * 0.21;
      const y = box.y + box.h * 0.88; // low, so that it never hides a face
      c.save();
      c.translate(box.x + box.w / 2, y);
      c.rotate((side ? 1 : -1) * 0.035);
      c.scale(k, k);
      c.beginPath();
      c.roundRect(-w / 2, -h / 2, w, h, 8);
      c.fillStyle = f.def.color;
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = INK;
      c.stroke();
      c.beginPath();
      c.roundRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 4);
      c.lineWidth = 2;
      c.strokeStyle = "#fff3d6";
      c.stroke();
      text(c, name, 0, 1, fit(c, name, h * 0.56, w * 0.86), "#fff3d6", { line: 3 });
      c.restore();
    }

    cloth(c, box) {
      const b = this.banner;
      const k = LO.back(clamp(b.t / 11, 0, 1));
      const out = clamp((b.life - b.t) / 9, 0, 1);
      c.save();
      c.globalAlpha = out;
      c.translate(box.x + box.w / 2, box.y + box.h * 0.36);
      c.scale(k, k);
      const size = fit(c, b.words, Math.min(76, box.w * 0.15), box.w * 0.88);
      text(c, b.words, 0, 4, size, INK, { line: 7 });
      text(c, b.words, 0, 0, size, b.color, { line: 5 });
      if (b.sub) plain(c, b.sub, 0, size * 0.92, clamp(size * 0.42, 18, 28), "#fff3d6", { line: 3.4, w: 800 });
      c.restore();
    }
  }
  const structuredCloneSafe = (o) => JSON.parse(JSON.stringify(o));
  LO.View = View;
}
