// Screens, buttons, keys, touch and the clock that drives it all.
{
  const { TAU, clamp, lerp, text, plain, fit, audio } = LO;
  const INK = LO.draw.INK;
  const CREAM = "#fff3d6";
  const NIGHT = "#1b0d2b";

  const cv = document.getElementById("game");
  const c = cv.getContext("2d");
  const live = document.getElementById("live");
  LO.announce = (s) => live && (live.textContent = s);

  const LEVELS = ["Easy", "Normal", "Hard"];
  const LADDER = [[0, 0, 0], [0, 0, 1], [1, 2, 2]]; // how sharp each of the three rivals is

  const S = {
    screen: "title",
    w: 0, h: 0, dpr: 1, quality: 2,
    t: 0,
    touch: matchMedia?.("(pointer: coarse)")?.matches || false,
    two: false,
    pick: [LO.store.get("fighter", "bara"), "tarik"],
    choosing: 0,
    level: LO.store.get("level", 1),
    focus: 0, focusShown: false,
    hits: [], last: [],
    paused: false,
    tapped: {}, // touch buttons pressed since the last step
    seed: (Date.now() % 100000) + 1,
  };
  if (!LO.fighters[S.pick[0]]) S.pick[0] = "bara";
  if (!LEVELS[S.level]) S.level = 1;

  // ------------------------------------------------------------ small pieces
  const panel = (x, y, w, h, fill = "rgba(27,13,43,.86)", edge = "#f0d9b0", r = 12) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = 2;
      c.stroke();
    }
  };
  // A painted tin sign that can be pressed by touch, mouse or keyboard.
  const button = (id, x, y, w, h, label, act, o = {}) => {
    const i = S.hits.length;
    S.hits.push({ id, x, y, w, h, act });
    const down = S.held === id;
    const on = S.focusShown && S.focus === i;
    const fill = o.fill || "#1f9c94";
    const d = down ? 3 : 0;
    c.save();
    c.beginPath();
    c.roundRect(x, y + 4, w, h, 10);
    c.fillStyle = "rgba(10,3,18,.75)";
    c.fill();
    c.beginPath();
    c.roundRect(x, y + d, w, h, 10);
    c.fillStyle = o.off ? "#3b2a52" : fill;
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = INK;
    c.stroke();
    c.beginPath();
    c.roundRect(x + 4, y + 4 + d, w - 8, h - 8, 7);
    c.lineWidth = 1.5;
    c.strokeStyle = o.off ? "rgba(255,243,214,.35)" : CREAM;
    c.stroke();
    const size = fit(c, label, o.size || Math.min(20, h * 0.42), w - 24);
    text(c, label, x + w / 2, y + h / 2 + 1 + d, size, CREAM, { line: 2 });
    if (on) {
      c.beginPath();
      c.roundRect(x - 4, y - 4, w + 8, h + 8, 13);
      c.lineWidth = 3;
      c.strokeStyle = "#ffd24a";
      c.stroke();
    }
    c.restore();
  };
  const wrap = (s, x, y, max, size, fill, lead = 1.28, o = {}) => {
    c.font = `${o.w || 600} ${size}px "Barlow Condensed", Impact, sans-serif`;
    let row = "";
    for (const word of s.split(" ")) {
      const next = row ? row + " " + word : word;
      if (c.measureText(next).width > max && row) {
        plain(c, row, x, y, size, fill, { align: "left", ...o });
        y += size * lead;
        row = word;
      } else row = next;
    }
    plain(c, row, x, y, size, fill, { align: "left", ...o });
    return y + size * lead;
  };

  // A fighter standing about, for menus.
  const models = {};
  const model = (id, state, key = id) => {
    const m = (models[key] ||= (() => {
      const f = new LO.Fighter(LO.fighters[id], 0);
      Object.assign(f, { x: 0, face: 1, input: {} });
      return { id, f, fig: new LO.Figure(LO.fighters[id]) };
    })());
    if (m.id !== id) return delete models[key], model(id, state, key);
    if (state && m.f.state !== state) {
      m.f.state = state;
      m.f.t = 0;
    }
    return m;
  };
  const stand = (id, x, y, z, o = {}) => {
    const m = model(id, o.state || "idle", o.key || id);
    m.f.face = o.face || 1;
    if (m.at !== S.t) {
      m.f.t++;
      m.fig.step(m.f, S.t);
      m.at = S.t;
    }
    c.save();
    c.translate(x, y);
    c.scale(z, z);
    if (o.shadow !== false) {
      c.fillStyle = "rgba(20,6,26,.4)";
      c.beginPath();
      c.ellipse(0, 3, 62, 9, 0, 0, TAU);
      c.fill();
    }
    m.fig.draw(c);
    c.restore();
  };
  const backdrop = (id, x, y, z, dark = 0) => {
    c.save();
    c.translate(x, y);
    c.scale(z, z);
    LO.drawStage(c, LO.stages[id], 0, S.t, 0);
    c.restore();
    if (dark) {
      c.globalAlpha = dark;
      c.fillStyle = NIGHT;
      c.fillRect(0, 0, S.w, S.h);
      c.globalAlpha = 1;
    }
  };
  const cover = (floorY) => Math.max(S.w / 1300, floorY / 960, (S.h - floorY) / 165, S.w > S.h ? S.w / 1100 : 0.62);

  const logo = (x, y, w) => {
    const h = w * 0.34;
    c.save();
    c.translate(x, y);
    c.rotate(Math.sin(S.t * 0.02) * 0.008);
    c.strokeStyle = "#f0d9b0";
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(-w * 0.36, -y);
    c.lineTo(-w * 0.36, -h / 2);
    c.moveTo(w * 0.36, -y);
    c.lineTo(w * 0.36, -h / 2);
    c.stroke();
    panel(-w / 2, -h / 2 + 5, w, h, "rgba(10,3,18,.6)", null, 14);
    panel(-w / 2, -h / 2, w, h, "#c3261f", INK, 14);
    c.lineWidth = w * 0.008;
    c.strokeStyle = "#ffd98a";
    c.beginPath();
    c.roundRect(-w / 2 + w * 0.018, -h / 2 + w * 0.018, w * 0.964, h - w * 0.036, 9);
    c.stroke();
    const s1 = fit(c, "LANTERNS", h * 0.5, w * 0.86);
    text(c, "LANTERNS", 0, -h * 0.17, s1, INK, { line: w * 0.016 });
    text(c, "LANTERNS", -w * 0.004, -h * 0.17 - w * 0.008, s1, "#ffd24a");
    const s2 = h * 0.36;
    text(c, "OUT", 0, h * 0.24, s2, INK, { line: w * 0.014 });
    text(c, "OUT", -w * 0.004, h * 0.24 - w * 0.007, s2, CREAM);
    for (const [q, on] of [[-0.33, 1], [-0.22, 1], [0.22, S.t % 130 > 96 ? 0 : 1], [0.33, 0]])
      LO.lantern(c, q * w, h * 0.1, w * 0.032, LO.lanternColors.GOLD, on, Math.sin(S.t * 0.04 + q * 9) * 0.12);
    c.restore();
  };

  // ----------------------------------------------------------------- screens
  const go = (screen) => {
    S.screen = screen;
    S.focus = 0;
    S.since = S.t;
    S.paused = false;
    if (screen !== "fight" && screen !== "over") audio.music("menu");
    const said = { title: "Lanterns Out. Main menu.", how: "How to play.", select: "Choose your stallholder.", versus: "Next match." }[screen];
    if (said) LO.announce(said);
  };
  const tap = (fn) => () => {
    audio.play("pick");
    fn();
  };
  const names = () => (S.two ? ["P1 " + S.g.f[0].def.name, "P2 " + S.g.f[1].def.name] : undefined);
  const soundLabel = () => (audio.on ? "Sound on" : "Sound off");

  const draw = {
    title() {
      const tall = S.h > S.w * 1.05;
      const w = Math.min(S.w - 32, tall ? 460 : 400, S.h * (tall ? 1 : 0.95));
      const floorY = tall ? S.h * 0.63 : S.h * 0.86;
      backdrop("market", S.w / 2, floorY, cover(floorY));
      const list = [["run", "Market run", () => ((S.two = false), (S.choosing = 0), go("select")), "#c3261f"]];
      if (!S.touch) list.push(["two", "Two players", () => ((S.two = true), (S.choosing = 0), go("select")), "#1f9c94"]);
      list.push(["how", "How to play", () => ((S.back = "title"), go("how")), "#6a4fb8"], ["sound", soundLabel(), () => audio.toggle(), "#3b2a52"]);
      if (tall) {
        const z = Math.min((S.w / 560) * 1, (floorY - w * 0.42) / 250, 1.15);
        ["duri", "layang", "tarik", "bara"].forEach((id, i) => stand(id, S.w / 2 + [-172, -58, 66, 178][i] * z, floorY + [0, 14, 12, 0][i] * z, z, { face: i < 2 ? 1 : -1 }));
        logo(S.w / 2, w * 0.17 + 34, w);
        const bw = Math.min(340, S.w - 48);
        const bh = clamp((S.h - floorY - 50) / list.length - 10, 40, 56);
        let y = Math.max(floorY + 34 * z, S.h - list.length * (bh + 10) - 14);
        for (const [id, label, act, fill] of list) {
          button(id, (S.w - bw) / 2, y, bw, bh, label, tap(act), { fill });
          y += bh + 10;
        }
      } else {
        const lw = Math.min(S.w * 0.44, S.h * 0.95, 520);
        const z = Math.min(S.w / 1050, S.h / 330, 1.7);
        const right = S.w * 0.72;
        ["duri", "layang", "tarik", "bara"].forEach((id, i) => stand(id, right + [-185, -62, 68, 186][i] * z, floorY + [0, 12, 12, 0][i] * z, z, { face: i < 2 ? 1 : -1 }));
        const cx = 24 + lw / 2;
        logo(cx, lw * 0.17 + 20, lw);
        const bh = clamp((S.h - lw * 0.4 - 40) / list.length - 9, 36, 54);
        let y = lw * 0.36 + 34;
        for (const [id, label, act, fill] of list) {
          button(id, cx - lw * 0.38, y, lw * 0.76, bh, label, tap(act), { fill });
          y += bh + 9;
        }
      }
    },

    select() {
      backdrop("market", S.w / 2, S.h * 0.9, cover(S.h * 0.9), 0.7);
      const tall = S.h > S.w * 1.05;
      const who = S.two ? S.choosing : 0;
      const id = S.pick[who];
      const def = LO.fighters[id];
      const title = S.two ? `Player ${who + 1}, choose` : "Choose your stallholder";
      const m = 14;
      const wide = Math.min(S.w, tall ? 560 : 1080);
      const ox = (S.w - wide) / 2 + m;
      const iw = wide - m * 2;
      text(c, title, S.w / 2, 26, fit(c, title, S.h > 560 && !tall ? 30 : 22, iw - 20), CREAM, { line: 3 });

      const card = (cid, x, y, w, h) => {
        const d = LO.fighters[cid];
        const on = cid === id;
        const i = S.hits.length;
        S.hits.push({ id: "card-" + cid, x, y, w, h, act: tap(() => ((S.pick[who] = cid), S.two || LO.store.set("fighter", cid))) });
        c.save();
        c.beginPath();
        c.roundRect(x, y, w, h, 12);
        c.fillStyle = d.color;
        c.fill();
        c.clip();
        c.globalAlpha = 0.28;
        c.fillStyle = "#fff3d6";
        c.beginPath();
        c.arc(x + w * 0.5, y + h * 0.5, h * 0.46, 0, TAU);
        c.fill();
        c.globalAlpha = 1;
        const z = Math.min(h / 150, w / 128);
        stand(cid, x + w * 0.46, y + h * 0.3 + 166 * z, z, { shadow: false, state: on ? "win" : "idle", key: "card-" + cid });
        c.fillStyle = "rgba(27,13,43,.8)";
        c.fillRect(x, y + h - 24, w, 24);
        c.restore();
        text(c, d.name, x + w / 2, y + h - 11, 15, CREAM);
        c.beginPath();
        c.roundRect(x, y, w, h, 12);
        c.lineWidth = on ? 5 : 2;
        c.strokeStyle = on ? "#ffd24a" : INK;
        c.stroke();
        if (S.focusShown && S.focus === i) {
          c.beginPath();
          c.roundRect(x - 5, y - 5, w + 10, h + 10, 15);
          c.lineWidth = 3;
          c.strokeStyle = CREAM;
          c.stroke();
        }
      };
      const info = (x, y, w, h) => {
        panel(x, y, w, h);
        let ty = y + 23;
        text(c, def.name, x + 14, ty, 22, def.spark, { align: "left" });
        const nw = c.measureText(def.name).width;
        plain(c, `${def.trade}. ${def.means}.`, x + 24 + nw, ty + 2, fit(c, `${def.trade}. ${def.means}.`, 18, w - nw - 40, '"Barlow Condensed"', 600), CREAM, { align: "left" });
        ty += 25;
        plain(c, def.line, x + 14, ty, 17, "#d9c6e6", { align: "left" });
        ty += 24;
        const cw = (w - 28) / 3;
        Object.entries(def.stats).forEach(([k, v], i) => {
          const sx = x + 14 + cw * i;
          plain(c, k[0].toUpperCase() + k.slice(1), sx, ty, 16, CREAM, { align: "left" });
          for (let q = 0; q < 5; q++) LO.lantern(c, sx + 8 + q * Math.min(15, cw / 6.4), ty + 10, 5.4, LO.lanternColors.GOLD, q < v ? 1 : 0);
        });
        ty += 46;
        for (const [how, mv] of [["Trade", "t"], ["Down + Trade", "d"], ["Full chilli", "s"]]) {
          if (ty > y + h - 8) break;
          plain(c, how, x + 14, ty, 17, "#ffd24a", { align: "left", w: 800 });
          plain(c, def.moves[mv].name, x + 118, ty, 17, CREAM, { align: "left" });
          ty += 21;
        }
      };
      const levels = (x, y, w, h) =>
        LEVELS.forEach((l, i) => button("level-" + i, x + ((w + 8) / 3) * i, y, (w + 8) / 3 - 8, h, l, tap(() => ((S.level = i), LO.store.set("level", i))), { fill: "#c3261f", off: S.level !== i, size: 15 }));
      const start = tap(() => {
        if (S.two && !S.choosing) return (S.choosing = 1), (S.focus = 0);
        S.two ? versus(S.pick[0], S.pick[1], 0) : newRun();
      });
      const back = tap(() => (S.two && S.choosing ? (S.choosing = 0) : go("title")));
      const goLabel = S.two ? (S.choosing ? "Fight" : "Next") : "Start";

      if (tall) {
        const infoH = 186;
        const bh = clamp(S.h * 0.075, 44, 56);
        const lh = S.two ? 0 : 44;
        const free = S.h - 48 - infoH - bh - lh - 46;
        const ch = clamp((free - 10) / 2, 72, 176);
        const cw = (iw - 10) / 2;
        LO.order.forEach((o, i) => card(o, ox + (i % 2) * (cw + 10), 48 + (i >> 1) * (ch + 10), cw, ch));
        let y = 48 + ch * 2 + 20;
        info(ox, y, iw, infoH);
        y += infoH + 10;
        if (lh) levels(ox, y, iw, lh), (y += lh + 12);
        button("back", ox, y, iw * 0.32, bh, "Back", back, { fill: "#3b2a52" });
        button("start", ox + iw * 0.32 + 10, y, iw * 0.68 - 10, bh, goLabel, start, { fill: "#1f9c94" });
      } else {
        const lw = iw * 0.54;
        const cw = (lw - 24) / 4;
        const bh = clamp(S.h * 0.13, 42, 56);
        const ch = Math.min(S.h - 50 - bh - 30, 400);
        const top = 50 + Math.max(0, (S.h - 80 - bh - ch) * 0.4);
        const used = top + ch;
        LO.order.forEach((o, i) => card(o, ox + i * (cw + 8), top, cw, ch));
        const rx = ox + lw + 14;
        const rw = iw - lw - 14;
        info(rx, top, rw, Math.min(ch - (S.two ? 0 : 52), 186));
        if (!S.two) levels(rx, used - 44, rw, 44);
        button("back", ox, used + 14, lw * 0.4, bh, "Back", back, { fill: "#3b2a52" });
        button("start", rx, used + 14, rw, bh, goLabel, start, { fill: "#1f9c94" });
      }
    },

    how() {
      backdrop("arcade", S.w / 2, S.h * 0.9, cover(S.h * 0.9), 0.8);
      const wide = Math.min(S.w - 24, 860);
      const x = (S.w - wide) / 2;
      text(c, "How to play", S.w / 2, 28, 24, CREAM, { line: 3 });
      const two = wide > 600;
      const colW = two ? (wide - 48) / 2 : wide - 32;
      const top = 50;
      const h = S.h - top - 74;
      const small = h < 300 || (!two && h < 520);
      const fs = small ? 16 : two && h > 440 ? 21 : 18;
      panel(x, top, wide, Math.min(h, S.howH || h));
      const ls = 1.22;
      let y = top + 22;
      let cx = x + 16;
      const rules = [
        ["Ten lanterns each.", "Every blow puts some out. When all ten are dark, the round is lost. Win two rounds."],
        ["Guard", "stops most of a blow, but your nerve wears down. When it breaks you are left open."],
        ["Trade", "is your stall’s own trick. Hold down and press Trade for a second one."],
        ["The chilli", "fills as you fight. When it is full, press it for your signature move."],
        ["Link blows.", "Quick, Quick, Heavy, Trade: each one follows on if the last one lands."],
      ];
      for (const [b, s] of rules) {
        plain(c, b, cx, y, fs, "#ffd24a", { align: "left", w: 800 });
        const bw = c.measureText(b + " ").width;
        // the first line shares its row with the bold words
        c.font = `600 ${fs}px "Barlow Condensed", Impact, sans-serif`;
        const words = s.split(" ");
        let first = "";
        while (words.length && c.measureText(first + words[0]).width < colW - bw - 4) first += words.shift() + " ";
        plain(c, first, cx + bw, y, fs, CREAM, { align: "left" });
        y += fs * ls;
        if (words.length) y = wrap(words.join(" "), cx, y, colW, fs, CREAM, ls);
        y += small ? 3 : 7;
      }
      const low = y;
      if (two) {
        cx = x + 32 + colW;
        y = top + 22;
      } else y += 4;
      const rows = S.touch
        ? [["Left thumb", "Slide to walk. Up to jump, down to crouch."], ["Quick", "Fast and light."], ["Heavy", "Slow and strong. Low heavy lifts them."], ["Guard", "Hold to block."], ["Sideways", "Works too. Turn the phone."]]
        : [["Move", "A D or left right"], ["Jump, crouch", "W S or up down"], ["Quick, heavy, trade", "F G H or J K L"], ["Guard", "Space, R or U"], ["Signature", "T or I"], ["Pause", "Esc or P"], ["Two players", "One takes WASD side, one takes arrows"]];
      const kw = fs * (S.touch ? 5.2 : 8.4);
      for (const [k, v] of rows) {
        plain(c, k, cx, y, fs, "#7fe3d6", { align: "left", w: 800 });
        y = wrap(v, cx + kw, y, colW - kw, fs, CREAM, ls) + (small ? 1 : 4);
      }
      S.howH = Math.max(low, y) - top + 2;
      button("back", S.w / 2 - 110, Math.min(S.h - 62, top + S.howH + 18), 220, 48, "Back", tap(() => (S.back === "pause" ? ((S.screen = "fight"), (S.paused = true), (S.focus = 0)) : go("title"))), { fill: "#1f9c94" });
    },

    versus() {
      const n = S.next;
      const stage = LO.stages[n.stage];
      const floorY = S.h * 0.76;
      backdrop(n.stage, S.w / 2, floorY, cover(floorY), 0.25);
      const k = LO.easeOut(clamp((S.t - S.since) / 22, 0, 1));
      const z = Math.min(S.w / 430, S.h / 300, 2.3);
      const off = (1 - k) * S.w * 0.6;
      stand(n.p1, S.w * 0.27 - off, floorY, z, { face: 1, key: "v1" });
      stand(n.p2, S.w * 0.73 + off, floorY, z, { face: -1, key: "v2" });
      const [a, b] = [LO.fighters[n.p1], LO.fighters[n.p2]];
      const size = Math.min(34, S.w * 0.075);
      text(c, a.name, S.w * 0.27 - off, floorY + 34, size, a.spark, { line: 4 });
      text(c, b.name, S.w * 0.73 + off, floorY + 34, size, b.spark, { line: 4 });
      const head = S.two ? "Two players" : `Rival ${S.run.at + 1} of ${S.run.rivals.length}`;
      text(c, head, S.w / 2, Math.max(38, S.h * 0.1), Math.min(30, S.w * 0.075), CREAM, { line: 4 });
      plain(c, stage.name, S.w / 2, Math.max(38, S.h * 0.1) + 30, 22, "#ffd24a", { line: 3, w: 800 });
      S.hits.push({ id: "skip", x: 0, y: 0, w: S.w, h: S.h, act: startMatch });
      if (S.t - S.since > 130) startMatch();
    },

    fight() {
      const L = layout();
      S.view.draw(c, L.box, { names: names(), margin: S.touch && !L.tall ? 500 : 0, floor: L.tall ? 0.86 : S.touch ? 0.8 : 0.85 });
      if (S.touch && !S.two) deck(L);
      const px = S.w / 2;
      const py = L.box.y + clamp(L.box.w * 0.13, 46, 78) * 0.66 + 27;
      if (!S.paused) {
        S.hits.push({ id: "pause", x: px - 24, y: py - 20, w: 48, h: 44, act: pause });
        c.fillStyle = "rgba(27,13,43,.7)";
        c.beginPath();
        c.arc(px, py, 14, 0, TAU);
        c.fill();
        c.fillStyle = CREAM;
        c.fillRect(px - 5, py - 6, 3.6, 12);
        c.fillRect(px + 1.4, py - 6, 3.6, 12);
      }
      if (!S.touch && !S.paused && S.g.phase === "intro" && S.g.round === 1 && !S.two)
        plain(c, "Move: arrows    J quick    K heavy    L trade    Space guard    I signature", S.w / 2, S.h - 20, fit(c, "Move: arrows    J quick    K heavy    L trade    Space guard    I signature", 20, S.w - 30, '"Barlow Condensed"', 600), CREAM, { line: 3 });
      if (S.paused) {
        c.fillStyle = "rgba(20,6,30,.72)";
        c.fillRect(0, 0, S.w, S.h);
        const def = S.g.f[0].def;
        const w = Math.min(320, S.w - 40);
        const x = (S.w - w) / 2;
        const wideBtns = S.h < 480;
        text(c, "Paused", S.w / 2, S.h * 0.12, 30, CREAM, { line: 4 });
        let y = S.h * 0.12 + 36;
        if (!S.two)
          for (const [how, mv] of [["Trade", "t"], ["Down + Trade", "d"], ["Full chilli", "s"]]) {
            plain(c, how, S.w / 2 - 10, y, 19, "#ffd24a", { align: "right", w: 800 });
            plain(c, def.moves[mv].name, S.w / 2 + 6, y, 19, CREAM, { align: "left" });
            y += 24;
          }
        y += 12;
        const list = [["resume", "Resume", () => (S.paused = false), "#1f9c94"], ["how", "How to play", () => ((S.back = "pause"), (S.screen = "how"), (S.focus = 0)), "#6a4fb8"], ["sound", soundLabel(), () => audio.toggle(), "#3b2a52"], ["quit", "Leave match", () => go("title"), "#c3261f"]];
        list.forEach(([id, label, act, fill], i) => {
          if (wideBtns) button(id, S.w / 2 - 258 + (i % 2) * 262, y + (i >> 1) * 58, 254, 48, label, tap(act), { fill });
          else button(id, x, y + i * 60, w, 50, label, tap(act), { fill });
        });
      }
    },

    over() {
      const L = layout();
      S.view.draw(c, { x: 0, y: 0, w: S.w, h: S.h }, { names: names(), floor: L.tall ? 0.62 : 0.8 });
      const won = S.g.f[0].wins >= S.g.need;
      const k = clamp((S.t - S.since) / 20, 0, 1);
      c.fillStyle = `rgba(20,6,30,${0.4 * k})`;
      c.fillRect(0, 0, S.w, S.h);
      const name = S.g.f[won ? 0 : 1].def.name;
      const head = S.two ? `Player ${won ? 1 : 2} wins` : won ? "You win the match" : `${name} wins`;
      const tall = L.tall;
      const y0 = tall ? S.h * 0.19 : S.h * 0.3;
      text(c, head, S.w / 2, y0, fit(c, head, 44, S.w * 0.86), won || S.two ? "#ffd24a" : "#ff8a6a", { line: 5 });
      const w = Math.min(320, S.w - 40);
      const list = S.two
        ? [["again", "Play again", () => versus(S.pick[0], S.pick[1], S.stageAt + 1), "#1f9c94"], ["menu", "Main menu", () => go("title"), "#3b2a52"]]
        : won
          ? [["next", "Next rival", () => ((S.run.at++), nextRival()), "#1f9c94"], ["menu", "Main menu", () => go("title"), "#3b2a52"]]
          : [["again", "Try again", () => nextRival(), "#1f9c94"], ["menu", "Main menu", () => go("title"), "#3b2a52"]];
      if (!S.two) plain(c, won ? `${S.run.at + 1} of ${S.run.rivals.length} rivals beaten` : "One more go?", S.w / 2, y0 + 42, 22, CREAM, { line: 3, w: 800 });
      list.forEach(([id, label, act, fill], i) => {
        if (tall) button(id, (S.w - w) / 2, S.h * 0.74 + i * 66, w, 54, label, tap(act), { fill });
        else button(id, S.w / 2 - 250 + i * 256, S.h - 70, 244, 52, label, tap(act), { fill });
      });
    },

    ending() {
      const def = LO.fighters[S.pick[0]];
      const tall = S.h > S.w * 1.05;
      const floorY = S.h * (tall ? 0.7 : 0.82);
      backdrop("market", S.w / 2, floorY, cover(floorY));
      const z = Math.min(S.w / 250, floorY / 330, 2.6);
      const g = c.createRadialGradient(S.w / 2, floorY - 100 * z, 0, S.w / 2, floorY - 100 * z, 200 * z);
      g.addColorStop(0, "rgba(255,210,110,.75)");
      g.addColorStop(1, "rgba(255,170,80,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, S.w, S.h);
      stand(def.id, S.w / 2, floorY, z, { state: "win", key: "end" });
      for (let i = 0; i < 46; i++) {
        const q = (S.t * 0.004 + i * 0.137) % 1;
        c.save();
        c.translate(((i * 97.3) % S.w) + Math.sin(q * 9 + i) * 20, q * S.h);
        c.rotate(q * 14 + i);
        c.fillStyle = ["#ffd24a", "#e23b2e", "#36c4b4", "#ff7fb4"][i % 4];
        c.fillRect(-5, -3, 10, 6);
        c.restore();
      }
      const sign = def.name + "’s corner";
      const w = Math.min(S.w - 30, 480);
      const y = Math.max(54, S.h * 0.11);
      panel(S.w / 2 - w / 2, y - 34, w, 68, def.color, INK);
      c.beginPath();
      c.roundRect(S.w / 2 - w / 2 + 6, y - 28, w - 12, 56, 8);
      c.strokeStyle = CREAM;
      c.lineWidth = 2;
      c.stroke();
      text(c, sign, S.w / 2, y + 1, fit(c, sign, 36, w - 40), CREAM, { line: 3 });
      plain(c, "All three rivals beaten. The best pitch on the row is yours.", S.w / 2, y + 56, fit(c, "All three rivals beaten. The best pitch on the row is yours.", 24, S.w - 30, '"Barlow Condensed"', 800), CREAM, { line: 3.4, w: 800 });
      const bw = Math.min(300, S.w - 40);
      if (tall) {
        button("again", (S.w - bw) / 2, S.h - 134, bw, 52, "Play again", tap(() => go("select")), { fill: "#1f9c94" });
        button("menu", (S.w - bw) / 2, S.h - 70, bw, 52, "Main menu", tap(() => go("title")), { fill: "#3b2a52" });
      } else {
        button("again", S.w / 2 - 236, S.h - 62, 230, 48, "Play again", tap(() => go("select")), { fill: "#1f9c94" });
        button("menu", S.w / 2 + 6, S.h - 62, 230, 48, "Main menu", tap(() => go("title")), { fill: "#3b2a52" });
      }
    },
  };

  // ------------------------------------------------------------------ matches
  const newRun = () => {
    S.run = { at: 0, rivals: LO.order.filter((id) => id !== S.pick[0]) };
    nextRival();
  };
  const nextRival = () => {
    if (S.run.at >= S.run.rivals.length) {
      go("ending");
      audio.play("win");
      LO.announce(`${LO.fighters[S.pick[0]].name} wins the corner pitch.`);
      return;
    }
    const foe = S.run.rivals[S.run.at];
    versus(S.pick[0], foe, 0, LO.fighters[foe].stage);
  };
  const versus = (p1, p2, n, stage) => {
    S.stageAt = n;
    S.next = { p1, p2, stage: stage || LO.stageOrder[(LO.stageOrder.indexOf(LO.fighters[p2].stage) + n) % 4] };
    go("versus");
  };
  const startMatch = () => {
    const n = S.next;
    S.seed = (S.seed * 16807) % 2147483647;
    struck.clear();
    S.tapped = {};
    S.g = new LO.Match({ p1: n.p1, p2: n.p2, seed: S.seed });
    S.view = new LO.View(S.g, n.stage);
    S.cpu = S.two ? null : new LO.Rival(1, LADDER[S.level][Math.min(2, S.run.at)], S.seed + 9);
    S.screen = "fight";
    S.since = S.t;
    S.paused = false;
    S.focus = 0;
    audio.music("fight");
  };
  const pause = () => {
    if (S.screen !== "fight" || S.paused) return;
    S.paused = true;
    S.focus = 0;
    LO.announce("Paused");
  };

  // ------------------------------------------------------------ touch controls
  const layout = () => {
    const tall = S.h > S.w * 1.05;
    if (!S.touch || S.two) return { tall, box: { x: 0, y: 0, w: S.w, h: S.h } };
    if (tall) {
      const dh = clamp(S.h * 0.4, 232, 330);
      const cy = S.h - dh / 2 + 14;
      return { tall, deck: dh, box: { x: 0, y: 0, w: S.w, h: S.h - dh }, pad: controls(cy, Math.min(1.12, dh / 262, S.w / 372)) };
    }
    return { tall, box: { x: 0, y: 0, w: S.w, h: S.h }, pad: controls(S.h - Math.min(118, S.h * 0.31), Math.min(1.08, S.h / 330)) };
  };
  const controls = (cy, k) => {
    const w = S.w;
    const m = S.h > S.w ? 0 : Math.min(26, S.w * 0.03);
    return {
      stick: { x: 88 * k + m, y: cy + 6 * k, r: 68 * k },
      keys: [
        { id: "q", label: "Quick", x: w - m - 122 * k, y: cy + 54 * k, r: 36 * k, color: "#e39a17" },
        { id: "h", label: "Heavy", x: w - m - 44 * k, y: cy + 30 * k, r: 36 * k, color: "#d1392b" },
        { id: "t", label: "Trade", x: w - m - 56 * k, y: cy - 50 * k, r: 36 * k, color: "#1f8f88" },
        { id: "guard", label: "Guard", x: w - m - 136 * k, y: cy - 26 * k, r: 36 * k, color: "#6a4fb8" },
        { id: "s", label: "", x: w - m - 122 * k, y: cy - 98 * k, r: 29 * k, color: "#3a1a22" },
      ],
    };
  };
  const deck = (L) => {
    const me = S.g.f[0];
    const { stick, keys } = L.pad;
    if (L.tall) {
      const y = S.h - L.deck;
      c.fillStyle = "#23786f";
      c.fillRect(0, y, S.w, L.deck);
      // tiled counter under a striped awning
      c.fillStyle = "#1a625c";
      const size = 34;
      for (let r = 0; r * size < L.deck; r++) for (let i = r % 2; i * size < S.w; i += 2) c.fillRect(i * size, y + r * size, size, size);
      const n = 12;
      for (let i = 0; i < n; i++) {
        const w = S.w / n;
        c.beginPath();
        c.moveTo(i * w, y - 5);
        c.lineTo(i * w + w, y - 5);
        c.lineTo(i * w + w, y + 9);
        c.arc(i * w + w / 2, y + 9, w / 2, 0, Math.PI);
        c.closePath();
        c.fillStyle = i % 2 ? "#f4e4c4" : "#c3261f";
        c.fill();
      }
      c.fillStyle = INK;
      c.fillRect(0, y - 8, S.w, 4);
    }
    const over = L.tall ? 1 : 0.72;
    c.save();
    c.globalAlpha = over;
    // thumb pad
    c.beginPath();
    c.arc(stick.x, stick.y, stick.r, 0, TAU);
    c.fillStyle = "rgba(27,13,43,.78)";
    c.fill();
    c.strokeStyle = "#f0d9b0";
    c.lineWidth = 2.5;
    c.stroke();
    const at = S.stick || { x: 0, y: 0 };
    for (const [x, y, on] of [[1, 0, at.x > 0], [-1, 0, at.x < 0], [0, -1, at.up], [0, 1, at.down]]) {
      const r = stick.r * 0.7;
      c.beginPath();
      c.moveTo(stick.x + x * (r + 11), stick.y + y * (r + 11));
      c.lineTo(stick.x + x * (r - 3) + y * 10, stick.y + y * (r - 3) + x * 10);
      c.lineTo(stick.x + x * (r - 3) - y * 10, stick.y + y * (r - 3) - x * 10);
      c.closePath();
      c.fillStyle = on ? "#ffd24a" : "#b9a6c9";
      c.fill();
    }
    c.beginPath();
    c.arc(stick.x + (at.dx || 0) * stick.r * 0.42, stick.y + (at.dy || 0) * stick.r * 0.42, stick.r * 0.36, 0, TAU);
    c.fillStyle = "#f0d9b0";
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.stroke();

    for (const b of keys) {
      const down = S.pads?.[b.id];
      const d = down ? 3 : 0;
      const hot = b.id === "s" && me.spice >= 100;
      const dim = (b.id === "t" && me.cool > 0) || (b.id === "s" && !hot);
      c.globalAlpha = over;
      c.beginPath();
      c.arc(b.x, b.y + 4, b.r, 0, TAU);
      c.fillStyle = "rgba(10,3,18,.7)";
      c.fill();
      if (hot) {
        c.globalAlpha = 0.5 + 0.3 * Math.sin(S.t * 0.2);
        c.beginPath();
        c.arc(b.x, b.y, b.r + 9, 0, TAU);
        c.fillStyle = "#ff8a3a";
        c.fill();
        c.globalAlpha = 1;
      }
      c.beginPath();
      c.arc(b.x, b.y + d, b.r, 0, TAU);
      c.fillStyle = hot ? "#c3261f" : b.color;
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 3;
      c.stroke();
      c.beginPath();
      c.arc(b.x, b.y + d, b.r - 5, 0, TAU);
      c.strokeStyle = dim ? "rgba(255,243,214,.4)" : CREAM;
      c.lineWidth = 1.8;
      c.stroke();
      if (b.id === "s") S.view.chilli(c, b.x - b.r * 0.5, b.y - 1 + d, 1, b.r * 1.12, me.spice / 100);
      else {
        c.globalAlpha = dim ? 0.55 : 1;
        text(c, b.label, b.x, b.y + 1 + d, b.r * 0.4, CREAM, { line: 1.8 });
      }
    }
    c.restore();
  };
  // Works out what the thumbs are doing from every finger on the glass.
  const fingers = new Map();
  const readTouch = () => {
    S.stick = null;
    S.pads = {};
    if (S.screen !== "fight" || S.paused || !S.touch || S.two) return;
    const L = layout();
    for (const f of fingers.values()) {
      if (f.menu) continue;
      if (f.stick) {
        const dx = (f.x - f.ox) / (L.pad.stick.r * 0.62);
        const dy = (f.y - f.oy) / (L.pad.stick.r * 0.62);
        const d = Math.hypot(dx, dy);
        const q = d > 1 ? 1 / d : 1;
        S.stick = { dx: dx * q, dy: dy * q, x: 0, up: false, down: false };
        if (d > 0.32) {
          const a = Math.atan2(-dy, dx);
          const ax = Math.abs(Math.cos(a));
          if (ax > 0.42) S.stick.x = Math.sign(dx);
          if (Math.sin(a) > 0.5) S.stick.up = d > 0.5;
          if (Math.sin(a) < -0.5) S.stick.down = true;
        }
      } else {
        let best = null;
        for (const b of L.pad.keys) {
          const d = Math.hypot(f.x - b.x, f.y - b.y) - b.r;
          if (d < 16 && (!best || d < best.d)) best = { b, d };
        }
        if (best) S.pads[best.b.id] = S.tapped[best.b.id] = true;
      }
    }
  };

  // ---------------------------------------------------------- keys and pointers
  const held = new Set();
  const struck = new Set(); // pressed since the last step, so a very quick tap still counts
  const LEFT = { KeyA: "l", KeyD: "r", KeyW: "up", KeyS: "down", KeyF: "q", KeyG: "h", KeyH: "t", KeyR: "guard", KeyT: "s" };
  const RIGHT = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "up", ArrowDown: "down", KeyJ: "q", KeyK: "h", KeyL: "t", KeyU: "guard", KeyI: "s" };
  const read = (maps) => {
    const o = {};
    for (const m of maps) for (const k in m) if (held.has(k) || struck.has(k)) o[m[k]] = true;
    o.x = (o.r ? 1 : 0) - (o.l ? 1 : 0);
    return o;
  };
  const inputs = () => {
    if (S.two) return [read([LEFT]), read([RIGHT])];
    const me = read([LEFT, RIGHT, { Space: "guard" }]);
    if (S.stick) Object.assign(me, { x: me.x || S.stick.x, up: me.up || S.stick.up, down: me.down || S.stick.down });
    for (const k in { ...S.pads, ...S.tapped }) me[k] = true;
    return [me, S.cpu.think(S.g)];
  };

  addEventListener("keydown", (e) => {
    audio.unlock();
    const game = LEFT[e.code] || RIGHT[e.code] || e.code === "Space";
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (game || e.code === "Enter") e.preventDefault();
    if (e.repeat && !(S.screen !== "fight" || S.paused)) return;
    if (!e.repeat) held.add(e.code), struck.add(e.code);
    if (e.code === "KeyM") return audio.toggle();
    if (S.screen === "fight" && !S.paused) {
      if (e.code === "Escape" || e.code === "KeyP") pause();
      return;
    }
    const n = S.last.length;
    const step = { ArrowRight: 1, ArrowDown: 1, KeyD: 1, KeyS: 1, Tab: e.shiftKey ? -1 : 1, ArrowLeft: -1, ArrowUp: -1, KeyA: -1, KeyW: -1 }[e.code];
    if (step && n) {
      if (e.code === "Tab") e.preventDefault();
      S.focus = S.focusShown ? (S.focus + step + n) % n : S.focus;
      S.focusShown = true;
      LO.announce(S.last[S.focus]?.id.replace(/^(card|level)-/, "") || "");
    } else if ((e.code === "Enter" || e.code === "Space") && !e.repeat) {
      if (S.focusShown || S.screen === "versus") S.last[S.focus]?.act();
      else S.focusShown = true;
    } else if (e.code === "Escape" && !e.repeat) {
      if (S.paused) S.paused = false;
      else S.last.find((h) => h.id === "back" || h.id === "menu")?.act();
    }
  });
  addEventListener("keyup", (e) => held.delete(e.code));
  addEventListener("blur", () => {
    held.clear();
    fingers.clear();
    pause();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
    audio.sleep(document.hidden);
  });

  const place = (e) => {
    const r = cv.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const under = (p) => [...S.last].reverse().find((h) => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
  cv.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    cv.focus?.();
    try {
      cv.setPointerCapture(e.pointerId);
    } catch {}
    if (e.pointerType === "touch") S.touch = true;
    S.focusShown = false;
    audio.unlock();
    const p = place(e);
    const f = { ...p };
    const hit = under(p);
    if (hit) {
      f.menu = hit.id;
      S.held = hit.id;
    } else if (S.screen === "fight" && S.touch && !S.paused && !S.two) {
      const L = layout();
      if (p.x < S.w * 0.46) {
        f.stick = true;
        // The pad follows the thumb if it lands a little off centre.
        const s = L.pad.stick;
        const far = Math.hypot(p.x - s.x, p.y - s.y) > s.r * 1.25;
        f.ox = far ? p.x : s.x;
        f.oy = far ? p.y : s.y;
      }
    }
    fingers.set(e.pointerId, f);
    readTouch();
  });
  cv.addEventListener("pointermove", (e) => {
    const f = fingers.get(e.pointerId);
    if (!f) return;
    Object.assign(f, place(e));
    if (f.menu) S.held = under(f)?.id === f.menu ? f.menu : null;
    readTouch();
  });
  const lift = (e) => {
    const f = fingers.get(e.pointerId);
    fingers.delete(e.pointerId);
    audio.unlock();
    if (f?.menu) {
      S.held = null;
      const hit = under(place(e));
      if (e.type === "pointerup" && hit?.id === f.menu) hit.act();
    }
    readTouch();
  };
  cv.addEventListener("pointerup", lift);
  cv.addEventListener("pointercancel", lift);
  // iPhones: no zoom, no scroll, no callout while two thumbs are at work.
  for (const ev of ["touchstart", "touchmove", "touchend", "gesturestart", "contextmenu", "dblclick"])
    cv.addEventListener(ev, (e) => e.cancelable && e.preventDefault(), { passive: false });

  // ----------------------------------------------------------------- the clock
  const resize = () => {
    const r = cv.parentElement.getBoundingClientRect();
    S.w = Math.max(280, r.width);
    S.h = Math.max(260, r.height);
    S.dpr = Math.min(globalThis.devicePixelRatio || 1, S.quality);
    cv.width = Math.round(S.w * S.dpr);
    cv.height = Math.round(S.h * S.dpr);
    cv.style.width = r.width + "px";
    cv.style.height = r.height + "px";
  };
  const tick = () => {
    S.t++;
    if (S.screen === "fight" && !S.paused) {
      S.g.step(inputs());
      struck.clear();
      S.tapped = {};
      S.view.step();
      if (S.g.phase === "over") {
        S.screen = "over";
        S.since = S.t;
        S.focus = 0;
        fingers.clear();
        readTouch();
        const won = S.g.f[0].wins >= S.g.need;
        LO.announce(S.two ? `Player ${won ? 1 : 2} wins` : won ? "You win the match" : "You lost the match");
      }
    } else if (S.screen === "over") {
      for (const f of S.g.f) f.t++;
      S.view.step();
    }
  };
  const paint = () => {
    S.hits = [];
    c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    c.fillStyle = NIGHT;
    c.fillRect(0, 0, S.w, S.h);
    draw[S.screen]();
    S.last = S.hits;
    if (S.focus >= S.last.length) S.focus = 0;
  };
  let before = 0;
  let debt = 0;
  let slow = 0;
  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min(100, now - before || 16);
    before = now;
    debt += dt;
    let n = 0;
    while (debt >= 1000 / 60 - 0.5 && n < 5) {
      debt -= 1000 / 60;
      tick();
      n++;
    }
    if (debt > 50) debt = 0;
    if (!n) return;
    paint();
    // If a phone can't keep up, draw a little softer rather than slower.
    slow = slow * 0.97 + (dt > 24 ? 0.03 : 0);
    if (slow > 0.5 && S.dpr > 1 && S.t > 240) {
      S.quality = Math.max(1, S.dpr - 0.4);
      slow = 0;
      resize();
    }
  };

  LO.app = { S, tick, paint, resize, held, go, startMatch, versus };
  resize();
  globalThis.ResizeObserver ? new ResizeObserver(resize).observe(cv.parentElement) : addEventListener("resize", resize);
  const begin = () => {
    document.getElementById("wait")?.remove();
    audio.music("menu");
    requestAnimationFrame(frame);
    setTimeout(() => audio.prepare(), 60);
  };
  // Wait for the lettering, but never for long.
  const fonts = document.fonts?.load ? Promise.all(["20px Bungee", '600 20px "Barlow Condensed"', '800 20px "Barlow Condensed"'].map((f) => document.fonts.load(f))).catch(() => {}) : Promise.resolve();
  Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(begin);
}
