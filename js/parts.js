// The parts both boards are made of: materials, chips, copper, labels, the processor.
import * as T from "./vendor/three.js?v=40";
import { clamp } from "./common.js?v=40";
export { T };
export const ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const V = (x, y, z) => new T.Vector3(x, y, z);
let seed = 7; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, span = (a, b) => a + rnd() * (b - a), any = (l) => l[Math.floor(rnd() * l.length)];
export const mat = (color, roughness = .5, metalness = 0, more = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...more });
export const glow = (color, more = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...more });
export const M = { black: mat(0x0b0f1c, .45), steel: mat(0xc9cccb, .3, 1), gold: mat(0xffc04a, .3, 1), dark: mat(0x070b1a, .7), blue: mat(0x0d2f9e, .5), lid: mat(0xffc44f, .3, 1), ceramic: mat(0xf1f1ec, .5) };
export const add = (to, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); to.add(o); return o; };
const place = new T.Object3D();
export const put = (m, i, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rz = 0) => { place.position.set(x, y, z); place.scale.set(sx, sy, sz); place.rotation.set(0, ry, rz); place.updateMatrix(); m.setMatrixAt(i, place.matrix); };
export const many = (geo, m, list) => { const o = new T.InstancedMesh(geo, m, list.length); list.forEach((a, i) => put(o, i, ...a)); o.frustumCulled = false; return o; };
export const cube = new T.BoxGeometry(1, 1, 1);
export const round = (w, h, r) => { r = Math.min(r, .07); const o = new T.Shape(), x = w / 2, y = h / 2; o.moveTo(-x + r, -y); o.lineTo(x - r, -y); o.quadraticCurveTo(x, -y, x, -y + r); o.lineTo(x, y - r); o.quadraticCurveTo(x, y, x - r, y); o.lineTo(-x + r, y); o.quadraticCurveTo(-x, y, -x, y - r); o.lineTo(-x, -y + r); o.quadraticCurveTo(-x, -y, -x + r, -y); return o; };
export const slab = (w, h, d, r, edge = .05, seg = 8) => new T.ExtrudeGeometry(round(w - edge * 2, h - edge * 2, r), { depth: d - edge * 2, bevelEnabled: true, bevelThickness: edge, bevelSize: edge, bevelSegments: 3, curveSegments: seg }).translate(0, 0, edge - d / 2);
export const flat = (...a) => slab(...a).rotateX(-Math.PI / 2);
export const paint = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
export const face = (s, w = 900) => (w > 600 ? `${w} ${s * 1.36}px "Sofia Sans Extra Condensed", sans-serif` : `${w} ${s}px "Sofia Sans", sans-serif`), mono = (s) => `600 ${s}px "JetBrains Mono", monospace`;
// A rounded picture plane, width w and height h, facing +z.
export const pane = (w, h, r) => { const g = new T.ShapeGeometry(round(w, h, r), 10), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + .5, uv.getY(i) / h + .5); return g; };
// Text lying on the board, or standing when up is true.
export const print = (text, size, color = "#e9ece6", { back = "", font = mono, up = false } = {}) => {
  const q = document.createElement("canvas").getContext("2d"); q.font = font(100); const w = (q.measureText(text).width / 100 + (back ? .9 : .1)) * size, h = size * 1.6;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: paint(Math.ceil(w * 110), Math.ceil(h * 110), (g, W, H) => { if (back) { g.fillStyle = back; g.beginPath(); g.rect(0, 0, W, H); g.fill(); } g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle"; g.font = font(size * 110); g.fillText(text, W / 2, H * .54); }) }));
  if (!up) m.rotation.x = -Math.PI / 2; m.userData.w = w; return m;
};
export const lay = (to, m, x, y, z) => { m.position.set(x, y, z); to.add(m); return m; };

/* Copper. Each group of wires can be lit, and can carry one signal at `head` (0 to 1) */
const bend = (pts, r = .55) => pts.flatMap((p, i) => { const a = pts[i - 1], b = pts[i + 1]; if (!a || !b) return [p]; const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(r, la / 2, lb / 2), s = [p[0] + (a[0] - p[0]) / la * k, p[1] + (a[1] - p[1]) / la * k], e = [p[0] + (b[0] - p[0]) / lb * k, p[1] + (b[1] - p[1]) / lb * k]; return [0, .25, .5, .75, 1].map((t) => [0, 1].map((n) => (1 - t) ** 2 * s[n] + 2 * t * (1 - t) * p[n] + t * t * e[n])); });
const shift = (pts, d) => pts.map((p, i) => { const a = pts[i - 1] || p, b = pts[i + 1] || p; let ux = p[0] - a[0], uz = p[1] - a[1], vx = b[0] - p[0], vz = b[1] - p[1]; const u = Math.hypot(ux, uz) || 1, v = Math.hypot(vx, vz) || 1; ux /= u; uz /= u; vx /= v; vz /= v; if (!i) { ux = vx; uz = vz; } if (i === pts.length - 1) { vx = ux; vz = uz; } let nx = -(uz + vz), nz = ux + vx; const n = Math.hypot(nx, nz) || 1; nx /= n; nz /= n; const k = d / Math.max(.4, nx * -uz + nz * ux); return [p[0] + nx * k, p[1] + nz * k]; });
export const copper = (lines, w = .1, y = .012, r = .55) => {
  const verts = [], along = [], index = [];
  for (const line of lines) { const pts = bend(line, r), at = []; let len = 0; pts.forEach((p, i) => { if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); at.push(len); }); const L = shift(pts, w / 2), R = shift(pts, -w / 2);
    pts.forEach((p, i) => { const s = verts.length / 3; verts.push(L[i][0], y, L[i][1], R[i][0], y, R[i][1]); along.push(at[i] / len, at[i], at[i] / len, at[i]); if (i) index.push(s - 2, s - 1, s, s, s - 1, s + 1); }); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(verts), 3)); g.setAttribute("along", new T.BufferAttribute(new Float32Array(along), 2)); g.setIndex(index);
  const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { lit: { value: 0 }, head: { value: -9 }, reach: { value: -99 }, time: { value: 0 } },
    vertexShader: "attribute vec2 along; varying vec2 a; varying float d; void main(){ a=along; vec4 v=modelViewMatrix*vec4(position,1.); d=-v.z; gl_Position=projectionMatrix*v; }",
    fragmentShader: `uniform float lit, head, reach, time; varying vec2 a; varying float d;
      void main(){ vec3 c=vec3(.42,.27,.05); c+=vec3(.62,.36,.07)*lit; c+=vec3(1.,.95,.7)*exp(-abs(a.x-head)*7.)*1.7;
        float on=smoothstep(reach+.4,reach-.4,a.y); c+=on*(vec3(.6,.36,.08)+vec3(.5,.4,.2)*pow(fract(a.y*.09-time*.55),8.)); c+=vec3(1.,1.,.75)*exp(-abs(a.y-reach)*1.3)*1.6;
        c=mix(c,vec3(.004,.02,.42),smoothstep(26.,80.,d)); gl_FragColor=vec4(pow(c,vec3(.8)),1.); }` })); m.frustumCulled = false; m.u = m.material.uniforms; return m;
};
export const bundle = (pts, n, gap) => Array.from({ length: n }, (_, i) => shift(pts, (i - (n - 1) / 2) * gap));

/* A chip body with legs. Returns a group that can be lifted. */
export const chip = (to, x, z, w, h, tall = .5) => {
  const g = new T.Group(); g.position.set(x, 0, z); to.add(g); add(g, flat(w, h, tall, .28), M.black, 0, tall / 2 + .06, 0); const l = [];
  for (let a = -w / 2 + .35; a < w / 2 - .2; a += .36) for (const s of [-1, 1]) l.push([a, .08, s * (h / 2 + .12), .15, .1, .34]);
  for (let a = -h / 2 + .35; a < h / 2 - .2; a += .36) for (const s of [-1, 1]) l.push([s * (w / 2 + .12), .08, a, .34, .1, .15]);
  g.add(many(cube, M.steel, l)); return g;
};
/* The processor. The dot pattern in its corner is "Dima Livak" in ASCII. */
export const processor = (to, small = ["CS + AI  UNIV. OF KENT", "PLACEMENT 2027/28", "MADE IN UKRAINE"]) => {
  const c = new T.Group(); to.add(c); add(c, flat(11, 11, .5, .9), M.dark, 0, .25, 0); add(c, flat(9.4, 9.4, .4, .6), M.ceramic, 0, .62, 0);
  const pins = [], caps = []; for (let i = -16; i <= 16; i++) for (const s of [-1, 1]) { pins.push([i * .27, .83, s * 4.45, .15, .02, .28], [s * 4.45, .83, i * .27, .28, .02, .15]); if (i % 3 === 0 && Math.abs(i) < 15) caps.push([i * .27, .88, s * 4.02, .26, .13, .16]); }
  c.add(many(cube, M.gold, pins), many(cube, mat(0x9c8d74), caps));
  // The die: a floor plan of what Dima works with.
  const blocks = [["PYTHON", 0, 0, .5, .3, "#f0b429"], ["JAVASCRIPT", .5, 0, .5, .3, "#d99a1c"], ["AI AGENTS", 0, .3, .36, .42, "#1d4fd8"], ["VOICE", .36, .3, .28, .2, "#4f7cf0"], ["SEARCH", .36, .5, .28, .22, "#3a66dd"], ["NEURAL NETS", .64, .3, .36, .42, "#2a5ae0"], ["SQL", 0, .72, .3, .28, "#c88912"], ["4 HUMAN LANGUAGES", .3, .72, .7, .28, "#aebbe0"]];
  const plan = (lit) => paint(1024, 1024, (q, W) => { q.fillStyle = lit ? "#000" : "#0b1230"; q.fillRect(0, 0, W, W); for (const [name, x, y, w, h, c] of blocks) { const X0 = x * W + 5, Y0 = y * W + 5, w0 = w * W - 10, h0 = h * W - 10; if (!lit) { q.fillStyle = c; q.fillRect(X0, Y0, w0, h0); }
    const cell = any([12, 16, 20]); for (let a = X0 + 5; a < X0 + w0 - cell; a += cell) for (let b = Y0 + 5; b < Y0 + h0 - 6; b += 9) { const v = rnd(); if (lit) { if (v > .9) { q.fillStyle = any(["#ffcf73", "#ffe9a8", "#fff"]); q.fillRect(a, b, cell * .5, 3); } } else { q.fillStyle = v < .5 ? `rgb(0 0 0/${v * .7})` : `rgb(255 235 200/${(v - .5) * .45})`; q.fillRect(a, b, cell - 3, 6); } }
    const s = Math.min(44, w0 / name.length * 1.45); q.font = `600 ${s}px "JetBrains Mono", monospace`; const tw = q.measureText(name).width; q.fillStyle = lit ? "#000" : "#070908"; q.fillRect(X0 + 12, Y0 + 12, tw + 20, s + 14); q.fillStyle = lit ? "#8d8d80" : "#f3ead2"; q.textBaseline = "top"; q.fillText(name, X0 + 22, Y0 + 20); } });
  const dieMat = new T.MeshStandardMaterial({ map: plan(false), emissiveMap: plan(true), emissive: 0xffffff, emissiveIntensity: 1, roughness: .28, metalness: .55 });
  add(c, new T.BoxGeometry(5.4, .22, 5.4), [M.black, M.black, dieMat, M.black, M.black, M.black], 0, .93, 0);
  const lid = new T.Group(); lid.position.y = .94; c.add(lid); add(lid, flat(7.5, 7.5, .54, .85, .12, 14), M.lid, 0, .27, 0);
  const mark = add(lid, new T.PlaneGeometry(6.6, 6.6), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: paint(1024, 1024, (q) => { q.fillStyle = "#0b1230"; q.font = face(320); q.fillText("DIMA", 56, 330); q.fillText("LIVAK", 56, 644); q.font = mono(47); small.forEach((t, i) => q.fillText(t, 64, 760 + i * 66)); [..."Dima Livak"].forEach((k, x) => { for (let b = 0; b < 8; b++) if (k.charCodeAt(0) >> (7 - b) & 1) q.fillRect(760 + x * 20, 740 + b * 20, 16, 16); }); }) }), 0, .56, 0); mark.rotation.x = -Math.PI / 2;
  // A lit frame that can walk from block to block.
  const frame = new T.Group(), edge = glow(0xfff0b8); frame.position.y = 1.06; c.add(frame); for (const [x, z, a, b] of [[0, -.5, 1, .02], [0, .5, 1, .02], [-.5, 0, .02, 1], [.5, 0, .02, 1]]) add(frame, cube, edge, x, 0, z).scale.set(a, .05, b); frame.visible = false;
  return { c, lid, die: dieMat, blocks, frame };
};
/* Bare board with tiny parts, kept away from the areas in `busy` ([x, z, half width, half depth]) */
export const board = (scene, w, z0, z1, busy, tint = 0x0a3ac4, n = 700) => {
  add(scene, flat(w, z1 - z0, .4, 1.4), mat(tint, .7, .1), 0, -.21, (z0 + z1) / 2); const free = (x, z, r = .4) => !busy.some(([a, b, p, q]) => Math.abs(x - a) < p + r && Math.abs(z - b) < q + r), smd = [], ends = [], vias = [], lines = [], W = w / 2 - 1.2;
  for (let i = 0; i < n * (z1 - z0) / 60; i++) { const x = span(-W, W), z = span(z0 + 1, z1 - 1), t = rnd() < .5; if (!free(x, z)) continue; smd.push([x, .1, z, t ? .2 : .34, .16, t ? .34 : .2]); for (const s of [-1, 1]) ends.push(t ? [x, .1, z + s * .2, .21, .17, .1] : [x + s * .2, .1, z, .1, .17, .21]); }
  for (let i = 0; i < n * (z1 - z0) / 110; i++) { const x = span(-W, W), z = span(z0 + 2, z1 - 2), s = any([-1, 1]), a = span(2, 6), b = span(.6, 2), l = rnd() < .6 ? [[x, z], [x, z - a], [x + s * b, z - a - b], [x + s * b, z - a - b - 2]] : [[x, z], [x + a, z], [x + a + b, z + s * b], [x + a + b + 2, z + s * b]]; if (l.some(([p, q]) => Math.abs(p) > W || q < z0 + 1 || q > z1 - 1)) continue; const mids = l.flatMap((p, k) => k ? [0, .25, .5, .75, 1].map((t) => [l[k - 1][0] + (p[0] - l[k - 1][0]) * t, l[k - 1][1] + (p[1] - l[k - 1][1]) * t]) : []); if (!mids.every(([p, q]) => free(p, q, .3))) continue; lines.push(...bundle(l, 3, .2)); vias.push(...[l[0], l[3]].flatMap((p) => [[p[0], .02, p[1]]])); }
  scene.add(many(cube, mat(0x141a30), smd), many(cube, M.steel, ends), many(new T.CylinderGeometry(.13, .13, .03, 12), M.gold, vias)); const c = copper(lines, .07); c.u.lit.value = -.14; scene.add(c);
};
/* A screen that shows a project's picture, and its video once that plays */
const loader = new T.TextureLoader(), pics = {};
const picture = (name) => (pics[name] ||= new Promise((ok) => loader.load(`assets/video/${name}.webp`, (t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; ok(t); })));
export const screen = (to, w, x, y, z, tilt = -.35) => {
  const h = w * .625, g = new T.Group(); g.position.set(x, y, z); g.rotation.x = tilt; to.add(g); add(g, slab(w + .5, h + .5, .24, .4), M.dark, 0, h / 2 + .3, 0);
  const m = add(g, pane(w, h, .28), glow(0x0b1230), 0, h / 2 + .3, .13), set = (t) => { m.material.map = t; m.material.color.set(0xffffff); m.material.needsUpdate = true; }; let want = "", video = null;
  const pause = () => video?.pause(), play = () => video?.play().catch(() => {});
  return { m, pause, play, show: (name, moving) => {
    if (want === name) return play(); want = name; if (video) { video.pause(); video.removeAttribute("src"); video.load(); video = null; } picture(name).then((t) => want === name && !video?.ready && set(t));
    if (!moving) return; const v = video = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, src: `assets/video/${name}.mp4` });
    v.addEventListener("playing", () => { if (video !== v || v.ready) return; v.ready = true; const t = new T.VideoTexture(v); t.colorSpace = T.SRGBColorSpace; set(t); }); play();
  } };
};
