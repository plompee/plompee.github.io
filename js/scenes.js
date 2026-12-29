import { el, clamp, still } from "./common.js?v=26";
const $ = (i) => document.getElementById(i);
export const call = () => {
/* The call: every fact the caller says lands in the job card. */
const fields = [["name", "Name", "Sarah"], ["job", "Job", "3 shelves, cupboard door"], ["addr", "Address", "14 Orchard Street"], ["time", "Visit", "Wed, 10:00"]];
$("job").append(el("h2", { textContent: "New job" }), ...fields.map(([k, l, v]) => { const d = el("div", {}, el("small", { textContent: l }), el("span", { textContent: v })); d.dataset.k = k; return d; }), el("p", { className: "ok", textContent: "Waiting for Taras" }));
const lines = [["a", "Hi, this is Taras Handyman's AI assistant. How can I help?"], ["c", "I need |three shelves| up, and a |cupboard door| has come off.", "job"], ["a", "What's the address?"], ["c", "|14 Orchard Street|, Canterbury.", "addr"], ["a", "Taras could come on Wednesday at 10. Shall I pencil that in?"], ["c", "|Perfect|. It's |Sarah|.", "time", "name"], ["a", "Done. Taras will confirm it with you."]];
const wave = $("wave"); for (let i = 0; i < 14; i++) wave.append(el("i"));
let sec = 0, speaking = false, seen = true;
const say = ([who, text, ...got]) => {
  const p = el("p", { className: who }); text.split("|").forEach((t, i) => p.append(i % 2 ? el("mark", { textContent: t }) : t));
  $("talk").append(p);
  setTimeout(() => got.forEach((k) => document.querySelector(`[data-k=${k}]`).classList.add("on")), still ? 0 : 650);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe($("talk"));
const finish = () => { $("state").textContent = "Call finished"; const ok = document.querySelector(".ok"); ok.classList.add("on"); ok.textContent = "Confirmed by Taras"; };
if (still) { lines.forEach(say); finish(); } else (async () => {
  setInterval(() => { if (seen) [...wave.children].forEach((b) => { b.style.transform = `scaleY(${speaking ? .2 + Math.random() * .8 : .15})`; }); }, 130);
  setInterval(() => { if (speaking && seen) $("time").textContent = "0:" + String(++sec).padStart(2, "0"); }, 1000);
  for (;;) {
    $("talk").replaceChildren(); document.querySelectorAll(".job .on").forEach((x) => x.classList.remove("on")); document.querySelector(".ok").textContent = "Waiting for Taras";
    sec = 0; $("time").textContent = "0:00"; $("state").textContent = "Incoming call"; await wait(900); $("state").textContent = "On the call"; speaking = true;
    for (const l of lines) { while (!seen || document.hidden) await wait(300); say(l); await wait(1000 + l[1].length * 26); }
    speaking = false; await wait(700); finish(); await wait(5200);
  }
})();
};
/* Drawn scenes: each one shows what the project does. */
const svg = (html) => { const b = el("div", { className: "scene" }); b.innerHTML = `<svg viewBox="0 0 560 330" role="img">${html}</svg>`; return b; };
const loops = [];
const loop = (box, draw) => { let on = false; new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(box); loops.push((t) => on && draw(t)); draw(0); };
export const agents = () => {
  const N = [["ChatGPT", 40], ["Gemini", 140], ["DeepSeek", 240]], out = (y) => `M150 165C200 165 190 ${y + 25} 232 ${y + 25}`, home = (y) => `M352 ${y + 25}C396 ${y + 25} 384 165 430 165`;
  const box = svg(`<title>Claude splits a goal between three models, then combines their reports</title>
    <g fill="none" stroke="#3a3a46" stroke-width="1.5">${N.map(([, y]) => `<path d="${out(y)}"/><path d="${home(y)}"/>`).join("")}</g>
    <g fill="none" stroke="#9d7bff" stroke-width="2" stroke-dasharray="1 1">${N.map(([, y]) => `<path class="go" pathLength="1" d="${out(y)}"/>`).join("")}${N.map(([, y]) => `<path class="back" pathLength="1" d="${home(y)}"/>`).join("")}</g>
    <rect x="24" y="133" width="126" height="64" rx="12" fill="#f2f2f5"/><text x="87" y="161" text-anchor="middle" style="fill:#0a0a0c">Claude</text><text x="87" y="181" text-anchor="middle" class="t2" style="fill:#4b4b57">plans</text>
    ${N.map(([n, y]) => `<rect class="n" x="232" y="${y}" width="120" height="50" rx="11" fill="#1d1d24" stroke="#33333d"/><text x="292" y="${y + 30}" text-anchor="middle">${n}</text>`).join("")}
    <rect class="r" x="430" y="133" width="106" height="64" rx="12" fill="#1d1d24" stroke="#33333d"/><text class="rt" x="483" y="170" text-anchor="middle">One result</text>`);
  const all = (q) => [...box.querySelectorAll(q)], go = all(".go"), back = all(".back"), n = all(".n"), r = box.querySelector(".r"), rt = box.querySelector(".rt");
  loop(box, (ms) => { const t = still ? 6 : (ms / 1000) % 7.5, done = t > 4.8 && t < 7.2;
    go.forEach((x, i) => { x.style.strokeDashoffset = 1 - clamp((t - .4 - i * .25) / .9); }); n.forEach((x, i) => x.setAttribute("stroke", t > 1.4 + i * .25 && t < 7.2 ? "#9d7bff" : "#33333d"));
    back.forEach((x, i) => { x.style.strokeDashoffset = 1 - clamp((t - 2.7 - i * .55) / .9); }); r.setAttribute("fill", done ? "#9d7bff" : "#1d1d24"); rt.style.fill = done ? "#0a0a0c" : ""; });
  return box;
};
export const arcs = () => {
  const T = [..."hkzrcneihkzrcnei"], x = (i) => 32 + i * 33;
  const box = svg(`<title>The model finds the earlier copy of a repeated sequence and predicts the next letter</title><text x="20" y="38" class="t2">It looks back at the first copy to guess what comes next.</text>
    <g class="arcs" fill="none" stroke="#9d7bff"></g>${T.map((c, i) => `<g class="c"><rect x="${x(i) - 14}" y="226" width="28" height="36" rx="7" fill="#1d1d24"/><text x="${x(i)}" y="249" text-anchor="middle">${c}</text></g>`).join("")}<text class="g" x="20" y="302"></text>`);
  const g = box.querySelector(".arcs"), cells = [...box.querySelectorAll(".c")], out = box.querySelector(".g"); let was = -1;
  loop(box, (ms) => { const k = still ? 5 : Math.floor(ms / 1100) % 7; if (k === was) return; was = k; const i = 8 + k, j = k + 1;
    g.innerHTML = [[j, 3, 1], [j - 1, 1.5, .5], [i - 2, 1.2, .4]].map(([a, w, o]) => `<path pathLength="1" class="arc" stroke-width="${w}" opacity="${o}" d="M${x(i)} 222C${x(i)} ${222 - (i - a) * 26} ${x(a)} ${222 - (i - a) * 26} ${x(a)} 222"/>`).join("");
    cells.forEach((c, n) => { c.firstChild.setAttribute("fill", n === i ? "#f2f2f5" : n === j ? "#9d7bff" : "#1d1d24"); c.lastChild.style.fill = n === i || n === j ? "#0a0a0c" : ""; c.style.opacity = n > i ? .25 : 1; });
    out.textContent = `Reading ${T[i]}. Last time ${T[j]} came next, so the guess is ${T[j]}.`; });
  return box;
};
export const graph = () => {
  let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, P = [];
  while (P.length < 74) { const q = [24 + r() * 512, 60 + r() * 246].map(Math.round); if (P.every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) > 27)) P.push(q); }
  const d = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]), near = P.map((_, i) => P.map((_, j) => j).filter((j) => j !== i).sort((a, b) => d(i, a) - d(i, b)).slice(0, 6));
  const order = P.map((_, i) => i).sort((a, b) => P[a][0] + P[a][1] - P[b][0] - P[b][1]), way = [order[0]], aim = order.at(-1);
  for (;;) { const c = way.at(-1), n = near[c].reduce((a, b) => (d(b, aim) < d(a, aim) ? b : a)); if (d(n, aim) >= d(c, aim)) break; way.push(n); }
  const goal = P[way.at(-1)];
  const box = svg(`<title>A search hops between neighbouring points until it reaches the closest one</title><text x="20" y="34" class="t2">A search hops from point to point, checking only neighbours.</text><g stroke="#2a2a33">${near.flatMap((l, i) => l.slice(0, 3).map((j) => `<path d="M${P[i]}L${P[j]}"/>`)).join("")}</g><path class="w" fill="none" stroke="#9d7bff" stroke-width="2.5" stroke-linejoin="round"/>${P.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4" fill="#5b5b69"/>`).join("")}<circle cx="${goal[0]}" cy="${goal[1]}" r="10" fill="none" stroke="#f2f2f5" stroke-width="2"/>`);
  const w = box.querySelector(".w"), dots = [...box.querySelectorAll("circle")]; let was = -1;
  loop(box, (ms) => { const k = still ? way.length : Math.min(way.length, 1 + Math.floor((ms / 420) % (way.length + 6))); if (k === was) return; was = k; const v = way.slice(0, k), look = new Set(near[v.at(-1)]);
    w.setAttribute("d", "M" + v.map((i) => P[i]).join("L")); P.forEach((_, i) => dots[i].setAttribute("fill", v.includes(i) ? "#9d7bff" : look.has(i) ? "#f2f2f5" : "#5b5b69")); });
  return box;
};
export const run = () => { if (!still) requestAnimationFrame(function f(t) { loops.forEach((x) => x(t)); requestAnimationFrame(f); }); };
/* A canvas that only works while it is on screen. */
const canvas = (label, frame) => {
  const c = el("canvas"); c.setAttribute("role", "img"); c.setAttribute("aria-label", label);
  const box = el("div", { className: "canvas" }, c); let g, w = 0, h = 0;
  const size = () => { const r = box.getBoundingClientRect(), d = Math.min(2, devicePixelRatio); if (!r.width) return; w = r.width; h = r.height; c.width = w * d; c.height = h * d; g = c.getContext("2d"); g.scale(d, d); frame.reset?.(w, h); if (still) { for (let i = 0; i < 1500; i++) frame.step(); } frame.draw(g, w, h); };
  new ResizeObserver(size).observe(box); let last = 0;
  loop(box, (t) => { if (!g || still || t - last < 33) return; last = t; frame.step(); frame.draw(g, w, h); });
  return box;
};
/* Pathfinding: A* explores a fresh map again and again. Touch to add walls. */
export const maze = () => {
  let cols, rows, S, wall, cost, from, open, done, path, hold, goal, begin;
  const near = (i) => [i % S ? i - 1 : -1, i % S < S - 1 ? i + 1 : -1, i - S, i + S].filter((n) => n >= 0 && n < cols * rows);
  const guess = (i) => Math.abs((i % S) - (goal % S)) + Math.abs(Math.floor(i / S) - Math.floor(goal / S));
  const clear = () => { cost = new Map([[begin, 0]]); from = new Map(); open = [begin]; done = new Set(); path = []; hold = 0; };
  const fresh = () => { S = cols; begin = S * Math.floor(rows / 2) + 1; goal = S * Math.floor(rows / 2) + S - 2; wall = new Set();
    for (let x = 4; x < S - 3; x += 3) { const gap = Math.floor(Math.random() * rows); for (let y = 0; y < rows; y++) if (Math.abs(y - gap) > 1 && Math.random() < .86) wall.add(y * S + x); } clear(); };
  const f = {
    reset(w, h) { const s = w < 260 ? 13 : 17; cols = Math.max(9, Math.floor(w / s)); rows = Math.max(6, Math.floor(h / s)); fresh(); },
    step() { if (hold) { if (still) return; if (--hold === 0) fresh(); return; } if (path.length) { const p = from.get(path.at(-1)); if (p === undefined) hold = 45; else path.push(p); return; }
      for (let k = 0; k < 2; k++) { if (!open.length) { hold = 20; return; } open.sort((a, b) => cost.get(a) + guess(a) - cost.get(b) - guess(b)); const c = open.shift(); done.add(c); if (c === goal) { path = [goal]; return; }
        for (const n of near(c)) if (!wall.has(n) && !cost.has(n)) { cost.set(n, cost.get(c) + 1); from.set(n, c); open.push(n); } } },
    draw(g, w, h) { g.clearRect(0, 0, w, h); const a = w / cols, b = h / rows, put = (i, col, m = 1) => { g.fillStyle = col; g.fillRect((i % S) * a + m, Math.floor(i / S) * b + m, a - 2 * m, b - 2 * m); };
      for (let i = 0; i < cols * rows; i++) put(i, wall.has(i) ? "#54546a" : "#1a1a22"); done.forEach((i) => put(i, "#4a35a0")); open.forEach((i) => put(i, "#9d7bff")); path.forEach((i) => put(i, "#fff")); put(begin, "#fff", 0); put(goal, "#fff", 0); },
  };
  const box = canvas("A pathfinding search exploring a map until it finds the shortest way", f);
  const paint = (e) => { const r = box.getBoundingClientRect(), i = Math.floor((e.clientY - r.top) / r.height * rows) * S + Math.floor((e.clientX - r.left) / r.width * cols); if (i !== begin && i !== goal && i >= 0 && i < cols * rows && !wall.has(i)) { wall.add(i); clear(); } };
  box.addEventListener("pointermove", paint); box.addEventListener("pointerdown", paint);
  return box;
};
/* A real little network (2, 12, 1) learning to separate two rings, from scratch each time. */
export const learner = (out) => {
  const H = 12, N = 90, rnd = () => Math.random() * 2 - 1; let pts, W, V, b, c, n, loss;
  const fresh = () => { pts = Array.from({ length: N }, (_, i) => { const t = Math.random() * 7, r = i % 2 ? .22 + rnd() * .16 : .76 + rnd() * .12; return [Math.cos(t) * r, Math.sin(t) * r, i % 2]; }); W = Array.from({ length: H }, () => [rnd() * 2, rnd() * 2]); b = W.map(rnd); V = W.map(() => rnd() * .5); c = 0; n = 0; loss = .7; };
  const hid = (x, y) => W.map((w, i) => Math.tanh(w[0] * x + w[1] * y + b[i])), say = (h) => 1 / (1 + Math.exp(-(h.reduce((s, v, i) => s + v * V[i], c))));
  fresh();
  return canvas("A small neural network learning to separate two groups of points", {
    step() { if (n > 900) { if (!still) fresh(); return; }
      for (let k = 0; k < 4; k++) { n++; let L = 0; const dV = V.map(() => 0), dW = W.map(() => [0, 0]), dB = V.map(() => 0); let dC = 0;
        for (const [x, y, t] of pts) { const h = hid(x, y), p = say(h), e = p - t; L -= Math.log(Math.max(1e-6, t ? p : 1 - p)); dC += e; h.forEach((v, i) => { dV[i] += e * v; const q = e * V[i] * (1 - v * v); dW[i][0] += q * x; dW[i][1] += q * y; dB[i] += q; }); }
        const r = 1.2 / N; c -= r * dC; V.forEach((_, i) => { V[i] -= r * dV[i]; W[i][0] -= r * dW[i][0]; W[i][1] -= r * dW[i][1]; b[i] -= r * dB[i]; }); loss = L / N; }
      out.textContent = `Step ${n}, error ${loss.toFixed(2)}`; },
    draw(g, w, h) { const s = Math.max(w, h) / 22, m = Math.min(w, h) / 2; for (let x = 0; x < w; x += s) for (let y = 0; y < h; y += s) { const p = say(hid((x + s / 2 - w / 2) / m, (y + s / 2 - h / 2) / m)); g.fillStyle = `rgb(${22 + 118 * p} ${22 + 80 * p} ${30 + 208 * p})`; g.fillRect(x, y, s + 1, s + 1); }
      for (const [x, y, t] of pts) { g.beginPath(); g.arc(w / 2 + x * m, h / 2 + y * m, 3, 0, 7); g.fillStyle = t ? "#fff" : "#0a0a0c"; g.fill(); g.strokeStyle = t ? "#0a0a0c" : "#a99be0"; g.stroke(); } },
  });
};
