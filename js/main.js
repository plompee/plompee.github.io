import { projects, demos, history, skills, questions, sampleAd, EMAIL } from "./content.js?v=23";
import { startParticles } from "./particles.js?v=23";
import { openWindow } from "./windows.js?v=23";
import { ask, highlight } from "./ask.js?v=23";
import { matchAdvert, summary } from "./match.js?v=23";
import { startPile } from "./pile.js?v=23";
import { setupJack } from "./jack.js?v=23";

const $ = (id) => document.getElementById(id);
const all = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;
const phone = () => innerWidth <= 760;
const outside = (href) => (href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {});

let toastTimer;
const toast = (text) => { $("toast").textContent = text; $("toast").classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").classList.remove("on"), 2600); };
const copy = async (text, done) => { try { await navigator.clipboard.writeText(text); toast(done); } catch { toast("Copying is blocked here. Please select the text instead."); } };
const goTo = (id) => $(id).scrollIntoView({ behavior: still ? "auto" : "smooth" });

/* ---------- Windows ---------- */
const picture = (m) => {
  const box = el("div", { className: "pic" }, el("img", { src: `assets/video/${m.media}.webp`, alt: m.caption ? `${m.name}: ${m.caption.toLowerCase()}` : "", loading: "lazy", draggable: false, width: 800, height: 500 }));
  if (!m.still && !still) { const v = el("video", { muted: true, loop: true, playsInline: true, preload: "none" }); v.dataset.src = `assets/video/${m.media}.mp4`; box.append(v); }
  return box;
};
const details = (p) => {
  const steps = p.how && el("ol", { className: "steps" }, ...p.how.map(([title, text, file], i) => {
    const li = el("li", {}, el("h4", { textContent: title }), el("p", { textContent: text }), ...(file ? [el("code", { textContent: file })] : []));
    li.style.setProperty("--i", i);
    return li;
  }));
  const links = p.links.filter((l) => !l.href.startsWith("#"));
  openWindow({ id: "about-" + p.id, title: p.name, width: 600, height: 740, content: el("div", { className: "help" },
    el("h3", { textContent: p.name }), el("p", { textContent: p.summary }), el("p", { className: "note", textContent: "Built with " + p.tech.join(", ") }),
    el("ul", { className: "pts" }, ...p.points.map((t) => el("li", { textContent: t }))),
    ...(steps ? [el("h3", { textContent: "How it works" }), steps] : []),
    ...(links.length ? [el("p", { className: "links" }, ...links.map((l) => el("a", { href: l.href, textContent: l.label, ...outside(l.href) })))] : [])) });
};
const install = () => {
  const c = el("div", { className: "help" });
  c.innerHTML = `<h3>Keep this site as an app</h3>
    <div><h4>Mac, Safari</h4><p>In the menu bar choose File, then Add to Dock.</p></div>
    <div><h4>Mac or Windows, Chrome or Edge</h4><p>Press the install icon at the right of the address bar.</p></div>
    <div><h4>iPhone</h4><p>Tap Share, then Add to Home Screen.</p></div>
    <p class="note">It still opens when you are offline. Live calls and videos need a connection.</p>`;
  openWindow({ id: "install", title: "Install", content: c, width: 480, height: 480 });
};
const match = () => {
  if ($("match-form")) return openWindow({ id: "match", title: "Job advert" });
  openWindow({ id: "match", title: "Job advert", content: $("match-app").content.firstElementChild.cloneNode(true), width: 940, height: 680 });
  const run = () => {
    const text = $("match-in").value, out = $("match-out"), r = matchAdvert(text), n = r.got.length + r.miss.length;
    out.replaceChildren();
    if (!n) return out.append(el("p", { className: "score", textContent: text.trim() ? "No skills recognised in this text" : "Paste an advert to start" }), el("p", { className: "note", textContent: "It looks for named skills and tools such as Python, SQL, React or Docker." }));
    const cells = el("div", { className: "cells" });
    for (let i = 0; i < n; i++) { const c = el("i", { className: i < r.got.length ? "y" : "" }); c.style.setProperty("--i", i); cells.append(c); }
    out.append(el("p", { className: "score", textContent: `${r.got.length} of ${n} named skills are on my CV` }), cells);
    if (r.got.length) out.append(el("h3", { textContent: "Where I used them" }), el("ul", { className: "got" }, ...r.got.map((s) => el("li", {}, el("b", { textContent: s.name }), el("span", { textContent: s.proof })))));
    if (r.miss.length) out.append(el("h3", { textContent: "Not on my CV yet" }), el("ul", { className: "miss" }, ...r.miss.map((m) => el("li", { textContent: m }))));
    out.append(el("div", { className: "acts" }, el("a", { className: "btn main", href: `mailto:${EMAIL}?subject=${encodeURIComponent("A role for you")}`, textContent: "Email me about it" }), el("button", { type: "button", className: "btn", textContent: "Copy result", onclick: () => copy(summary(r), "Result copied") })));
  };
  $("match-in").value = "Example, paste your own over it:\n\n" + sampleAd;
  $("match-form").onsubmit = (e) => { e.preventDefault(); run(); if (phone()) $("match-out").scrollIntoView({ behavior: "smooth" }); };
  $("match-clear").onclick = () => { $("match-in").value = ""; run(); $("match-in").focus(); };
  run();
};
const apps = {
  match, install,
  jack: () => openWindow({ id: "jack", title: "Jack", src: "jack/", width: 520, height: 720 }),
  cv: () => (phone() ? window.open("Dima_Livak_CV.pdf", "_blank", "noopener") : openWindow({ id: "cv", title: "My CV", src: "Dima_Livak_CV.pdf", width: 860, height: 900 })),
};
for (const d of demos) apps[d.id] = () => openWindow({ id: d.id, title: d.name, src: d.href, width: 1060, height: 720 });
for (const p of projects) if (p.demo) apps[p.id] = () => openWindow({ id: p.id, title: p.name, src: p.demo, width: 1100, height: 760 });
document.addEventListener("click", (e) => { const o = e.target.closest("[data-open]"); if (o) apps[o.dataset.open]?.(); });

/* ---------- Content ---------- */
const isLight = (hex) => { const [r, g, b] = [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16)); return r * .3 + g * .59 + b * .11 > 150; };
projects.forEach((p, i) => {
  const pic = picture(p);
  pic.append(el("span", { textContent: p.caption }));
  const acts = el("div", { className: "acts" });
  if (p.call) acts.append(el("button", { type: "button", className: "btn main", textContent: "Call him", onclick: apps.jack }));
  if (p.demo) acts.append(el("button", { type: "button", className: "btn main", textContent: p.demoLabel || "Try it", onclick: apps[p.id] }));
  acts.append(el("button", { type: "button", className: acts.children.length ? "btn" : "btn main", textContent: "Look inside", onclick: () => details(p) }));
  const code = p.links.find((l) => l.label === "Source code");
  if (code && !p.call) acts.append(el("a", { className: "btn", href: code.href, textContent: "Code", ...outside(code.href) }));
  const card = el("article", { className: "proj" + (isLight(p.color) ? " light" : ""), id: p.id },
    el("div", { className: "txt" }, el("p", { className: "kind", textContent: p.kind }), el("h3", { textContent: p.name }), el("p", { className: "sum", textContent: p.summary }), el("p", { className: "tech", textContent: p.tech.join(", ") }), acts), pic);
  card.style.setProperty("--c", p.color); card.style.setProperty("--i", i);
  $("project-list").append(card);
});
for (const d of demos) {
  const b = el("button", { type: "button", className: "demo" + (isLight(d.color) ? " light" : "") }, picture(d), el("b", { textContent: d.name }), el("small", { textContent: d.text }));
  b.dataset.open = d.id; b.style.setProperty("--c", d.color);
  $("demo-list").append(b);
}
const shades = ["#0f4a3f", "#a3192f", "#1f4fe0", "#ffca33", "#24308f", "#b4481a", "#e9edf5"];
// Oldest first: the path moves towards today.
[...history].reverse().forEach((h, i) => {
  const li = el("li", { className: isLight(shades[i]) ? "light" : "" }, el("div", {}, el("time", { textContent: h.when }), el("h3", { textContent: h.what }), el("p", { textContent: h.where }), el("p", { textContent: h.text })));
  li.style.setProperty("--c", shades[i]); li.dataset.year = h.when.slice(3, 7); $("history-list").append(li);
});
const next = el("li", { className: "light next" }, el("div", {}, el("time", { textContent: "2027 to 2028" }), el("h3", { textContent: "Your team?" }), el("p", { textContent: "I'm looking for a 12-month placement in AI or software." }), el("a", { className: "btn main", href: "#contact", textContent: "Say hello" })));
next.style.setProperty("--c", "#dcff3c"); next.dataset.year = "2027"; $("history-list").append(next);
const showSkill = (s, b) => { all("button", $("skill-list")).forEach((x) => x.setAttribute("aria-pressed", x === b)); $("skill-proof").textContent = s.proof; };
for (const s of skills) { const b = el("button", { type: "button", textContent: s.name, onclick: () => showSkill(s, b) }); b.dataset.g = s.group; $("skill-list").append(b); }
showSkill(skills[0], $("skill-list").firstChild);
if (!still) document.fonts.ready.then(() => startPile($("skill-list"), all("button", $("skill-list"))));
setupJack($("talk-jack"), $("talk-jack-status"));

const watch = new IntersectionObserver((list) => { for (const { target: v, isIntersecting } of list) {
  if (isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
} }, { rootMargin: "80px" });
all("video[data-src]").forEach((v) => watch.observe(v));

/* ---------- About me ---------- */
const greetings = [["Привіт", "Ukrainian, native", "uk"], ["Hello", "English, fluent", "en"], ["Cześć", "Polish, conversational", "pl"], ["Привет", "Russian, fluent", "ru"]];
const greet = (i) => {
  const [word, , lang] = greetings[i], out = $("hello-word");
  out.lang = lang;
  out.replaceChildren(el("span", { className: "sr", textContent: word }), ...[...word].map((c, d) => { const n = el("i", { textContent: c, ariaHidden: "true" }); n.style.setProperty("--d", d); return n; }));
  all("button", $("hello-langs")).forEach((b, n) => b.setAttribute("aria-pressed", n === i));
};
let tour;
greetings.forEach(([, label], i) => $("hello-langs").append(el("button", { type: "button", textContent: label, onclick: () => { clearInterval(tour); greet(i); } })));
greet(0);
// Says hello once in every language when it scrolls into view, then rests.
if (!still) new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return;
  o.disconnect();
  let n = 0;
  tour = setInterval(() => { greet(++n % 4); if (n === 4) clearInterval(tour); }, 1700);
}, { threshold: .6 }).observe($("hello-word"));
const tick = () => { $("clock").textContent = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }); };
tick(); setInterval(tick, 5000);
$("lit").replaceChildren(...$("lit").textContent.split(" ").flatMap((w) => [el("span", { textContent: w }), " "]));
const litWords = all("span", $("lit"));

/* ---------- Scroll motion ---------- */
for (const h of all("[data-split]")) h.replaceChildren(...h.textContent.split(" ").flatMap((w, i) => { const inner = el("i", { textContent: w }); inner.style.setProperty("--d", i); return [el("span", { className: "w" }, inner), " "]; }));
const seen = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -12%" });
if (!still) { root.classList.add("anim"); all("[data-split]").forEach((h) => seen.observe(h)); }

const scenes = all(".scene"), cards = all(".proj"), hist = $("history-list"), items = all("li", hist), path = $("path"), bar = document.querySelector(".bar");
let lastY = scrollY, queued = false, travel = 0, lefts = [];
const layPath = () => {
  if (still) return;
  travel = Math.max(0, hist.scrollWidth - root.clientWidth); lefts = items.map((li) => li.offsetLeft);
  path.style.height = `calc(100svh + ${travel}px)`;
};
layPath();
const onScroll = () => {
  queued = false;
  const y = scrollY, vh = innerHeight;
  root.style.setProperty("--read", y / Math.max(1, root.scrollHeight - vh));
  if (Math.abs(y - lastY) > 6) { bar.classList.toggle("up", y > lastY && y > 200); lastY = y; }
  if (still) return;
  // Scrolling down carries the path sideways.
  const run = clamp(-path.getBoundingClientRect().top / Math.max(1, path.offsetHeight - vh)), wide = root.clientWidth;
  hist.style.transform = `translate3d(${(-run * travel).toFixed(1)}px,0,0)`;
  items.forEach((li, i) => li.style.setProperty("--p", clamp((lefts[i] - run * travel) / wide, -1, 1.2).toFixed(3)));
  const lit = $("lit").getBoundingClientRect(), glow = clamp((vh * .85 - lit.top) / (lit.height + vh * .3)) * litWords.length;
  litWords.forEach((w, i) => w.classList.toggle("on", i < glow));
  // Words fade in once the shape has formed, and leave before the next one starts.
  for (const s of scenes) {
    const r = s.getBoundingClientRect();
    if (r.bottom < -vh || r.top > vh * 1.5) continue;
    const enter = clamp((vh * .42 - r.top) / (vh * .3)), leave = clamp((r.bottom - vh * .80) / (vh * .24));
    s.firstElementChild.style.setProperty("--show", Math.min(enter, leave).toFixed(3));
    s.firstElementChild.style.setProperty("--shift", ((1 - enter) * 70 - (1 - leave) * 70).toFixed(1) + "px");
    s.firstElementChild.style.pointerEvents = Math.min(enter, leave) < .3 ? "none" : "";
  }
  // A covered card shrinks a little as the next one slides over it.
  const tops = cards.map((c) => c.getBoundingClientRect().top);
  cards.forEach((c, i) => {
    const next = tops[i + 1]; if (next === undefined) return;
    const k = clamp(1 - (next - tops[i]) / c.offsetHeight);
    c.style.setProperty("--s", (1 - k * .07).toFixed(4));
  });
};
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
addEventListener("scroll", queue, { passive: true }); addEventListener("resize", () => { layPath(); queue(); }); document.fonts.ready.then(() => { layPath(); queue(); }); onScroll();

if (matchMedia("(hover: hover) and (pointer: fine)").matches && !still) {
  for (const c of cards) {
    const pic = c.querySelector(".pic");
    c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); pic.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 12 + "deg"); pic.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 9 + "deg"); });
    c.addEventListener("pointerleave", () => { pic.style.setProperty("--rx", "0deg"); pic.style.setProperty("--ry", "0deg"); });
  }
  const reel = $("demo-list"); let from = null, moved = false;
  reel.addEventListener("pointerdown", (e) => { if (e.button === 0) { from = [e.clientX, reel.scrollLeft]; moved = false; } });
  addEventListener("pointermove", (e) => { if (!from) return; const d = e.clientX - from[0]; if (Math.abs(d) > 6) { moved = true; reel.classList.add("drag"); } if (moved) reel.scrollLeft = from[1] - d; });
  addEventListener("pointerup", () => { if (from) { from = null; setTimeout(() => reel.classList.remove("drag")); } });
  reel.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
}
startParticles($("scene"), all("[data-stage]")).then((s) => { if (!s) $("scene").remove(); root.classList.toggle("flat", !s); }).catch((e) => { console.warn("Particle scene is off:", e); $("scene").remove(); root.classList.add("flat"); });

const spy = new IntersectionObserver((list) => list.forEach((e) => document.querySelector(`.bar nav a[href="#${e.target.id}"]`)?.classList.toggle("on", e.isIntersecting)), { rootMargin: "-45% 0px -50%" });
["story", "about", "projects", "path", "contact"].forEach((id) => spy.observe($(id)));

/* ---------- Ask ---------- */
const doAsk = (q) => {
  q = q.trim(); if (!q) return;
  const { hits, query } = ask(q), out = $("ask-out"), mine = el("p", { className: "me", textContent: q });
  out.append(mine);
  if (!hits.length) out.append(el("div", { className: "hit" }, "That isn't on my CV or this page, so I won't guess. ", el("a", { href: `mailto:${EMAIL}?subject=${encodeURIComponent(q)}`, textContent: "Email me the question" }), "."));
  hits.forEach((h, i) => { const d = el("div", { className: "hit" }, highlight(h.text, query), el("footer", { textContent: "From: " + h.src })); d.style.animationDelay = i * .12 + .15 + "s"; out.append(d); });
  out.scrollTop = mine.offsetTop - out.offsetTop;
};
$("ask-form").onsubmit = (e) => { e.preventDefault(); doAsk($("ask-in").value); $("ask-in").value = ""; };
questions.slice(1).forEach((q) => $("ask-q").append(el("button", { type: "button", textContent: q, onclick: () => doAsk(q) })));
doAsk(questions[0]);

/* ---------- Search, ⌘K ---------- */
const commands = [
  ...projects.map((p) => [p.name, "Project", () => details(p), p.tech.join(" ") + " " + p.kind]),
  ...projects.filter((p) => p.demo).map((p) => [`${p.name} demo`, "Opens a window", apps[p.id], "try play " + p.kind]),
  ...demos.map((d) => [d.name, "Opens a window", apps[d.id], "demo play " + d.text]),
  ["Call Jack", "Live voice demo", apps.jack, "phone voice receptionist"],
  ["Open my CV", "PDF", apps.cv, "resume curriculum"],
  ["My story", "Section", () => goTo("story"), "about ukraine"],
  ["About me", "Section", () => goTo("about"), "languages five guys who"],
  ["My path", "Section", () => goTo("path"), "work history university experience education"],
  ["Skills", "Section", () => goTo("skills"), "tools"],
  ["Copy email address", "Contact", () => copy(EMAIL, "Email copied"), "mail hire"],
  ["Check a job advert", "Opens a window", match, "match role fit"],
  ["GitHub", "New tab", () => window.open("https://github.com/plompee", "_blank", "noopener"), "code source"],
  ["LinkedIn", "New tab", () => window.open("https://www.linkedin.com/in/dmytro-livak-307b40287", "_blank", "noopener"), "profile"],
  ["Install as an app", "Mac, Windows, iPhone", install, "pwa dock"],
];
const dlg = $("search"), input = $("search-in"), list = $("search-list");
let shown = [], pick = 0;
const paint = () => [...list.children].forEach((li, i) => { li.setAttribute("aria-selected", i === pick); if (i === pick) { li.scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", li.id); } });
const choose = (i) => { const c = shown[i]; if (!c) return; dlg.close(); c[2](); };
const filter = () => {
  const q = input.value.trim().toLowerCase(), parts = q.split(/\s+/);
  shown = commands.filter((c) => parts.every((w) => (c[0] + " " + c[1] + " " + c[3]).toLowerCase().includes(w)));
  shown.sort((a, b) => b[0].toLowerCase().includes(q) - a[0].toLowerCase().includes(q));
  if (q) shown.push([`Ask: ${input.value.trim()}`, "Search my CV", () => { goTo("ask"); doAsk(input.value); }, ""]);
  pick = 0;
  list.replaceChildren(...shown.map((c, i) => { const li = el("li", { id: "opt" + i, onclick: () => choose(i), onpointermove: () => { if (pick !== i) { pick = i; paint(); } } }, c[0], el("span", { textContent: c[1] })); li.setAttribute("role", "option"); return li; }));
  paint();
};
const openSearch = () => { if (dlg.open) return dlg.close(); input.value = ""; dlg.showModal(); filter(); input.focus(); };
input.oninput = filter;
input.onkeydown = (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); pick = (pick + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length; paint(); }
  if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); choose(pick); }
};
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
$("open-search").onclick = openSearch;
$("search-key").textContent = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? "⌘K" : "Ctrl K";
addEventListener("keydown", (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); } });

/* ---------- Contact, install ---------- */
$("copy-email").onclick = () => copy(EMAIL, "Email copied");
let prompt = null;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); prompt = e; });
$("install").onclick = () => { if (prompt) { prompt.prompt(); prompt = null; } else install(); };
if (matchMedia("(display-mode: standalone)").matches || navigator.standalone) $("install").hidden = true;

// Sections are filled in by script, so jump to the address's #section once they exist.
if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: "instant" });
if ("serviceWorker" in navigator && window.isSecureContext) navigator.serviceWorker.register("sw.js").catch(() => {});
