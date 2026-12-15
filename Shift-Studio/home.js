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

if (!still && window.Thread) {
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
