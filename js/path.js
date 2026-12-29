// Dima's path as a board: scrolling carries the current from the start to an empty socket.
// Each stage is a part, in the order of `stages` in content.js.
import { T, V, M, add, flat, slab, print, lay, chip, processor, board, copper, bundle, screen, paint, pane, rubik, glow, mat, many, cube, ease } from "./parts.js?v=34";
import { clamp, still } from "./common.js?v=34";
const NAMES = ["POWER INPUT", "BATTERY", "RIBBON CABLE", "MEMORY STICKS", "COOLER", "SIGNAL CHIP", "PROCESSOR", "SCREENS"];
const PICS = ["plomp-agent", "receptionist", "london-ops", "usedto", "glassbox", "smallworld", "hijack", "handbook", "inbox", "jobscout"];

export const pathBoard = (scene) => {
  const G = 17, Z = (i) => -i * G, X = (i) => [0, -3, 0, 3, -3, 3, 0, 0, 0][i], n = 9;
  const busy = [...Array.from({ length: n }, (_, i) => [X(i), Z(i), 6.4, 5.6]), [0, Z(4), 4.6, 80]];
  board(scene, 46, Z(2) + 2.4, 26, busy, 0x04070b); board(scene, 46, Z(n) - 22, Z(2) - 2.4, busy, 0x050806);
  // One wire through everything.
  const line = [[0, 3]]; for (let i = 0; i < n - 1; i++) { const a = X(i), b = X(i + 1), z = Z(i) - G / 2, d = Math.abs(b - a) / 2; line.push([a, z + d], [b, z - d]); } line.push([0, Z(8) + 3]);
  const pts = line.filter((p, i) => !i || Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) > .01), power = copper(bundle(pts, 5, .32), .17, .02, 1); scene.add(power);
  const at = (z) => { let len = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (z >= b[1]) return len + L * (a[1] - z) / (a[1] - b[1]); len += L; } return len; };
  const box = (i) => { const g = new T.Group(); g.position.set(X(i), 0, Z(i)); scene.add(g); return g; }, lamps = [], live = [];
  const tag = (i, a, b) => { const m = print(a, .74, "#f2f4ee", { font: rubik }); lay(scene, m, X(i) - (i ? 1.25 + m.userData.w / 2 : 0), .03, Z(i) + 5.5); const l = add(scene, new T.CylinderGeometry(.2, .2, .16, 20), glow(0x26332c), X(i) + 4.6, .1, Z(i) + 4.2); lamps.push(l); };
  NAMES.forEach((s, i) => tag(i, s));
  { // 0 power input, with a blue and yellow ring
    const g = box(0); add(g, flat(8.4, 8.4, .6, 1.2), M.dark, 0, .3, 0); add(g, new T.CylinderGeometry(3.7, 3.8, .7, 64), M.lid, 0, .9, 0);
    for (const [c, a] of [[0x2f7fd6, 0], [0xffcf3a, Math.PI]]) { const m = mat(c, .4, 0, { emissive: c, emissiveIntensity: .1 }), t = add(g, new T.TorusGeometry(2.9, .22, 14, 60, Math.PI), m, 0, 1.3, 0); t.rotation.set(-Math.PI / 2, 0, a); live[0] = [...(live[0] || []), m]; }
    const b = live.press = add(g, new T.CylinderGeometry(2.35, 2.45, .5, 64), M.black, 0, 1.35, 0), icon = add(g, new T.PlaneGeometry(3, 3), glow(0x59645d, { transparent: true, depthWrite: false, map: paint(256, 256, (q) => { q.strokeStyle = "#fff"; q.lineWidth = 24; q.lineCap = "round"; q.beginPath(); q.arc(128, 136, 76, -1.05, Math.PI + 1.05); q.stroke(); q.beginPath(); q.moveTo(128, 34); q.lineTo(128, 120); q.stroke(); }) }), 0, 1.62, 0); icon.rotation.x = -Math.PI / 2; live.icon = icon;
    }
  { // 1 battery
    const g = box(1); add(g, flat(8.6, 6.6, .5, .5), M.dark, 0, .25, .3); const cells = []; for (const z of [-1.25, 1.25]) { const c = add(g, new T.CylinderGeometry(1.12, 1.12, 7, 40), mat(0x1c4a3a, .35, .2), -.1, 1.35, z); c.rotation.z = Math.PI / 2; const e = add(g, new T.CylinderGeometry(1.13, 1.13, .5, 40), M.steel, -3.7, 1.35, z); e.rotation.z = Math.PI / 2; const p = add(g, new T.CylinderGeometry(.45, .45, .5, 24), M.gold, 3.6, 1.35, z); p.rotation.z = Math.PI / 2; }
    const w = lay(g, print("MEDICINES", .95, "#eef3ec", { font: rubik }), 0, 2.53, 1.35), c = glow(0x2b5a45); add(g, new T.BoxGeometry(1.5, .06, .48), c, 0, 2.48, -1.25); add(g, new T.BoxGeometry(.48, .06, 1.5), c, 0, 2.485, -1.25); live[1] = c;
    live.charge = Array.from({ length: 6 }, (_, i) => { const m = glow(0x18241d); add(g, flat(1.05, .5, .2, .12), m, -3.1 + i * 1.24, .55, 2.72 + .2); return m; }); }
  { // 2 the cable between two boards
    const g = box(2), curve = []; const n = 14, cols = [0x2f7fd6, 0xffcf3a, 0xe9ece6]; for (let i = 0; i < n; i++) { const x = -3 + i * 6 / (n - 1); const c = new T.CatmullRomCurve3([V(x, .7, 4.2), V(x, 1.2, 3.2), V(x, 2.6, 0), V(x, 1.2, -3.2), V(x, .7, -4.2)]); add(g, new T.TubeGeometry(c, 30, .19, 8), mat(cols[i < 5 ? 0 : i < 9 ? 1 : 2], .5)); }
    for (const s of [-1, 1]) { add(g, flat(7.6, 1.5, 1.1, .2), M.black, 0, .6, s * 4.1); g.add(many(cube, M.gold, Array.from({ length: 14 }, (_, i) => [-3 + i * 6 / 13, 1.18, s * 4.1, .2, .06, .8]))); }
    lay(scene, print("UKRAINE", 1.05, "#8db9ea", { font: rubik }), -8.2, .03, Z(2) + 4.2); lay(scene, print("BRITAIN", 1.05, "#dfe4dc", { font: rubik }), 8, .03, Z(2) - 4.2);
    live.runner = ["Привіт", "Hello", "Cześć"].map((t) => lay(g, print(t, .95, "#120c02", { back: "#ffbe55", font: rubik }), 0, 3, 0)); }
  { // 3 memory sticks
    const g = box(3); ["Programming", "Databases", "Design", "Projects"].forEach((t, i) => { const z = 2.9 - i * 2, s = new T.Group(); s.position.set(0, 0, z); g.add(s); add(s, flat(9.4, .8, .6, .15), M.black, 0, .3, 0); s.rotation.x = 0; const b = new T.Group(); b.position.y = .4; b.rotation.x = -.5; s.add(b); add(b, slab(8.8, 2.3, .16, .16), mat(0x12352a, .5), 0, 1.25, 0); b.add(many(cube, M.gold, Array.from({ length: 24 }, (_, k) => [-4 + k * .35, .2, .09, .22, .32, .03]))); const m = glow(0x2a312c, { map: paint(900, 170, (q, W, H) => { q.fillStyle = "#fff"; q.fillRect(0, 0, W, H); q.fillStyle = "#070908"; q.font = rubik(112); q.textBaseline = "middle"; q.textAlign = "center"; q.fillText(t, W / 2, H * .54); }) }); add(b, pane(7.6, 1.36, .14), m, 0, 1.42, .1); (live.ram ||= []).push(m); }); }
  { // 4 cooler
    const g = box(4); add(g, flat(8.4, 8.4, .4, .5), M.dark, 0, .2, 0); g.add(many(cube, M.lid, Array.from({ length: 17 }, (_, i) => [-3.6 + i * .45, 1.35, 0, .13, 1.9, 7.4]))); const ring = add(g, new T.TorusGeometry(3.45, .3, 14, 60), M.black, 0, 2.7, 0); ring.rotation.x = Math.PI / 2; const f = live.fan = new T.Group(); f.position.y = 2.7; g.add(f); add(f, new T.CylinderGeometry(.95, .95, .55, 32), M.black); for (let i = 0; i < 7; i++) { const a = new T.Group(); a.rotation.y = i * Math.PI * 2 / 7; f.add(a); const b = add(a, flat(2.4, 1.35, .09, .4), mat(0xd9dcd6, .5), 1.95, 0, 0); b.rotation.x = .5; } const hot = live.heat = many(cube, glow(0xff9a3a), Array.from({ length: 16 }, () => [0, -9, 0])); g.add(hot); }
  { // 5 signal chip with rings
    const g = box(5), c = chip(g, 0, 0, 7.4, 5, .7); const l = lay(c, print("APEX27", 1.5, "#f4efe2", { font: rubik }), 0, .78, -.5); lay(c, print("AI replies, AI calls", .56, "#a9b2aa", { font: (s) => rubik(s, 500) }), 0, .78, 1.1); live.rings = [0, 1, 2].map(() => { const r = add(g, new T.RingGeometry(.96, 1, 64), glow(0xffbe55, { transparent: true, side: T.DoubleSide, depthWrite: false }), 0, .12, 0); r.rotation.x = -Math.PI / 2; return r; }); }
  { const { c } = processor(scene, ["CS + AI  UNIV. OF KENT", "YEAR 2 OF THE DEGREE", "MADE IN UKRAINE"]); c.position.set(0, 0, Z(6)); c.scale.setScalar(.86);
    // The four years of the degree: one done, one running, the placement still open.
    live.years = ["YEAR 1", "YEAR 2", "PLACEMENT", "FINAL"].map((t, i) => { const m = glow(0x18241d), x = 6.4; add(scene, flat(1.5, .55, .2, .12), m, x, .12, Z(6) - 3.4 + i * 1.75); lay(scene, print(t, .5, "#c9d0ca", { font: rubik }), x, .03, Z(6) - 2.75 + i * 1.75); return m; }); }
  const tv = PICS.map((p, i) => { const row = i < 3 ? 0 : i < 7 ? 1 : 2, at = i - [0, 3, 7][row]; return screen(scene, 4, (at - (row === 1 ? 1.5 : 1)) * 4.8, .1, Z(7) - 4 + row * 4, -.75); });
  { // 8 the empty socket
    const g = box(8); add(g, flat(11, 11, .7, .8), M.dark, 0, .35, 0); add(g, flat(8.4, 8.4, .16, .3), mat(0x23211b, .6), 0, .76, 0); const pins = []; for (let x = -13; x <= 13; x++) for (let z = -13; z <= 13; z++) if (Math.abs(x) > 4 || Math.abs(z) > 4) pins.push([x * .29, .89, z * .29, .13, .12, .13]); live.pins = mat(0xe0aa4a, .3, 1, { emissive: 0xffa82e, emissiveIntensity: 0 }); g.add(many(cube, live.pins, pins)); add(g, new T.CylinderGeometry(.16, .16, 9.6, 12), M.steel, 5.9, 1.1, 0).rotation.x = Math.PI / 2 - .12;
    const w = live.ghost = new T.Group(); w.position.y = 1.2; g.add(w); const edge = glow(0xffbe55); for (const [x, z, a, b] of [[0, 3.75, 6.6, .09], [0, -3.75, 6.6, .09], [3.75, 0, .09, 6.6], [-3.75, 0, .09, 6.6]]) for (let i = 0; i < 9; i++) { const t = (i - 4) / 9; add(w, cube, edge, x + (a > 1 ? t * a : 0), 0, z + (b > 1 ? t * b : 0)).scale.set(a > 1 ? .42 : .09, .06, b > 1 ? .42 : .09); }
    // The chip that is missing. It comes down, fits, and everything behind it lights up.
    const t = live.guest = new T.Group(); g.add(t); add(t, flat(7, 7, .3, .4), mat(0x0f2a20, .5), 0, 0, 0); add(t, flat(5.9, 5.9, .5, .7, .1, 12), M.lid, 0, .4, 0); lay(t, print("YOUR TEAM", .88, "#161918", { font: rubik }), 0, .67, -.5); lay(t, print("2027/28", .8, "#161918", { font: rubik }), 0, .67, .9); }
  return {
    views: [[V(0, .5, 2.6), -.3, .86, 13.6, 13], ...NAMES.map((_, i) => [V(X(i) + (i === 6 ? 1.5 : 0), 1, Z(i) + .6), i % 2 ? -.34 : i === 6 ? .2 : .34, i === 7 ? 1.02 : .82, i === 7 ? 18 : i === 6 ? 15.4 : 13.8, 12]), [V(0, 1.2, Z(8)), -.3, .8, 13, 12, [V(0, 1.2, Z(8) + 5.4), -.2, .84, 16, 12]]],
    tick(time, dt, { p }) {
      const reach = p < .35 ? -2 : p <= 1 ? (p - .35) * 6 : at(Z(p - 1) - 1.5); power.u.reach.value = reach; power.u.time.value = time; const on = (i) => ease((p - i - .55) / .4);
      lamps.forEach((l, i) => l.material.color.setHex(p > i + .6 ? 0x5dffa0 : 0x26332c));
      live[0].forEach((m) => m.emissiveIntensity = .08 + on(0) * .8); live.press.position.y = 1.35 - Math.max(0, 1 - Math.abs(p - .5) * 7) * .2; live.icon.position.y = live.press.position.y + .27; live.icon.material.color.setHex(p > .5 ? 0x5dffa0 : Math.sin(time * 3) > 0 ? 0xffbe55 : 0x7a5a28); live[1].color.setHex(p > 1.6 ? 0x5dffa0 : 0x2b5a45);
      live.charge.forEach((m, i) => m.color.setHex(on(1) * 6.5 > i + .5 ? 0x5dffa0 : 0x18241d));
      live.years.forEach((m, i) => m.color.setHex(on(6) < i * .2 + .1 ? 0x18241d : i === 0 ? 0x5dffa0 : i === 1 ? (Math.sin(time * 4) > -.3 ? 0x5dffa0 : 0x1f5a3b) : i === 2 ? (Math.sin(time * 3) > 0 ? 0xffbe55 : 0x5a3f14) : 0x26332c));
      live.runner.forEach((m, i) => { const k = (time * .16 + i / 3) % 1; m.position.set(0, 1.2 + Math.sin(k * Math.PI) * 2.6, 4 - k * 8); m.material.opacity = Math.min(1, Math.sin(k * Math.PI) * 4) * on(2); });
      live.ram.forEach((m, i) => { const k = clamp(on(3) * 4 - i); m.color.setRGB(.2 + k * .8, .24 + k * .5, .2 + k * .1); });
      live.fan.rotation.y -= dt * on(4) * 13; if (p > 4 && p < 6.4) { const o = new T.Object3D(); for (let i = 0; i < 16; i++) { const k = (time * .35 + i * .618) % 1; o.position.set(Math.sin(i * 2.4) * 3.1, 2.8 + k * 3.4, Math.cos(i * 3.7) * 3); o.scale.setScalar(.17 * Math.sin(k * Math.PI) * on(4)); o.rotation.set(k * 4, k * 3, 0); o.updateMatrix(); live.heat.setMatrixAt(i, o.matrix); } live.heat.instanceMatrix.needsUpdate = true; }
      live.rings.forEach((r, i) => { const k = (time * .35 + i / 3) % 1; r.scale.setScalar(4 + k * 4.5); r.material.opacity = (1 - k) * on(5); });
      if (p > 5.6) tv.forEach((s, i) => s.show(PICS[i])); tv.forEach((s, i) => { const k = clamp(on(7) * 10 - i * .9); s.m.material.map && s.m.material.color.setScalar(.12 + k * .88); });
      // In: 0 to 1.4 s, seated until 4.6, then out again.
      const w = ease((p - 8.3) / .6), s = still ? 2 : time % 7, down = ease(s / 1.4) - ease((s - 4.6) / 1.2), seated = w * ease((down - .97) / .03);
      live.guest.position.y = 1.06 + (1 - down) * 3.4; live.guest.rotation.y = (1 - down) * .12 * Math.sin(time * 1.2); live.ghost.visible = down < .9;
      live.pins.emissiveIntensity = w * (.3 + .25 * Math.sin(time * 2.6)) + seated * .9; power.u.lit.value = seated * (.35 + .3 * Math.sin(time * 6)); if (seated > .5 && p > 8.6) lamps.forEach((l, i) => l.material.color.setHex((time * 9 | 0) % 9 === i ? 0xffffff : 0x5dffa0));
    },
  };
}
