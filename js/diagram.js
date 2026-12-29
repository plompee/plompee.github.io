// The board as a working diagram: ten parts, wired together through the processor.
// Every project lights the parts it uses, in order. The steps are `run` in content.js.
import { T, V, add, chip, processor, board, copper, bundle, screen, paint, pane, rubik, glow, ease } from "./parts.js?v=34";
import { packets, job, along } from "./packets.js?v=34";
import { clamp, still } from "./common.js?v=34";
const P = [
  { id: "voice", n: "VOICE", s: "phone calls", x: -7.5, z: -7.4, i: "M6 3h3l2 5-2.5 1.500a11 11 0 0 0 5 5L15 12l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3" },
  { id: "claude", n: "CLAUDE", s: "language model", x: 0, z: -7.4, i: "M12 3v18M3 12h18M5.600 5.600l12.800 12.800M18.400 5.600L5.600 18.400" },
  { id: "models", n: "MODELS", s: "other AI models", x: 7.5, z: -7.4, i: "M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5" },
  { id: "rules", n: "RULES", s: "checked in code", x: -7.5, z: -2.45, i: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5" },
  { id: "store", n: "STORAGE", s: "bookings, records", x: 7.5, z: -2.45, i: "M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0" },
  { id: "search", n: "SEARCH", s: "written by hand", x: -7.5, z: 2.45, i: "M17 10.500a6.500 6.500 0 1 1-13 0 6.500 6.500 0 0 1 13 0M15.500 15.500L21 21" },
  { id: "files", n: "FILES", s: "PDF, Markdown", x: 7.5, z: 2.45, i: "M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7" },
  { id: "mail", n: "MAIL", s: "in and out", x: -7.5, z: 7.4, i: "M3 5h18v14H3zM3 6l9 7 9-7" },
  { id: "person", n: "PERSON", s: "has the last word", x: 0, z: 7.4, i: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21c0-9 16-9 16 0" },
  { id: "web", n: "WEB", s: "browser, job boards", x: 7.5, z: 7.4, i: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18" },
];
const STEP = 4, TRAVEL = 1.35; // seconds a part works, and how much of that its data spends on the way

export const diagram = (scene, { projects, onStep, open, say }) => {
  const face = (p, mode) => paint(600, 390, (q, W, H) => {
    const ink = mode === 2 ? "#120c02" : mode ? "#f4efe2" : "#8d958d"; if (mode === 2) { q.fillStyle = "#ffbe55"; q.fillRect(0, 0, W, H); } else { q.fillStyle = mode ? "#171b18" : "#0a0d0c"; q.fillRect(0, 0, W, H); }
    q.save(); q.translate(38, 42); q.scale(6.4, 6.4); q.lineWidth = 1.9; q.lineCap = q.lineJoin = "round"; q.strokeStyle = mode === 1 ? "#ffbe55" : ink; q.stroke(new Path2D(p.i)); q.restore();
    q.fillStyle = ink; q.font = rubik(98); q.fillText(p.n, 38, 298, W - 70); q.font = rubik(46, 500); q.fillText(p.s, 40, 356, W - 70);
  });
  board(scene, 60, -44, 34, [[0, 0, 5, 7], [0, -13, 6, 2], ...P.map((p) => [p.x, p.z, 3, 2.1])]);
  const cpu = processor(scene); cpu.c.scale.setScalar(.56);
  const parts = P.map((p) => {
    const g = chip(scene, p.x, p.z, 5, 3.3), maps = [0, 1, 2].map((m) => face(p, m)), top = add(g, pane(4.7, 3.05, .24), glow(0xffffff, { map: maps[0] }), 0, .575, 0); top.rotation.x = -Math.PI / 2; top.userData.part = p.id;
    const s = Math.sign(p.x), t = Math.sign(p.z), far = Math.abs(p.z) > 5;
    const line = !s ? [[0, t * 5.75], [0, t * 2.7]] : far ? [[s * 5, t * 6.7], [s * 4.1, t * 6.7], [s * 2.05, t * 4.6], [s * 2.05, t * 2.7]] : [[s * 5, t * 2.45], [s * 4.1, t * 2.45], [s * 3.2, t * 1.55], [s * 2.7, t * 1.55]];
    const w = copper(bundle(line, 5, .2), .1); scene.add(w); return { p, g, top, maps, w, line, work: job(p.id, g), mode: -1, lift: 0 };
  });
  const by = Object.fromEntries(parts.map((p) => [p.p.id, p])), tv = screen(scene, 10, 0, .1, -12.2, -.3);
  const data = packets(scene), light = V(0, 5, 4); let r = -1, k = 0, t = 0, flash = 0; const focus = V(0, 0, 0);
  const choose = (i) => { if (i === r) return; r = i; k = 0; t = 0; tv.show(projects[r].media, !projects[r].still && !still); onStep(r, k); };
  const whole = (i) => [V(0, 0, -4.4), i % 2 ? .15 : -.15, .92, 24, 20.5, [V(0, 0, -3), i % 2 ? .13 : -.13, .76, 24.5, 18]];
  const lidAt = { hero: [0, 0, 0], open: [5, -4.4, .95] }, gone = [13, -9, 1.2], shut = [0, 0, 0], l = [0, 0, 0];
  return {
    views: { hero: [V(0, .3, .1), -.42, .92, 7.4, 6.2], open: [V(0, 2, -.8), .36, .52, 6.6, 8], die: [V(0, .5, 0), -.12, 1.12, 3.8, 3.8], parts: [V(0, 0, -1), .16, .98, 24, 17], ...Object.fromEntries(projects.map((_, i) => ["p" + i, whole(i)])) },
    focus, light, pause: tv.pause, play: tv.play, flash: () => { flash = 1; },
    tap(ray) {
      if (ray.intersectObject(tv.m)[0]) return open(projects[r].id);
      const h = ray.intersectObjects(parts.map((p) => p.top))[0]; if (!h) return void (flash = 1); const id = h.object.userData.part, i = projects[r].run.findIndex((s) => s[0] === id);
      if (i >= 0) { k = i; t = 0; onStep(r, k); } say(`${by[id].p.n[0] + by[id].p.n.slice(1).toLowerCase()}: ${projects.filter((p) => p.run.some((s) => s[0] === id)).map((p) => p.name).join(", ")}`);
    },
    tick(time, dt, { from, to, mix }) {
      const near = mix < .5 ? from : to, at = near[0] === "p" && near !== "parts" ? +near.slice(1) : -1; if (at >= 0) choose(at); else if (r < 0) choose(0);
      if (!still) t += dt; if (t > STEP) { t = 0; if (++k >= projects[r].run.length) { k = 0; if (at < 0) choose((r + 1) % projects.length); } onStep(r, k); }
      const steps = projects[r].run, here = steps[k][0], next = steps[k + 1]?.[0], quiet = near === "hero" || near === "open" || near === "die", q = clamp((t - STEP + TRAVEL) / TRAVEL); flash = Math.max(0, flash - dt * .8);
      // Starting up: the current reaches one part after another.
      const awake = (i) => still || time > .9 + i * .17;
      parts.forEach((o, i) => {
        const id = o.p.id, fresh = !still && time < 6 ? Math.exp(-Math.max(0, time - .9 - i * .17) * 2.2) * awake(i) : 0, on = awake(i) && !quiet && id === here, mode = !awake(i) ? 0 : fresh > .55 && quiet ? 2 : on ? 2 : steps.some((s) => s[0] === id) ? 1 : 0; if (mode !== o.mode) { o.mode = mode; o.top.material.map = o.maps[mode]; }
        const e = still ? 1 : Math.min(1, dt * 7); o.lift += ((on ? .75 : 0) - o.lift) * e; o.g.position.y = o.lift; o.w.u.lit.value += ((!awake(i) ? -.2 : on ? .8 : mode ? .3 : -.08) + flash + fresh * .8 - o.w.u.lit.value) * e; o.w.u.head.value = flash > 0 ? flash : !still && time < 6 && !awake(i) ? 1 - clamp((time - .3 - i * .17) / .6) : -9;
        o.work(on, still ? 9 : t, dt, id === "rules" && steps[k][2][0] === "!");
      });
      if (next && next !== here && q > 0) { if (q < .5) by[here].w.u.head.value = q * 2; else by[next].w.u.head.value = 2 - q * 2; }
      // The data itself: it rises from the part that made it, crosses the processor and lands on the next one.
      const held = steps[k][2][0] === "!", text = steps[k][2].replace("!", ""), a0 = by[here], size = quiet ? 0 : still ? 1 : ease((t - .7) / .4), hover = V(a0.p.x, 4.3, a0.p.z - 1.1); let spot = hover;
      if (quiet) data.hide(); else {
        if (next && next !== here && q > 0) { const j = ease(q), b0 = by[next], on = j < .5 ? along(a0.line, j * 2) : along(b0.line, 2 - j * 2), lift = Math.min(1, Math.min(q, 1 - q) * 7); spot = (q < .5 ? hover : V(b0.p.x, 4.3, b0.p.z - 1.1)).lerp(on, lift); data.show(text, spot, 1 - ease((q - .9) / .1) * .9, { held }); }
        else data.show(text, hover, size * (next ? 1 : 1 - ease((t - STEP + .4) / .4)), { held });
      }
      light.set(quiet ? 3 * Math.sin(time * .5) : spot.x * .8, quiet ? 5 : 4.6, quiet ? 4 : spot.z + 2);
      // While a project runs, the camera leans towards the part that is working.
      focus.lerp(at >= 0 ? V(by[here].p.x * .13, 0, by[here].p.z * .08) : V(0, 0, 0), Math.min(1, dt * 1.6));
      const a = lidAt[from] || (from === "die" ? gone : shut), b = lidAt[to] || (to === "die" ? gone : shut), e = still ? 1 : Math.min(1, dt * 5.5); for (let i = 0; i < 3; i++) l[i] += (a[i] + (b[i] - a[i]) * mix - l[i]) * e;
      cpu.lid.position.set(0, .94 + l[0] + (l[0] > .3 ? Math.sin(time * 1.1) * .12 : 0), l[1]); cpu.lid.rotation.x = l[2]; cpu.lid.visible = l[0] < 12; { const n = cpu.blocks.length, b = cpu.blocks[still ? 2 : Math.floor(time / .9) % n], f = cpu.frame, u = still ? 1 : Math.min(1, dt * 9); f.position.x += ((b[1] + b[3] / 2 - .5) * 5.4 - f.position.x) * u; f.position.z += ((b[2] + b[4] / 2 - .5) * 5.4 - f.position.z) * u; f.scale.x += (b[3] * 5.4 - .06 - f.scale.x) * u; f.scale.z += (b[4] * 5.4 - .06 - f.scale.z) * u; f.visible = l[0] > .5; }
      cpu.die.emissiveIntensity = .7 + .5 * Math.sin(time * 3) * Math.sin(time * 1.7);
    },
  };
};
