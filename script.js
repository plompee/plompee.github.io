const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const root = document.documentElement;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const isDesktop = () => innerWidth > 900;

/* ================= Split text into words for reveal ================= */
for (const el of $$("[data-split]")) {
  let i = 0;
  const walk = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement("span"); w.className = "w";
          const inner = document.createElement("span"); inner.textContent = part; inner.style.setProperty("--d", i++);
          w.append(inner); frag.append(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.tagName !== "BR") walk(child);
    }
  };
  walk(el);
}

/* ================= Reveal on scroll ================= */
const revealObserver = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  e.target.dispatchEvent(new CustomEvent("reveal"));
  revealObserver.unobserve(e.target);
}), { threshold: 0.2 });
const observeReveals = () => $$("[data-split]:not(.hero-line), .mega, [data-reveal], [data-scramble], [data-count]").forEach((el) => revealObserver.observe(el));

/* ================= Loader ================= */
const loaderNum = $("#loader-num"), loaderBar = $("#loader-bar");
function finishIntro() {
  root.classList.add("loaded");
  setTimeout(() => $(".hero-line")?.classList.add("in"), reduceMotion ? 0 : 450);
  observeReveals();
  hero?.start();
}
if (reduceMotion) finishIntro();
else {
  const t0 = performance.now(), dur = 1500;
  const tick = (t) => {
    const k = clamp((t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    loaderNum.textContent = Math.round(e * 100);
    loaderBar.style.width = e * 100 + "%";
    if (k < 1) requestAnimationFrame(tick); else setTimeout(finishIntro, 150);
  };
  requestAnimationFrame(tick);
}

/* ================= Custom cursor ================= */
const mouse = { x: innerWidth / 2, y: innerHeight / 2, active: false };
addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; }, { passive: true });
document.addEventListener("pointerleave", () => { mouse.active = false; });
if (finePointer && !reduceMotion) {
  root.classList.add("has-cursor");
  const cursor = $("#cursor"), dot = $("#cursor-dot"), ring = $("#cursor-ring"), label = $("#cursor-label");
  let rx = mouse.x, ry = mouse.y;
  const loop = () => {
    rx = lerp(rx, mouse.x, 0.16); ry = lerp(ry, mouse.y, 0.16);
    dot.style.transform = `translate(${mouse.x}px, ${mouse.y}px)`;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(loop);
  };
  loop();
  document.addEventListener("pointerover", (e) => {
    const labelled = e.target.closest("[data-cursor]");
    const link = e.target.closest("a, button");
    cursor.classList.toggle("is-label", !!labelled);
    cursor.classList.toggle("is-link", !labelled && !!link);
    label.textContent = labelled ? labelled.dataset.cursor : "";
  });
}

/* ================= Magnetic elements ================= */
if (finePointer && !reduceMotion) {
  for (const el of $$("[data-magnetic]")) {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${dx * 0.28}px, ${dy * 0.35}px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transition = "transform .6s cubic-bezier(.16,1,.3,1)";
      el.style.transform = "";
      setTimeout(() => (el.style.transition = ""), 600);
    });
  }
}

/* ================= 3D tilt + spotlight ================= */
if (finePointer && !reduceMotion) {
  for (const el of $$(".tilt")) {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(1000px) rotateY(${(px - 0.5) * 8}deg) rotateX(${(0.5 - py) * 8}deg)`;
      el.style.setProperty("--mx", px * 100 + "%");
      el.style.setProperty("--my", py * 100 + "%");
    });
    el.addEventListener("pointerleave", () => {
      el.style.transition = "transform .8s cubic-bezier(.16,1,.3,1)";
      el.style.transform = "";
      setTimeout(() => (el.style.transition = ""), 800);
    });
  }
}

/* ================= Hero: particle name ================= */
const hero = (() => {
  const canvas = $("#hero-canvas");
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  const section = $(".hero");
  let W = 0, H = 0, dpr = 1, parts = [], running = false, visible = true, started = false, t = 0;

  function build() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = section.clientWidth; H = section.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const off = document.createElement("canvas");
    off.width = W; off.height = H;
    const o = off.getContext("2d");
    const twoLines = W < 760;
    const lines = twoLines ? ["DIMA", "LIVAK"] : ["DIMA LIVAK"];
    let size = twoLines ? Math.min(W * 0.3, H * 0.2) : Math.min(W * 0.155, H * 0.3);
    o.font = `800 ${size}px Geist, Inter, system-ui, sans-serif`;
    const widest = Math.max(...lines.map((l) => o.measureText(l).width));
    if (widest > W * 0.9) { size *= (W * 0.9) / widest; o.font = `800 ${size}px Geist, Inter, system-ui, sans-serif`; }
    o.fillStyle = "#fff"; o.textAlign = "center"; o.textBaseline = "middle";
    const lh = size * 0.92, cy = H * (twoLines ? 0.46 : 0.45);
    lines.forEach((l, i) => o.fillText(l, W / 2, cy + (i - (lines.length - 1) / 2) * lh));

    const gap = Math.max(3, Math.round(size / (twoLines ? 30 : 42)));
    const data = o.getImageData(0, 0, W, H).data;
    const old = parts;
    parts = [];
    for (let y = 0; y < H; y += gap) for (let x = 0; x < W; x += gap) {
      if (data[(y * W + x) * 4 + 3] > 128) {
        const prev = old[parts.length];
        parts.push({
          ox: x, oy: y,
          x: prev ? prev.x : Math.random() * W, y: prev ? prev.y : H + Math.random() * H * 0.6,
          vx: 0, vy: 0, s: gap * (0.55 + Math.random() * 0.35), seed: Math.random() * 6.28,
          acc: Math.random() < 0.06,
        });
      }
    }
    if (reduceMotion || !started) for (const p of parts) if (reduceMotion) { p.x = p.ox; p.y = p.oy; }
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const rect = canvas.getBoundingClientRect();
    const mx = mouse.x - rect.left, my = mouse.y - rect.top;
    const R = Math.max(90, W * 0.08), R2 = R * R;
    t += 0.016;
    for (const p of parts) {
      if (started && !reduceMotion) {
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (mouse.active && d2 < R2) {
          const d = Math.sqrt(d2) || 1, f = (1 - d / R) * 6;
          p.vx += (dx / d) * f; p.vy += (dy / d) * f;
        }
        const tx = p.ox + Math.sin(t * 1.3 + p.seed) * 0.6, ty = p.oy + Math.cos(t * 1.1 + p.seed) * 0.6;
        p.vx += (tx - p.x) * 0.045; p.vy += (ty - p.y) * 0.045;
        p.vx *= 0.84; p.vy *= 0.84;
        p.x += p.vx; p.y += p.vy;
      }
      const sp = Math.abs(p.vx) + Math.abs(p.vy);
      ctx.fillStyle = p.acc || sp > 2.2 ? "#d4ff3a" : "#efece4";
      ctx.globalAlpha = p.acc ? 0.95 : 0.88;
      ctx.fillRect(p.x, p.y, p.s, p.s);
    }
    ctx.globalAlpha = 1;
  }

  function loop() {
    if (!running) return;
    if (visible && !document.hidden) draw();
    requestAnimationFrame(loop);
  }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(section);
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(build, 150); });
  (document.fonts?.ready || Promise.resolve()).then(build);

  return {
    start() {
      started = true;
      if (reduceMotion) { build(); return; }
      if (!running) { running = true; loop(); }
    },
  };
})();

/* ================= Hero clock ================= */
const heroTime = $("#hero-time");
const tickTime = () => { heroTime.textContent = new Date().toLocaleTimeString("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit" }); };
tickTime(); setInterval(tickTime, 20_000);

/* ================= Header: hide on scroll down, menu, active link ================= */
const header = $("#header"), menu = $("#menu"), nav = $("#nav");
let lastY = scrollY;
const setMenu = (open) => {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.style.overflow = open ? "hidden" : "";
};
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
const navLinks = $$("#nav a");
const sectionObs = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle("active", a.hash === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach((s) => sectionObs.observe(s));

/* ================= Horizontal work section ================= */
const work = $("#work"), track = $("#work-track"), workBar = $("#work-bar"), workCount = $("#work-count");
const panels = $$(".panel", track);
function sizeWork() {
  if (isDesktop()) work.style.height = track.scrollWidth - innerWidth + innerHeight + "px";
  else work.style.height = "";
}

/* ================= Stats, statement, stacked cards ================= */
const statement = $("#statement");
if (statement) {
  const words = statement.innerHTML.split(/(\s+)/).map((w) => (/^\s+$/.test(w) ? w : `<span class="sw">${w}</span>`)).join("");
  statement.innerHTML = words;
}
const sw = $$(".sw");
const stackCards = $$(".stack-card");

for (const el of $$("[data-count]")) {
  el.addEventListener("reveal", () => {
    const to = +el.dataset.count, t0 = performance.now();
    const step = (t) => { const k = clamp((t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(step); };
    reduceMotion ? (el.textContent = to) : requestAnimationFrame(step);
  });
}

const GLYPHS = "!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ";
for (const el of $$("[data-scramble]")) {
  const final = el.textContent;
  el.addEventListener("reveal", () => {
    if (reduceMotion) return;
    let frame = 0;
    const total = 28;
    const step = () => {
      frame++;
      el.textContent = [...final].map((c, i) => (c === " " ? " " : i / final.length < frame / total ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
      if (frame < total) requestAnimationFrame(step); else el.textContent = final;
    };
    step();
  });
}

/* ================= Marquee with scroll velocity ================= */
const marquee = $("#marquee");
let mx = 0, vel = 0;

/* ================= Main scroll/RAF loop ================= */
function frame() {
  const y = scrollY;
  const dy = y - lastY;
  vel = lerp(vel, dy, 0.15);

  // header
  if (Math.abs(dy) > 2 && !nav.classList.contains("open")) header.classList.toggle("hide", dy > 0 && y > 200);
  lastY = y;

  // marquee
  if (marquee && !reduceMotion) {
    mx -= 1.1 + Math.abs(vel) * 0.35;
    const half = marquee.scrollWidth / 2;
    if (-mx > half) mx += half;
    marquee.style.transform = `translateX(${mx}px) skewX(${clamp(-vel * 0.25, -12, 12)}deg)`;
  }

  // horizontal work
  if (isDesktop()) {
    const r = work.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight));
    const dist = track.scrollWidth - innerWidth;
    track.style.transform = `translate3d(${-p * dist}px,0,0)`;
    workBar.style.transform = `scaleX(${p})`;
    workCount.textContent = String(Math.min(panels.length, Math.round(p * (panels.length - 1)) + 1)).padStart(2, "0") + " / " + String(panels.length).padStart(2, "0");
  }

  // statement words light up
  if (statement && !reduceMotion) {
    const r = statement.getBoundingClientRect();
    const p = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35));
    const n = Math.round(p * sw.length);
    sw.forEach((w, i) => w.classList.toggle("on", i < n));
  }

  // stacked cards: shrink cards that are covered
  if (!reduceMotion) stackCards.forEach((c, i) => {
    const next = stackCards[i + 1];
    if (!next) return;
    const r = c.getBoundingClientRect(), nr = next.getBoundingClientRect();
    const k = clamp((r.bottom - nr.top) / r.height);
    c.style.transform = `scale(${1 - k * 0.06})`;
    c.style.filter = `brightness(${1 - k * 0.45})`;
  });

  requestAnimationFrame(frame);
}
sizeWork();
addEventListener("resize", sizeWork);
addEventListener("load", sizeWork);
requestAnimationFrame(frame);

/* ================= Videos ================= */
const posterObs = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.poster = e.target.dataset.poster;
  posterObs.unobserve(e.target);
}), { rootMargin: "800px 800px" });
const play = (v) => { if (!v.src) v.src = v.dataset.src; const p = v.play(); if (p) p.catch(() => {}); };
const videoObs = new IntersectionObserver((entries) => entries.forEach((e) => {
  e.isIntersecting ? play(e.target) : e.target.pause();
}), { threshold: 0.35 });
for (const v of $$("video[data-src]")) {
  posterObs.observe(v);
  if (reduceMotion) continue;
  if ("hover" in v.dataset && finePointer) {
    const card = v.closest(".lab-card");
    card.addEventListener("pointerenter", () => play(v));
    card.addEventListener("pointerleave", () => v.pause());
  } else videoObs.observe(v);
}

/* ================= Copy email ================= */
const copyBtn = $("#copy-email");
copyBtn?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(copyBtn.dataset.email);
    copyBtn.classList.add("copied");
    $("#copy-tag").textContent = "Copied ✓";
    setTimeout(() => { copyBtn.classList.remove("copied"); $("#copy-tag").textContent = "Copy"; }, 2200);
  } catch {
    location.href = `mailto:${copyBtn.dataset.email}`;
  }
});
