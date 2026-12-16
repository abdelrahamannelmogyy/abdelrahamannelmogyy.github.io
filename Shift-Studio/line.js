// One line of light. It is never replaced, only redrawn: tangle, question, facts, script, frames, voice, play, Shifty.
// Every drawing below is the same 720 points in another order. No library, one canvas.
(() => {
  const N = 720, TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => t * t * (3 - 2 * t);
  const many = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const circle = (x, y, r, from = 0, turn = TAU) => many(48, (t) => [x + r * Math.cos(from + turn * t), y + r * Math.sin(from + turn * t), 0]);
  const curve = (a, b, c, d) => many(30, (t) => [0, 1].map((k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k]).concat(0));
  const box = (x, y, w, h, r) => {
    const q = Math.PI / 2, at = (cx, cy, from) => many(10, (t) => [cx + r * Math.cos(from + q * t), cy + r * Math.sin(from + q * t), 0]);
    return [...at(x + w - r, y + r, -q), ...at(x + w - r, y + h - r, 0), ...at(x + r, y + h - r, q), ...at(x + r, y + r, 2 * q), [x + w - r, y, 0]];
  };

  /** Spread the 720 points evenly over the strokes of one drawing. cut[i] = the pen was lifted before point i. */
  function shape(strokes, extra = {}) {
    const long = strokes.map((s) => s.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - s[i][0], p[1] - s[i][1], p[2] - s[i][2]), 0));
    const all = long.reduce((a, b) => a + b, 0), p = new Float32Array(N * 3), cut = new Uint8Array(N);
    let i = 0, run = 0;
    strokes.forEach((s, k) => {
      run += long[k];
      const end = k === strokes.length - 1 ? N : Math.max(i + 2, Math.round((run / all) * N)), n = Math.min(end, N) - i;
      let seg = 0, gone = 0;
      if (n > 0) cut[i] = 1;
      for (let j = 0; j < n; j++, i++) {
        const want = (j / Math.max(1, n - 1)) * long[k];
        let len = Math.hypot(s[seg + 1][0] - s[seg][0], s[seg + 1][1] - s[seg][1], s[seg + 1][2] - s[seg][2]);
        while (gone + len < want && seg < s.length - 2) { gone += len; seg += 1; len = Math.hypot(s[seg + 1][0] - s[seg][0], s[seg + 1][1] - s[seg][1], s[seg + 1][2] - s[seg][2]); }
        const t = len ? clamp((want - gone) / len) : 0;
        for (let d = 0; d < 3; d++) p[i * 3 + d] = s[seg][d] + (s[seg + 1][d] - s[seg][d]) * t;
      }
    });
    return { p, cut, knot: N - 1, loose: 12, spin: 0.16, ...extra };
  }
  const nearest = (s, x, y) => { let best = 0, d = 9; for (let i = 0; i < N; i++) { const q = Math.hypot(s.p[i * 3] - x, s.p[i * 3 + 1] - y); if (q < d) { d = q; best = i; } } return best; };

  function drawings(rtl) {
    const m = rtl ? -1 : 1;
    const tangle = shape([many(700, (t) => { const a = t * TAU; return [0.9 * Math.sin(3 * a + 0.5) * (0.7 + 0.3 * Math.cos(8 * a)), 0.8 * Math.sin(5 * a), 0.9 * Math.cos(7 * a + 1)]; })], { loose: 24, spin: 1, knot: -1 });
    const ask = shape([
      [...circle(0, -0.36, 0.44, Math.PI * 1.04, Math.PI * 1.2).map(([x, y]) => [x * m, y, 0]), ...curve([0.32 * m, -0.06], [0.14 * m, 0.1], [0, 0.14], [0, 0.4])],
      circle(0, 0.7, 0.02),
    ]);
    const stars = [[-0.95, -0.4, 0.3], [-0.42, 0.2, -0.3], [-0.16, -0.7, 0.2], [0.3, -0.08, 0.4], [0.74, -0.62, -0.3], [0.86, 0.44, 0.2], [0.04, 0.72, -0.2], [-0.8, 0.66, 0.3]];
    const facts = shape([[0, 1, 2, 3, 4, 5, 3, 6, 1, 7].map((k) => stars[k])], { spin: 0.34 });
    facts.nodes = stars.map(([x, y]) => nearest(facts, x, y));
    facts.stray = [1.12, 0, 0.5];
    const words = [];
    [[4, 3, 5, 2], [2, 5, 4], [5, 3, 2, 4], [3, 4, 3]].forEach((row, r) => {
      let x = -1;
      for (const n of row) {
        const from = x, y = -0.6 + r * 0.4;
        words.push(many(n * 14, (t) => { const a = t * n * TAU; return [(from + t * n * 0.115 + 0.036 * Math.sin(a)) * m, y - 0.085 * Math.cos(a) * (0.7 + 0.5 * Math.sin(r * 3 + Math.floor(t * n) * 2.1) ** 2), 0]; }));
        x += n * 0.115 + 0.12;
      }
    });
    const script = shape(words, { loose: 2 });
    const pane = [-0.86, 0, 0.86].map((x) => x * m);
    const pins = [0.1, -0.04, 0.14, 0.02, 0.08].flatMap((h, i) => { const x = pane[1] - 0.24 + i * 0.1; return [[x, 0.2, 0], [x, h - 0.14, 0], [x + 0.06, h - 0.14, 0], [x + 0.06, 0.2, 0]]; });
    const hole = (x, turn) => [...circle(x, turn ? 0 : -0.06, 0.075, Math.PI * 0.7 - (turn ? Math.PI / 2 : 0), TAU * 0.86), ...(turn ? [[x + 0.2, 0.06, 0], [x + 0.2, -0.06, 0], [x + 0.06, -0.04, 0]] : [[x + 0.06, 0.16, 0], [x - 0.06, 0.16, 0], [x - 0.04, 0.01, 0]])];
    const frames = shape([box(pane[0] - 0.38, -0.34, 0.76, 0.68, 0.07), hole(pane[0], false), box(pane[1] - 0.38, -0.34, 0.76, 0.68, 0.07), pins, box(pane[2] - 0.38, -0.34, 0.76, 0.68, 0.07), circle(pane[2], 0, 0.24), hole(pane[2] - 0.05, true)], { loose: 3, spin: 0.16 });
    frames.knot = nearest(frames, pane[2] + 0.38 * m, 0.27);
    const voice = shape([many(720, (t) => { const x = t * 2.5 - 1.25; return [x, 0.62 * Math.exp(-2.6 * x * x) * Math.sin(x * 34) * (0.55 + 0.45 * Math.sin(x * 7 + 1)), 0]; })], { loose: 12, live: true, spin: 0.1 });
    const tri = [[-0.22, -0.36], [0.4, 0], [-0.22, 0.36], [-0.22, -0.36]].map(([x, y]) => [x, y, 0]);
    const play = shape([circle(0, 0, 0.82, -Math.PI / 2), tri], { loose: 13 });
    play.knot = nearest(play, 0.4, 0);
    const u = (x, y) => [(x - 52) / 54, (y - 54) / 54, 0], k = 1 / 54;
    const disc = (x, y, r) => circle(...u(x, y).slice(0, 2), r * k);
    const rect = (x, y, w, h, r) => box(...u(x, y).slice(0, 2), w * k, h * k, r * k);
    const face = shape([
      disc(52, 6, 5), [u(52, 11), u(52, 20)], rect(14, 20, 76, 72, 26), rect(22, 30, 60, 50, 18), disc(40, 49, 5.5), disc(64, 49, 5.5),
      curve(u(38, 63), u(43, 77), u(61, 77), u(66, 63)), curve(u(14, 64), u(6, 66), u(4, 73), u(6, 80)), curve(u(90, 62), u(99, 59), u(101, 50), u(99, 42)), [u(38, 99), u(66, 99)],
    ], { loose: 5, spin: 0.26, knot: -1 });
    return [tangle, ask, facts, script, frames, voice, play, face];
  }

  /** Four ways to tell one idea: a lock, a magnifying glass, a heart that is a keyhole, a stopwatch. */
  function angles(rtl) {
    const keyhole = (y, r) => [...circle(0, y, r, Math.PI * 0.68, TAU * 0.89), [r * 0.95, y + r * 3.1, 0], [-r * 0.95, y + r * 3.1, 0], [r * Math.cos(Math.PI * 0.68), y + r * Math.sin(Math.PI * 0.68), 0]];
    const lock = shape([[[-0.34, -0.1, 0], ...circle(0, -0.42, 0.34, Math.PI, Math.PI), [0.34, -0.1, 0]], box(-0.56, -0.1, 1.12, 0.86, 0.14), keyhole(0.2, 0.11)], { loose: 8 });
    const m = rtl ? -1 : 1;
    const glass = shape([circle(-0.18 * m, -0.18, 0.6), ...[0.16, 0.29, 0.42].map((r, i) => circle(-0.18 * m, -0.18, r, Math.PI * (0.85 + i * 0.12), Math.PI * 1.35)), [[0.25 * m, 0.25, 0], [0.86 * m, 0.86, 0]]], { loose: 8 });
    const heart = shape([many(90, (t) => { const a = t * TAU; return [0.052 * 16 * Math.sin(a) ** 3, -0.052 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)), 0]; }), keyhole(-0.04, 0.12)], { loose: 9 });
    const ticks = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU; return [0.54, 0.62].map((r) => [r * Math.cos(a), 0.12 + r * Math.sin(a), 0]); });
    const watch = shape([circle(0, 0.12, 0.74, -Math.PI / 2), [[0, -0.62, 0], [0, -0.82, 0]], [[-0.16, -0.84, 0], [0.16, -0.84, 0]], [[0.56, -0.46, 0], [0.68, -0.58, 0]], ...ticks, [[0, 0.12, 0], [0.26, -0.3, 0]]], { loose: 6 });
    lock.knot = nearest(lock, 0, 0.09); heart.knot = nearest(heart, 0, -0.16);
    return [lock, glass, heart, watch];
  }

  const COLOURS = {
    dark: { line: ["#2dd4bf", "#7dd3fc", "#fb7185"], mix: "lighter", glow: [0.5, 1], body: 0.5, knot: "251,191,36", spark: "236,254,255", stray: "251,113,133" },
    light: { line: ["#0d9488", "#0284c7", "#e11d48"], mix: "source-over", glow: [0.22, 0.4], body: 0.55, knot: "217,119,6", spark: "13,148,136", stray: "225,29,72" },
  };

  class Thread {
    /** place(w, h) says where the drawing stands and how big one unit is. flow = a quiet ribbon across the whole canvas. */
    constructor(canvas, { theme = "dark", rtl = false, place, flow = false, strands = 6 } = {}) {
      Object.assign(this, { canvas, rtl, flow, strands, place: place || ((w, h) => ({ x: w / 2, y: h / 2, s: Math.min(w / 2.7, h / 2.4) })) });
      this.c = canvas.getContext("2d");
      this.k = COLOURS[theme];
      this.set = drawings(rtl);
      this.at = this.want = 0;
      this.sparks = [{ p: 0, v: 0.0016 }];
      this.rings = [];
      this.x = new Float32Array(N); this.y = new Float32Array(N); this.wide = new Float32Array(N);
      this.px = this.py = this.tx = this.ty = 0;
      this.slow = 0;
      new ResizeObserver(() => this.size()).observe(canvas);
      new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.wake(); }).observe(canvas);
      addEventListener("pointermove", (e) => { this.tx = e.clientX / innerWidth - 0.5; this.ty = e.clientY / innerHeight - 0.5; }, { passive: true });
      this.size();
    }
    size() {
      const r = this.canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.75, Math.max(0.7, Math.sqrt(1.1e6 / (r.width * r.height || 1))));
      if (!r.width) return;
      this.w = r.width; this.h = r.height;
      this.canvas.width = Math.round(r.width * d); this.canvas.height = Math.round(r.height * d);
      this.c.setTransform(d, 0, 0, d, 0, 0);
      const g = this.c.createLinearGradient(this.rtl ? r.width : 0, 0, this.rtl ? 0 : r.width, r.height * 0.4), at = this.place(this.w, this.h), span = (this.flow ? this.w / 2 : at.s * 1.3) / this.w, mid = (this.rtl ? this.w - at.x : at.x) / this.w;
      this.k.line.forEach((x, i) => g.addColorStop(clamp(mid + (i - 1) * span), x));
      this.ink = g;
    }
    /** A bright spark runs along the line: something was approved. */
    approve() { this.sparks.push({ p: 0, v: 0.012, once: true }); this.burst = true; }
    /** Redraw the line straight into any drawing. */
    become(next) {
      const now = this.set[Math.round(clamp(this.at, 0, this.set.length - 1))];
      this.set = [now, next]; this.at = 0; this.want = 1;
    }
    wake() { if (!this.going) { this.going = true; this.last = performance.now(); requestAnimationFrame((t) => this.tick(t)); } }
    tick(now) {
      if (!this.seen || document.hidden) { this.going = false; if (document.hidden) document.addEventListener("visibilitychange", () => this.wake(), { once: true }); return; }
      const dt = clamp((now - this.last) / 16.7, 0.2, 3);
      this.last = now;
      // A slow machine gets fewer strands instead of a jumping picture.
      this.slow = dt > 1.9 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
      if (this.slow > 24 && this.strands > 2) { this.strands -= 1; this.slow = 0; }
      this.at += (this.want - this.at) * (1 - 0.9 ** dt);
      this.px += (this.tx - this.px) * 0.05 * dt; this.py += (this.ty - this.py) * 0.05 * dt;
      this.draw(now / 1000, dt);
      requestAnimationFrame((t) => this.tick(t));
    }
    points(time) {
      const { x, y, wide } = this, at = this.place(this.w, this.h);
      if (this.flow) {
        for (let i = 0; i < N; i++) {
          const t = i / (N - 1);
          x[i] = t * (this.w + 80) - 40;
          y[i] = at.y + at.s * (0.5 * Math.sin(t * 5 + time * 0.35) + 0.28 * Math.sin(t * 11 - time * 0.5) + this.py * 0.5 * Math.sin(t * 3));
          wide[i] = at.s * (0.35 + 0.3 * Math.sin(t * 7 + time * 0.4));
        }
        return;
      }
      const last = this.set.length - 1, k = clamp(Math.floor(this.at), 0, last), b = Math.min(last, k + 1), A = this.set[k], B = this.set[b];
      const u = clamp((this.at - k - 0.22) / 0.56), spin = A.spin + (B.spin - A.spin) * ease(u);
      const turn = spin * (spin > 0.6 ? time * 0.35 : Math.sin(time * 0.5)) + this.px * 0.5, tilt = this.py * 0.35 + 0.05 * Math.sin(time * 0.4);
      const cy = Math.cos(turn), sy = Math.sin(turn), cx = Math.cos(tilt), sx = Math.sin(tilt);
      for (let i = 0; i < N; i++) {
        // The change runs along the line from its beginning to its end.
        const e = ease(clamp(u * 1.55 - (i / N) * 0.55)), lift = Math.sin(Math.PI * e), j = i * 3;
        const beat = (s) => (s.live ? 0.55 + 0.45 * Math.sin(time * 5 + s.p[j] * 5) * Math.sin(time * 2.3 + s.p[j] * 2) : 1);
        let a = A.p[j] + (B.p[j] - A.p[j]) * e, c = A.p[j + 1] * beat(A) * (1 - e) + B.p[j + 1] * beat(B) * e, d = A.p[j + 2] + (B.p[j + 2] - A.p[j + 2]) * e;
        a += lift * 0.22 * Math.sin(i * 0.021 + time); c += lift * 0.26 * Math.cos(i * 0.017 + time * 0.8); d += lift * 0.7 * Math.sin(i * 0.012 + 1);
        const X = a * cy + d * sy, Z = -a * sy + d * cy, Y = c * cx - Z * sx, f = 3.4 / (3.4 + Z * cx + c * sx);
        x[i] = at.x + X * at.s * f; y[i] = at.y + Y * at.s * f;
        wide[i] = (A.loose * (1 - e) + B.loose * e + lift * 34) * clamp(at.s / 260, 0.5, 1.2);
        this.cut[i] = e < 0.04 ? A.cut[i] : e > 0.96 ? B.cut[i] : 0;
      }
      this.near = { k: u < 0.5 ? k : b, rest: clamp(Math.abs(u - 0.5) * 4 - 1), turn: [cy, sy, cx, sx], at };
    }
    cut = new Uint8Array(N);
    draw(time, dt) {
      const { c, x, y, wide, k } = this;
      if (!this.w) return;
      this.points(time);
      c.clearRect(0, 0, this.w, this.h);
      c.globalCompositeOperation = k.mix;
      c.lineJoin = c.lineCap = "round";
      c.strokeStyle = this.ink;
      const mid = (this.strands - 1) >> 1;
      const trace = (s, c = this.c) => {
        const side = s !== mid && this.strands > 1 ? s / (this.strands - 1) - 0.5 : 0;
        c.beginPath();
        for (let i = 0; i < N; i++) {
          const n = Math.min(N - 1, i + 1), o = Math.max(0, i - 1), dx = x[n] - x[o], dy = y[n] - y[o], l = Math.hypot(dx, dy) || 1;
          const off = side * wide[i] * (0.65 + 0.6 * Math.sin(i * 0.02 + time * 0.8 + s * 0.9));
          const a = x[i] - (dy / l) * off, b = y[i] + (dx / l) * off;
          if (i === 0 || this.cut[i]) c.moveTo(a, b); else c.lineTo(a, b);
        }
      };
      for (let s = 0; s < this.strands; s++) {
        trace(s);
        c.globalAlpha = s === mid ? 0.95 : k.body * (this.flow ? 0.5 : 0.75);
        c.lineWidth = s === mid ? (this.flow || this.w < 700 ? 1.6 : 2.4) : this.w < 700 ? 0.7 : 1;
        c.stroke();
      }
      c.globalAlpha = 1;
      this.bloom(trace, mid);
      if (!this.flow) this.marks(time);
      this.sparks = this.sparks.filter((p) => {
        p.p += p.v * dt;
        if (p.p > 1.06) { if (p.once) return false; p.p = 0; }
        for (let n = 0; n < 16; n++) { const i = Math.round((p.p - n * 0.0035) * (N - 1)); if (i >= 0 && i < N) this.dot(x[i], y[i], (p.once ? 11 : 7) * (1 - n / 17), k.spark, 0.5 * (1 - n / 16)); }
        return true;
      });
      this.rings = this.rings.filter((r) => { r.t += 0.022 * dt; c.globalAlpha = clamp(1 - r.t); c.strokeStyle = `rgb(${k.knot})`; c.lineWidth = 2; c.beginPath(); c.arc(r.x, r.y, 8 + ease(clamp(r.t)) * 60, 0, TAU); c.stroke(); c.globalAlpha = 1; return r.t < 1; });
    }
    /** Real light spreads: the line again on a tiny canvas, stretched back large and soft. Painted once, so it stays quick. */
    bloom(trace, mid) {
      const { c, k } = this, n = 6;
      this.soft ||= [1, 2].map(() => document.createElement("canvas"));
      const [near, far] = this.soft, w = Math.ceil(this.w / n), h = Math.ceil(this.h / n), q = near.getContext("2d"), f = far.getContext("2d");
      if (near.width !== w || near.height !== h) { near.width = w; near.height = h; far.width = Math.ceil(w / 3); far.height = Math.ceil(h / 3); }
      q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, w, h);
      q.setTransform(1 / n, 0, 0, 1 / n, 0, 0);
      q.strokeStyle = this.ink; q.lineJoin = q.lineCap = "round"; q.globalCompositeOperation = k.mix;
      const small = this.w < 700;
      q.globalAlpha = k.glow[0]; q.lineWidth = small ? 5 : 9; trace(mid, q); q.stroke();
      if (!this.flow && this.strands > 4) { q.globalAlpha = k.glow[0] * 0.5; q.lineWidth = small ? 2 : 4; for (const i of [0, this.strands - 1]) { trace(i, q); q.stroke(); } }
      q.globalAlpha = 1; q.setTransform(1, 0, 0, 1, 0, 0);
      f.clearRect(0, 0, far.width, far.height); f.drawImage(near, 0, 0, far.width, far.height);
      q.globalAlpha = k.glow[1]; q.drawImage(far, 0, 0, w, h); q.globalAlpha = 1;
      c.globalAlpha = 1; c.imageSmoothingQuality = "medium"; c.drawImage(near, 0, 0, this.w, this.h);
    }
    marks(time) {
      const { k: s, rest, turn: [cy, sy, cx, sx], at } = this.near, d = this.set[s];
      if (d.nodes) {
        for (const i of d.nodes) this.dot(this.x[i], this.y[i], 13 * rest, this.k.spark, 0.85);
        // The fact without a source: it drifts away and fades.
        const go = (time * 0.22) % 1, [a, b, z] = d.stray, X = (a + go * 0.35) * cy + z * sy, Z = -a * sy + z * cy;
        this.dot(at.x + X * at.s, at.y + ((b + go * 0.5) * cx - Z * sx) * at.s, 12 * rest, this.k.stray, 0.9 * (1 - go));
      }
      // The warm knot: here the line waits for a person.
      if (d.knot >= 0 && rest > 0) {
        const X = this.x[d.knot], Y = this.y[d.knot];
        this.dot(X, Y, (21 + 4 * Math.sin(time * 3)) * rest, this.k.knot, 0.95);
        this.c.globalCompositeOperation = "source-over";
        this.dot(X, Y, 11 * rest, this.k.knot, 1);
        this.c.globalCompositeOperation = this.k.mix;
        if (this.burst) this.rings.push({ x: X, y: Y, t: 0 });
      }
      this.burst = false;
    }
    dot(x, y, r, rgb, alpha) {
      if (r < 0.5) return;
      const g = this.c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${rgb},${alpha})`); g.addColorStop(0.28, `rgba(${rgb},${alpha * 0.55})`); g.addColorStop(1, `rgba(${rgb},0)`);
      this.c.fillStyle = g; this.c.beginPath(); this.c.arc(x, y, r, 0, TAU); this.c.fill();
    }
  }
  Thread.angles = angles;
  window.Thread = Thread;
})();
