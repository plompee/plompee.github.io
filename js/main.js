import { projects, demos, history, skills, questions, sampleAd, EMAIL } from "./content.js?v=26";
import { call, agents, arcs, graph, maze, learner, run as runScenes } from "./scenes.js?v=26";
import { still, el, clamp } from "./common.js?v=26";
import { openWindow } from "./windows.js?v=26";
import { ask, highlight } from "./ask.js?v=26";
import { matchAdvert, summary } from "./match.js?v=26";
import { setupJack } from "./jack.js?v=26";

const $ = (id) => document.getElementById(id);
const all = (s, r = document) => [...r.querySelectorAll(s)];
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
  const steps = p.how && el("ol", { className: "how" }, ...p.how.map(([title, text, file], i) => {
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

/* ---------- The living wall ---------- */
call();
const learning = el("small", { textContent: "Learning" }), web = graph(), view = web.firstChild;
view.setAttribute("viewBox", "0 48 560 282"); view.setAttribute("preserveAspectRatio", "xMidYMid slice");
const tile = (scene, title, note, open) => { const b = el("button", { type: "button" }, el("b", { textContent: title })); b.dataset.open = open; return el("div", { className: "tile live" }, scene, el("div", { className: "cap-in" }, b, note)); };
const jack = el("button", { type: "button", className: "tile jack" }, el("span", { className: "eq", ariaHidden: "true" }, ...[...Array(9)].map((_, i) => el("i", { style: `animation-delay:${-(i * 37 % 11) / 10}s;animation-duration:${.7 + (i * 5 % 7) / 10}s` }))), "Talk to Jack, my AI receptionist");
jack.dataset.open = "jack";
$("top").append(tile(maze(), "Pathfinding", el("small", { textContent: "Draw walls on it" }), "paths"), tile(learner(learning), "Neural network", learning, "neural"), tile(web, "Vector search", el("small", { textContent: "Written from scratch" }), "smallworld"), jack);
const names = skills.map((s) => s.name), half = Math.ceil(names.length / 2);
const rows = [names.slice(0, half), names.slice(half)].map((l) => { const u = el("ul", {}, ...[...l, ...l].map((t) => el("li", { textContent: t }))); $("band").append(u); return u; });

/* ---------- Content ---------- */
const art = { "london-ops": agents, glassbox: arcs, smallworld: graph };
const tone = [["#1c1a26", "#fff"], ["#9d7bff", "#0a0a0c"], ["#f1eeff", "#0a0a0c"], ["#2f1f6b", "#fff"]];
const cards = projects.map((p, i) => {
  const acts = el("div", { className: "acts" });
  if (p.call) acts.append(el("button", { type: "button", className: "btn main", textContent: "Call him", onclick: apps.jack }));
  if (p.demo) acts.append(el("button", { type: "button", className: "btn main", textContent: p.demoLabel || "Try it", onclick: apps[p.id] }));
  acts.append(el("button", { type: "button", className: acts.children.length ? "btn" : "btn main", textContent: "Look inside", onclick: () => details(p) }));
  const code = p.links.find((l) => l.label === "Source code");
  if (code && !p.call) acts.append(el("a", { className: "btn", href: code.href, textContent: "Code", ...outside(code.href) }));
  const card = el("article", { className: "card" + (i % 4 === 1 || i % 4 === 2 ? " dark" : ""), id: p.id },
    el("div", { className: "txt" }, el("p", { className: "kind", textContent: p.kind }), el("h3", { textContent: p.name }), el("p", { className: "sum", textContent: p.summary }), el("p", { className: "point", textContent: p.points[0] }), el("p", { className: "tech", textContent: p.tech.join(", ") }), acts), (art[p.id] || picture)(p));
  card.style.setProperty("--b", tone[i % 4][0]); card.style.setProperty("--c", tone[i % 4][1]);
  $("project-list").append(card);
  return card;
});
for (const d of demos) {
  const b = el("button", { type: "button", className: "demo rise" }, picture(d), el("b", { textContent: d.name }), el("small", { textContent: d.text }));
  b.dataset.open = d.id;
  $("demo-list").append(b);
}
/* Every job and course sits on one time axis, so overlaps are visible. */
const year = (s) => { const [mm, yy] = s.split("/").map(Number); return yy + (mm - 1) / 12; }, first = 2016, last = 2027;
const bars = history.map((h) => {
  const [from, to] = h.when.split(" to "), at = (v) => (v - first) / (last - first) * 100, l = at(year(from)), e = at(to === "now" ? last : year(to) + 1 / 12);
  const li = el("li", { className: "step" + (/Computer|AI|Digital/.test(h.what) ? " ai" : "") }, el("div", {}, el("time", { textContent: h.when }), el("h3", { textContent: h.what })), el("div", {}, el("p", { className: "where", textContent: h.where }), el("p", { textContent: h.text })), el("em", { ariaHidden: "true" }));
  li.style.setProperty("--l", l + "%"); li.style.setProperty("--w", e - l + "%");
  $("history-list").append(li); return li;
});
const showSkill = (s, b) => { all("button", $("skill-list")).forEach((x) => x.setAttribute("aria-pressed", x === b)); $("skill-proof").textContent = s.proof; };
for (const s of skills) { const b = el("button", { type: "button", textContent: s.name, onclick: () => showSkill(s, b) }); $("skill-list").append(b); }
showSkill(skills[0], $("skill-list").firstChild);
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

/* ---------- Motion ---------- */
const seen = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -8%" });
const steps = all(".scene-step"), story = $("story-line"), pinned = matchMedia("(min-height: 620px)");
if (!still) {
  root.classList.add("anim"); all(".rise").forEach((h) => seen.observe(h)); runScenes();
  requestAnimationFrame(function frame(t) {
    requestAnimationFrame(frame);
    const vh = innerHeight, box = (n) => n.getBoundingClientRect(), near = (r) => r.bottom > 0 && r.top < vh;
    // Read every position first, then write, so the browser lays the page out once.
    const band = box($("band")), line = box(story), lit = box($("lit")), work = box($("project-list")), path = box($("history-list"));
    const tops = near(work) && pinned.matches ? cards.map((c) => box(c).top) : null, marks = near(line) ? steps.map((s) => box(s).top) : null, lines = near(path) ? bars.map((b) => box(b).top) : null, wide = near(band) ? rows.map((u) => u.scrollWidth / 2) : null;
    wide?.forEach((w, i) => { const x = ((t * .035 + scrollY * .5) % w + w) % w; rows[i].style.transform = `translateX(${i ? x - w : -x}px)`; });
    tops?.forEach((_, i) => { if (i === cards.length - 1) return; const k = clamp(1 - (tops[i + 1] - 66) / (vh - 90)); cards[i].style.transform = k ? `scale(${1 - k * .07})` : ""; cards[i].style.filter = k > .01 ? `brightness(${1 - k * .55})` : ""; });
    if (marks) { story.style.setProperty("--p", clamp((vh * .62 - line.top) / line.height)); steps.forEach((s, i) => s.classList.toggle("on", marks[i] < vh * .62)); }
    lines?.forEach((y, i) => bars[i].style.setProperty("--k", clamp((vh * .98 - y) / (vh * .4))));
    if (near(lit)) { const glow = clamp((vh * .92 - lit.top) / (lit.height + vh * .25)) * litWords.length; litWords.forEach((w, i) => w.classList.toggle("on", i < glow)); }
  });
} else { steps.forEach((s) => s.classList.add("on")); }

const spy = new IntersectionObserver((list) => list.forEach((e) => document.querySelector(`.bar nav a[href="#${e.target.id}"]`)?.classList.toggle("on", e.isIntersecting)), { rootMargin: "-45% 0px -50%" });
["projects", "about", "path", "contact"].forEach((id) => spy.observe($(id)));

/* ---------- Ask ---------- */
const doAsk = (q) => {
  q = q.trim(); if (!q) return;
  const { hits, query } = ask(q), out = $("ask-out"), mine = el("p", { className: "me-q", textContent: q });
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
  ["My story", "Section", () => goTo("about"), "about ukraine"],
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
