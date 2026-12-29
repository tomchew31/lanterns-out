// Every sound is worked out here from sine waves and noise, and so is the
// music. Nothing is recorded or downloaded.
{
  const RATE = 22050;
  const { TAU } = LO;
  const noise = LO.rng(99);

  const make = (sec, fn) => {
    const n = Math.floor(sec * RATE);
    const out = new Float32Array(n);
    let phase = 0;
    let low = 0;
    const o = {
      // an oscillator that can slide in pitch
      osc: (hz) => Math.sin((phase += (TAU * hz) / RATE)),
      // noise with the top taken off; k near 0 is dull, near 1 is bright
      hiss: (k) => (low += k * (noise() * 2 - 1 - low)),
    };
    for (let i = 0; i < n; i++) out[i] = fn(i / RATE, o) * Math.min(1, (n - i) / 200);
    return out;
  };
  const dec = (t, k) => Math.exp(-t * k);

  const FX = {
    quick: () => make(0.16, (t, o) => o.hiss(0.5) * dec(t, 34) * 0.9 + o.osc(210 * dec(t, 12) + 60) * dec(t, 26) * 0.8),
    heavy: () => make(0.34, (t, o) => o.hiss(0.32) * dec(t, 17) * 1.2 + o.osc(150 * dec(t, 9) + 38) * dec(t, 10) * 1.1),
    guard: () => make(0.18, (t, o) => o.osc(520 - t * 900) * dec(t, 30) * 0.5 + o.hiss(0.7) * dec(t, 60) * 0.5),
    crack: () => make(0.6, (t, o) => o.hiss(0.9) * (dec(t, 14) + 0.6 * dec(Math.abs(t - 0.09), 60)) * 0.8 + o.osc(900 * dec(t, 5)) * dec(t, 9) * 0.4),
    swing: () => make(0.16, (t, o) => o.hiss(0.18 + t * 2) * Math.sin(Math.min(1, t / 0.16) * Math.PI) * 0.5),
    swingBig: () => make(0.26, (t, o) => o.hiss(0.1 + t) * Math.sin(Math.min(1, t / 0.26) * Math.PI) * 0.9),
    jump: () => make(0.14, (t, o) => o.osc(180 + t * 1500) * dec(t, 18) * 0.28),
    land: () => make(0.14, (t, o) => o.osc(90 * dec(t, 8)) * dec(t, 28) * 0.6 + o.hiss(0.15) * dec(t, 30) * 0.6),
    thud: () => make(0.4, (t, o) => o.osc(80 * dec(t, 6) + 25) * dec(t, 11) + o.hiss(0.12) * dec(t, 14) * 1.2),
    splat: () => make(0.3, (t, o) => o.hiss(0.35 + 0.3 * Math.sin(t * 160)) * dec(t, 13) * 0.8),
    pour: () => make(0.5, (t, o) => o.hiss(0.4) * Math.sin(Math.min(1, t / 0.5) * Math.PI) * 0.4 * (0.7 + 0.3 * Math.sin(t * 190)) + o.osc(320 + 240 * t + 60 * Math.sin(t * 70)) * 0.1 * dec(t, 4)),
    bounce: () => make(0.18, (t, o) => o.osc(260 * dec(t, 10) + 70) * dec(t, 20) * 0.8 + o.hiss(0.2) * dec(t, 40) * 0.5),
    split: () => make(0.28, (t, o) => o.hiss(0.6) * dec(t, 20) + o.osc(180 * dec(t, 12)) * dec(t, 18) * 0.6),
    flap: () => make(0.4, (t, o) => o.hiss(0.25) * Math.abs(Math.sin(t * 48)) * dec(t, 6) * 0.9),
    whoomp: () => make(0.42, (t, o) => o.hiss(0.09 + 0.25 * dec(t, 6)) * dec(t, 7) * 1.7 + o.osc(110 * dec(t, 7)) * dec(t, 9) * 0.5),
    hose: () => make(0.8, (t, o) => o.hiss(0.62 + 0.1 * Math.sin(t * 60)) * Math.min(1, t * 14) * Math.min(1, (0.8 - t) * 5) * 0.42),
    splash: () => make(0.6, (t, o) => o.hiss(0.5 * dec(t, 3) + 0.1) * dec(t, 6) * 1.1 + o.osc(170 * dec(t, 6) + 60) * dec(t, 12) * 0.4),
    clank: () => make(0.4, (t) => [620, 1130, 1710, 2480].reduce((s, f, i) => s + Math.sin(TAU * f * t) * dec(t, 9 + i * 5), 0) * 0.14),
    mend: () => make(0.7, (t) => [523.3, 659.3, 784, 1046.5].reduce((s, f, i) => (t > i * 0.08 ? s + Math.sin(TAU * f * t) * dec(t - i * 0.08, 8) : s), 0) * 0.16),
    rattle: () => make(0.22, (t, o) => (o.hiss(0.9) * 0.4 + Math.sin(TAU * 1900 * t) * 0.2) * Math.abs(Math.sin(t * 90)) * dec(t, 12)),
    net: () => make(0.36, (t, o) => o.hiss(0.3 + 0.5 * t) * Math.sin(Math.min(1, t / 0.36) * Math.PI) * 0.7),
    paper: () => make(0.16, (t, o) => o.hiss(0.85) * dec(t, 24) * (0.5 + 0.5 * Math.sin(t * 300)) * 0.6),
    motor: () => make(0.7, (t, o) => (((((78 + 70 * Math.min(1, t * 2)) * t) % 1) * 2 - 1) * 0.3 + o.hiss(0.2) * 0.4) * Math.min(1, t * 20) * dec(t, 2.6)),
    horn: () => make(0.3, (t) => (Math.sign(Math.sin(TAU * 440 * t)) + Math.sign(Math.sin(TAU * 554 * t))) * 0.09 * (t < 0.1 || t > 0.15 ? 1 : 0) * Math.min(1, (0.3 - t) * 20)),
    boom: () => make(0.6, (t, o) => o.osc(96 * dec(t, 5) + 40) * dec(t, 7) * 1.3 + o.hiss(0.3) * dec(t, 30) * 0.7),
    tap: () => make(0.13, (t, o) => o.osc(250 * dec(t, 5) + 60) * dec(t, 30) * 0.8 + o.hiss(0.6) * dec(t, 60) * 0.4),
    zap: () => make(0.3, (t, o) => (Math.sign(Math.sin(TAU * (120 + 900 * dec(t, 9)) * t)) * 0.16 + o.hiss(0.95) * 0.3) * dec(t, 11) * (0.6 + 0.4 * Math.sin(t * 260))),
    ice: () => make(0.5, (t) => [1860, 2490, 3310].reduce((s, f, i) => (t > i * 0.045 ? s + Math.sin(TAU * f * t) * dec(t - i * 0.045, 15) : s), 0) * 0.15),
    whirr: () => make(0.55, (t, o) => o.osc(170 + 80 * Math.sin(t * 60)) * Math.sin(Math.min(1, t / 0.55) * Math.PI) * 0.22 + o.hiss(0.3) * Math.abs(Math.sin(t * 70)) * dec(t, 5) * 0.4),
    poof: () => make(0.34, (t, o) => o.hiss(0.16 + 0.3 * dec(t, 12)) * dec(t, 11) * 1.4),
    whip: () => make(0.24, (t, o) => o.hiss(0.1 + t * 3) * (t < 0.12 ? t * 4 : 0) + (t > 0.12 ? o.hiss(0.95) * dec(t - 0.12, 55) * 0.9 : 0)),
    gust: () => make(0.7, (t, o) => o.hiss(0.1 + 0.14 * Math.sin(t * 9)) * Math.sin(Math.min(1, t / 0.7) * Math.PI) * 1.3),
    sizzle: () => make(0.6, (t, o) => o.hiss(0.95) * dec(t, 5) * 0.34 * (0.6 + 0.4 * Math.sin(t * 91))),
    lamp: () => make(0.35, (t, o) => o.osc(1250 - t * 1700) * dec(t, 13) * 0.32 + o.hiss(0.6) * dec(t, 32) * 0.4),
    gong: () => make(2.2, (t, o) => { const a = Math.sin(TAU * 98 * t) + 0.6 * Math.sin(TAU * 147.3 * t + Math.sin(TAU * 31 * t)) + 0.4 * Math.sin(TAU * 233 * t); o.hiss(1); return a * dec(t, 2.1) * 0.42; }),
    sig: () => make(0.9, (t, o) => { const a = [293.7, 440, 587.3, 880].reduce((s, f, i) => (t > i * 0.07 ? s + Math.sin(TAU * f * t) * dec(t - i * 0.07, 5) : s), 0); return a * 0.26 + o.hiss(0.1 + t * 0.5) * dec(t, 3) * 0.3; }),
    pick: () => make(0.09, (t, o) => o.osc(660) * dec(t, 45) * 0.35),
    go: () => make(0.3, (t, o) => (o.osc(t < 0.08 ? 587 : 880) * dec(t, 9)) * 0.32),
    tick: () => make(0.07, (t, o) => o.osc(990) * dec(t, 60) * 0.35),
    win: () => make(1.6, (t) => [[0, 293.7], [0.14, 349.2], [0.28, 440], [0.42, 587.3], [0.42, 440], [0.7, 698.5]].reduce((s, [at, f]) => (t > at ? s + (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * f * 2.76 * t) * dec(t - at, 14)) * dec(t - at, 3.4) : s), 0) * 0.2),
  };

  // ------------------------------------------------------------------ music
  // Instruments: a struck metal bar, a plucked bass, two hands on a frame drum
  // and a shaker. A tune is a few lines of steps, sixteen to the bar.
  const voices = {
    bar: (hz) => make(0.9, (t) => (Math.sin(TAU * hz * t) + 0.42 * Math.sin(TAU * hz * 2.76 * t) * dec(t, 13) + 0.2 * Math.sin(TAU * hz * 5.4 * t) * dec(t, 32)) * dec(t, 5.2) * 0.17),
    low: (hz) => make(0.5, (t) => (Math.sin(TAU * hz * t) + 0.5 * Math.sin(TAU * hz * 2 * t) * dec(t, 9) + 0.25 * Math.sin(TAU * hz * 3 * t) * dec(t, 15)) * dec(t, 5) * 0.4),
    reed: (hz) => make(0.42, (t) => { const v = hz * (1 + 0.006 * Math.sin(t * 34)); let s = 0; for (let k = 1; k < 6; k += 1) s += Math.sin(TAU * v * k * t) / (k * 1.5); return s * Math.min(1, t * 40) * dec(t, 3.4) * 0.12; }),
    dum: () => make(0.3, (t, o) => o.osc(98 * dec(t, 6) + 44) * dec(t, 13) * 0.75),
    tak: () => make(0.12, (t, o) => o.hiss(0.6) * dec(t, 42) * 0.5 + o.osc(410) * dec(t, 40) * 0.24),
    sha: () => make(0.05, (t, o) => o.hiss(0.98) * dec(t, 70) * 0.16),
  };
  const hz = (semis) => 146.83 * 2 ** (semis / 12); // from the D below middle C

  // Digits and letters are steps of a five-note scale; a dot is a rest.
  const SCALE = [0, 1, 5, 7, 8]; // a dark five-note scale for the fights
  const SOFT = [0, 2, 5, 7, 9]; // a lighter one for the menus
  const note = (scale, ch, oct) => {
    const i = "0123456789abcdef".indexOf(ch);
    return hz(scale[i % 5] + 12 * Math.floor(i / 5) + 12 * oct);
  };
  const TUNES = {
    fight: {
      bpm: 138, scale: SCALE,
      bars: [
        ["5...7..5..8.7...", "0..0..0.0..0..2.", ""], ["5...7..8..a.8.7.", "0..0..0.3..3..2.", ""],
        ["5...7..5..8.7...", "0..0..0.0..0..2.", ""], ["a.8.7.5.7...5...", "3..3..2.0...0...", ""],
        ["", "0..0..0.0..0..2.", "5.....7.8...7.5."], ["", "3..3..3.3..3..4.", "8.....a.8.7.5..."],
        ["7.7..8.7.5......", "0..0..0.0..0..2.", "5.....7.8...a.c."], ["8.8..a.8.7......", "3..3..2.2..0..0.", "a...8...7...5..."],
        ["5.8.5.8.7.a.7.a.", "0.0.0.0.0.0.0.0.", ""], ["8.c.8.c.a.8.7.5.", "3.3.3.3.2.2.2.2.", ""],
        ["5.8.5.8.7.a.7.a.", "0.0.0.0.0.0.0.0.", "............5.7."], ["c.a.8.7.a.8.7.5.", "3.3.3.3.4.4.2.2.", "8.......7......."],
      ],
      dum: "x..x..x...x.x...", tak: "....x..x....x.xx", sha: "x.xxx.xxx.xxx.xx",
    },
    menu: {
      bpm: 96, scale: SOFT,
      bars: [
        ["5..7..9.a...9...", "0.....0.2.......", ""], ["7..5..7.9.......", "3.....3.2.......", ""],
        ["5..7..9.a...c...", "0.....0.2.......", ""], ["a..9..7.5.......", "3...2...0.......", ""],
        ["9.....a.7.......", "4.....4.2.......", "5...............",], ["5...7...9.......", "3.....3.0.......", "7.......9......."],
        ["a.....9.7.......", "4.....4.2.......", "a..............."], ["7...5...5.......", "2...2...0.......", "9...7...5......."],
      ],
      dum: "x.....x...x.....", tak: "....x.......x..x", sha: "..x...x...x...x.",
    },
  };
  const render = (tune) => {
    const step = Math.floor((RATE * 60) / tune.bpm / 4);
    const len = step * 16 * tune.bars.length;
    const out = new Float32Array(len);
    const cache = {};
    const put = (name, f, at, gain) => {
      const key = name + (f || "");
      const v = (cache[key] ||= voices[name](f));
      for (let i = 0; i < v.length; i++) out[(at + i) % len] += v[i] * gain;
    };
    tune.bars.forEach(([lead, bass, reed], b) => {
      for (let s = 0; s < 16; s++) {
        const at = (b * 16 + s) * step + (s % 2 ? Math.floor(step * 0.09) : 0);
        if (lead && lead[s] !== "." && lead[s]) {
          put("bar", note(tune.scale, lead[s], 1), at, 1);
          put("bar", note(tune.scale, lead[s], 1) * 1.004, at + 260, 0.45);
        }
        if (bass[s] && bass[s] !== ".") put("low", note(tune.scale, bass[s], -1), at, 1);
        if (reed && reed[s] && reed[s] !== ".") put("reed", note(tune.scale, reed[s], 0), at, 1);
        if (tune.dum[s] === "x") put("dum", 0, at, 1);
        if (tune.tak[s] === "x") put("tak", 0, at, s === 15 ? 0.6 : 0.9);
        if (tune.sha[s] === "x") put("sha", 0, at, s % 4 ? 0.7 : 1.1);
      }
    });
    return out;
  };

  const audio = {
    rate: RATE,
    ctx: null,
    on: LO.store.get("sound", true),
    data: {},
    buffers: {},
    want: null,
    // Works the sounds out in small pieces, so the page never stalls.
    prepare() {
      const jobs = [...Object.keys(FX).map((k) => [k, FX[k]]), ...Object.keys(TUNES).map((k) => ["tune-" + k, () => render(TUNES[k])])];
      const next = () => {
        const job = jobs.shift();
        if (!job) return;
        this.data[job[0]] = job[1]();
        if ("tune-" + this.want === job[0]) this.music(this.want, true);
        setTimeout(next, 0);
      };
      next();
    },
    // Phones allow sound only from inside a touch, so this runs on each one.
    unlock() {
      if (!this.ctx) {
        const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!AC) return;
        try {
          this.ctx = new AC();
        } catch {
          return;
        }
        this.out = this.ctx.createGain();
        this.out.gain.value = this.on ? 0.9 : 0;
        const press = this.ctx.createDynamicsCompressor(); // evens out many blows at once
        this.out.connect(press).connect(this.ctx.destination);
        this.band = this.ctx.createGain();
        this.band.gain.value = 0.34;
        this.band.connect(this.out);
        if (this.want) this.music(this.want, true);
      }
      if (this.ctx.state !== "running") this.ctx.resume?.()?.catch?.(() => {});
    },
    buffer(name) {
      if (!this.buffers[name] && this.data[name]) {
        const b = this.ctx.createBuffer(1, this.data[name].length, RATE);
        b.getChannelData(0).set(this.data[name]);
        this.buffers[name] = b;
      }
      return this.buffers[name];
    },
    play(name, gain = 1, pitch = 1) {
      this.heard?.(name, gain, pitch);
      if (!this.ctx || !this.on || this.ctx.state !== "running") return;
      const b = this.buffer(name);
      if (!b) return;
      const s = this.ctx.createBufferSource();
      const g = this.ctx.createGain();
      s.buffer = b;
      s.playbackRate.value = pitch;
      g.gain.value = gain;
      s.connect(g).connect(this.out);
      s.start();
    },
    music(name, force) {
      if (this.want === name && !force) return;
      this.want = name;
      this.heard?.("music:" + name);
      if (!this.ctx) return;
      this.tune?.stop();
      this.tune = null;
      const b = name && this.buffer("tune-" + name);
      if (!b) return;
      this.tune = this.ctx.createBufferSource();
      this.tune.buffer = b;
      this.tune.loop = true;
      this.tune.connect(this.band);
      this.tune.start();
    },
    toggle() {
      this.on = !this.on;
      LO.store.set("sound", this.on);
      if (this.out) this.out.gain.value = this.on ? 0.9 : 0;
    },
    // Quiet while the page is hidden.
    sleep(hidden) {
      if (!this.ctx) return;
      if (hidden) this.ctx.suspend?.()?.catch?.(() => {});
      else this.ctx.resume?.()?.catch?.(() => {});
    },
  };
  LO.audio = audio;
}
