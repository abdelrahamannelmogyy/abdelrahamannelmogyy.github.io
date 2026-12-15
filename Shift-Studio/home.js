// The small "make six decisions" desk at the top, and the line that fills as the page is read.
const t = JSON.parse(document.getElementById("t").textContent);
const $ = (id) => document.getElementById(id);
const face = document.querySelector("#desk .shifty");
const dots = [...document.querySelectorAll(".dots li")];
let at = 0, calm;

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
  mood("happy", at === t.turns.length ? 0 : 1600);
});
$("chg").addEventListener("click", () => {
  if (at === t.turns.length) { at = 0; show(); mood("idle"); return; }
  $("say").textContent = t.changed;
  mood("think", 2400);
});
dots[0].className = "now";

const line = document.querySelector(".line");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let waiting = false;
  const draw = () => {
    waiting = false;
    const r = line.getBoundingClientRect();
    line.style.setProperty("--at", Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height)));
  };
  addEventListener("scroll", () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } }, { passive: true });
  draw();
}
