import { projects, demos, history, skills, questions, sampleAd, EMAIL } from "./content.js?v=14";
import { startField } from "./field.js?v=14";
import { openWindow } from "./windows.js?v=14";
import { ask, highlight } from "./ask.js?v=14";
import { matchAdvert, summary } from "./match.js?v=14";
import { setupJack } from "./jack.js?v=14";

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;
const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;

let toastTimer;
const toast = (text) => { $("toast").textContent = text; $("toast").classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").classList.remove("on"), 2600); };
const copy = async (text, done) => { try { await navigator.clipboard.writeText(text); toast(done); } catch { toast("Copying is blocked here. Please select the text instead."); } };

/* ---------- Page content ---------- */
const shot = (m) => {
  const box = el("div", { className: "shot" }, el("img", { src: `assets/video/${m.media}.webp`, alt: "", loading: "lazy", width: 800, height: 500 }));
  if (!m.still && !still) box.append(el("video", { muted: true, loop: true, playsInline: true, preload: "none" }));
  box.querySelector("video")?.setAttribute("data-src", `assets/video/${m.media}.mp4`);
  return box;
};
const howItWorks = (p) => {
  const steps = el("ol", { className: "steps" }, ...p.how.map(([title, text, file], i) => {
    const li = el("li", {}, el("h4", { textContent: title }), el("p", { textContent: text }), ...(file ? [el("code", { textContent: file })] : []));
    li.style.setProperty("--i", i);
    return li;
  }));
  const repo = p.links.find((l) => l.label === "Source code");
  openWindow({ id: "how-" + p.id, title: `How ${p.name} works`, width: 560, height: 700, content: el("div", { className: "help" }, el("h3", { textContent: p.name }), steps, ...(repo ? [el("p", {}, el("a", { href: repo.href, target: "_blank", rel: "noopener", textContent: "Read the source code" }))] : [])) });
};
for (const p of projects) {
  const picture = shot(p);
  picture.firstChild.alt = `${p.name}: ${p.caption.toLowerCase()}`;
  const go = el("div", { className: "go" });
  if (p.call) {
    const btn = el("button", { type: "button", className: "btn gold tj-btn", textContent: "Talk to Jack" });
    const status = el("p", { id: "talk-jack-status", textContent: "Uses your microphone. Calls last up to 3 minutes." });
    status.setAttribute("role", "status");
    setupJack(btn, status);
    go.append(btn);
    go.dataset.status = "";
    queueMicrotask(() => go.append(status));
  }
  if (p.demo) go.append(el("button", { type: "button", className: "btn gold", textContent: p.demoLabel || "Try it live", onclick: () => apps[p.id]() }));
  if (p.how) go.append(el("button", { type: "button", className: "btn line", textContent: "How it works", onclick: () => howItWorks(p) }));
  for (const l of p.links) go.append(el("a", { href: l.href, textContent: l.label, ...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {}) }));
  $("project-list").append(el("article", { className: "proj" + (p.featured ? " featured" : ""), id: p.id },
    el("div", {}, picture, el("p", { className: "cap", textContent: p.caption })),
    el("div", {},
      el("p", { className: "kind", textContent: p.kind }),
      el("h3", { textContent: p.name }),
      el("p", { textContent: p.summary }),
      el("ul", { className: "pts" }, ...p.points.map((t) => el("li", { textContent: t }))),
      el("ul", { className: "tech" }, ...p.tech.map((t) => el("li", { textContent: t }))),
      go)));
}
for (const d of demos) {
  const b = el("button", { type: "button", className: "demo" }, shot(d), el("span", {}, el("b", { textContent: d.name }), el("small", { textContent: d.text })));
  b.dataset.open = d.id;
  $("demo-list").append(b);
}
for (const h of history) $("history-list").append(el("li", {}, el("time", { textContent: h.when }), el("div", {}, el("h3", { textContent: h.what }), el("p", { textContent: h.where }), el("p", { textContent: h.text }))));
for (const group of new Set(skills.map((s) => s.group))) {
  $("skill-list").append(el("section", {}, el("h4", { textContent: group }), el("ul", {}, ...skills.filter((s) => s.group === group).map((s) => el("li", {}, el("b", { textContent: s.name }), el("span", { textContent: s.proof }))))));
}

/* Videos load and play only while they are on screen */
const watch = new IntersectionObserver((list) => { for (const { target: v, isIntersecting } of list) {
  if (isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
} }, { rootMargin: "120px" });
document.querySelectorAll("video[data-src]").forEach((v) => watch.observe(v));

/* ---------- Theme, clock, field ---------- */
const dark = matchMedia("(prefers-color-scheme: dark)");
const isNight = () => (root.dataset.theme || (dark.matches ? "dark" : "light")) === "dark";
const field = startField($("field"), isNight);
const flip = () => {
  root.dataset.theme = isNight() ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  field.refresh();
};
$("theme").onclick = flip;
dark.addEventListener("change", () => field.refresh());
const tick = () => { $("clock").textContent = new Intl.DateTimeFormat("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }).format(); };
tick(); setInterval(tick, 10000);

/* ---------- Apps and dock ---------- */
const helpWindow = () => {
  const c = el("div", { className: "help" });
  c.innerHTML = `<h3>Keep this site as an app</h3>
    <div><h4>Mac, Safari</h4><p>In the menu bar choose File, then Add to Dock.</p></div>
    <div><h4>Mac or Windows, Chrome or Edge</h4><p>Press the install icon at the right of the address bar.</p></div>
    <div><h4>iPhone</h4><p>Tap Share, then Add to Home Screen.</p></div>
    <p>It opens in its own window and still loads when you are offline. Live calls and videos need a connection.</p>`;
  return c;
};
const apps = {
  jack: () => openWindow({ id: "jack", title: "Jack, AI receptionist", src: "jack/", width: 520, height: 720 }),
  cv: () => (innerWidth <= 700 ? window.open("Dima_Livak_CV.pdf", "_blank", "noopener") : openWindow({ id: "cv", title: "Dima Livak, CV", src: "Dima_Livak_CV.pdf", width: 860, height: 900 })),
  install: () => openWindow({ id: "install", title: "Install", content: helpWindow(), width: 480, height: 470 }),
};
for (const d of demos) apps[d.id] = () => openWindow({ id: d.id, title: d.name, src: d.href, width: 1060, height: 720 });

for (const p of projects) if (p.demo) apps[p.id] = () => openWindow({ id: p.id, title: p.name, src: p.demo, width: 1100, height: 760 });

const goTo = (id) => $(id).scrollIntoView({ behavior: still ? "auto" : "smooth" });
const askFocus = () => { goTo("top"); $("ask-in").focus({ preventScroll: true }); };

const tile = (a, b, inner) => { const id = "g" + a.slice(1) + b.slice(1); return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="15" fill="url(#${id})"/>${inner}</svg>`; };
const dock = [
  ["Ask about Dima", askFocus, tile("#5c9bff", "#1b57c9", `<path d="M14 20a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H31L20 51v-9a6 6 0 0 1-6-6Z" fill="#fff"/><path d="M22 24h20M22 32h13" stroke="#1b57c9" stroke-width="3.5"/>`)],
  ["Projects", () => goTo("projects"), tile("#ffd978", "#efa40f", `<path d="M12 21a4 4 0 0 1 4-4h11l5 5h16a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4Z" fill="#fff"/><path d="M12 29h40v15a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4Z" fill="#0c1b3d" opacity=".16"/>`)],
  ["Call Jack", apps.jack, tile("#ff7d6b", "#c9281c", `<path d="M22 14c3-1 5 1 6 4l1 4c.6 2-.2 3.500-2 5l-2 1.500c2 4.500 5.500 8 10 10l1.500-2c1.500-1.800 3-2.600 5-2l4 1c3 1 5 3 4 6-1.500 5-5 8-10 7.500C27 48 16 37 15 24.500 14.500 19.500 17 15.500 22 14Z" fill="#fff"/>`), "jack"],
  ["CV", apps.cv, tile("#ffffff", "#d3dff5", `<path d="M19 12h18l9 9v31H19Z" fill="#1b57c9"/><path d="M37 12l9 9h-9Z" fill="#8fb6ff"/><path d="M25 29h15M25 36h15M25 43h9" stroke="#fff" stroke-width="3"/>`), "cv"],
  ["Glassbox Transformer", apps.glassbox, tile("#ffffff", "#dfe8f2", `<path d="M14 44a18 20 0 0 1 36 0" fill="none" stroke="#d9480f" stroke-width="5"/><path d="M27 44a11.500 12 0 0 1 23 0" fill="none" stroke="#1b57c9" stroke-width="4"/><g fill="#0c1b3d"><rect x="9" y="42" width="10" height="10" rx="2.500"/><rect x="22" y="42" width="10" height="10" rx="2.500"/><rect x="45" y="42" width="10" height="10" rx="2.500"/></g>`), "glassbox", 1],
  ["Smallworld", apps.smallworld, tile("#1c5a50", "#0c332d", `<path d="M15 46 24 18 47 27 38 45" stroke="#ffd43b" stroke-width="3.500" fill="none"/><g fill="#fff"><circle cx="15" cy="46" r="5"/><circle cx="24" cy="18" r="5"/><circle cx="47" cy="27" r="5"/></g><circle cx="38" cy="45" r="6" fill="#ffd43b"/>`), "smallworld", 1],
  ["Hijack Bench", apps.hijack, tile("#ff8a5c", "#b3261e", `<path d="M11 21a4 4 0 0 1 4-4h34a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4Z" fill="#fff"/><path d="m13 20 19 15 19-15" stroke="#b3261e" stroke-width="3" fill="none"/><circle cx="46" cy="44" r="10" fill="#0c1b3d"/><path d="M46 38.500v6.500M46 49v.2" stroke="#ffd43b" stroke-width="3.500"/>`), "hijack", 1],
  ["AI call triage", apps.triage, tile("#3a4f8f", "#0c1b3d", `<path d="M13 32h12M25 32l12-13h12M25 32h24M25 32l12 13h12" stroke="#f6bd2c" stroke-width="3.500"/><circle cx="25" cy="32" r="5.500" fill="#fff"/>`), "triage", 1],
  ["Neural net playground", apps.neural, tile("#8f7bff", "#4a2fc4", `<path d="M17 22 32 15 47 32 32 49 17 42M17 22 32 32 47 32M17 42 32 32M17 22 32 49M17 42 32 15" stroke="#fff" stroke-width="2" opacity=".7"/><g fill="#fff"><circle cx="17" cy="22" r="5"/><circle cx="17" cy="42" r="5"/><circle cx="32" cy="15" r="5"/><circle cx="32" cy="32" r="5"/><circle cx="32" cy="49" r="5"/></g><circle cx="47" cy="32" r="6" fill="#f6bd2c"/>`), "neural", 1],
  ["Email Dima", () => { location.href = "mailto:" + EMAIL; }, tile("#6fd0ff", "#1787d8", `<rect x="12" y="18" width="40" height="28" rx="5" fill="#fff"/><path d="m14 21 18 14 18-14" stroke="#1787d8" stroke-width="3.500"/>`)],
];
const icons = dock.map(([name, run, svg, id, wide]) => {
  const b = el("button", { type: "button", innerHTML: svg, onclick: run, className: wide ? "wide" : "" });
  b.setAttribute("aria-label", name); if (id) b.dataset.app = id;
  return b;
});
$("dock").append(...icons);
addEventListener("windows", ({ detail }) => { icons.forEach((b) => b.classList.toggle("open", detail.includes(b.dataset.app))); if (detail.length) $("dock").classList.remove("away"); });
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !still) {
  // Icons grow near the pointer. Distances use resting positions, so the dock does not jitter.
  $("dock").addEventListener("pointermove", (e) => {
    const r = $("dock").getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2);
    icons.forEach((b, i) => {
      const at = (i - (icons.length - 1) / 2) * 62, s = 52 + 26 * Math.max(0, 1 - Math.abs(x * (icons.length * 62) / r.width - at) / 130);
      b.style.width = b.style.height = s + "px";
    });
  });
  $("dock").addEventListener("pointerleave", () => icons.forEach((b) => { b.style.width = b.style.height = ""; }));
}
// The dock steps aside while reading down the page and comes back on the way up.
let lastY = scrollY;
addEventListener("scroll", () => {
  const y = scrollY;
  if (Math.abs(y - lastY) < 8) return;
  const typing = document.activeElement?.matches("input, textarea") && innerWidth <= 700;
  $("dock").classList.toggle("away", !document.querySelector(".win:not([hidden])") && (typing || (y > lastY && y > 160 && y < root.scrollHeight - innerHeight - 40)));
  lastY = y;
}, { passive: true });

document.addEventListener("click", (e) => {
  const o = e.target.closest("[data-open]");
  if (o) apps[o.dataset.open]?.();
});
document.querySelectorAll('.hero a[href$="CV.pdf"], .links a[href$="CV.pdf"]').forEach((a) => a.addEventListener("click", (e) => {
  if (innerWidth > 700 && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); apps.cv(); }
}));

/* ---------- Ask ---------- */
const doAsk = (q) => {
  q = q.trim(); if (!q) return;
  const { hits, query } = ask(q), out = $("ask-out");
  const mine = el("p", { className: "me", textContent: q });
  out.append(mine);
  if (!hits.length) out.append(el("div", { className: "hit none" }, "My CV does not cover that, so I will not guess. ", el("a", { href: `mailto:${EMAIL}?subject=${encodeURIComponent(q)}`, textContent: "Email me the question" }), "."));
  for (const h of hits) {
    const src = h.app || h.id ? el("a", { href: "#" + (h.app ? "projects" : h.id), textContent: h.src }) : document.createTextNode(h.src);
    if (h.app) src.addEventListener("click", (e) => { e.preventDefault(); apps[h.app](); });
    const bar = el("i", { title: `Match strength ${h.score.toFixed(1)}` }); bar.style.setProperty("--w", Math.round(100 * h.score / hits[0].score) + "%");
    out.append(el("div", { className: "hit" }, highlight(h.text, query), el("footer", {}, src, bar)));
  }
  out.scrollTop = mine.offsetTop - out.offsetTop;
};
$("ask-form").onsubmit = (e) => { e.preventDefault(); doAsk($("ask-in").value); $("ask-in").value = ""; };
questions.slice(1).forEach((q) => $("ask-q").append(el("button", { type: "button", textContent: q, onclick: () => doAsk(q) })));
doAsk(questions[0]);

/* ---------- Job match ---------- */
const doMatch = () => {
  const text = $("match-in").value, out = $("match-out"), r = matchAdvert(text), n = r.got.length + r.miss.length;
  out.replaceChildren();
  if (!n) return out.append(el("p", { className: "score", textContent: text.trim() ? "No skills recognised in this text" : "Paste an advert to start" }), el("p", { className: "fine", textContent: "It looks for named skills and tools such as Python, SQL, React or Docker." }));
  const cells = el("div", { className: "cells" });
  for (let i = 0; i < n; i++) { const c = el("i", { className: i < r.got.length ? "y" : "" }); c.style.setProperty("--i", i); cells.append(c); }
  out.append(el("p", { className: "score", textContent: `${r.got.length} of ${n} named skills are on my CV` }), cells);
  if (r.got.length) out.append(el("h3", { textContent: "Where I used them" }), el("ul", { className: "got" }, ...r.got.map((s) => el("li", {}, el("b", { textContent: s.name }), el("span", { textContent: s.proof })))));
  if (r.miss.length) out.append(el("h3", { textContent: "Not on my CV yet" }), el("ul", { className: "miss" }, ...r.miss.map((m) => el("li", { textContent: m }))));
  out.append(el("div", { className: "acts" }, el("a", { className: "btn gold", href: `mailto:${EMAIL}?subject=${encodeURIComponent("A role for you")}`, textContent: "Email me about it" }), el("button", { type: "button", className: "btn line", textContent: "Copy result", onclick: () => copy(summary(r), "Result copied") })));
};
$("match-in").value = sampleAd;
document.querySelector('label[for="match-in"]').textContent = "Job advert (this one is an example, paste your own)";
$("match-form").onsubmit = (e) => { e.preventDefault(); doMatch(); if (innerWidth <= 960) $("match-out").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }); };
$("match-clear").onclick = () => { $("match-in").value = ""; doMatch(); $("match-in").focus(); };
doMatch();

/* ---------- Search, ⌘K ---------- */
const commands = [
  ...projects.map((p) => [p.name, "Project", () => goTo(p.id), p.tech.join(" ") + " " + p.kind]),
  ...projects.filter((p) => p.demo).map((p) => [`Open ${p.name} demo`, "Opens a window", apps[p.id], "demo " + p.kind]),
  ...projects.filter((p) => p.how).map((p) => [`How ${p.name} works`, "Opens a window", () => howItWorks(p), "architecture steps design"]),
  ...demos.map((d) => [d.name, "Opens a window", apps[d.id], "demo " + d.text]),
  ["Call Jack", "Live voice demo", apps.jack, "phone voice receptionist"],
  ["Open CV", "PDF", apps.cv, "resume curriculum"],
  ["Email Dima", "Contact", () => { location.href = "mailto:" + EMAIL; }, "mail hire"],
  ["Copy email address", "Contact", () => copy(EMAIL, "Email copied"), "mail"],
  ["Experience and education", "Section", () => goTo("experience"), "work history university skills"],
  ["Check a job advert", "Section", () => goTo("match"), "match role fit"],
  ["GitHub", "New tab", () => window.open("https://github.com/plompee", "_blank", "noopener"), "code source"],
  ["LinkedIn", "New tab", () => window.open("https://www.linkedin.com/in/dmytro-livak-307b40287", "_blank", "noopener"), "profile"],
  ["Switch day and night", "Theme", flip, "dark light mode"],
  ["Install this site as an app", "Mac, Windows, iPhone", apps.install, "pwa dock"],
];
const dlg = $("search"), input = $("search-in"), list = $("search-list");
let shown = [], pick = 0;
const paint = () => [...list.children].forEach((li, i) => {
  li.setAttribute("aria-selected", i === pick);
  if (i === pick) { li.scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", li.id); }
});
const choose = (i) => { const c = shown[i]; if (!c) return; dlg.close(); c[2](); };
const filter = () => {
  const q = input.value.trim().toLowerCase(), parts = q.split(/\s+/);
  shown = commands.filter((c) => parts.every((w) => (c[0] + " " + c[1] + " " + c[3]).toLowerCase().includes(w)));
  shown.sort((a, b) => b[0].toLowerCase().includes(q) - a[0].toLowerCase().includes(q));
  if (q) shown.push([`Ask: ${input.value.trim()}`, "Search my CV", () => { goTo("top"); doAsk(input.value); }, ""]);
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
$("search-key").textContent = mac ? "⌘K" : "Ctrl K";
addEventListener("keydown", (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); } });

/* ---------- Contact, install, menu ---------- */
$("copy-email").onclick = () => copy(EMAIL, "Email copied");
let prompt = null;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); prompt = e; });
$("install").onclick = async () => { if (prompt) { prompt.prompt(); prompt = null; } else apps.install(); };
if (standalone) $("install").hidden = true;

const spy = new IntersectionObserver((list) => list.forEach((e) => {
  document.querySelector(`.bar nav a[href="#${e.target.id}"]`)?.classList.toggle("on", e.isIntersecting);
}), { rootMargin: "-45% 0px -50%" });
document.querySelectorAll("main > section[id]").forEach((s) => spy.observe(s));

// Sections are filled in by script, so jump to the address's #section once they exist.
if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: "instant" });
if ("serviceWorker" in navigator && window.isSecureContext) navigator.serviceWorker.register("sw.js").catch(() => {});
