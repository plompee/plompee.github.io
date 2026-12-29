import { TAPE, BITS, CELLS } from "./data.js?v=2";
import { RELEASES } from "./releases.js?v=2";
const $ = (id) => document.getElementById(id), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const el = (tag, className, ...kids) => { const n = document.createElement(tag); if (className) n.className = className; n.append(...kids); return n; };
const WAS = "#ffb27d", NOW = "#6fe6bd", INK = "#eef3f6";
document.documentElement.classList.add("js");

/* Copying */
let gone;
const toast = (text) => { $("toast").textContent = text; $("toast").classList.add("on"); clearTimeout(gone); gone = setTimeout(() => $("toast").classList.remove("on"), 2200); };
const copy = async (text) => { try { await navigator.clipboard.writeText(text); toast("Copied"); } catch { toast("Copying is blocked here. Please select the text."); } };
document.addEventListener("click", (e) => { const b = e.target.closest("[data-copy]"); if (b) copy(b.dataset.copy); });

/* Canvases keep their size in CSS pixels */
const fit = (c, draw) => {
  const g = c.getContext("2d");
  new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (!w || (c.width === Math.round(w * d) && c.height === Math.round(h * d))) return; c.width = Math.round(w * d); c.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0); draw(g, w, h); }).observe(c);
  return g;
};

/* ---------- The tape: a recorded search, replayed ---------- */
{
  const c = $("tape"), n = TAPE.length, squash = (v) => Math.max(-2.6, Math.min(2.6, Math.sign(v) * Math.log10(1 + Math.abs(v))));
  const levels = TAPE.map(([, a, b]) => { // where each version's line goes, from -1 (low) to 1
    const y = squash(+a) / 2.6 * .62; if (b === undefined) return [y, y];
    const z = squash(+b) / 2.6 * .62, gap = Math.max(.5, Math.abs(z - y)), s = z < y ? -1 : 1, m = (y + z) / 2; return [m - s * gap / 2, m + s * gap / 2];
  });
  const L = (i) => levels[((i % n) + n) % n], T = (i) => TAPE[((i % n) + n) % n], split = (i) => T(i).length > 2;
  let pos = 40, hold = 0, last = -1, running = !still, seen = true, before = 0, speed = 8;
  const ease = (t) => t * t * (3 - 2 * t);
  const g = fit(c, () => draw());
  const read = (i) => { const [call, a, b] = T(i); $("r-call").textContent = call; const o = $("r-old"), w = $("r-new"); if (b === undefined) { o.className = ""; o.textContent = `both return ${a}`; w.textContent = ""; } else { o.className = "was"; o.textContent = `used to return ${a}`; w.className = "now"; w.textContent = `now returns ${b}`; } };
  function draw() {
    const w = c.clientWidth, h = c.clientHeight, gap = w < 700 ? 26 : 38, px = w < 700 ? w * .74 : w * .72, mid = h * .52, Y = (v) => mid - v * h * .52, X = (i) => px - (pos - i) * gap;
    g.clearRect(0, 0, w, h); g.lineCap = "round"; g.lineJoin = "round";
    const end = Math.floor(pos), from = Math.floor(pos - px / gap) - 1;
    const curve = (k, i, t) => { const a = L(i)[k], b = L(i + 1)[k], N = 12; for (let s = 0; s <= N; s++) { const u = s / N * t; g.lineTo(X(i + u), Y(a + (b - a) * ease(u))); } };
    for (let i = from; i <= end; i++) {
      const t = i === end ? pos - end : 1, part = split(i) || split(i + 1);
      if (part) {
        g.beginPath(); curve(0, i, t); const N = 12, a = L(i)[1], b = L(i + 1)[1]; for (let s = N; s >= 0; s--) { const u = s / N * t; g.lineTo(X(i + u), Y(a + (b - a) * ease(u))); } g.closePath(); g.fillStyle = "rgb(238 243 246/.07)"; g.fill();
        g.lineWidth = 3; g.beginPath(); curve(0, i, t); g.strokeStyle = WAS; g.stroke(); g.beginPath(); curve(1, i, t); g.strokeStyle = NOW; g.stroke();
      } else { g.lineWidth = 3; g.beginPath(); curve(0, i, t); g.strokeStyle = "rgb(238 243 246/.62)"; g.stroke(); }
    }
    for (let i = from; i <= end; i++) { const [a, b] = L(i), r = split(i) ? 5.5 : 3;
      if (!split(i)) { g.beginPath(); g.arc(X(i), Y(a), r, 0, 7); g.fillStyle = INK; g.fill(); continue; }
      g.beginPath(); g.arc(X(i), Y(a), r, 0, 7); g.fillStyle = WAS; g.fill(); g.beginPath(); g.arc(X(i), Y(b), r, 0, 7); g.fillStyle = NOW; g.fill();
    }
    const t = ease(pos - end), at = (k) => L(end)[k] + (L(end + 1)[k] - L(end)[k]) * t;
    g.setLineDash([2, 7]); g.lineWidth = 1.5; g.strokeStyle = "rgb(169 183 196/.45)"; g.beginPath(); g.moveTo(px, 0); g.lineTo(px, h); g.stroke(); g.setLineDash([]);
    for (const [k, col] of [[0, WAS], [1, NOW]]) { g.beginPath(); g.arc(px, Y(at(k)), 8, 0, 7); g.fillStyle = col; g.fill(); }
    const now = Math.round(pos); if (now !== last) { last = now; read(now); }
  }
  const frame = (ms) => {
    if (!running || !seen || document.hidden) { before = 0; return; }
    const dt = Math.min((ms - (before || ms)) / 1000, .05); before = ms;
    if (hold > 0) hold -= dt; else {
      const next = Math.floor(pos + 1e-6) + 1; speed += ((split(next) ? 3.2 : 8) - speed) * Math.min(1, dt * 7); pos += dt * speed;
      if (pos >= next) { if (split(next)) { pos = next; hold = 1.15; } if (next >= n * 4) pos -= n * 3; }
    }
    draw(); requestAnimationFrame(frame);
  };
  const go = () => { before = 0; requestAnimationFrame(frame); };
  const label = () => { $("hold").textContent = running ? "Pause" : "Play"; };
  if (still) { while (!split(pos)) pos++; draw(); }
  $("hold").onclick = () => { running = !running; label(); if (running) go(); }; label();
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) go(); }).observe(c);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) go(); }); go();
}

/* ---------- What usedto printed ---------- */
[["dim", "$ usedto"], ["", "shop/cart.py"], ["now", "≠ price", 2], ["", "price(1.0, quantity=10)", 4], ["was", "used to return 0.9", 6], ["now", "now     returns 1.0", 6], ["", "price(-0.1)", 4], ["was", "used to return 0", 6], ["now", "now     returns -0.1", 6], ["dim", "because `total * (1 - discount)` was `max(total, 0)` (probably)", 6], ["", "price(0.0, 'save10')", 4], ["was", "used to return 0.0", 6], ["now", "now     returns -10.0", 6], ["dim", "because `code.upper()` was `code`", 6], ["", "price(0.0, 'SAVE10')", 4], ["was", "used to return 0", 6], ["now", "now     returns -10.0", 6], ["dim", "because `total * (1 - discount)` was `max(total, 0)` (probably)", 6], ["", "= initials  no difference found in 40,035 tries", 2]]
  .forEach(([kind, text, pad = 0], i) => { const s = el("span", kind, text); s.style.cssText = `--i:${i};--in:${pad}ch`; $("term").append(s); });

["price(<55.14>, 'a@b.com ', 60)", "price(-0.9, quantity=157)", "price(1.5, '<SAVE10>', 64)", "price(-2.0, 'a bthe11', -1)", "price(1.0, '${HOME}', 99)", "price(0.891, quantity=<11>)", "price(0.1, 'None')", "price(4.31, 'WHAT THE CUSTOMER PAYS.customer', 181)", "price(180.77, '. None <save10>')"]
  .forEach((t, i) => { const c = el("code"); t.split(/<|>/).forEach((p, k) => c.append(k % 2 && !/^55/.test(p) ? el("u", "", p) : p)); c.style.setProperty("--i", i); $("chips").append(c); });

/* ---------- 2,195 inputs ---------- */
{
  const c = $("dots"), n = BITS.length; let shown = still ? n : 0, cols = 0, size = 0;
  const paint = () => { const w = c.clientWidth; g.clearRect(0, 0, w, c.clientHeight); for (let i = 0; i < shown; i++) { const on = BITS[i] === "1"; g.fillStyle = on ? NOW : "#33414f"; g.beginPath(); g.arc((i % cols + .5) * size, (Math.floor(i / cols) + .5) * size, size * (on ? .36 : .24), 0, 7); g.fill(); } };
  const lay = () => { const w = c.clientWidth; cols = w < 500 ? 55 : 85; size = w / cols; c.style.height = Math.ceil(n / cols) * size + "px"; };
  lay(); new ResizeObserver(lay).observe(c.parentElement); const g = fit(c, paint);
  c.start = () => { if (shown) return; const step = () => { shown = Math.min(n, shown + 26); paint(); if (shown < n) requestAnimationFrame(step); }; step(); };
}

/* ---------- Fields of squares: one square is one function ---------- */
const field = ({ canvas, legend, card, cells, kinds, cols: [narrow, wide], start, about }) => {
  const c = $(canvas), box = $(card); let cols = 1, size = 1, at = start, only = null;
  const colour = (k) => kinds.find((x) => x[0] === k)[2];
  const paint = () => { g.clearRect(0, 0, c.clientWidth, c.clientHeight); cells.forEach((q, i) => { g.globalAlpha = only === null || q[2] === only ? 1 : .16; g.fillStyle = colour(q[2]); const p = size * .08; g.beginPath(); g.roundRect(i % cols * size + p, Math.floor(i / cols) * size + p, size - 2 * p, size - 2 * p, size * .18); g.fill(); if (i === at) { g.globalAlpha = 1; g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); } }); g.globalAlpha = 1; };
  const lay = () => { const w = c.clientWidth; cols = w < 500 ? narrow : wide; size = w / cols; c.style.height = Math.ceil(cells.length / cols) * size + "px"; };
  lay(); new ResizeObserver(lay).observe(c.parentElement); const g = fit(c, paint);
  const pick = (i) => { if (i < 0 || i >= cells.length) return; at = i; box.replaceChildren(...about(cells[i])); paint(); };
  const hit = (e) => { const r = c.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / size), y = Math.floor((e.clientY - r.top) / size), i = y * cols + x; if (i !== at && x >= 0 && x < cols) pick(i); };
  c.addEventListener("pointermove", (e) => e.pointerType === "mouse" && hit(e)); c.addEventListener("click", hit);
  c.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key]; if (d) { e.preventDefault(); pick(at + d); } });
  for (const [k, text, col] of kinds) { const i = el("i"); i.style.background = col; const b = el("button", "", i, `${cells.filter((q) => q[2] === k).length} ${text}`); b.type = "button"; b.setAttribute("aria-pressed", false);
    b.onclick = () => { only = only === k ? null : k; for (const x of $(legend).children) x.setAttribute("aria-pressed", x === b && only !== null); if (only !== null) pick(cells.findIndex((q) => q[2] === k)); else paint(); }; $(legend).append(b); }
  pick(at);
};
const example = (call, was, now) => el("dl", "", el("dt", "", "Found with"), el("dd", "", call), el("dt", "", "used to"), el("dd", "was", was), el("dt", "", "now"), el("dd", "now", now));
const GREY = "#5b6f84";
field({ canvas: "field", legend: "legend", card: "cell", cells: [...CELLS].sort((a, b) => b[2] - a[2]), cols: [16, 25], start: 4,
  kinds: [[2, "shown, with an example", NOW], [1, "said it couldn't test it", GREY], [0, "missed", WAS]],
  about: ([name, kind, k, a, b, d]) => [el("h3", "", name), el("p", "", `Planted: ${kind}.`), k === 2 ? example(a, b, d) : el("p", "", k === 1 ? `Couldn't test it: ${a || "no reason given"}.` : `Missed it. It said "no difference found".${a ? ` It noted: ${a}.` : ""}`)] });
{
  const cells = RELEASES.flatMap(([pack, from, to, list]) => list.map(([name, k, ...rest]) => [name, `${pack} ${from} to ${to}`, k, ...rest]));
  field({ canvas: "real-field", legend: "real-legend", card: "real-cell", cells, cols: [28, 50], start: cells.findIndex((q) => q[3] === "fractional(-2.8)"),
    kinds: [[2, "behave differently", NOW], [0, "no difference found", "#2f3d4c"], [1, "couldn't be tested", GREY]],
    about: ([name, pack, k, a, b, d]) => [el("h3", "", name), el("p", "", pack), k === 2 ? example(a, b, d) : el("p", "", k === 1 ? `Couldn't be tested: ${a || "no reason given"}.` : "Its code changed, but no difference was found.")] });
}

/* ---------- Ways to use it ---------- */
{
  const ways = [
    ["Your changes", "Run it in the project's folder, before you commit or approve anything.", "usedto                       # your uncommitted changes\nusedto main                  # your working copy against main\nusedto main...my-branch      # what a branch changes\nusedto --tests \"pytest -q\"   # also use the inputs your tests send"],
    ["With an AI assistant", "After each turn, the assistant hears which calls now behave differently. It has to fix the code or tell you what changed. This is new in version 0.5.0. So far I have run it in Claude Code, with a stand-in for the model. The Codex and Cursor versions follow their documentation and haven't been tried yet.", "pip install git+https://github.com/plompee/usedto\n\n# then one of these, in your project's folder\nusedto agent install claude   # Claude Code\nusedto agent install codex    # Codex, then approve it there with /hooks\nusedto agent install cursor   # Cursor"],
    ["Write tests", "It turns the examples into ordinary pytest tests. They pass on the old version and fail on the new one until the difference is gone.", "usedto --write-tests tests/test_before.py"],
    ["Before every commit", "With pre-commit, add this to .pre-commit-config.yaml. It shows the findings and doesn't block the commit.", "repos:\n  - repo: https://github.com/plompee/usedto\n    rev: a2750f36246b3502e4db2827fca77a0626580fb3\n    hooks:\n      - id: usedto"],
    ["Pull requests", "The findings appear as one comment, updated on every push.", "on: pull_request\npermissions: { contents: read, pull-requests: write }\njobs:\n  usedto:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v7\n      - uses: actions/setup-python@v6\n        with: { python-version: \"3.13\" }\n      - run: pip install -e .       # whatever your code needs to be imported\n      - uses: plompee/usedto@main\n        with: { tests: \"pytest -q\" }"],
  ], list = document.querySelector(".tabs"), body = $("tab-body");
  const show = (i, focus) => { [...list.children].forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; }); if (focus) list.children[i].focus();
    const b = el("button", "btn", "Copy"); b.type = "button"; b.dataset.copy = ways[i][2]; const pre = el("pre", "", ways[i][2]); pre.tabIndex = 0; pre.setAttribute("role", "region"); pre.setAttribute("aria-label", ways[i][0]); body.setAttribute("aria-labelledby", "tab-" + i); body.replaceChildren(el("p", "", ways[i][1]), pre, b); };
  ways.forEach(([name], i) => { const b = el("button", "", name); b.type = "button"; b.id = "tab-" + i; b.setAttribute("role", "tab"); b.setAttribute("aria-controls", "tab-body"); b.onclick = () => show(i); list.append(b); });
  list.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show((+document.activeElement.id.slice(4) + d + ways.length) % ways.length, true); } });
  show(0);
}

/* Things that play once, when they come into view */
const once = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { once.unobserve(e.target); e.target.classList.add("play"); e.target.start?.(); } }, { threshold: .25 });
document.querySelectorAll("#term,.chips,.shrink,.undo,#dots").forEach((n) => once.observe(n));
