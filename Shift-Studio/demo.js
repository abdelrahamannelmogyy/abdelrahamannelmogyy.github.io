// The click-through demo. One ready example; nothing is sent or saved.
const t = JSON.parse(document.getElementById("t").textContent);
const paper = document.getElementById("paper"), say = document.getElementById("say"), face = document.querySelector(".shifty");
const rail = [...document.querySelectorAll("#rail li")];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let step = -1, changes = 0, warm = false, run = 0;
// While the studio works, the line of light redraws itself into the next thing.
const canvas = document.createElement("canvas");
canvas.className = "work-line";
canvas.setAttribute("aria-hidden", "true");
let light;

function el(tag, props = {}, ...kids) {
  const { cls, ...rest } = props;
  const n = Object.assign(document.createElement(tag), rest);
  if (cls) n.className = cls;
  n.append(...kids.filter((k) => k != null));
  return n;
}
function svg(inner, box) {
  const d = document.createElement("div");
  d.innerHTML = `<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`;
  return d.firstChild;
}
function button(text, main, fn) {
  const b = el("button", { type: "button", cls: `btn${main ? " main" : ""}`, textContent: text });
  b.addEventListener("click", fn);
  return b;
}
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

function page(heading, ...kids) {
  const h = el("h2", { textContent: heading, tabIndex: -1 });
  const turn = step >= 0 && step < t.steps.length ? el("p", { cls: "count", textContent: t.you }) : null;
  paper.replaceChildren(el("div", { cls: "swap" }, turn, h, ...kids));
  return h;
}
const colours = () => (warm
  ? { bg: "#fff1dc", a: "#f59e0b", b: "#fb7185", m: "#e8c9a0", k: "#7a4700" }
  : { bg: "#d9f1ef", a: "#14b8a6", b: "#0ea5e9", m: "#a5cfd0", k: "#0b2a2f" });

// Five pin pairs. With the right key, the top of every lower pin reaches the line at y = 100.
const PINS = [22, 34, 16, 28, 38];
function lock(c) {
  const x = (i) => 120 + i * 44;
  const cuts = PINS.map((L, i) => `L${x(i) - 14} ${100 + L} L${x(i) + 14} ${100 + L}`).join(" ");
  const pins = PINS.map((L, i) => `<g class="pin" data-up="${48 - L}"><rect x="${x(i) - 8}" y="${118 - L}" width="16" height="29" rx="3" fill="${c.b}"/><rect x="${x(i) - 8}" y="${148 - L}" width="16" height="${L}" rx="3" fill="${c.a}"/></g>`).join("");
  return `<rect width="480" height="250" fill="${c.bg}"/><rect x="84" y="36" width="248" height="64" rx="10" fill="${c.m}"/><rect x="84" y="100" width="248" height="64" rx="6" fill="#fff"/>
  <g class="key"><path d="M60 152 L60 118 L92 118 ${cuts} L326 142 L318 152 Z" fill="${c.k}"/><circle cx="34" cy="135" r="27" fill="${c.k}"/><circle cx="34" cy="135" r="10" fill="${c.bg}"/></g>${pins}
  <path class="shear" d="M84 100H332" stroke="#fbbf24" stroke-width="4" stroke-linecap="round" opacity="0"/>
  <circle cx="405" cy="100" r="46" fill="${c.m}"/><g class="turn" style="transform-origin:405px 100px"><circle cx="405" cy="100" r="32" fill="#fff"/><path d="M405 82a9 9 0 0 1 4 17l5 19h-18l5-19a9 9 0 0 1 4-17z" fill="${c.k}"/></g>`;
}
function scene(i, c) {
  const back = `<rect width="160" height="100" fill="${c.bg}"/>`;
  if (i === 1) {
    const pins = [14, 22, 10, 26, 18].map((L, n) => `<rect x="${32 + n * 21}" y="28" width="12" height="20" rx="3" fill="${c.b}"/><rect x="${32 + n * 21}" y="52" width="12" height="${L}" rx="3" fill="${c.a}"/>`).join("");
    return svg(`${back}<path d="M20 50H140" stroke="#fbbf24" stroke-width="3"/>${pins}`, "0 0 160 100");
  }
  return svg(`${back}<circle cx="80" cy="50" r="42" fill="${c.m}"/><g${i === 2 ? ' transform="rotate(90 80 50)"' : ""}><circle cx="80" cy="50" r="32" fill="#fff"/><path d="M80 32a9 9 0 0 1 4 17l5 20H71l5-20a9 9 0 0 1 4-17z" fill="${c.k}"/></g>`, "0 0 160 100");
}

async function play(film, cap, lines, slow, btn) {
  run += 1;
  const mine = run, k = slow ? 1.6 : 1;
  const away = { transform: "translateX(-400px)" }, home = { transform: "none" };
  const go = (n, frames, duration, delay = 0) => n.animate(frames, { duration: still ? 1 : duration * k, delay: still ? 0 : delay * k, fill: "both", easing: "cubic-bezier(.45,0,.2,1)" });
  btn.disabled = true;
  film.querySelectorAll("*").forEach((n) => n.getAnimations().forEach((a) => a.cancel()));
  go(film.querySelector(".key"), [away, away], 1);
  cap.textContent = lines[0];
  await wait(2000 * k);
  if (mine !== run) return;
  cap.textContent = lines[1];
  go(film.querySelector(".key"), [away, home], 2200);
  film.querySelectorAll(".pin").forEach((p, i) => go(p, [home, { transform: `translateY(-${p.dataset.up}px)` }], 420, 1500 - i * 190));
  await wait(3000 * k);
  if (mine !== run) return;
  cap.textContent = lines[2];
  go(film.querySelector(".shear"), [{ opacity: 0 }, { opacity: 1 }], 400);
  go(film.querySelector(".turn"), [{ transform: "rotate(0deg)" }, { transform: "rotate(90deg)" }], 1100, 700);
  await wait(2200 * k);
  if (mine !== run) return;
  btn.disabled = false;
  btn.textContent = t.replay;
}

function body(s, changed) {
  if (s.rows) {
    const rows = (changed ? s.alt : s.rows).map(([a, b], i) => el("div", {}, el("dt", { textContent: a }), el("dd", { cls: changed && i === 0 ? "new" : "", textContent: b })));
    return [el("dl", { cls: "rows" }, ...rows)];
  }
  if (s.list) {
    const lines = (changed ? s.alt_list : s.list).map((x) => el("li", { cls: changed && !s.list.includes(x) ? "new" : "" }, x, s.src ? el("small", { textContent: s.src }) : null));
    return [el("ol", { cls: "facts" }, ...lines)];
  }
  if (s.scenes) return [el("div", { cls: "scenes" }, ...s.scenes.map((x, i) => el("div", {}, scene(i, colours()), el("p", { textContent: x }))))];
  if (s.video) {
    const film = el("div", { cls: "film" }), cap = el("p", { cls: "cap" });
    film.append(svg(lock(colours()), "0 0 480 250"), cap);
    const b = button(t.play, false, () => play(film, cap, s.video, changed, b));
    return [film, el("p", { cls: "small", textContent: t.silent }), el("div", { cls: "acts" }, b)];
  }
  const options = s.titles.map((x, i) => el("label", {}, el("input", { type: "radio", name: "title", checked: i === 0 }), el("span", { textContent: x })));
  return [el("fieldset", { cls: "titles" }, el("legend", { textContent: s.pick }), ...options), el("p", { cls: "small", textContent: s.when })];
}
function draft(changed = false) {
  const s = t.steps[step];
  if (s.scenes) warm = changed;
  run += 1;
  const ask = s.change ? button(changed ? t.undo : s.change, false, () => { if (!changed) changes += 1; draft(!changed); }) : null;
  const h = page(s.h, ...body(s, changed), el("div", { cls: "acts" }, button(s.ok || t.approve, true, next), ask));
  say.textContent = changed ? t.redone : s.say;
  face.dataset.mood = changed ? "happy" : "idle";
  h.focus({ preventScroll: true });
}
function mark() {
  rail.forEach((r, i) => {
    r.className = i < step ? "ok" : i === step ? "now" : "";
    if (i === step) r.setAttribute("aria-current", "step"); else r.removeAttribute("aria-current");
  });
}
async function next() {
  step += 1;
  run += 1;
  mark();
  if (step === t.steps.length) { finish(); return; }
  const list = el("ol", { cls: "work" }, ...t.steps[step].work.map((x) => el("li", { textContent: x })));
  paper.replaceChildren(...(still ? [] : [canvas]), list);
  if (!still && window.Thread) {
    light ||= new Thread(canvas, { theme: "light", rtl: document.documentElement.dir === "rtl" });
    light.size();
    light.at = step;
    light.want = step;
    setTimeout(() => { light.want = step + 1; }, 250);
  }
  say.textContent = "…";
  face.dataset.mood = "think";
  for (const li of list.children) { await wait(still ? 50 : 150); li.className = "on"; await wait(still ? 150 : 1700 / list.children.length); }
  await wait(still ? 0 : 500);
  draft();
}
function finish() {
  const links = el("div", { cls: "acts" }, el("a", { cls: "btn main", href: t.wa_url, target: "_blank", rel: "noopener", textContent: t.wa }), button(t.again, false, start), el("a", { cls: "btn", href: t.home, textContent: t.back }));
  const h = page(t.end_h, el("p", { cls: "lead", textContent: t.end_p }), el("p", { cls: "small", textContent: t.end_changes + changes }), links);
  say.textContent = t.end_say;
  face.dataset.mood = "happy";
  h.focus({ preventScroll: true });
}
function start() {
  step = -1;
  changes = 0;
  warm = false;
  mark();
  page(t.start_h, el("label", { cls: "idea" }, t.start_label, el("input", { cls: "idea-box", value: t.idea, readOnly: true })), el("div", { cls: "acts" }, button(t.start, true, next)));
  say.textContent = t.start_say;
  face.dataset.mood = "idle";
}
start();
