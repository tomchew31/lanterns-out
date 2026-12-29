// The rules of a match. Nothing here draws or makes a sound: each step pushes
// events (a hit, a landing, a bounce) that the view and the audio react to.
{
  const { clamp } = LO;
  const HALF = 620; // half the width of the arena
  const GRAVITY = 0.62;
  const JUMP = 13.4;
  const KEYS = ["q", "h", "t", "s"]; // quick, heavy, trade, signature

  const overlap = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

  class Fighter {
    constructor(def, side) {
      this.def = def;
      this.side = side;
      this.wins = 0;
      this.spice = 0;
      this.reset();
    }
    reset() {
      this.x = this.side ? 150 : -150;
      this.y = 0;
      this.vx = this.vy = 0;
      this.face = this.side ? -1 : 1;
      this.hp = 100;
      this.nerve = 100; // wears down while guarding
      this.state = "idle";
      this.t = 0;
      this.move = null;
      this.done = 0; // bit mask of hits that already landed
      this.connected = false;
      this.stun = 0;
      this.inv = 0;
      this.combo = 0; // hits taken in a row
      this.juggle = 0;
      this.buf = { q: 0, h: 0, t: 0, s: 0, up: 0 };
      this.prev = {};
      this.cool = 0; // frames until the trade move is ready again
      this.chill = 0; // frames of slow walking left after an icy blow
      this.dazed = 0; // frames until a flash can dazzle again
      this.bound = 0; // frames of legs tied by a bandage
      this.rush = 0; // frames of hurrying left
      this.kits = 3; // dressings left this round
      this.drift = false; // hanging under an open umbrella
      this.shown = 100; // health the lanterns are fading down from
    }
    get grounded() {
      return this.y <= 0;
    }
    get free() {
      return ["idle", "walk", "crouch", "guard"].includes(this.state);
    }
    set(state, extra) {
      this.state = state;
      this.t = 0;
      this.move = null;
      if (extra) Object.assign(this, extra);
    }
    hurtbox() {
      const w = this.def.width;
      const s = this.state;
      const low = s === "crouch" || this.move?.low || (s === "guard" && this.low);
      const h = (low ? 118 : 178) * this.def.body.scale;
      if (s === "air") return [this.x - 60, this.y + 10, this.x + 60, this.y + 110];
      if (!this.grounded) return [this.x - w, this.y + 34, this.x + w, this.y + h];
      return [this.x - w, 0, this.x + w, h];
    }
    get hidden() {
      const h = this.state === "attack" && this.move.hide;
      return !!h && this.t >= h[0] && this.t <= h[1];
    }
    get pace() {
      if (this.bound > 0) return 0;
      return this.def.speed * (this.chill > 0 ? 0.6 : 1) * (this.rush > 0 ? 1.4 : 1);
    }
    // A move's box is written for a fighter facing right.
    worldBox(b) {
      const s = this.def.body.scale;
      return this.face > 0
        ? [this.x + b[0] * s, this.y + b[1] * s, this.x + b[2] * s, this.y + b[3] * s]
        : [this.x - b[2] * s, this.y + b[1] * s, this.x - b[0] * s, this.y + b[3] * s];
    }
  }

  class Match {
    constructor({ p1, p2, seed = 1, seconds = 60, need = 2 }) {
      this.f = [new Fighter(LO.fighters[p1], 0), new Fighter(LO.fighters[p2], 1)];
      this.rand = LO.rng(seed);
      this.seconds = seconds;
      this.need = need;
      this.round = 0;
      this.events = [];
      this.startRound();
    }
    startRound() {
      this.round++;
      this.f.forEach((f) => f.reset());
      this.shots = [];
      this.clock = this.seconds * 60;
      this.phase = "intro";
      this.pt = 0;
      this.freeze = 0;
      this.slow = 0;
      this.cine = null;
      this.winner = null;
      this.tick = 0;
      this.emit("round", { round: this.round });
    }
    emit(type, data) {
      this.events.push({ type, ...data });
    }
    other(f) {
      return this.f[1 - f.side];
    }

    step(inputs) {
      this.tick++;
      this.f.forEach((f, i) => this.buffer(f, inputs[i] || {}));
      if (this.cine) {
        if (--this.cine.left <= 0) this.cine = null;
        return;
      }
      if (this.freeze > 0) {
        this.freeze--;
        return;
      }
      if (this.slow > 0) {
        this.slow--;
        if (this.tick % 3) return;
      }
      this.pt++;
      if (this.phase === "intro" && this.pt === 70) this.emit("ready");
      if (this.phase === "intro" && this.pt >= 105) {
        this.phase = "fight";
        this.pt = 0;
      }
      if (this.phase === "fight") {
        this.clock--;
        if (this.clock <= 600 && this.clock > 0 && this.clock % 60 === 0) this.emit("tick", {});
      }
      const live = this.phase === "fight";
      for (const f of this.f) this.control(f, live ? f.input : {});
      for (const f of this.f) this.physics(f);
      this.push();
      this.moveShots();
      if (live) {
        this.strikes();
        this.checkEnd();
      } else if (this.phase === "ko" && this.pt > 95) {
        this.phase = "win";
        this.pt = 0;
        const w = this.winner;
        this.emit("roundwon", { side: w ? w.side : -1 });
      } else if (this.phase === "win" && this.pt > 170) {
        if (this.f.some((f) => f.wins >= this.need)) {
          this.phase = "over";
          this.pt = 0;
          this.emit("over", { side: this.winner.side });
        } else this.startRound();
      }
      if (this.phase === "win" && this.winner) {
        const lost = this.other(this.winner);
        if (this.winner.free) this.winner.set("win");
        if (lost.free) lost.set("lose");
      }
      for (const f of this.f) {
        if (f.shown > f.hp) f.shown = Math.max(f.hp, f.shown - 0.55);
        if (f.cool > 0) f.cool -= f.rush > 0 && f.cool > 1 ? 2 : 1;
        if (f.rush > 0) f.rush--;
        if (f.bound > 0) f.bound--;
        if (f.chill > 0) f.chill--;
        if (f.dazed > 0) f.dazed--;
      }
    }

    buffer(f, input) {
      for (const k of KEYS) f.buf[k] = input[k] && !f.prev[k] ? 9 : Math.max(0, f.buf[k] - 1);
      f.buf.up = input.up && !f.prev.up ? 7 : Math.max(0, f.buf.up - 1);
      f.prev = { ...input };
      f.input = input;
    }

    // Reads the buffered buttons and returns the move they ask for.
    wanted(f, input) {
      const m = f.def.moves;
      const low = !!input.down;
      if (f.buf.s && f.spice >= 100 && f.grounded) return "s";
      const trade = low ? "d" : "t";
      if (f.buf.t && f.grounded && !f.cool && (!m[trade].ready || m[trade].ready(f))) return trade;
      if (f.buf.h) return !f.grounded ? "ah" : low ? "lh" : "h";
      if (f.buf.q) return !f.grounded ? "aq" : low ? "lq" : "q";
      return m && null;
    }
    begin(f, id) {
      const move = f.def.moves[id];
      f.set("attack", { move, id, done: 0, connected: false });
      f.buf.q = f.buf.h = f.buf.t = f.buf.s = 0;
      if (id === "t" || id === "d") f.cool = move.cool || 50;
      if (id === "s") {
        f.spice = 0;
        f.inv = 24;
        this.cine = { side: f.side, left: 58, name: move.name };
        this.emit("signature", { side: f.side, name: move.name, x: f.x });
      } else {
        if (id === "t" || id === "d") this.emit("named", { side: f.side, name: move.name + (move.note?.(f) || "") });
        this.emit("swing", { side: f.side, id, x: f.x, heavy: !!move.heavy });
      }
    }

    control(f, input) {
      const foe = this.other(f);
      f.t++;
      if (f.inv > 0) f.inv--;
      if (f.nerve < 100 && f.state !== "guard" && f.state !== "dizzy") f.nerve = Math.min(100, f.nerve + 0.22);

      if (f.free) {
        if (f.stun > 0) {
          f.stun--; // still braced after a guarded blow
          return;
        }
        if (f.state !== "win") f.face = foe.x >= f.x ? 1 : -1;
        if (this.phase !== "fight") {
          if (f.state !== "idle") f.set("idle");
          return;
        }
        if (foe.free || foe.state === "attack") f.combo = f.juggle = 0;
        const id = this.wanted(f, input);
        if (id) return this.begin(f, id);
        if (input.guard) {
          f.low = !!input.down;
          if (f.state !== "guard") f.set("guard");
          return;
        }
        if (f.buf.up && !f.bound) {
          f.buf.up = 0;
          f.set("jump", { vy: JUMP, vx: (input.x || 0) * f.pace * 1.35, y: 0.1 });
          this.emit("jump", { side: f.side, x: f.x });
          return;
        }
        if (input.down) {
          if (f.state !== "crouch") f.set("crouch");
        } else if (input.x) {
          if (f.state !== "walk") f.set("walk");
          const fwd = input.x * f.face > 0;
          f.dir = fwd ? 1 : -1;
          f.x += input.x * f.pace * (fwd ? 1 : 0.78);
        } else if (f.state !== "idle") f.set("idle");
        return;
      }

      switch (f.state) {
        case "jump": {
          const id = this.wanted(f, input);
          if (id === "aq" || id === "ah") this.begin(f, id);
          else if (f.drift) {
            f.vx = clamp(f.vx + (input.x || 0) * 0.3, -4.2, 4.2);
            if (f.vy < -2.4) f.vy = -2.4;
          }
          break;
        }
        case "attack": {
          const m = f.move;
          m.step?.(f, f.t, this);
          if (f.connected && m.cancel) {
            const id = this.wanted(f, input);
            const kind = id && (id.length > 1 && id !== "d" ? id[1] : id === "d" ? "t" : id);
            if (id && m.cancel.includes(kind) && f.t > m.hits[0].from + 2 && !(kind === "q" && f.chain >= 2)) {
              f.chain = kind === "q" ? (f.chain || 0) + 1 : 0;
              this.begin(f, id);
              break;
            }
          }
          if (f.t >= m.dur && (f.grounded || !m.air)) {
            f.chain = 0;
            f.set(f.grounded ? "idle" : "jump");
          }
          break;
        }
        case "hurt":
          if (--f.stun <= 0) f.set("idle", { stun: 0 });
          break;
        case "dizzy":
          if (f.t > 78) f.set("idle", { nerve: Math.max(60, f.nerve) });
          break;
        case "down":
          if (f.hp > 0 && f.t > 30) f.set("getup", { inv: 34 });
          break;
        case "getup":
          if (f.t > 24) f.set("idle", { combo: 0, juggle: 0 });
          break;
      }
    }

    physics(f) {
      f.x += f.vx;
      if (f.y > 0 || f.vy > 0) {
        const floaty = f.move?.float ? 0.35 : 1;
        f.y += f.vy;
        f.vy -= GRAVITY * floaty;
        if (f.y <= 0) {
          f.y = 0;
          f.vy = 0;
          f.drift = false;
          if (f.state === "air") {
            f.vx *= 0.35;
            f.set("down", { inv: 40 });
            this.emit("thud", { x: f.x, side: f.side });
          } else {
            f.vx = 0;
            this.emit("land", { x: f.x, side: f.side });
            if (f.state === "jump" || f.move?.air) f.set("idle");
          }
        }
      } else f.vx *= f.state === "attack" && f.move.glide ? 0.94 : 0.8;
      if (Math.abs(f.vx) < 0.05) f.vx = 0;
      f.x = clamp(f.x, -HALF + 34, HALF - 34);
    }

    push() {
      const [a, b] = this.f;
      const gone = (f) => f.state === "air" || f.state === "down" || f.move?.through;
      if (!gone(a) && !gone(b) && Math.abs(a.y - b.y) < 120) {
        const gap = (a.def.width + b.def.width) * 1.4;
        const d = b.x - a.x;
        if (Math.abs(d) < gap) {
          const dir = d === 0 ? (a.side ? -1 : 1) : Math.sign(d);
          const p = (gap - Math.abs(d)) / 2;
          a.x -= dir * p;
          b.x += dir * p;
        }
      }
      // Neither can walk further apart than the view can show.
      const span = Math.abs(a.x - b.x) - 600;
      if (span > 0) {
        const dir = Math.sign(b.x - a.x);
        a.x += (dir * span) / 2;
        b.x -= (dir * span) / 2;
      }
      for (const f of this.f) f.x = clamp(f.x, -HALF + 34, HALF - 34);
      const d = b.x - a.x;
      const gap = (a.def.width + b.def.width) * 1.4;
      if (!gone(a) && !gone(b) && Math.abs(a.y - b.y) < 120 && Math.abs(d) < gap) {
        const dir = Math.sign(d) || 1;
        if (Math.abs(a.x) > Math.abs(b.x)) b.x = a.x + dir * gap;
        else a.x = b.x - dir * gap;
      }
    }

    strikes() {
      const found = [];
      for (const f of this.f) {
        if (f.state !== "attack") continue;
        f.move.hits?.forEach((hit, i) => {
          if (f.done & (1 << i) || f.t < hit.from || f.t > hit.to) return;
          const foe = this.other(f);
          const box = f.worldBox(hit.box);
          const hurt = foe.hurtbox();
          if (overlap(box, hurt)) found.push({ f, foe, hit, i, box, hurt });
        });
      }
      for (const { f, foe, hit, i, box, hurt } of found) {
        const x = f.face > 0 ? Math.min(box[2], hurt[0] + 34) : Math.max(box[0], hurt[2] - 34);
        const y = clamp((Math.max(box[1], hurt[1]) + Math.min(box[3], hurt[3])) / 2, 20, 200);
        if (this.land(f, foe, hit, x, y, f.face, false)) {
          f.done |= 1 << i;
          f.connected = true;
        }
      }
    }

    // One blow reaches one fighter. Returns false when it passes through.
    land(f, foe, hit, x, y, dir, shot) {
      if (foe.inv > 0 || foe.state === "down" || foe.state === "getup" || foe.hp <= 0) return false;
      if (foe.juggle >= 6 && foe.state === "air") return false;

      const m = foe.move;
      if (m?.brace && !shot && foe.t >= m.brace[0] && foe.t <= m.brace[1]) {
        this.begin(foe, "counter");
        foe.inv = 14;
        this.freeze = 10;
        this.emit("brace", { x: foe.x, y: 100, side: foe.side });
        return true;
      }

      const guarding =
        (foe.state === "guard" || (foe.free && foe.input?.guard && foe.grounded)) && dir === -foe.face;
      const special = hit.special;
      if (guarding) {
        const chip = special ? Math.max(1, Math.round(hit.dmg * 0.15)) : 0;
        foe.hp = Math.max(1, foe.hp - chip);
        foe.nerve -= hit.dmg * 2.1 + 4 + (hit.nerve || 0);
        foe.stun = Math.round(8 + hit.dmg);
        foe.vx = dir * (2.4 + hit.dmg * 0.28);
        if (!shot) f.vx -= dir * 2;
        f.spice = Math.min(100, f.spice + hit.dmg * 0.5);
        foe.spice = Math.min(100, foe.spice + hit.dmg * 0.7);
        this.freeze = Math.max(this.freeze, 4);
        if (foe.nerve <= 0) {
          foe.set("dizzy", { nerve: 0, stun: 0 });
          this.freeze = 12;
          this.emit("crack", { x, y, side: foe.side });
        } else {
          foe.set("guard", { stun: foe.stun });
          this.emit("guard", { x, y, side: foe.side, dir });
        }
        return true;
      }

      foe.combo++;
      const scale = Math.max(0.35, 1 - 0.1 * (foe.combo - 1)) * (foe.state === "dizzy" ? 1.15 : 1) * (foe.def.takes || 1);
      const dmg = Math.max(1, hit.dmg * scale);
      const before = foe.hp;
      foe.hp = Math.max(0, foe.hp - dmg);
      if (foe.hp < 0.5) foe.hp = 0;
      f.spice = Math.min(100, f.spice + (f.id === "s" ? 0 : dmg * 1.15));
      foe.spice = Math.min(100, foe.spice + dmg * 0.75);
      const airborne = !foe.grounded || foe.state === "air";
      const kb = hit.kb || [4, 0];
      const wall = Math.abs(foe.x) > HALF - 60;
      if (wall && !shot) f.vx -= dir * kb[0] * 0.8;
      if (hit.launch || airborne || foe.hp <= 0 || foe.combo > 9) {
        foe.juggle += airborne ? 1 : 0;
        foe.set("air", { vx: dir * (hit.launch ? kb[0] : 4.5), vy: hit.launch ? kb[1] : 6.5, y: Math.max(foe.y, 1) });
        if (foe.hp <= 0) foe.vy = Math.max(foe.vy, 9);
      } else {
        foe.set("hurt", { stun: Math.max(10, hit.stun - Math.max(0, foe.combo - 4) * 2), vx: dir * kb[0], low: y < 75 });
      }
      foe.face = -dir;
      foe.drift = false;
      if (hit.douse) foe.spice = Math.max(0, foe.spice - hit.douse);
      if (hit.bind) foe.bound = Math.max(foe.bound, hit.bind);
      if (hit.slam && foe.hp > 0) {
        foe.set("down", { inv: 40, vx: 0, vy: 0, y: 0 });
        this.emit("thud", { x: foe.x, side: foe.side });
      }
      if (hit.chill) foe.chill = Math.max(foe.chill, hit.chill);
      if (foe.state === "hurt") {
        // a rope hauls them in: enough speed to stop just within arm's reach
        if (hit.pull) foe.vx = -dir * Math.max(0, Math.abs(foe.x - f.x) - (f.def.width + foe.def.width) * 1.4 - 6) * 0.2;
        if (hit.dazzle && !foe.dazed) {
          foe.set("dizzy", { t: 78 - hit.dazzle, stun: 0, dazed: 420 });
          this.emit("dazzle", { x: foe.x, side: foe.side });
        }
      }
      this.freeze = Math.max(this.freeze, hit.stop ?? (hit.dmg >= 8 ? 9 : 5));
      this.emit("hit", { x, y, dir, side: foe.side, by: f.side, dmg, heavy: hit.dmg >= 8, combo: foe.combo, before, after: foe.hp, spark: hit.spark || f.def.spark });
      return true;
    }

    // Things that leave the hand: tea froth, durians, a kite, ice, spinning tops.
    shoot(f, shot) {
      this.shots.push({ t: 0, vx: 0, vy: 0, life: 200, hitsLeft: 1, wait: 0, side: f.side, face: f.face, ...shot });
    }
    moveShots() {
      for (const s of this.shots) {
        s.t++;
        if (s.wait > 0) s.wait--;
        const owner = this.f[s.side];
        const foe = this.f[1 - s.side];
        LO.shots[s.kind].step(s, this, owner, foe);
        if (this.phase !== "fight" || s.dead) continue;
        if (this.turned(s, foe)) continue;
        const hit = LO.shots[s.kind].hit(s);
        if (!hit || s.wait > 0 || s.hitsLeft <= 0) continue;
        const box = [s.x - hit.w, s.y - hit.h, s.x + hit.w, s.y + hit.h];
        if (hit.floor && !foe.grounded) continue;
        if (!overlap(box, foe.hurtbox())) continue;
        const dir = Math.sign(s.vx) || Math.sign(foe.x - owner.x) || s.face;
        if (this.land(owner, foe, hit, (s.x + foe.x) / 2, clamp(s.y, 20, 190), dir, true)) {
          s.hitsLeft--;
          s.wait = hit.gap || 20;
          LO.shots[s.kind].after?.(s, this);
        }
      }
      // Two thrown things that meet knock each other out.
      for (const a of this.shots)
        for (const b of this.shots)
          if (a.side < b.side && !a.dead && !b.dead && LO.shots[a.kind].solid && LO.shots[b.kind].solid && Math.abs(a.x - b.x) < 44 && Math.abs(a.y - b.y) < 44) {
            a.dead = b.dead = true;
            this.emit("clash", { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
          }
      this.shots = this.shots.filter((s) => !s.dead && s.t < s.life && Math.abs(s.x) < HALF + 160);
    }

    // An open umbrella sends a thrown thing back, or bats it out of the air.
    turned(s, foe) {
      const what = LO.shots[s.kind];
      // A jet of water knocks down whatever flies into it.
      const w = foe.state === "attack" && foe.move.wash;
      if (w && foe.t >= w[0] && foe.t <= w[1] && (what.solid || what.soft)) {
        const ahead = (s.x - foe.x) * foe.face;
        if (ahead > 0 && ahead < w[2]) {
          this.emit("washed", { x: s.x, y: s.y });
          return (s.dead = true);
        }
      }
      const r = foe.state === "attack" && foe.move.reflect;
      if (!r || foe.t < r[0] || foe.t > r[1] || !(what.solid || what.soft)) return false;
      if (Math.abs(s.x - foe.x) > 110 || (s.x - foe.x) * foe.face < -10) return false;
      this.emit("turned", { x: s.x, y: s.y, side: foe.side });
      if (!what.flip) return (s.dead = true);
      Object.assign(s, { side: foe.side, face: foe.face, vx: foe.face * Math.max(5, Math.abs(s.vx)), hitsLeft: Math.max(1, s.hitsLeft), t: 0, wait: 0 });
      return true;
    }

    checkEnd() {
      const [a, b] = this.f;
      const timeup = this.clock <= 0;
      if (a.hp > 0 && b.hp > 0 && !timeup) return;
      const lead = Math.round(a.hp) - Math.round(b.hp);
      this.winner = lead === 0 ? null : lead > 0 ? a : b;
      if (this.winner) this.winner.wins++;
      this.phase = "ko";
      this.pt = 0;
      this.timeup = timeup;
      if (!timeup) this.slow = 80;
      this.emit("ko", { timeup, side: this.winner ? this.winner.side : -1, clean: !!this.winner && this.winner.hp >= 100, x: (a.x + b.x) / 2 });
    }
  }

  Object.assign(LO, { Match, Fighter, HALF });
}
