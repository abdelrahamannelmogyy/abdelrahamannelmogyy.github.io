// The "make six decisions" desk at the top, the film of one line, and the small movements around them.
const t = JSON.parse(document.getElementById("t").textContent);
const $ = (id) => document.getElementById(id);
const root = document.documentElement, rtl = root.dir === "rtl";
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const face = document.querySelector("#desk .shifty");
const dots = [...document.querySelectorAll(".dots li")];
let at = 0, calm, ribbon;

function mood(name, ms) {
  clearTimeout(calm);
  face.dataset.mood = name;
  if (ms) calm = setTimeout(() => { face.dataset.mood = "idle"; }, ms);
}
function show() {
  const end = at === t.turns.length, x = end ? t.done : t.turns[at];
  $("what").textContent = x.what;
  $("draft").textContent = x.draft;
  $("say").textContent = x.say;
  $("count").hidden = end;
  $("count").textContent = t.count.replace("%", at + 1);
  $("ok").textContent = end ? t.try : t.approve;
  $("chg").textContent = end ? t.again : t.change;
  dots.forEach((d, i) => { d.className = i < at ? "ok" : i === at ? "now" : ""; });
  for (const el of [$("what"), $("draft")]) { el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap"); }
}
$("ok").addEventListener("click", () => {
  if (at === t.turns.length) { location.href = t.demo; return; }
  at += 1;
  show();
  ribbon?.approve();
  mood("happy", at === t.turns.length ? 0 : 1600);
});
$("chg").addEventListener("click", () => {
  if (at === t.turns.length) { at = 0; show(); mood("idle"); return; }
  $("say").textContent = t.changed;
  mood("think", 2400);
});
dots[0].className = "now";

function film() {
  const section = $("how"), scenes = [section.querySelector(".film-head"), ...section.querySelectorAll(".step")], beads = [...section.querySelectorAll(".beads li")], go = $("go");
  const last = scenes.length - 1;
  root.classList.add("film-on");
  section.style.setProperty("--scenes", scenes.length);
  const wide = matchMedia("(min-width: 56.01rem)");
  const light = new Thread($("thread"), {
    rtl,
    place: (w, h) => (wide.matches ? { x: w * (rtl ? 0.32 : 0.68), y: h * 0.5, s: Math.min(w * 0.2, h * 0.36) } : { x: w / 2, y: h * 0.3, s: Math.min(w * 0.335, h * 0.2) }),
  });
  let now = -1, waiting = false;
  const top = () => section.getBoundingClientRect().top + scrollY;
  const step = () => (section.offsetHeight - innerHeight) / last;
  const read = () => {
    waiting = false;
    const r = section.getBoundingClientRect(), p = Math.min(last, Math.max(0, -r.top / step()));
    light.want = p;
    // The lights go down when the film fills the window, and come back after it.
    root.classList.toggle("lights-off", r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.6);
    const n = Math.round(p);
    if (n === now) return;
    now = n;
    scenes.forEach((s, i) => { s.classList.toggle("on", i === n); });
    beads.forEach((b, i) => { b.className = i + 1 < n ? "ok" : i + 1 === n ? "now" : ""; });
    go.textContent = n === 0 ? t.follow : n === last ? t.try : t.approve;
  };
  go.addEventListener("click", () => {
    if (now === last) { location.href = t.demo; return; }
    light.approve();
    scrollTo({ top: top() + step() * (now + 1), behavior: "smooth" });
  });
  addEventListener("scroll", () => { if (!waiting) { waiting = true; requestAnimationFrame(read); } }, { passive: true });
  addEventListener("resize", read);
  read();
}

/** 24 jobs: the line of light passes through them, takes its 18, and leaves six. */
function jobs() {
  const box = $("jobs"), svg = box.querySelector("svg"), list = [...box.querySelectorAll("li")], go = $("take"), left = $("left");
  let timers = [], run = 0;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const reset = () => {
    timers.forEach(clearTimeout); timers = [];
    box.classList.remove("over", "busy");
    list.forEach((li) => { li.classList.remove("took", "kept"); li.style.translate = ""; });
    svg.replaceChildren();
    left.textContent = "";
  };
  const play = () => {
    reset();
    run += 1;
    box.classList.add("busy");
    const b = box.getBoundingClientRect();
    const at = list.map((li) => [li.offsetLeft + li.offsetWidth / 2, li.offsetTop + li.offsetHeight / 2]);
    // Row by row, turning at each end, so the line never jumps back across the words.
    const rows = [];
    at.forEach((p, i) => { const r = rows.at(-1); if (r && Math.abs(r[0].p[1] - p[1]) < 12) r.push({ p, i }); else rows.push([{ p, i }]); });
    const order = rows.flatMap((r, k) => { const s = [...r].sort((x, y) => x.p[0] - y.p[0]); return (k % 2 === 1) !== rtl ? s.reverse() : s; });
    let d = `M${rtl ? b.width + 20 : -20} ${order[0].p[1]}`, from = [rtl ? b.width : 0, order[0].p[1]];
    for (const { p } of order) {
      const turn = Math.abs(p[1] - from[1]) > 12, side = from[0] > b.width / 2 ? b.width + 26 : -26;
      d += turn ? ` C${side} ${from[1]} ${side} ${p[1]} ${p[0]} ${p[1]}` : ` L${p[0]} ${p[1]}`;
      from = p;
    }
    svg.setAttribute("viewBox", `0 0 ${b.width} ${b.height}`);
    svg.innerHTML = `<defs><linearGradient id="jl" x1="0" x2="1"><stop offset="0" stop-color="#14b8a6"/><stop offset=".6" stop-color="#0ea5e9"/><stop offset="1" stop-color="#fb7185"/></linearGradient></defs>${["a", "b", "c"].map((c) => `<path class="${c}" d="${d}" pathLength="1" stroke="url(#jl)"/>`).join("")}`;
    const line = svg.querySelector("path"), all = line.getTotalLength(), time = 4200;
    svg.style.setProperty("--time", `${time}ms`);
    // When does the light reach each word? Walk along the line once and note it.
    let k = 0;
    for (let s = 0; s <= 400 && k < order.length; s++) {
      const q = line.getPointAtLength((s / 400) * all), { p, i } = order[k];
      if (Math.hypot(q.x - p[0], q.y - p[1]) < all / 300) { later(() => list[i].classList.add(list[i].classList.contains("mine") ? "kept" : "took"), (s / 400) * time); k += 1; s -= 1; }
    }
    later(() => {
      list.forEach((li) => { if (!li.classList.contains("mine")) li.classList.add("took"); else li.classList.add("kept"); });
      box.classList.add("over");
      // The six that stay walk to the middle and stand in two or three calm rows.
      const mine = list.filter((li) => li.classList.contains("mine")), cols = b.width > 800 ? 3 : b.width > 480 ? 2 : 1, gap = b.width > 480 ? 78 : 50;
      const wide = Math.max(...mine.map((li) => li.offsetWidth)) * 1.12 + 26, high = Math.ceil(6 / cols);
      mine.forEach((li, n) => {
        const c = n % cols, r = Math.floor(n / cols);
        const x = b.width / 2 + (c - (cols - 1) / 2) * wide * (rtl ? -1 : 1), y = b.height / 2 + (r - (high - 1) / 2) * gap;
        li.style.translate = `${x - li.offsetLeft - li.offsetWidth / 2}px ${y - li.offsetTop - li.offsetHeight / 2}px`;
      });
      left.textContent = left.dataset.text;
      go.textContent = t.jobs_again;
      box.classList.remove("busy");
    }, time + 350);
  };
  root.classList.add("jobs-on");
  reset();
  go.addEventListener("click", play);
  let width = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; reset(); go.textContent = t.jobs_go; } });
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => { if (!run) play(); }, 900); } }, { threshold: 0.6 }).observe(box);
}

/** One idea, four tellings: the same line becomes a lock, a case, a heart, a race. */
function ways() {
  const list = [...$("ways").children], beads = [...document.querySelectorAll(".ways-go .beads li")], art = Thread.angles(rtl);
  const wide = matchMedia("(min-width: 56.01rem)");
  const light = new Thread($("angles"), { rtl, place: (w, h) => (wide.matches ? { x: w * (rtl ? 0.27 : 0.73), y: h * 0.5, s: Math.min(w * 0.18, h * 0.34) } : { x: w / 2, y: 130, s: Math.min(w * 0.28, 96) }) });
  let now = 0;
  const show = (n) => {
    now = n;
    light.become(art[n]);
    list.forEach((li, i) => { li.classList.toggle("on", i === n); });
    beads.forEach((b, i) => { b.className = i === n ? "now" : ""; });
  };
  root.classList.add("ways-on");
  list[0].classList.add("on");
  $("ways").setAttribute("aria-live", "polite");
  $("other").addEventListener("click", () => { light.approve(); show((now + 1) % list.length); });
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => { if (!now) show(0); }, 900); } }, { threshold: 0.45 }).observe($("angles"));
}

if (!still && window.Thread) {
  jobs();
  ways();
  ribbon = new Thread($("ribbon"), { theme: "light", rtl, flow: true, strands: 7, place: (w, h) => ({ x: w / 2, y: h * 0.9, s: Math.min(h * 0.1, 60) }) });
  film();

  // The frame around each picture is drawn by the same line.
  const seen = new IntersectionObserver((all) => all.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.35 });
  document.querySelectorAll(".frame").forEach((f) => {
    f.insertAdjacentHTML("beforeend", '<svg class="trace" aria-hidden="true"><rect x="1.5" y="1.5" rx="21" pathLength="1"/></svg>');
    f.classList.add("draws");
    seen.observe(f);
  });

  // Shifty looks at the pointer.
  const robots = [...document.querySelectorAll(".shifty")];
  addEventListener("pointermove", (e) => {
    for (const s of robots) {
      const r = s.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1, far = Math.min(1, d / 160);
      s.querySelector(".s-eyes").style.translate = `${(x / d) * 5 * far}px ${(y / d) * 4 * far}px`;
    }
  }, { passive: true });
}
