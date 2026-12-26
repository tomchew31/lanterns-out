// Turns a fighter's state into a pose, and the pose into a drawn figure.
{
  const { lerp, smooth, easeOut, clamp, TAU } = LO;
  const INK = "#1d1226";
  const NUM = ["l", "hd", "r", "oy"];
  const ARR = ["h", "n", "f", "nf", "ff"];

  const full = (def, p) => ({ l: 0, hd: 0, r: 0, oy: 0, m: "calm", ...def.stand, ...p });
  const mix = (a, b, k) => {
    const o = { m: k > 0.5 ? b.m : a.m };
    for (const key of NUM) o[key] = lerp(a[key], b[key], k);
    for (const key of ARR) o[key] = a[key].map((v, i) => lerp(v, b[key][i], k));
    return o;
  };
  const sample = (def, anim, t) => {
    let i = 0;
    while (i < anim.length - 1 && t >= anim[i + 1][0]) i++;
    const a = full(def, anim[i][1]);
    const next = anim[i + 1];
    if (!next) return a;
    let k = (t - anim[i][0]) / (next[0] - anim[i][0]);
    k = next[2] === "in" ? k * k : next[2] === "out" ? easeOut(k) : smooth(k);
    return mix(a, full(def, next[1]), k);
  };

  // The pose a fighter should be in right now, and how quickly to get there.
  LO.poseOf = (f, clock) => {
    const d = f.def;
    const S = LO.shared;
    const t = f.t;
    switch (f.state) {
      case "attack": {
        const id = f.id === "q" && f.chain % 2 === 1 ? "q2" : f.id;
        return [sample(d, d.anims[id], t), t < 3 ? 0.6 : 1];
      }
      case "walk": {
        const w = (f.x * 0.052 * f.face) % TAU;
        const p = full(d, {});
        const step = 30;
        const lift = (v) => Math.max(0, v) * 15;
        const s = d.stand;
        const mid = (s.nf[0] + s.ff[0]) / 2;
        p.nf = [mid - Math.sin(w) * step, lift(Math.cos(w)), Math.cos(w) > 0 ? 0.25 : 0];
        p.ff = [mid + Math.sin(w) * step, lift(-Math.cos(w)), Math.cos(w) < 0 ? 0.25 : 0];
        p.h = [s.h[0], s.h[1] - 1 + Math.abs(Math.cos(w)) * 4];
        p.l = s.l + (f.dir > 0 ? 0.08 : -0.08);
        p.n = [s.n[0] + Math.sin(w) * 6, s.n[1] + Math.cos(w) * 2];
        p.f = [s.f[0] - Math.sin(w) * 6, s.f[1]];
        return [p, 0.5];
      }
      case "crouch":
        return [full(d, S.crouch(d.body, t)), 0.42];
      case "guard": {
        const p = full(d, (f.low ? S.lowguard : S.guard)(d.body, t));
        if (f.stun > 0) p.h = [p.h[0] - 7, p.h[1]];
        return [p, 0.55];
      }
      case "jump":
        return [full(d, (f.vy > 1 ? S.rise : S.fall)(d.body, t)), 0.3];
      case "hurt":
        return [full(d, (f.low ? S.hurtLow : S.hurtHigh)(d.body, t)), f.stun > 7 ? 0.7 : 0.2];
      case "air": {
        const p = full(d, S.flying(d.body, t));
        p.r = clamp(0.5 + t * 0.035, 0.5, 1.5);
        return [p, 0.4];
      }
      case "down":
        return [full(d, S.down(d.body, t)), 0.45];
      case "getup":
        return [full(d, t < 14 ? S.up(d.body, t) : {}), 0.24];
      case "dizzy":
        return [full(d, S.dizzy(d.body, t)), 0.3];
      case "win":
        return [full(d, d.win(t)), 0.16];
      case "lose":
        return [full(d, S.lose(d.body, t)), 0.12];
      default: {
        const p = full(d, {});
        const b = Math.sin(clock * 0.085 + f.side * 2);
        p.h = [p.h[0], p.h[1] + b * 1.6 - 1];
        p.n = [p.n[0] - b, p.n[1] + b * 2];
        p.f = [p.f[0] + b, p.f[1] + b * 1.6];
        p.l += b * 0.015;
        return [p, 0.3];
      }
    }
  };

  // --------------------------------------------------------------- skeleton
  // Bends a limb of two bones from a to b; side says which way the joint goes.
  const joint = (a, b, l1, l2, side) => {
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    let d = Math.hypot(dx, dy) || 0.01;
    const max = (l1 + l2) * 0.995;
    if (d > max) {
      b = [a[0] + (dx / d) * max, a[1] + (dy / d) * max];
      dx = b[0] - a[0];
      dy = b[1] - a[1];
      d = max;
    }
    const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
    const s = Math.sqrt(1 - c * c) * side;
    const ux = dx / d;
    const uy = dy / d;
    return [[a[0] + l1 * (ux * c - uy * s), a[1] + l1 * (uy * c + ux * s)], b];
  };

  LO.skeleton = (def, p) => {
    const B = def.body;
    const hip = [p.h[0], p.h[1]];
    const up = [Math.sin(p.l), Math.cos(p.l)];
    const side = [up[1], -up[0]];
    const at = (u, v) => [hip[0] + up[0] * u + side[0] * v, hip[1] + up[1] * u + side[1] * v];
    const neck = at(B.torso, 0);
    const wide = B.chest * 0.42;
    const sn = at(B.torso - 7, -wide);
    const sf = at(B.torso - 7, wide);
    const hn = at(-2, -B.hip * 0.32);
    const hf = at(-2, B.hip * 0.38);
    const k = { hip, neck, up, side, sn, sf, hn, hf };
    [k.en, k.wn] = joint(sn, [neck[0] + p.n[0], neck[1] + p.n[1]], B.arm[0], B.arm[1], -1);
    [k.ef, k.wf] = joint(sf, [neck[0] + p.f[0], neck[1] + p.f[1]], B.arm[0], B.arm[1], -1);
    [k.kn, k.an] = joint(hn, [p.nf[0], p.nf[1] + 9], B.leg[0], B.leg[1], 1);
    [k.kf, k.af] = joint(hf, [p.ff[0], p.ff[1] + 9], B.leg[0], B.leg[1], 1);
    const tilt = p.l * 0.55 + p.hd;
    k.head = [neck[0] + Math.sin(tilt) * B.head * 1.12 + up[0] * 3, neck[1] + Math.cos(tilt) * B.head * 1.12 + 1];
    k.tilt = -tilt;
    k.toe = [p.nf[2] || 0, p.ff[2] || 0];
    if (p.r || p.oy) {
      const c = Math.cos(p.r);
      const s = Math.sin(p.r);
      const turn = (q) => {
        const x = q[0] - hip[0];
        const y = q[1] - hip[1];
        return [hip[0] + x * c - y * s, hip[1] + x * s + y * c + p.oy];
      };
      for (const key of ["neck", "sn", "sf", "hn", "hf", "en", "wn", "ef", "wf", "kn", "an", "kf", "af", "head"]) k[key] = turn(k[key]);
      k.hip = [hip[0], hip[1] + p.oy];
      const u = k.up;
      k.up = [u[0] * c - u[1] * s, u[0] * s + u[1] * c];
      k.side = [k.up[1], -k.up[0]];
      k.tilt += p.r;
      k.toe = k.toe.map((a) => a + p.r);
    }
    return k;
  };

  // ---------------------------------------------------------- drawing helpers
  // A limb segment: two circles and the straight sides that join them.
  const capsule = (c, a, ra, b, rb) => {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.01;
    const off = Math.acos(clamp((ra - rb) / d, -1, 1));
    c.moveTo(a[0] + Math.cos(ang + off) * ra, a[1] + Math.sin(ang + off) * ra);
    c.arc(a[0], a[1], ra, ang + off, ang - off + TAU, false);
    c.arc(b[0], b[1], rb, ang - off, ang + off, false);
    c.closePath();
  };
  const LIGHT = [0.26, 0.3];
  // Draws joined segments with one outline, a shaded base and a lit face.
  const limb = (c, parts, dark, base, line = 3) => {
    c.beginPath();
    for (const [a, ra, b, rb] of parts) capsule(c, a, ra, b, rb);
    c.strokeStyle = INK;
    c.lineWidth = line * 2;
    c.stroke();
    c.fillStyle = dark;
    c.fill();
    c.beginPath();
    for (const [a, ra, b, rb] of parts)
      capsule(c, [a[0] + ra * LIGHT[0], a[1] + ra * LIGHT[1]], ra * 0.7, [b[0] + rb * LIGHT[0], b[1] + rb * LIGHT[1]], rb * 0.7);
    c.fillStyle = base;
    c.fill();
  };
  const shape = (c, fill, path, line = 3) => {
    c.beginPath();
    path(c);
    if (line) {
      c.strokeStyle = INK;
      c.lineWidth = line * 2;
      c.stroke();
    }
    c.fillStyle = fill;
    c.fill();
  };
  const dot = (c, x, y, r, fill, line = 0) => shape(c, fill, (c) => c.arc(x, y, r, 0, TAU), line);
  const poly = (c, pts) => pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  const local = (c, at, ang, fn) => {
    c.save();
    c.translate(at[0], at[1]);
    c.rotate(ang);
    fn(c);
    c.restore();
  };
  // Draws inside the area of a path, so that shading never spills over.
  const inside = (c, path, fn) => {
    c.save();
    c.beginPath();
    path(c);
    c.clip();
    fn(c);
    c.restore();
  };
  const strokeLine = (c, color, width, path) => {
    c.beginPath();
    path(c);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = c.lineJoin = "round";
    c.stroke();
  };
  // A cloth ribbon that follows a chain of points.
  const ribbon = (c, pts, w0, w1, dark, base, line = 2.4) => {
    const edge = (s) =>
      pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)];
        const b = pts[Math.min(pts.length - 1, i + 1)];
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const w = lerp(w0, w1, i / (pts.length - 1)) * s;
        return [p[0] - ((b[1] - a[1]) / d) * w, p[1] + ((b[0] - a[0]) / d) * w];
      });
    const L = edge(1);
    const R = edge(-1);
    shape(c, dark, (c) => {
      poly(c, L);
      R.reverse().forEach((p) => c.lineTo(p[0], p[1]));
      c.closePath();
    }, line);
    shape(c, base, (c) => {
      poly(c, L);
      [...pts].reverse().forEach((p) => c.lineTo(p[0], p[1]));
      c.closePath();
    }, 0);
  };
  LO.draw = { INK, capsule, limb, shape, dot, poly, local, inside, strokeLine, ribbon };

  // ------------------------------------------------------------- the figure
  // One fighter on screen: a smoothed pose and the cloth that trails it.
  class Figure {
    constructor(def) {
      this.def = def;
      this.pose = full(def, {});
      this.chains = def.art.cloth.map((o) => ({ ...o, pts: Array.from({ length: o.n }, () => null) }));
      this.blink = 60;
      this.trail = [];
    }
    step(f, clock) {
      const [target, k] = LO.poseOf(f, clock);
      this.pose = mix(this.pose, target, k);
      this.pose.m = target.m;
      this.k = LO.skeleton(this.def, this.pose);
      if (--this.blink < -5) this.blink = 90 + ((clock * 37) % 130);
      const face = f.face;
      // Cloth hangs in world space, so it swings when the fighter turns.
      const s = this.def.body.scale;
      for (const c of this.chains) {
        const root = c.from(this.k);
        const wx = f.x + root[0] * face * s;
        const wy = f.y + root[1] * s;
        c.pts.forEach((p, i) => {
          if (!p || Math.abs(p.x - wx) > 260) c.pts[i] = { x: wx - i * 3 * face, y: wy - i * c.len, px: wx, py: wy };
        });
        c.pts[0].x = wx;
        c.pts[0].y = wy;
        for (let i = 1; i < c.pts.length; i++) {
          const p = c.pts[i];
          const vx = (p.x - p.px) * 0.86;
          const vy = (p.y - p.py) * 0.86;
          p.px = p.x;
          p.py = p.y;
          p.x += vx - face * (c.wind || 0) * (0.6 + 0.4 * Math.sin(clock * 0.09 + i));
          p.y += vy - (c.g ?? 0.7);
        }
        for (let pass = 0; pass < 3; pass++)
          for (let i = 1; i < c.pts.length; i++) {
            const a = c.pts[i - 1];
            const p = c.pts[i];
            const dx = p.x - a.x;
            const dy = p.y - a.y;
            const d = Math.hypot(dx, dy) || 1;
            p.x = a.x + (dx / d) * c.len;
            p.y = Math.max(3, a.y + (dy / d) * c.len);
          }
      }
      // The path of the striking hand, for the swing behind it.
      const strike = f.state === "attack" && this.def.art.strike(f, this.k);
      if (strike) this.trail.push({ x: f.x + strike[0] * face * s, y: f.y + strike[1] * s, t: f.t });
      else if (this.trail.length) this.trail.shift();
      if (this.trail.length > 7) this.trail.shift();
      this.f = f;
      this.clock = clock;
    }
    clothFor(c) {
      const f = this.f;
      const s = this.def.body.scale;
      return c.pts.map((p) => [((p.x - f.x) * f.face) / s, (p.y - f.y) / s]);
    }
    // ctx is in world units, y down, with the floor at 0.
    draw(ctx, opt = {}) {
      const { f, def, k } = this;
      const s = def.body.scale;
      ctx.save();
      ctx.translate(f.x + (opt.dx || 0), -f.y);
      ctx.scale(f.face * s, -s);
      ctx.lineJoin = ctx.lineCap = "round";
      def.art.draw(ctx, this);
      ctx.restore();
    }
  }
  LO.Figure = Figure;
}
