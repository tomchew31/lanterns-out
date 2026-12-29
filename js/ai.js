// A rival that plays through the same buttons a person has.
{
  const LEVELS = [
    { react: 30, guard: 0.22, attack: 0.4, combo: 0.15, rest: 46, sig: 0.25 },
    { react: 20, guard: 0.5, attack: 0.62, combo: 0.5, rest: 24, sig: 0.6 },
    { react: 11, guard: 0.78, attack: 0.82, combo: 0.9, rest: 9, sig: 0.95 },
  ];

  class Rival {
    constructor(side, level, seed) {
      this.side = side;
      this.k = LEVELS[level];
      this.rand = LO.rng(seed);
      this.plan = null;
      this.left = 0;
      this.seen = null;
      this.press = {};
    }
    // Returns the buttons held on this frame.
    think(g) {
      const me = g.f[this.side];
      const foe = g.other(me);
      const k = this.k;
      const r = this.rand;
      const out = {};
      if (g.phase !== "fight") return out;
      const gap = Math.abs(foe.x - me.x);
      const toward = foe.x > me.x ? 1 : -1;
      const [tr, dr, sr] = [me.def.ai.t, me.def.ai.d, me.def.ai.s];
      const near = gap < (me.def.width + foe.def.width) * 1.4 + 34;

      // Notice a blow or a thrown thing, after a human sort of delay.
      const threat =
        (foe.state === "attack" && gap < ((foe.move.fx && !foe.move.close) || foe.id === "d" ? 310 : 165) && foe.move.hits && foe) ||
        g.shots.find((s) => s.side !== this.side && !LO.shots[s.kind].trap && Math.abs(s.x - me.x) < 130 && !(LO.shots[s.kind].under && !LO.shots[s.kind].under(s)));
      if (threat && this.seen !== (threat.move || threat)) {
        this.seen = threat.move || threat;
        this.notice = threat.kind ? Math.ceil(k.react / 2) : k.react;
        this.willGuard = r() < k.guard;
      }
      if (!threat) this.seen = null;
      else if (this.notice > 0) this.notice--;
      else if (this.willGuard && me.grounded && me.nerve > 22) {
        const turn = threat.kind && me.def.moves.t.reflect && LO.shots[threat.kind].solid;
        if (turn && !me.cool) return { t: true };
        if (threat.kind && LO.shots[threat.kind].lingers) {
          if (gap > 60) out.x = -toward;
        } else out.guard = true;
        this.plan = "guard";
        this.left = 6;
        return out;
      }

      // Carry a hit on into something bigger.
      if (me.state === "attack" && me.connected && !this.pressed) {
        this.pressed = true;
        if (r() < k.combo) {
          if (me.spice >= 100 && r() < k.sig) return { s: true };
          return r() < 0.45 ? { h: true } : r() < 0.6 ? { t: true } : { q: true };
        }
      }
      if (me.state !== "attack" || !me.connected) this.pressed = false;

      // Come down heel first from under the umbrella.
      if (me.drift && gap < 120 && r() < 0.12) return { h: true };

      if (this.left-- <= 0) {
        const roll = r();
        const punish = foe.state === "dizzy" || (foe.state === "attack" && foe.t > 20) || foe.state === "getup";
        this.left = 10 + Math.floor(r() * 16);
        if (me.spice >= 100 && gap >= sr[0] && gap <= sr[1] && foe.grounded && r() < k.sig * 0.5) this.plan = "s";
        else if (near) {
          if (punish || roll < k.attack) this.plan = ["q", "q", "h", "lq", "lh", me.def.ai.d[0] < 60 ? "d" : "h", ...(me.def.ai.t[0] < 60 ? ["t"] : [])][Math.floor(r() * (me.def.ai.t[0] < 60 ? 7 : 6))];
          else if (roll < k.attack + 0.14) this.plan = "back";
          else this.plan = r() < 0.4 ? "guard" : "wait";
        } else if (roll < k.attack * 0.5 && gap >= tr[0] && gap <= tr[1]) this.plan = "t";
        else if (roll < k.attack * 0.72 && gap >= dr[0] && gap <= dr[1]) this.plan = "d";
        else if (roll < 0.8 && gap > 150 && gap < 270 && r() < 0.3) this.plan = "leap";
        else this.plan = r() < 0.82 ? "go" : "wait";
        if ((this.plan === "t" || this.plan === "d") && me.def.ai.when && !me.def.ai.when(this.plan, me, foe, gap, g)) this.plan = near ? "q" : "go";
        if (this.plan === "wait") this.left += k.rest;
        this.fresh = true;
      }

      // Something left on the ground in the way: hop over it.
      if (this.plan === "go" && me.grounded && !me.bound) {
        const trap = g.shots.find((s) => s.side !== this.side && LO.shots[s.kind].trap && (s.x - me.x) * toward > 0 && Math.abs(s.x - me.x) < 96);
        if (trap && this.sprung !== trap) {
          this.sprung = trap;
          if (r() < k.guard + 0.15) this.plan = "leap", (this.fresh = true), (this.left = 34);
        }
      }

      switch (this.plan) {
        case "go":
          if (gap > (me.def.width + foe.def.width) * 1.4 + 12) out.x = toward;
          else this.left = 0;
          break;
        case "back":
          out.x = -toward;
          break;
        case "guard":
          out.guard = true;
          break;
        case "leap":
          out.x = toward;
          if (this.fresh) out.up = true;
          if (!me.grounded && gap < 120 && me.vy < 2) out.h = true;
          break;
        case "wait":
          break;
        default: {
          const id = this.plan;
          if (this.fresh) {
            if (id[0] === "l" || id === "d") out.down = true;
            out[id === "d" ? "t" : id[id.length - 1]] = true;
            this.left = 16 + Math.floor(r() * k.rest);
          }
          this.plan = "wait";
        }
      }
      this.fresh = false;
      return out;
    }
  }
  LO.Rival = Rival;
}
