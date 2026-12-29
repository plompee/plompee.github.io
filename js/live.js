// The live panels: a sort whose source code lights up as it runs, a route
// search on a map you can edit, and a small network learning from scratch.
import { el, clamp, still } from "./common.js?v=39";
const loops = [];
const loop = (box, draw) => { let on = false; new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(box); loops.push((t) => on && draw(t)); draw(0); };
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
/* Quicksort. The page prints this source and marks the line that is running. */
export const source = `function sort(a, lo, hi) {
  if (lo >= hi) return;
  const pivot = a[hi];
  let i = lo;
  for (let j = lo; j < hi; j++) {
    if (a[j] < pivot) {
      swap(a, i, j);
      i++;
    }
  }
  swap(a, i, hi);
  sort(a, lo, i - 1);
  sort(a, i + 1, hi);
}`.split("\n");
function* sort(a, lo, hi, done) {
  yield [1, lo, hi]; if (lo >= hi) { if (lo === hi) done.add(lo); return; }
  const pivot = a[hi]; yield [2, hi, hi]; let i = lo;
  for (let j = lo; j < hi; j++) { yield [5, j, hi]; if (a[j] < pivot) { [a[i], a[j]] = [a[j], a[i]]; yield [6, i, j]; i++; } }
  [a[i], a[hi]] = [a[hi], a[i]]; done.add(i); yield [10, i, hi];
  yield [11, lo, i]; yield* sort(a, lo, i - 1, done); yield [12, i, hi]; yield* sort(a, i + 1, hi, done);
}
export const sorter = (lines, out) => {
  let a, done, it, now, n, rest;
  const fresh = () => { a = Array.from({ length: 44 }, (_, i) => i + 1); for (let i = 43; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } done = new Set(); it = sort(a, 0, 43, done); now = [0, -1, -1]; n = 0; rest = 0; };
  fresh();
  const box = canvas("Bars being sorted by quicksort", {
    step() { if (rest) { if (!still && --rest === 0) fresh(); return; } const r = it.next(); if (r.done) { now = [-1, -1, -1]; rest = 70; out.textContent = `Sorted 44 numbers in ${n} steps`; } else { now = r.value; n++; out.textContent = `Step ${n}`; } lines.forEach((l, i) => l.classList.toggle("on", i === now[0])); },
    draw(g, w, h) { g.clearRect(0, 0, w, h); const s = w / a.length; a.forEach((v, i) => { g.fillStyle = i === now[2] ? "#fff" : i === now[1] ? "#5dffa0" : done.has(i) ? "#e9b04a" : "#4b5650"; const t = v / 44 * (h - 6); g.fillRect(i * s + 1, h - t, s - 2, t); }); },
  });
  box.addEventListener("click", fresh); return box;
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
      for (let i = 0; i < cols * rows; i++) put(i, wall.has(i) ? "#46504b" : "#141a18"); done.forEach((i) => put(i, "#5b431a")); open.forEach((i) => put(i, "#e9b04a")); path.forEach((i) => put(i, "#fff")); put(begin, "#fff", 0); put(goal, "#fff", 0); },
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
    draw(g, w, h) { const s = Math.max(w, h) / 22, m = Math.min(w, h) / 2; for (let x = 0; x < w; x += s) for (let y = 0; y < h; y += s) { const p = say(hid((x + s / 2 - w / 2) / m, (y + s / 2 - h / 2) / m)); g.fillStyle = `rgb(${17 + 195 * p} ${24 + 132 * p} ${21 + 36 * p})`; g.fillRect(x, y, s + 1, s + 1); }
      for (const [x, y, t] of pts) { g.beginPath(); g.arc(w / 2 + x * m, h / 2 + y * m, 3, 0, 7); g.fillStyle = t ? "#fff" : "#0a0d0c"; g.fill(); g.strokeStyle = t ? "#0a0d0c" : "#9fb0a7"; g.stroke(); } },
  });
};
