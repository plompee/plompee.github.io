// What makes the project board readable: the data that travels between the parts,
// and a small mechanism on every part that shows its job.
import { T, V, add, slab, flat, print, rubik, mat, glow, many, put, cube, ease } from "./parts.js?v=36";
import { clamp } from "./common.js?v=36";

// A label that rides the copper. One mesh per text, made when it is first needed.
export const packets = (scene) => {
  const made = {}; let now = null;
  return {
    show(text, at, size, { held = 0 } = {}) {
      const key = text + held, m = (made[key] ||= (() => { const l = print(text, 1.12, held ? "#f4efe2" : "#120c02", { back: held ? "#5b6059" : "#ffd27a", font: rubik, up: true }); l.rotation.x = -.72; l.renderOrder = 9; l.material.depthTest = false; scene.add(l); return l; })());
      if (now !== m) { if (now) now.visible = false; now = m; } const half = m.userData.w / 2, room = 10.6 - half; m.visible = size > .02; m.position.set(clamp(at.x, -room, room), at.y, at.z); m.scale.setScalar(Math.max(.02, size)); m.material.opacity = clamp(size * 1.6);
    },
    hide() { if (now) now.visible = false; now = null; },
  };
};

// Each returns a function that is given the part's working time in seconds.
const paper = mat(0xf6f1e4, .55), ink = mat(0x17130c, .5), mint = glow(0x5dffa0);
const jobs = {
  // The caller's voice.
  voice: (g) => { const b = many(cube, ink, Array.from({ length: 13 }, () => [0, 0, 0])); g.add(b); return (t) => { for (let i = 0; i < 13; i++) put(b, i, (i - 6) * .32, .75, .1, .17, .12 + Math.abs(Math.sin(t * 7 + i * .9) * Math.sin(t * 2.3 + i * .4)) * 1.7, .17); b.instanceMatrix.needsUpdate = true; }; },
  // Thinking: the star turns while words come out one by one.
  claude: (g) => { const s = new T.Group(); s.position.set(-1.1, .85, 0); g.add(s); for (let i = 0; i < 4; i++) add(s, cube, ink, 0, 0, 0).rotation.y = i * Math.PI / 4; s.children.forEach((c) => c.scale.set(1.9, .22, .2)); const w = many(cube, ink, Array.from({ length: 5 }, () => [0, -9, 0])); g.add(w); return (t) => { s.rotation.y = t * 1.8; for (let i = 0; i < 5; i++) { const k = clamp(t * 3.2 - i * .8); put(w, i, .35 + (i % 3) * .72, .45, -.35 + Math.floor(i / 3) * .7, Math.max(.01, k * [.6, .5, .62, .55, .4][i]), .16, .26); } w.instanceMatrix.needsUpdate = true; }; },
  // Several models, one above another, each taking its turn.
  models: (g) => { const l = [0, 1, 2].map(() => add(g, flat(2.5, 1.7, .16, .3), paper)); return (t) => l.forEach((m, i) => { m.position.set(.2, .35 + i * ease(t * 1.6) * .52 + Math.max(0, Math.sin(t * 4 - i * 1.6)) * .12, 0); }); },
  // A gate checks what arrives, then opens.
  rules: (g) => { for (const x of [-1.9, 1.9]) add(g, cube, ink, x, .8, .2).scale.set(.22, 1.5, .22); const bar = add(g, cube, paper, 0, .8, .2), scan = add(g, cube, mint, 0, .1, .2); scan.scale.set(3.6, .05, .1); bar.scale.set(3.6, .26, .14); return (t, held) => { scan.position.z = Math.sin(t * 5) * 1.1; scan.visible = t < 1.7; const k = held ? 0 : ease((t - 1.6) / .5); bar.position.y = .8 + k * .9; bar.rotation.z = held && t > 1.6 ? Math.sin(t * 40) * .03 * Math.max(0, 2.2 - t) : 0; }; },
  // Records stack up.
  store: (g) => { const l = [0, 1, 2, 3].map(() => add(g, new T.CylinderGeometry(1.05, 1.05, .3, 40), paper)); return (t) => l.forEach((m, i) => { const k = ease(t * 1.7 - i * .55); m.visible = k > 0; m.position.set(.3, .2 + i * .37 + (1 - k) * 2.2, 0); }); },
  // The lens walks towards the best match.
  search: (g) => { const d = many(new T.CylinderGeometry(.11, .11, .1, 12), ink, Array.from({ length: 28 }, (_, i) => [(i % 7 - 3) * .62, .08, (Math.floor(i / 7) - 1.5) * .68])), l = new T.Group(); g.add(d, l); const r = add(l, new T.TorusGeometry(.55, .1, 10, 36), paper); r.rotation.x = Math.PI / 2; const h = add(l, cube, paper, .72, 0, .72); h.scale.set(.75, .16, .16); h.rotation.y = -Math.PI / 4; const at = [[-1.86, 1.02], [-.62, .34], [.62, -.34], [1.24, -1.02]]; return (t) => { const n = Math.min(2.999, t * 1.5), i = Math.floor(n), k = ease((n - i) * 1.5); l.position.set(at[i][0] + (at[i + 1][0] - at[i][0]) * k, .45, at[i][1] + (at[i + 1][1] - at[i][1]) * k); }; },
  // Pages turn.
  files: (g) => { const l = [0, 1, 2, 3].map((i) => { const h = new T.Group(); h.position.set(0, .16 + i * .05, 0); g.add(h); add(h, cube, i % 2 ? paper : mat(0xe4ddca, .6), .85, 0, 0).scale.set(1.6, .05, 2.1); return h; }); return (t) => l.forEach((h, i) => { h.rotation.z = ease(t * 1.3 - (3 - i) * .5) * Math.PI * (i ? 1 : 0); }); },
  // An envelope opens and the letter comes out.
  mail: (g) => { add(g, cube, paper, 0, .2, .1).scale.set(2.9, .2, 1.9); const f = new T.Group(); f.position.set(0, .32, -.85); g.add(f); add(f, cube, ink, 0, 0, .55).scale.set(2.9, .06, 1.1); const l = add(g, cube, mat(0xffffff, .6), 0, .2, 0); l.scale.set(2.4, .06, 1.5); return (t) => { f.rotation.x = -ease(t * 1.4) * 2.3; const k = ease(t * 1.2 - .5); l.position.set(0, .34 + k * .7, .1 - k * 1.1); l.rotation.x = k * .7; }; },
  // Someone stands up and nods.
  person: (g) => { const b = add(g, new T.CylinderGeometry(.42, .85, 1, 32), ink), h = add(g, new T.SphereGeometry(.46, 28, 20), paper); return (t) => { const k = ease(t * 1.8); b.position.set(0, -.4 + k * .95, 0); h.position.set(0, .2 + k * 1.4, t > 1.2 && t < 2.4 ? Math.max(0, Math.sin((t - 1.2) * 10)) * .28 : 0); }; },
  // A globe turns.
  web: (g) => { const s = new T.Group(); s.position.y = 1.05; g.add(s); for (let i = 0; i < 4; i++) add(s, new T.TorusGeometry(.95, .055, 8, 44), ink).rotation.y = i * Math.PI / 4; add(s, new T.TorusGeometry(.95, .055, 8, 44), ink).rotation.x = Math.PI / 2; s.rotation.z = .35; return (t) => { s.rotation.y = t * 1.6; }; },
};
export const job = (id, chip) => { const g = new T.Group(); g.position.set(.9, .6, -.15); g.visible = false; chip.add(g); const run = jobs[id](g); let size = 0; return (on, t, dt, held) => { size += ((on ? 1 : 0) - size) * Math.min(1, dt * 9); g.visible = size > .03; if (g.visible) { g.scale.setScalar(size * .92); run(t, held); } }; };

// Where a signal is on the way from one part to the next, k from 0 to 1. Lines run from a part to the processor.
export const along = (line, k) => { const L = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1])); let d = clamp(k) * L.reduce((a, b) => a + b, 0); for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const f = d / L[i]; return V(line[i][0] + (line[i + 1][0] - line[i][0]) * f, 1.6, line[i][1] + (line[i + 1][1] - line[i][1]) * f); } d -= L[i]; } };
