// The public website. Everything is readable without this file: it adds the call, the road and the light.
const $ = (id) => document.getElementById(id), one = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
const clamp = (v) => Math.min(1, Math.max(0, v)), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const words = JSON.parse(document.documentElement.dataset.words ?? "{}"), t = (s) => words[s] ?? s; // the Ukrainian copy brings its own words
const seen = (el, fn, options) => new IntersectionObserver((es) => es.forEach((e) => fn(e.isIntersecting, e)), options).observe(el);

{ // the call on the phone plays once, and again on request
  const hero = one(".hero"), lines = all(".log p"), job = one(".job"), waves = all(".wave i"), again = $("again");
  waves.forEach((w, i) => { w.style.animationDelay = `${-((i * 37) % 90) / 100}s`; });
  async function play() {
    again.hidden = true;
    lines.forEach((p) => { p.hidden = true; p.className = p.className[0]; });
    job.hidden = true; job.classList.remove("new");
    $("state").textContent = t("Incoming call"); $("clock").textContent = "0:00";
    hero.classList.add("ring"); await wait(1500); hero.classList.remove("ring"); hero.classList.add("live");
    $("state").textContent = t("Agent is talking");
    let s = 0; const tick = setInterval(() => { s++; $("clock").textContent = `0:${String(s).padStart(2, "0")}`; }, 1000);
    for (const p of lines) { p.hidden = false; p.classList.add("new"); await wait(1100 + p.textContent.length * 24); }
    clearInterval(tick); hero.classList.remove("live"); $("state").textContent = t("Call finished");
    job.hidden = false; job.classList.add("new"); await wait(900); again.hidden = false;
  }
  again.onclick = play;
  if (!still) { hero.classList.add("go-in"); play(); }
}

if (!still) { // rain, brighter inside the headlights
  const c = one("canvas"), g = c.getContext("2d"), hero = one(".hero");
  let w, h, drops = [], on = false, last = 0;
  const size = () => { const d = Math.min(devicePixelRatio, 1.5); w = hero.clientWidth; h = hero.clientHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); drops = Array.from({ length: Math.min(150, w / 9) }, () => ({ x: Math.random() * w * 1.1, y: Math.random() * h, z: 0.4 + Math.random() * 0.6 })); };
  const draw = (t) => {
    if (!on) return;
    const dt = Math.min(40, t - last) / 16; last = t; g.clearRect(0, 0, w, h); g.lineWidth = 1.2;
    const lamp = one(".beam").getBoundingClientRect(), top = hero.getBoundingClientRect().top;
    for (const p of drops) {
      p.y += p.z * 13 * dt; p.x -= p.z * 1.8 * dt;
      if (p.y > h) { p.y = -20; p.x = Math.random() * w * 1.1; }
      const along = (p.x - lamp.left) / lamp.width, half = lamp.height * 0.5 * along, lit = along > 0 && along < 1 && Math.abs(p.y - (lamp.top - top + lamp.height * 0.58)) < half;
      g.strokeStyle = lit ? `rgba(246,255,184,${0.75 * p.z * (1 - along * 0.6)})` : `rgba(190,205,220,${0.17 * p.z})`;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + 2.4 * p.z, p.y - 17 * p.z); g.stroke();
    }
    requestAnimationFrame(draw);
  };
  new ResizeObserver(size).observe(hero);
  seen(hero, (v) => { if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(draw); } else if (!v) on = false; });
}

if (mouse && !still) { // the light follows the pointer
  const h1 = one("h1"), hero = one(".hero"), phone = one(".phone");
  hero.addEventListener("pointermove", (e) => {
    const r = h1.getBoundingClientRect();
    h1.classList.add("held"); h1.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`); h1.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`);
    phone.style.setProperty("--tx", e.clientX / innerWidth - 0.5); phone.style.setProperty("--ty", e.clientY / innerHeight - 0.5);
  });
  hero.addEventListener("pointerleave", () => { h1.classList.remove("held"); h1.style.removeProperty("--x"); });
  one(".bento").addEventListener("pointermove", (e) => all(".bento article").forEach((a) => { const r = a.getBoundingClientRect(); a.style.setProperty("--mx", `${e.clientX - r.left}px`); a.style.setProperty("--my", `${e.clientY - r.top}px`); }));
}

{ // the road from the first ring to the booked visit
  const road = one(".road"), items = all(".how li"), [edge, lane, lit] = [".edge", ".lane", ".lit"].map((s) => road.querySelector(s)), car = one(".car");
  let length = 0, stops = [];
  function build() {
    const w = road.clientWidth, h = road.clientHeight, slim = innerWidth <= 900, mid = slim ? 26 : w / 2, swing = slim ? 9 : Math.min(74, w * 0.07);
    const ys = items.map((li) => li.offsetTop + li.offsetHeight / 2), pts = [[mid, 0], ...ys.map((y, i) => [mid + (i % 2 ? -swing : swing), y]), [mid, h]];
    const d = pts.slice(1).reduce((s, [x, y], i) => { const [px, py] = pts[i], m = (py + y) / 2; return `${s}C${px} ${m} ${x} ${m} ${x} ${y}`; }, `M${pts[0]}`);
    [edge, lane, lit].forEach((p) => p.setAttribute("d", d));
    length = lit.getTotalLength(); lit.style.strokeDasharray = length; stops = ys; move();
  }
  function move() {
    if (!length) return;
    const box = road.getBoundingClientRect(), y = still ? box.height : clamp((innerHeight * 0.58 - box.top) / box.height) * box.height;
    let lo = 0, hi = length; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (lit.getPointAtLength(m).y < y) lo = m; else hi = m; }
    const a = lit.getPointAtLength(lo), b = lit.getPointAtLength(Math.min(length, lo + 4)), z = lit.getPointAtLength(Math.max(0, lo - 4));
    lit.style.strokeDashoffset = length - lo;
    car.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${(Math.atan2(b.y - z.y, b.x - z.x) * 180) / Math.PI})`);
    car.classList.toggle("end", y > box.height - 170);
    items.forEach((li, i) => li.classList.toggle("on", y > stops[i] - 130));
  }
  if (!still) road.classList.add("run");
  new ResizeObserver(build).observe(road);
  let busy = false;
  const scroll = () => {
    busy = false; const y = scrollY;
    one("header").classList.toggle("on", y > 30);
    if (still) return;
    move();
    const off = y - Math.max(40, one(".hero").offsetHeight - innerHeight * 0.75); if (off < innerHeight * 1.3) one("#van").style.setProperty("--drive", clamp(off / innerHeight) ** 1.6 * 1.8);
    one(".tape").style.setProperty("--tape", y * 0.55);
    all(".big").forEach((el) => { const p = el.getBoundingClientRect(); if (p.top < innerHeight && p.bottom > 0) el.style.setProperty("--wide", clamp((innerHeight - p.top) / (innerHeight * 0.7))); });
  };
  addEventListener("scroll", () => { if (!busy) { busy = true; requestAnimationFrame(scroll); } }, { passive: true });
  scroll();
}

{ // cards
  all(".day i").forEach((i, n) => i.style.setProperty("--i", n));
  if (!still) { seen(one(".bento"), (v) => v && one(".bento").classList.add("seen"), { threshold: 0.15 }); all("h2, .bento article, form").forEach((el) => el.classList.add("rise")); }
  const text = { en: "Water is leaking under the kitchen sink. She has turned it off. Asks what it will cost.", uk: "Тече під кухонною мийкою. Воду вона перекрила. Питає, скільки це коштуватиме." };
  for (const l of Object.keys(text)) $(`l-${l}`).onclick = () => {
    for (const k of Object.keys(text)) $(`l-${k}`).setAttribute("aria-pressed", k === l);
    const s = $("sum"); s.textContent = text[l]; s.lang = l; s.classList.remove("new"); void s.offsetWidth; s.classList.add("new");
  };
}

{ // the example app
  const tabs = all("[data-view]"), show = (id) => tabs.forEach((b) => { const on = b.dataset.view === id; b.setAttribute("aria-pressed", on); $(b.dataset.view).hidden = !on; });
  tabs.forEach((b) => (b.onclick = () => show(b.dataset.view))); show("v-jobs");
  $("yes").onclick = () => { all("[data-when]").forEach((p) => (p.textContent = p.closest("#v-jobs") ? "Wed 10:00, confirmed" : "Confirmed")); $("yes").hidden = true; };
}

if ($("copy")) $("copy").onclick = async () => { // only in the preview that is sent to people
  try { await navigator.clipboard.writeText($("mail").textContent); $("copy").textContent = t("Copied"); setTimeout(() => ($("copy").textContent = t("Copy address")), 2500); }
  catch { getSelection().selectAllChildren($("mail")); }
};

if (one("form")) { // the contact form
  const form = one("form"), said = (t) => ($("said").textContent = t), button = form.querySelector("button");
  form.onsubmit = async (e) => {
    e.preventDefault();
    button.disabled = true; said("");
    try {
      const res = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: $("l-name").value, phone: $("l-phone").value, trade: $("l-trade").value, area: $("l-area").value, question: $("l-question").value, website: $("l-website").value }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw Object.assign(new Error(data.error), { shown: Boolean(data.error) });
      form.reset(); said("Thank you. I’ll text you.");
    } catch (err) { said(err.shown ? err.message : "That didn’t send. Try again."); }
    button.disabled = false;
  };
}

one("#play")?.addEventListener("click", () => { // only in the preview, which has the demo video
  const film = one(".film video");
  film.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  film.play().catch(() => {}); // the video's own controls still work
});
