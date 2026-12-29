// The motherboard behind the page. A camera flies over it as you scroll:
// the processor opens, then every project is a small screen wired to it.
import * as T from "./vendor/three.js?v=28";
import { clamp, still } from "./common.js?v=28";

const BG = 0x070908, GOLD = "#d9a441";
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, span = (a, b) => a + rnd() * (b - a), any = (l) => l[Math.floor(rnd() * l.length)];
const place = new T.Object3D();
const instances = (geo, mat, list) => { const m = new T.InstancedMesh(geo, mat, list.length); list.forEach(([x, y, z, sx = 1, sy = 1, sz = 1, ry = 0], i) => { place.position.set(x, y, z); place.scale.set(sx, sy, sz); place.rotation.set(0, ry, 0); place.updateMatrix(); m.setMatrixAt(i, place.matrix); }); m.frustumCulled = false; return m; };
const paint = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const print = (text, w, h, size, color = "#e9ece6", align = "center", back = "") => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: paint(w * 128, h * 128, (g, W, H) => { if (back) { g.fillStyle = back; g.beginPath(); g.roundRect ? g.roundRect(0, 0, W, H, H * .4) : g.rect(0, 0, W, H); g.fill(); } g.fillStyle = color; g.textAlign = align; g.textBaseline = "middle"; g.font = `600 ${size * 128}px "JetBrains Mono", monospace`; g.fillText(text, align === "center" ? W / 2 : 26, H / 2, W - 30); }) })); m.rotation.x = -Math.PI / 2; return m; };

/* Copper: octagonal routes drawn as flat ribbons, with signals running along them. */
// Corners of the copper are bent, not cut.
const bend = (pts, r = .55) => pts.flatMap((p, i) => { const a = pts[i - 1], b = pts[i + 1]; if (!a || !b) return [p]; const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(r, la / 2, lb / 2), s = [p[0] + (a[0] - p[0]) / la * k, p[1] + (a[1] - p[1]) / la * k], e = [p[0] + (b[0] - p[0]) / lb * k, p[1] + (b[1] - p[1]) / lb * k]; return [0, .25, .5, .75, 1].map((t) => [0, 1].map((n) => (1 - t) ** 2 * s[n] + 2 * t * (1 - t) * p[n] + t * t * e[n])); });
const round = (w, h, r) => { const o = new T.Shape(), x = w / 2, y = h / 2; o.moveTo(-x + r, -y); o.lineTo(x - r, -y); o.quadraticCurveTo(x, -y, x, -y + r); o.lineTo(x, y - r); o.quadraticCurveTo(x, y, x - r, y); o.lineTo(-x + r, y); o.quadraticCurveTo(-x, y, -x, y - r); o.lineTo(-x, -y + r); o.quadraticCurveTo(-x, -y, -x + r, -y); return o; };
// A rounded slab, centred, facing +z. flat() lays one on the board.
const slab = (w, h, d, r, edge = .05, seg = 8) => new T.ExtrudeGeometry(round(w - edge * 2, h - edge * 2, r), { depth: d - edge * 2, bevelEnabled: true, bevelThickness: edge, bevelSize: edge, bevelSegments: 3, curveSegments: seg }).translate(0, 0, edge - d / 2);
const flat = (...a) => slab(...a).rotateX(-Math.PI / 2);
const verts = [], along = [], index = [];
const ribbon = (line, w, y = .012) => {
  const pts = bend(line);
  let len = rnd() * 60; const speed = span(.7, 1.5) * (rnd() < .5 ? 1 : -1), start = verts.length / 3;
  pts.forEach((p, i) => {
    const a = pts[i - 1] || p, b = pts[i + 1] || p; let ax = p[0] - a[0], az = p[1] - a[1], bx = b[0] - p[0], bz = b[1] - p[1];
    const al = Math.hypot(ax, az), bl = Math.hypot(bx, bz); if (!al) { ax = bx / bl; az = bz / bl; } else { ax /= al; az /= al; } if (!bl) { bx = ax; bz = az; } else { bx /= bl; bz /= bl; }
    let nx = -(az + bz), nz = ax + bx; const n = Math.hypot(nx, nz) || 1; nx /= n; nz /= n; const k = w / 2 / Math.max(.4, nx * -az + nz * ax);
    len += al; verts.push(p[0] + nx * k, y, p[1] + nz * k, p[0] - nx * k, y, p[1] - nz * k); along.push(len, speed, len, speed);
    if (i) { const s = start + i * 2; index.push(s - 2, s - 1, s, s, s - 1, s + 1); }
  });
};
const shift = (pts, d) => pts.map((p, i) => { const a = pts[i - 1] || p, b = pts[i + 1] || p; let ux = p[0] - a[0], uz = p[1] - a[1], vx = b[0] - p[0], vz = b[1] - p[1]; const u = Math.hypot(ux, uz) || 1, v = Math.hypot(vx, vz) || 1; ux /= u; uz /= u; vx /= v; vz /= v; if (!i) { ux = vx; uz = vz; } if (i === pts.length - 1) { vx = ux; vz = uz; } let nx = -(uz + vz), nz = ux + vx; const n = Math.hypot(nx, nz) || 1; nx /= n; nz /= n; const k = d / Math.max(.5, nx * -uz + nz * ux); return [p[0] + nx * k, p[1] + nz * k]; });
const pads = [];
const bundle = (pts, n, gap, w) => { for (let i = 0; i < n; i++) { const r = shift(pts, (i - (n - 1) / 2) * gap); ribbon(r, w); pads.push(r[0], r.at(-1)); } };

export async function startBoard(canvas, { projects, chips, stops, open }) {
  let gl; try { gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch { return null; }
  await Promise.all(["600 40px 'JetBrains Mono'", "700 40px 'Rubik'"].map((f) => document.fonts.load(f))).catch(() => {});
  let ratio = Math.min(2, devicePixelRatio); gl.setPixelRatio(ratio); gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .5, 140); scene.background = new T.Color(BG); scene.fog = new T.Fog(BG, 26, 74);
  scene.environment = new T.PMREMGenerator(gl).fromScene(new T.RoomEnvironment(), .04).texture; scene.environmentIntensity = .42;
  const sun = new T.DirectionalLight(0xfff1d6, 2.1); sun.position.set(-8, 14, 6); scene.add(sun);
  const lamp = new T.PointLight(0xffc979, 90, 26); scene.add(lamp);
  const mat = (color, roughness, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
  const black = mat(0x111413, .55), steel = mat(0xc9cccb, .3, 1), gold = mat(0xe0aa4a, .32, 1), dark = mat(0x060807, .8);
  const Z = (i) => -21 - i * 17, X = (i) => (i % 2 ? 4.6 : -4.6), far = Z(projects.length);
  const add = (geo, m, x, y, z, to = scene) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); to.add(o); return o; };

  /* Board */
  const board = add(new T.PlaneGeometry(90, 90 - far), mat(0x0c100e, .62, .15), 0, 0, (far + 10) / 2); board.rotation.x = -Math.PI / 2;
  const busy = [[0, 0, 7.6, 7.6], ...projects.map((_, i) => [X(i), Z(i), 6, 5.4])], bus = (x, z, r = 0) => Math.abs(x) < 2.4 + r && z < 0;
  const free = (x, z, r) => !bus(x, z, r) && !busy.some(([a, b, w, h]) => Math.abs(x - a) < w + r && Math.abs(z - b) < h + r);
  const claim = (x, z, w, h) => busy.push([x, z, w, h]);
  // The main bus, and one branch to every screen.
  bundle([[0, -5], [0, far]], 9, .26, .09);
  projects.forEach((_, i) => { const s = Math.sign(X(i)), z = Z(i) + 9.5, x = Math.abs(X(i)) - 1.5; for (let k = 0; k < 6; k++) { const o = k * .24; ribbon([[s * (1.35), z + o * .4 + .6], [s * 1.5, z + o * .4], [s * (x + o), z - (x + o - 1.5) + o * .4], [s * (x + o), Z(i) + 1.2]], .09); pads.push([s * (x + o), Z(i) + 1.2]); } });
  // Fan-out around the processor.
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1]]) for (let g = -2; g <= 2; g++) { const c = g * 1.75, out = 9 + Math.abs(g) * 1.6 + rnd() * 5, bend = g * 1.4, p = (a, b) => (dx ? [dx * a, b] : [b, dz * a]); bundle([p(5, c), p(6.4, c), p(6.4 + Math.abs(bend), c + bend), p(out + 6, c + bend)], 6, .22, .085); }

  /* Parts: chips with legs, resistors, capacitors, vias */
  const bodies = [], legs = [], smd = [], ends = [], cans = [], tops = [];
  const chip = (x, z, w, h, tall = .42) => { bodies.push([x, tall / 2 + .06, z, w, tall, h]); claim(x, z, w / 2 + .5, h / 2 + .5); for (let a = -w / 2 + .2; a < w / 2 - .1; a += .27) for (const s of [-1, 1]) legs.push([x + a, .07, z + s * (h / 2 + .14), .12, .1, .34]); for (let a = -h / 2 + .2; a < h / 2 - .1; a += .27) for (const s of [-1, 1]) legs.push([x + s * (w / 2 + .14), .07, z + a, .34, .1, .12]); };
  chips.forEach((name, i) => { for (let n = 0; n < 60; n++) { const s = i % 2 ? 1 : -1, x = s * span(3.8, 8.5), z = i < 5 ? span(-12, -9) - i : span(far + 6, -14), w = span(2.6, 3.4), h = span(1.7, 2.4); if (!free(x, z, w / 2)) continue; chip(x, z, w, h); const l = print(name.toUpperCase(), w - .3, .5, .27, "#b9bfb8"); l.position.set(x, .49, z); scene.add(l); break; } });
  for (let i = 0; i < 260; i++) { const x = span(-26, 26), z = span(far - 14, 24), w = any([1.4, 2, 2.6, 3.6]), h = any([1.2, 2, 2.8]); if (free(x, z, Math.max(w, h) / 2 + .3)) chip(x, z, w, h, span(.25, .55)); }
  for (let i = 0; i < 90; i++) { const x = span(-22, 22), z = span(far - 10, 20); if (free(x, z, .7)) { claim(x, z, .7, .7); cans.push([x, .75, z]); tops.push([x, 1.51, z]); } }
  for (let i = 0; i < 1500; i++) { const x = span(-22, 22), z = span(far - 10, 20), turn = rnd() < .5; if (!free(x, z, .2)) continue; smd.push([x, .1, z, turn ? .2 : .34, .16, turn ? .34 : .2]); for (const s of [-1, 1]) ends.push(turn ? [x, .1, z + s * .2, .21, .17, .1] : [x + s * .2, .1, z, .1, .17, .21]); }
  // Loose runs of copper between the parts.
  for (let i = 0; i < 210; i++) { let x = span(-24, 24), z = span(far - 8, 22); if (bus(x, z, 1.5) || Math.abs(x) < 9 && Math.abs(z) < 9) continue; const s = any([-1, 1]), a = span(3, 8), b = span(1, 3), c = span(2, 9), up = rnd() < .65, p = up ? [[x, z], [x, z - a], [x + s * b, z - a - b], [x + s * b, z - a - b - c]] : [[x, z], [x + a, z], [x + a + b, z + s * b], [x + a + b + c, z + s * b]]; if (p.some(([q, r]) => bus(q, r, 1) || busy[0] && Math.abs(q) < 8 && Math.abs(r) < 8)) continue; bundle(p, any([2, 3, 4, 6]), .22, .08); }
  const cube = new T.BoxGeometry(1, 1, 1);
  scene.add(instances(flat(1, 1, 1, .07, .035, 3), black, bodies), instances(cube, steel, legs), instances(cube, mat(0x2b2521, .5), smd), instances(cube, steel, ends), instances(new T.CylinderGeometry(.55, .55, 1.5, 24), mat(0x16201d, .35, .3), cans), instances(new T.CylinderGeometry(.5, .5, .03, 24), steel, tops), instances(new T.CylinderGeometry(.12, .12, .03, 12), gold, pads.map(([x, z]) => [x, .02, z])));

  const copper = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { time: { value: 0 }, boot: { value: still ? 999 : 0 }, tap: { value: new T.Vector3(0, 0, 99) } },
    vertexShader: "attribute vec2 along; varying vec2 a; varying vec3 w; varying float d; void main(){ a=along; w=position; vec4 v=modelViewMatrix*vec4(position,1.); d=-v.z; gl_Position=projectionMatrix*v; }",
    fragmentShader: `uniform float time, boot; uniform vec3 tap; varying vec2 a; varying vec3 w; varying float d;
      void main(){ float s=fract(a.x*.032-time*.16*a.y), pulse=pow(s,14.); if(a.y<0.) pulse=pow(1.-s,14.);
        float r=length(w.xz), edge=smoothstep(boot,boot-3.,r), front=exp(-abs(r-boot+2.)*.7);
        float ring=exp(-abs(length(w.xz-tap.xy)-tap.z*17.)*.75)*exp(-tap.z*1.1);
        vec3 c=vec3(.33,.215,.07)*(.8+.2*a.y); c+=vec3(1.,.72,.3)*pulse*1.5+vec3(.55,1.,.7)*(ring*2.4+front*1.5);
        c=mix(c,vec3(.0275,.035,.031),smoothstep(24.,72.,d)); gl_FragColor=vec4(pow(c*edge,vec3(.8)),edge); if(edge<.02) discard; }` });
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(verts), 3)); g.setAttribute("along", new T.BufferAttribute(new Float32Array(along), 2)); g.setIndex(index);
  const wires = new T.Mesh(g, copper); wires.frustumCulled = false; scene.add(wires);

  /* The processor */
  const cpu = new T.Group(); scene.add(cpu);
  add(flat(11, 11, .5, .9), dark, 0, .25, 0, cpu); add(flat(9.4, 9.4, .4, .6), mat(0x0f2a20, .5), 0, .62, 0, cpu);
  const pins = [], caps = []; for (let i = -16; i <= 16; i++) for (const s of [-1, 1]) { pins.push([i * .27, .83, s * 4.45, .15, .02, .28], [s * 4.45, .83, i * .27, .28, .02, .15]); if (i % 3 === 0 && Math.abs(i) < 15) caps.push([i * .27, .88, s * 4.02, .26, .13, .16]); }
  cpu.add(instances(cube, gold, pins), instances(cube, mat(0x9c8d74, .5), caps));
  for (const [x, z] of [[-5.1, -5.1], [5.1, -5.1], [-5.1, 5.1], [5.1, 5.1]]) add(new T.CylinderGeometry(.3, .33, .3, 28), steel, x, .6, z, cpu);
  // The die: a floor plan of what Dima works with.
  const blocks = [["PYTHON", 0, 0, .5, .3, "#a3702a"], ["JAVASCRIPT", .5, 0, .5, .3, "#8a5b27"], ["AI AGENTS", 0, .3, .36, .42, "#1f6e58"], ["VOICE", .36, .3, .28, .2, "#2f5d78"], ["SEARCH", .36, .5, .28, .22, "#37506e"], ["NEURAL NETS", .64, .3, .36, .42, "#23705a"], ["SQL", 0, .72, .3, .28, "#7a4a2b"], ["4 HUMAN LANGUAGES", .3, .72, .7, .28, "#5d6166"]];
  const plan = (lit) => paint(1024, 1024, (q, W) => { q.fillStyle = lit ? "#000" : "#1a1610"; q.fillRect(0, 0, W, W); for (const [name, x, y, w, h, c] of blocks) { const X0 = x * W + 5, Y0 = y * W + 5, w0 = w * W - 10, h0 = h * W - 10; if (!lit) { q.fillStyle = c; q.fillRect(X0, Y0, w0, h0); }
    const cell = any([12, 16, 20]); for (let a = X0 + 5; a < X0 + w0 - cell; a += cell) for (let b = Y0 + 5; b < Y0 + h0 - 6; b += 9) { const v = rnd(); if (lit) { if (v > .9) { q.fillStyle = any(["#ffcf73", "#6dffb0", "#fff"]); q.fillRect(a, b, cell * .5, 3); } } else { q.fillStyle = v < .5 ? `rgb(0 0 0/${v * .7})` : `rgb(255 235 200/${(v - .5) * .45})`; q.fillRect(a, b, cell - 3, 6); } }
    const s = Math.min(44, w0 / name.length * 1.45); q.font = `600 ${s}px "JetBrains Mono", monospace`; const tw = q.measureText(name).width; q.fillStyle = lit ? "#000" : "#070908"; q.fillRect(X0 + 12, Y0 + 12, tw + 20, s + 14); q.fillStyle = lit ? "#8d8d80" : "#f3ead2"; q.textBaseline = "top"; q.fillText(name, X0 + 22, Y0 + 20); } });
  const dieMat = new T.MeshStandardMaterial({ map: plan(false), emissiveMap: plan(true), emissive: 0xffffff, emissiveIntensity: 1, roughness: .28, metalness: .55 });
  add(new T.BoxGeometry(5.4, .22, 5.4), [black, black, dieMat, black, black, black], 0, .93, 0, cpu);
  // The lid, engraved. The dot pattern in the corner is "Dima Livak" in ASCII.
  const lid = new T.Group(); cpu.add(lid); const shell = add(slab(7.5, 7.5, .54, .85, .12, 14), mat(0xb4b8b6, .34, 1), 0, .27, 0, lid); shell.rotation.x = -Math.PI / 2;
  const mark = add(new T.PlaneGeometry(6.6, 6.6), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: paint(1024, 1024, (q, W) => { q.fillStyle = "#161918"; q.textBaseline = "alphabetic"; q.font = '700 262px "Rubik", sans-serif'; q.fillText("DIMA", 60, 330); q.fillText("LIVAK", 60, 562); q.font = '600 47px "JetBrains Mono", monospace'; ["CS + AI  UNIV. OF KENT", "PLACEMENT 2027/28", "MADE IN UKRAINE"].forEach((t, i) => q.fillText(t, 64, 690 + i * 68)); [..."Dima Livak"].forEach((c, x) => { for (let b = 0; b < 8; b++) if (c.charCodeAt(0) >> (7 - b) & 1) q.fillRect(760 + x * 20, 700 + b * 20, 16, 16); }); q.beginPath(); q.moveTo(60, 960); q.lineTo(60, 915); q.lineTo(105, 960); q.fill(); }) }), 0, .56, 0, lid); mark.rotation.x = -Math.PI / 2;

  /* A screen per project */
  const pane = new T.ShapeGeometry(round(8.16, 5.1, .34), 10), uv = pane.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 8.16 + .5, uv.getY(i) / 5.1 + .5);
  const loader = new T.TextureLoader(), screens = projects.map((p, i) => {
    const s = new T.Group(), x = X(i), z = Z(i); s.position.set(x, 0, z); scene.add(s);
    const stand = new T.Group(); stand.position.set(0, .35, 0); stand.rotation.x = -.42; s.add(stand);
    add(slab(9, 6.2, .24, .55), mat(0x10231c, .55), 0, 3.2, -.14, stand); add(slab(8.6, 5.5, .22, .42), dark, 0, 3.35, .02, stand);
    const glass = add(pane, new T.MeshBasicMaterial({ color: 0x0a0d0c, toneMapped: false }), 0, 3.35, .135, stand); glass.userData.project = p.id;
    stand.add(instances(cube, gold, Array.from({ length: 18 }, (_, k) => [-3.4 + k * .4, .3, .02, .2, .3, .06]))); add(flat(8.4, .9, .55, .3), black, 0, .28, 0, s);
    for (const a of [-4.12, 4.12]) for (const b of [.42, 5.98]) { const screw = add(new T.CylinderGeometry(.13, .13, .1, 12), steel, a, b, 0, stand); screw.rotation.x = Math.PI / 2; }
    const name = print(`J${i + 1} ${p.name.toUpperCase()}`, 1.1 + (p.name.length + 3) * .27, .8, .44, "#f2f4ee", "left", "#0b0e0d"); name.position.set(-4.1 + (1.1 + (p.name.length + 3) * .27) / 2, .05, 1.35); s.add(name);
    const led = add(new T.CylinderGeometry(.14, .14, .14, 20), new T.MeshBasicMaterial({ color: 0x1d3a2b, toneMapped: false }), 3.9, .1, 1.15, s);
    return { p, s, glass, led, video: null, asked: false };
  });
  const wake = (n) => screens.forEach((s, i) => {
    const near = Math.abs(i - n); s.s.visible = n < 0 || i > n - .8; // screens already passed would stand in front of the camera
    if ((near < 2.2 || i < 2) && !s.asked) { s.asked = true; loader.load(`assets/video/${s.p.media}.webp`, (t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (!s.live) { s.glass.material.map = t; s.glass.material.color.set(0xffffff); s.glass.material.needsUpdate = true; } }); }
    const on = near < .6; s.led.material.color.set(on ? 0x5dffa0 : 0x1d3a2b);
    if (on && !s.p.still && !still && !s.video) { const v = s.video = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, src: `assets/video/${s.p.media}.mp4` }); v.addEventListener("playing", () => { if (s.live) return; s.live = true; const t = new T.VideoTexture(v); t.colorSpace = T.SRGBColorSpace; s.glass.material.map = t; s.glass.material.color.set(0xffffff); s.glass.material.needsUpdate = true; }); }
    if (s.video) { if (on && s.video.paused) s.video.play().catch(() => {}); else if (!on && !s.video.paused) s.video.pause(); }
  });

  /* Camera: every stop says what to look at, from where, and how much must fit. */
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const views = { hero: [V(0, .6, 0), -.42, .92, 12.4, 10.6], open: [V(0, 3.5, -1.4), .36, .52, 11, 14], die: [V(0, .9, 0), -.12, 1.12, 6.6, 6.6], end: [V(0, 0, -5), .5, .62, 25, 19] };
  screens.forEach((_, i) => { views["p" + i] = [V(X(i), 3.05, Z(i) - .9), X(i) > 0 ? -.2 : .2, .36, 9.7, 6.7]; });
  const lidAt = { hero: [0, 0, 0], open: [5, -4.4, .95], die: [13, -9, 1.2] };
  const list = stops.map((n) => ({ n, view: views[n.dataset.stop], lid: lidAt[n.dataset.stop] || (n.dataset.stop === "end" ? [0, 0, 0] : [13, -9, 1.2]), i: n.dataset.stop[0] === "p" ? +n.dataset.stop.slice(1) : -9 }));
  const now = { f: V(0, 0, 0), a: 0, e: 0, d: 30, l: [0, 0, 0] }, want = { f: V(0, 0, 0), a: 0, e: 0, d: 30, l: [0, 0, 0] };
  let w = 0, h = 0, tall = false, first = true, shown = true, mx = 0, my = 0;
  const reach = ([, , , W, H]) => { const t = 2 * Math.tan(cam.fov * Math.PI / 360); return Math.max(H / (t * (tall ? .47 : .8)), W / (t * cam.aspect * (tall ? .96 : .5))); };
  const size = () => { const W = canvas.clientWidth, H = canvas.clientHeight; if (W === w && H === h || !W) return; w = W; h = H; tall = w / h < 1; cam.aspect = w / h; gl.setPixelRatio(ratio); gl.setSize(w, h, false); cam.setViewOffset(w, h, tall ? 0 : -w * .21, tall ? h * .205 : 0, w, h); };
  const aim = () => {
    const mid = innerHeight / 2, at = list.map((s) => { const r = s.n.getBoundingClientRect(); return (r.top + r.bottom) / 2 - mid; }), box = list.map((s) => s.n.getBoundingClientRect());
    shown = box.some((r) => r.bottom > 0 && r.top < innerHeight); if (!shown) return false;
    let i = at.findIndex((y) => y > 0); if (i < 0) i = list.length; const A = list[Math.max(0, i - 1)], B = list[Math.min(list.length - 1, i)]; let k = A === B ? 0 : clamp(-at[i - 1] / (at[i] - at[i - 1])); if (B.n.dataset.stop === "end" && A !== B) k = box[list.length - 1].top < innerHeight ? 1 : 0; k = clamp((k - .2) / .6); k = k * k * (3 - 2 * k);
    want.f.lerpVectors(A.view[0], B.view[0], k); want.a = A.view[1] + (B.view[1] - A.view[1]) * k; want.e = A.view[2] + (B.view[2] - A.view[2]) * k; const da = reach(A.view), db = reach(B.view); want.d = da + (db - da) * k + Math.sin(k * Math.PI) * (A.i >= -1 && B.i >= 0 ? 5 : 0); want.l = A.lid.map((v, n) => v + (B.lid[n] - v) * k);
    wake(A.i + (B.i - A.i) * k); return true;
  };
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true });
  const ray = new T.Raycaster(), floor = new T.Plane(V(0, 1, 0), 0), hit = V(0, 0, 0);
  const signal = (x, z) => copper.uniforms.tap.value.set(x, z, 0);
  addEventListener("click", (e) => { if (!shown || e.target.closest("a,button,input,textarea,dialog,.win,.panel,.solid,.bar")) return; ray.setFromCamera(new T.Vector2(e.clientX / w * 2 - 1, 1 - e.clientY / h * 2), cam); const s = ray.intersectObjects(screens.map((q) => q.glass))[0]; if (s) return open(s.object.userData.project); if (ray.ray.intersectPlane(floor, hit)) signal(hit.x, hit.z); });
  let last = 0, slow = 0, count = 0; const t0 = performance.now();
  const frame = (ms) => {
    requestAnimationFrame(frame); if (document.hidden) return; size(); if (!aim()) { first = true; screens.forEach((s) => s.video?.pause()); return; }
    const dt = Math.min(.1, (ms - last) / 1000 || .016); last = ms; const time = (ms - t0) / 1000, ease = first || still ? 1 : 1 - Math.exp(-dt * 5.5);
    // If a phone can't keep up, draw fewer pixels rather than drop frames.
    if (time > 4 && dt < .099) { slow += dt; if (++count === 50) { if (slow / count > .024 && ratio > 1) { ratio = Math.max(1, ratio - .35); w = 0; } slow = count = 0; } }
    now.f.lerp(want.f, ease); for (const k of ["a", "e", "d"]) now[k] += (want[k] - now[k]) * ease; now.l = now.l.map((v, i) => v + (want.l[i] - v) * ease); first = false;
    const intro = still ? 0 : Math.exp(-time * 1.5), a = now.a + (still ? 0 : Math.sin(time * .35) * .07) + mx * .22 + intro * 1.1, e = clamp(now.e + my * .1, .2, 1.45), d = now.d * (1 + intro * .8);
    cam.position.set(now.f.x + Math.sin(a) * Math.cos(e) * d, now.f.y + Math.sin(e) * d, now.f.z + Math.cos(a) * Math.cos(e) * d); cam.lookAt(now.f); scene.fog.near = d + 8; scene.fog.far = d + 52;
    lamp.position.set(now.f.x + 4 * Math.sin(time * .5), now.f.y + 6, now.f.z + 5);
    lid.position.set(0, .94 + now.l[0] + (now.l[0] > .3 ? Math.sin(time * 1.1) * .12 : 0), now.l[1]); lid.rotation.x = now.l[2]; lid.visible = now.l[0] < 12;
    dieMat.emissiveIntensity = .7 + .5 * Math.sin(time * 3) * Math.sin(time * 1.7);
    const u = copper.uniforms; if (!still) { u.time.value = time; u.boot.value = Math.max(0, time - .35) * 26; } u.tap.value.z += dt;
    gl.render(scene, cam);
  };
  requestAnimationFrame(frame);
  return { signal };
}
