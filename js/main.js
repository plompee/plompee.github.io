import { projects, demos, history, skills, questions, sampleAd, EMAIL } from "./content.js?v=39";
import { maze, learner, sorter, source, run as runLive } from "./live.js?v=39";
import { startBoard } from "./board.js?v=39";
import { still, el, clamp } from "./common.js?v=39";
import { openWindow } from "./windows.js?v=39";
import { ask, highlight } from "./ask.js?v=39";
import { matchAdvert, summary } from "./match.js?v=39";
import { setupJack } from "./jack.js?v=39";

const $ = (id) => document.getElementById(id);
const all = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const phone = () => innerWidth <= 760;
const outside = (href) => (href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {});

let toastTimer;
const toast = (text) => { $("toast").textContent = text; $("toast").classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").classList.remove("on"), 2600); };
const copy = async (text, done) => { try { await navigator.clipboard.writeText(text); toast(done); } catch { toast("Copying is blocked here. Please select the text instead."); } };
const installer = (p) => (p.install ? [el("button", { type: "button", className: "btn cmd", title: "Copy this command", textContent: p.install, onclick: () => copy(p.install, "Command copied") })] : []);
const goTo = (id) => $(id).scrollIntoView({ behavior: still ? "auto" : "smooth" });

/* ---------- Windows ---------- */
const picture = (m) => {
  const box = el("div", { className: "pic" }, el("img", { src: `assets/video/${m.media}.webp`, alt: m.caption ? `${m.name}: ${m.caption.toLowerCase()}` : "", loading: "lazy", draggable: false, width: 800, height: 500 }));
  if (!m.still && !still) { const v = el("video", { muted: true, loop: true, playsInline: true, preload: "none" }); v.dataset.src = `assets/video/${m.media}.mp4`; box.append(v); }
  return box;
};
const film = (p) => { const box = picture(p), v = box.querySelector("video"); if (v) { v.src = v.dataset.src; delete v.dataset.src; v.autoplay = true; } return box; };
const details = (p) => {
  const steps = p.how && el("ol", { className: "how" }, ...p.how.map(([title, text, file], i) => {
    const li = el("li", {}, el("h4", { textContent: title }), el("p", { textContent: text }), ...(file ? [el("code", { textContent: file })] : []));
    li.style.setProperty("--i", i);
    return li;
  }));
  const links = p.links.filter((l) => !l.href.startsWith("#"));
  openWindow({ id: "about-" + p.id, title: p.name, width: 600, height: 740, content: el("div", { className: "help" },
    ...(p.site ? [film(p)] : []),
    el("h3", { textContent: p.name }), el("p", { textContent: p.summary }), el("p", { className: "note", textContent: "Built with " + p.tech.join(", ") }),
    el("ul", { className: "pts" }, ...p.points.map((t) => el("li", { textContent: t }))),
    ...(steps ? [el("h3", { textContent: "How it works" }), steps] : []),
    ...installer(p),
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

/* ---------- Projects: one stop on the board each ---------- */
projects.forEach((p, i) => {
  const acts = el("div", { className: "acts" });
  if (p.call) acts.append(el("button", { type: "button", className: "btn main", textContent: "Call him", onclick: apps.jack }));
  if (p.site) acts.append(el("a", { className: "btn main", href: p.site, textContent: "Visit its site" }));
  else if (p.demo) acts.append(el("button", { type: "button", className: "btn main", textContent: p.demoLabel || "Try it", onclick: apps[p.id] }));
  acts.append(el("button", { type: "button", className: acts.children.length ? "btn" : "btn main", textContent: "Look inside", onclick: () => details(p) }));
  const code = p.links.find((l) => l.label === "Source code");
  if (code && !p.call) acts.append(el("a", { className: "btn", href: code.href, textContent: "Code", ...outside(code.href) }));
  acts.append(...installer(p));
  const card = el("article", { className: "stop", id: p.id }, el("div", { className: "panel" }, el("p", { className: "kind", textContent: p.kind }), el("h3", { textContent: p.name }), el("p", { textContent: p.summary }), el("p", { className: "tech", textContent: p.tech.join(", ") }), el("p", { className: "step" }, el("i", { textContent: "1" }), el("span", { textContent: p.run[0][1] })), acts));
  card.dataset.stop = "p" + i; $("project-list").append(card);
});
for (const d of demos) {
  const b = el("button", { type: "button", className: "demo rise" }, picture(d), el("b", { textContent: d.name }), el("small", { textContent: d.text }));
  b.dataset.open = d.id; $("demo-list").append(b);
}

$("newest-film").append(picture(projects[0]));
$("newest-acts").append(...installer(projects[0]));

/* ---------- Path: every entry is a part on the second board ---------- */
[...history].reverse().forEach((h, i) => {
  const s = el("article", { className: "stop" }, el("div", { className: "panel" }, el("p", { className: "kind", textContent: h.when }), el("h3", { textContent: h.head }), el("p", { className: "where", textContent: `${h.what}, ${h.where}` }), el("p", { textContent: h.text })));
  s.dataset.stop = "s" + i; $("history-list").append(s);
});
const showSkill = (s, b) => { all("button", $("skill-list")).forEach((x) => x.setAttribute("aria-pressed", x === b)); $("skill-proof").textContent = s.proof; };
for (const s of skills) $("skill-list").append(el("button", { type: "button", textContent: s.name, onclick: (e) => showSkill(s, e.currentTarget) }));
showSkill(skills[0], $("skill-list").firstChild);
setupJack($("talk-jack"), $("talk-jack-status"));

/* ---------- Code running live ---------- */
const lines = source.map((t) => el("span", { textContent: t + "\n" })); $("sort-code").append(...lines);
const note = (id) => $(id);
$("sort-view").append(sorter(lines, note("sort-note"))); $("maze-view").append(maze()); $("net-view").append(learner(note("net-note"))); runLive();
const tick = () => { $("clock").textContent = new Date().toLocaleTimeString("en-GB", { timeZone: "Europe/London" }); }; tick(); setInterval(tick, 1000);

const watch = new IntersectionObserver((list) => { for (const { target: v, isIntersecting } of list) {
  if (isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
} }, { rootMargin: "80px" });
all("video[data-src]").forEach((v) => watch.observe(v));
const seen = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -6%" });
if (!still) { root.classList.add("anim"); all(".rise").forEach((h) => seen.observe(h)); }

/* ---------- The current between the boards ---------- */
const solid = document.querySelector(".solid"), secs = all(".sec", solid), wire = solid.querySelector(".wire i");
let queued = false; const run = () => { queued = false; const top = solid.getBoundingClientRect().top, head = innerHeight * .62; if (top > innerHeight) return; wire.style.setProperty("--run", clamp((head - top) / solid.offsetHeight)); secs.forEach((s) => s.classList.toggle("powered", s.getBoundingClientRect().top + 90 < head)); };
addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(run); } }, { passive: true }); run();

/* ---------- The board ---------- */
let board = null;
const onStep = (i, k) => { const s = $(projects[i].id).querySelector(".step"), n = el("span", { textContent: projects[i].run[k][1] }); s.firstChild.textContent = k + 1; s.lastChild.replaceWith(n); };
startBoard($("board"), { projects, onStep, say: toast, stops: all("[data-stop]"), open: (id) => (apps[id] ? apps[id]() : details(projects.find((p) => p.id === id))) })
  .then((b) => { board = b; if (!b) root.classList.add("flat"); }).catch((e) => { console.error(e); root.classList.add("flat"); });

const spy = new IntersectionObserver((list) => list.forEach((e) => document.querySelector(`.bar nav a[href="#${e.target.id}"]`)?.classList.toggle("on", e.isIntersecting)), { rootMargin: "-45% 0px -50%" });
["projects", "ask", "about", "path", "contact"].forEach((id) => spy.observe($(id)));

/* ---------- Terminal ---------- */
const term = $("ask-out"), put = (...kids) => { const n = el("div", { className: "line" }, ...kids); term.append(n); return n; };
const openable = [...projects, ...demos], find = (q) => openable.find((p) => p.id === q || p.name.toLowerCase() === q) || openable.find((p) => (p.id + " " + p.name).toLowerCase().includes(q));
const link = (text, run) => el("button", { type: "button", className: "run", textContent: text, onclick: run });
const answer = (q) => {
  const { hits, query } = ask(q);
  if (!hits.length) return put("That isn't on my CV or this page, so I won't guess. ", el("a", { href: `mailto:${EMAIL}?subject=${encodeURIComponent(q)}`, textContent: "Email me the question" }), ".");
  hits.forEach((h) => put(highlight(h.text, query), el("small", { textContent: "From: " + h.src })));
};
const tools = {
  help: ["what you can type", () => Object.entries(tools).forEach(([k, [t]]) => t && put(el("b", { textContent: k.padEnd(9) }), t))],
  whoami: ["who I am", () => { put("Dima Livak. Second-year Computer Science and AI student at the University of Kent."); put("From Ukraine, living in Canterbury. Looking for a 12-month placement in 2027/28."); }],
  ls: ["my projects and demos", () => { const n = put(); n.classList.add("list"); n.append(...openable.map((p) => link(p.id, () => type("open " + p.id)))); }],
  open: ["open one, like: open glassbox", (q) => { const p = q && find(q); if (!p) return put(q ? `There is no project called ${q}. Try ls.` : "Open what? Try ls to see the names."); put(`Opening ${p.name}`); (apps[p.id] || (() => details(p)))(); }],
  skills: ["what I work with", () => put(skills.map((s) => s.name).join(", "))],
  hello: ["in the languages I speak", () => [["Привіт", "Ukrainian, native", "uk"], ["Hello", "English, fluent", "en"], ["Cześć", "Polish, conversational", "pl"], ["Привет", "Russian, fluent", "ru"]].forEach(([w, t, lang]) => put(el("b", { textContent: w.padEnd(9), lang }), t))],
  cv: ["open my CV", () => { put("Opening my CV"); apps.cv(); }],
  match: ["check a job advert against my CV", () => { put("Opening the advert check"); match(); }],
  email: ["copy my address", () => { put(EMAIL); copy(EMAIL, "Email copied"); }],
  signal: ["light up the board", () => { put("Sent. Look at the top of the page."); goTo("top"); setTimeout(() => board?.signal(), 900); }],
  clear: ["empty the screen", () => term.replaceChildren()],
  sudo: ["", (q) => (/hire/.test(q) ? put("Permission granted. ", el("a", { href: `mailto:${EMAIL}?subject=${encodeURIComponent("A role for you")}`, textContent: "Write to me" }), ".") : put("Nice try."))],
};
const doAsk = (q) => {
  q = q.trim(); if (!q) return;
  const mine = put(q); mine.classList.add("mine");
  const [, word, rest] = q.match(/^(\S+)\s*(.*)$/), t = Object.hasOwn(tools, word.toLowerCase()) && (word === "open" || word === "sudo" || !rest) ? tools[word.toLowerCase()] : null;
  if (t) t[1](rest.toLowerCase()); else answer(q);
  if (mine.isConnected) term.scrollTop = mine.offsetTop - term.offsetTop - 14;
};
// Types a command by itself, the way a person would, then runs it.
let typing; const type = (q) => { clearInterval(typing); const f = $("ask-in"); if (still) return doAsk(q); let i = 0; typing = setInterval(() => { f.value = q.slice(0, ++i); if (i >= q.length) { clearInterval(typing); setTimeout(() => { f.value = ""; doAsk(q); }, 160); } }, 38); };
$("ask-form").onsubmit = (e) => { e.preventDefault(); clearInterval(typing); doAsk($("ask-in").value); $("ask-in").value = ""; };
["help", "ls", "hello", "open neural", questions[2], questions[3]].forEach((q) => $("ask-q").append(el("button", { type: "button", textContent: q, onclick: () => type(q) })));
if (still) doAsk("whoami"); else new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); type("whoami"); } }, { threshold: .4 }).observe(term);

/* ---------- Search, ⌘K ---------- */
const commands = [
  ...projects.map((p) => [p.name, "Project", () => details(p), p.tech.join(" ") + " " + p.kind]),
  ...projects.filter((p) => p.demo).map((p) => [`${p.name} demo`, "Opens a window", apps[p.id], "try play " + p.kind]),
  ...demos.map((d) => [d.name, "Opens a window", apps[d.id], "demo play " + d.text]),
  ["Call Jack", "Live voice demo", apps.jack, "phone voice receptionist"],
  ["Open my CV", "PDF", apps.cv, "resume curriculum"],
  ["My story", "Section", () => goTo("about"), "about ukraine"],
  ["About me", "Section", () => goTo("about"), "five guys who"],
  ["My path", "Section", () => goTo("path"), "work history university experience education"],
  ["Terminal", "Section", () => goTo("ask"), "command line shell ask"],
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
