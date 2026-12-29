// A pile of skill labels you can throw. Each label is a rod: two points held at a fixed
// distance, with round ends. Positions are solved directly (Verlet), no physics library.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Closest points of two segments, as positions 0..1 along each.
function closest(a, b) {
  const ux = a.x2 - a.x1, uy = a.y2 - a.y1, vx = b.x2 - b.x1, vy = b.y2 - b.y1, wx = a.x1 - b.x1, wy = a.y1 - b.y1;
  const A = ux * ux + uy * uy || 1e-6, B = ux * vx + uy * vy, C = vx * vx + vy * vy || 1e-6, D = ux * wx + uy * wy, E = vx * wx + vy * wy, den = A * C - B * B;
  let s = den > 1e-6 * A * C ? clamp((B * E - C * D) / den, 0, 1) : .5, t = clamp((B * s + E) / C, 0, 1);
  s = clamp((B * t - D) / A, 0, 1);
  return [s, t];
}

export function startPile(box, nodes) {
  let W = 0, H = 0, bodies = [], raf = 0, calm = 0, visible = false, held = null, started = false;
  const measure = () => { W = box.clientWidth; H = box.clientHeight; };
  const build = () => {
    measure();
    let row = 0;
    bodies = nodes.map((el, i) => {
      const w = el.offsetWidth, h = el.offsetHeight, r = h / 2, L = Math.max(1, w - h), x = r + ((i * 0.381966) % 1) * Math.max(0, W - w), y = -h * 1.6 * ++row, tilt = ((i * 7) % 5 - 2) * .05;
      const b = { el, w, h, r, L, x1: x, y1: y, x2: x + L * Math.cos(tilt), y2: y + L * Math.sin(tilt) };
      return Object.assign(b, { px1: b.x1, py1: b.y1, px2: b.x2, py2: b.y2 });
    });
  };
  const push = (b, k, nx, ny) => { // moves the point at position k along the rod
    const a = 1 - k, m = a * a + k * k;
    b.x1 += nx * a / m; b.y1 += ny * a / m; b.x2 += nx * k / m; b.y2 += ny * k / m;
  };
  const step = () => {
    let motion = 0;
    for (const b of bodies) {
      for (const n of ["1", "2"]) {
        const vx = clamp(b["x" + n] - b["px" + n], -26, 26) * .985, vy = clamp(b["y" + n] - b["py" + n], -26, 26) * .985;
        b["px" + n] = b["x" + n]; b["py" + n] = b["y" + n];
        b["x" + n] += vx; b["y" + n] += vy + .55;
        motion = Math.max(motion, Math.abs(vx), Math.abs(vy));
      }
      // Labels prefer to stay readable, so a tilted one is nudged level.
      const lean = clamp((b.y2 - b.y1) / b.L, -1, 1), flip = b.x2 < b.x1 ? 3 : 1;
      b.y1 += lean * .6 * flip; b.y2 -= lean * .6 * flip;
      if (b.x2 < b.x1) { b.x1 -= .3; b.x2 += .3; }
    }
    if (held) push(held.b, held.k, (held.x - (held.b.x1 + (held.b.x2 - held.b.x1) * held.k)) * .3, (held.y - (held.b.y1 + (held.b.y2 - held.b.y1) * held.k)) * .3);
    for (let turn = 0; turn < 10; turn++) {
      for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i], b = bodies[j], [s, t] = closest(a, b);
        let dx = b.x1 + (b.x2 - b.x1) * t - a.x1 - (a.x2 - a.x1) * s, dy = b.y1 + (b.y2 - b.y1) * t - a.y1 - (a.y2 - a.y1) * s, d = Math.hypot(dx, dy);
        const gap = a.r + b.r + 3;
        if (d >= gap) continue;
        if (d < .5) { dx = (b.x1 + b.x2 - a.x1 - a.x2) || .1; dy = (b.y1 + b.y2 - a.y1 - a.y2) || 1; const n = Math.hypot(dx, dy); dx /= n; dy /= n; d = 0; } else { dx /= d; dy /= d; }
        const m = (gap - d) * .46;
        push(a, s, -dx * m, -dy * m); push(b, t, dx * m, dy * m);
      }
      for (const b of bodies) {
        const dx = b.x2 - b.x1, dy = b.y2 - b.y1, d = Math.hypot(dx, dy) || 1, m = (d - b.L) / d / 2;
        b.x1 += dx * m; b.y1 += dy * m; b.x2 -= dx * m; b.y2 -= dy * m;
        for (const n of ["1", "2"]) {
          b["x" + n] = clamp(b["x" + n], b.r, Math.max(b.r, W - b.r));
          if (b["y" + n] > H - b.r) { b["y" + n] = H - b.r; b["px" + n] += (b["x" + n] - b["px" + n]) * .12; }
        }
      }
    }
    return motion;
  };
  const paint = () => { for (const b of bodies) b.el.style.transform = `translate(${((b.x1 + b.x2 - b.w) / 2).toFixed(1)}px,${((b.y1 + b.y2 - b.h) / 2).toFixed(1)}px) rotate(${Math.atan2(b.y2 - b.y1, b.x2 - b.x1).toFixed(4)}rad)`; };
  let last = 0, debt = 0;
  const frame = (now) => {
    raf = 0;
    debt = Math.min(50, debt + now - last); last = now;
    let motion = 9;
    while (debt >= 16) { motion = step(); debt -= 16; }
    paint();
    calm = motion < .75 && !held ? calm + 1 : 0;
    if (calm < 50) run();
  };
  const run = () => { if (!raf && visible) { last = last && performance.now() - last < 100 ? last : performance.now(); raf = requestAnimationFrame(frame); } };
  const wake = () => { calm = 0; run(); };

  const at = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  let moved = false, start = [0, 0];
  box.addEventListener("pointerdown", (e) => {
    const b = bodies.find((x) => x.el === e.target.closest("button"));
    moved = false;
    if (!b || e.button) return;
    const [x, y] = start = at(e), k = clamp(((x - b.x1) * (b.x2 - b.x1) + (y - b.y1) * (b.y2 - b.y1)) / (b.L * b.L), 0, 1);
    held = { b, k, x, y, id: e.pointerId }; wake();
  });
  addEventListener("pointermove", (e) => {
    if (!held || e.pointerId !== held.id) return;
    [held.x, held.y] = at(e);
    if (Math.hypot(held.x - start[0], held.y - start[1]) > 7) moved = true;
    wake();
  });
  for (const type of ["pointerup", "pointercancel"]) addEventListener(type, () => { held = null; });
  box.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !started && e.intersectionRatio > .25) { started = true; build(); box.classList.add("live"); }
    if (visible && started) wake();
  }, { threshold: [0, .3] }).observe(box);
  addEventListener("resize", () => {
    if (!started || (box.clientWidth === W && box.clientHeight === H)) return;
    const old = W; measure();
    for (const b of bodies) {
      const w = b.el.offsetWidth, h = b.el.offsetHeight, k = W / old;
      Object.assign(b, { w, h, r: h / 2, L: Math.max(1, w - h) });
      for (const n of ["x1", "x2", "px1", "px2"]) b[n] *= k;
    }
    wake();
  });
}
