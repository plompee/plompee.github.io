// The particle scene behind the page. Plain WebGL2, no libraries.
// Every shape is a cloud with the same number of points, so any shape can turn into the next.
// Scrolling moves the scene from stage to stage: name, Ukraine, the UK, a neural network,
// a voice, a landscape under the projects, and a greeting at the end.
import { maps } from "./maps.js?v=23";

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 pa; layout(location=1) in vec3 pb;
layout(location=2) in vec3 ca; layout(location=3) in vec3 cb;
layout(location=4) in vec4 rnd;
uniform float t, time, grain, asp, dpr, vh, wobA, wobB, landA, landB, bright, touch, sway;
uniform vec4 ta, tb; // centre x, centre y, scale, spin
uniform vec2 mouse; uniform vec3 swirl, boom; // boom: where the last tap was, and how long ago
out vec4 col;
vec3 turn(vec3 p,float a){ float c=cos(a),s=sin(a); return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c); }
vec3 place(vec3 p, vec4 q, float wob, float land){
  float n=sin(p.x*5.+time*1.7)*sin(p.y*4.3-time*1.3)*sin(p.z*4.7+time*1.1)+.45*sin(p.x*11.-time*2.6+p.y*9.);
  p*=1.+wob*n*.24;
  p.y+=land*(.10*sin(p.x*2.6+time*.5)+.08*sin(p.z*4.+time*.7+p.x*1.7)+.05*sin(p.x*7.-time*.9));
  p=turn(p,q.w*time+sway*(1.-land));
  return vec3(q.xy,0.)+p*q.z;
}
void main(){
  float k=clamp(t*1.7-rnd.x*.7,0.,1.); k=k*k*(3.-2.*k);
  vec3 a=place(pa,ta,wobA,landA), b=place(pb,tb,wobB,landB), p=mix(a,b,k);
  float mid=k*(1.-k)*4.;
  float an=rnd.y*6.283+time*.35;
  p+=mid*vec3(cos(an)*(.12+.42*rnd.z),sin(an*1.3)*(.12+.36*rnd.w),(rnd.z-.5)*1.3)*swirl.x;
  p+=.0045*vec3(sin(time*1.1+rnd.y*40.),cos(time*.9+rnd.z*40.),0.);
  float f=3./(3.-min(p.z,2.2)); vec2 s=p.xy*f;
  vec2 d=s-mouse; float r=length(d), push=touch*exp(-r*r*22.);
  s+=normalize(d+.0001)*push*.13; 
  vec2 e=s-boom.xy; float ring=length(e)-boom.z*2.1, wave=exp(-ring*ring*26.)*exp(-boom.z*1.5);
  s+=normalize(e+.0001)*wave*(.22+.34*rnd.z); mid+=wave;
  gl_Position=vec4(s.x/asp,s.y,0.,1.);
  float size=mix(.0036,.0088,rnd.w*rnd.w)*grain*vh*.5*f*(1.+push*1.4+mid*.5);
  gl_PointSize=clamp(size,1.4*dpr,14.*dpr);
  vec3 c=mix(ca,cb,k); float tw=.78+.22*sin(time*2.+rnd.y*60.);
  float fog=smoothstep(-1.9,.5,p.z);
  col=vec4(c*(1.+push*.8+mid*.25),bright*tw*mix(.25,1.,fog));
}`;
const FRAG = `#version 300 es
precision mediump float; uniform float over; in vec4 col; out vec4 o;
void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.28,d); a*=col.a; o=vec4(col.rgb*a,min(1.,a)*over); }`;

const BLUE = [.27, .56, 1], GOLD = [1, .79, .2], WHITE = [.95, .97, 1], CORAL = [1, .42, .36];
const mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export async function startParticles(canvas, sections) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = innerWidth < 760 || innerHeight < 480;
  const N = small ? 17000 : 56000;

  /* ---------- Shapes ---------- */
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cloud = (point) => {
    const pos = new Float32Array(N * 3), color = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const [x, y, z, c] = point(i / N); pos.set([x, y, z], i * 3); color.set(c, i * 3); }
    return { pos, color };
  };
  // Draws something on a hidden canvas and picks points where ink landed.
  const fromInk = (w, h, draw, paint, depth = .05) => {
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h }), g = c.getContext("2d", { willReadFrequently: true });
    g.fillStyle = "#fff"; draw(g);
    const data = g.getImageData(0, 0, w, h).data, ink = [];
    for (let i = 0; i < w * h; i++) if (data[i * 4 + 3] > 120) ink.push(i);
    const s = 2 / Math.max(w, h);
    return cloud(() => {
      const i = ink[Math.floor(rnd() * ink.length)], x = i % w + rnd(), y = Math.floor(i / w) + rnd();
      return [(x - w / 2) * s, -(y - h / 2) * s, (rnd() - .5) * depth * 2, paint(x / w, y / h)];
    });
  };
  const speck = () => { const r = rnd(); return r < .16 ? GOLD : r < .5 ? BLUE : WHITE; };
  const words = (lines, paint = speck) => {
    const size = 150, probe = document.createElement("canvas").getContext("2d");
    probe.font = `800 ${size}px Unbounded, Onest, sans-serif`;
    const w = Math.ceil(Math.max(...lines.map((l) => probe.measureText(l).width))) + 8, h = Math.ceil(size * 1.02 * lines.length);
    return fromInk(w, h, (g) => { g.font = probe.font; g.textBaseline = "alphabetic"; lines.forEach((l, i) => g.fillText(l, 2, size * (.86 + i * 1.02))); }, paint, .022);
  };
  const flag = (x) => mixc(x < .5 ? mixc(BLUE, WHITE, x * 1.9) : mixc(WHITE, GOLD, x * 2 - 1), WHITE, rnd() * .35);
  const country = (m, paint) => fromInk(m.w, m.h, (g) => {
    for (const r of m.rings) { g.beginPath(); for (let i = 0; i < r.length; i += 2) g.lineTo(r[i], r[i + 1]); g.fill(); }
  }, paint, .035);

  const layers = [4, 7, 7, 3].map((n, l) => Array.from({ length: n }, (_, i) => [(l - 1.5) * .6, (i - (n - 1) / 2) * (n > 4 ? .27 : .38), Math.sin(i * 2.4 + l) * .22]));
  const net = () => cloud(() => {
    if (rnd() < .46) {
      const l = Math.floor(rnd() * 4), n = layers[l][Math.floor(rnd() * layers[l].length)], a = rnd() * 6.283, z = rnd() * 2 - 1, r = .058, q = Math.sqrt(1 - z * z);
      return [n[0] + Math.cos(a) * q * r, n[1] + Math.sin(a) * q * r, n[2] + z * r, l === 3 ? GOLD : l === 0 ? BLUE : WHITE];
    }
    const l = Math.floor(rnd() * 3), a = layers[l][Math.floor(rnd() * layers[l].length)], b = layers[l + 1][Math.floor(rnd() * layers[l + 1].length)], k = rnd();
    return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k).concat([mixc(BLUE, [.12, .2, .45], .55)]);
  });
  const voice = () => cloud((i) => {
    const z = 1 - 2 * i, a = i * N * 2.39996, q = Math.sqrt(1 - z * z), r = rnd() < .12 ? .55 + rnd() * .3 : .86;
    return [Math.cos(a) * q * r, z * r, Math.sin(a) * q * r, mixc(mixc(BLUE, CORAL, Math.min(1, Math.max(0, z * .8 + .4))), GOLD, Math.max(0, z - .3))];
  });
  const land = () => { const wide = Math.max(1.2, innerWidth / innerHeight); return cloud(() => {
    const x = (rnd() * 2 - 1) * 1.7 * wide, z = -2.4 + rnd() * 3.6;
    return [x, 0, z, mixc(BLUE, GOLD, Math.max(0, Math.sin(x * 1.7 + z * 2) * .6))];
  }); };

  await Promise.race([
    Promise.all([["DIMA"], ["Привіт"], ["Cześć"]].map(([t]) => document.fonts.load("800 60px Unbounded", t))),
    new Promise((r) => setTimeout(r, 1500)),
  ]).catch(() => {});

  const wideNow = () => innerWidth / innerHeight > 1.05;
  const nameShape = () => words(["DIMA", "LIVAK"], flag);
  const home = maps.uk.home, hx = home[0] / maps.uk.w, hy = home[1] / maps.uk.h;
  const uk = country(maps.uk, () => (rnd() < .3 ? BLUE : WHITE));
  // A bright cluster where Dima lives now: Canterbury.
  for (let i = 0; i < N * .035; i++) {
    const a = rnd() * 6.283, r = Math.pow(rnd(), .6) * .035, s = 2 / Math.max(maps.uk.w, maps.uk.h);
    uk.pos.set([(home[0] - maps.uk.w / 2) * s + Math.cos(a) * r, -(home[1] - maps.uk.h / 2) * s + Math.sin(a) * r, .06], i * 3); uk.color.set(GOLD, i * 3);
  }
  const hellos = [["Hello"], ["Привіт"], ["Cześć"]].map((w) => words(w, (x) => mixc(WHITE, GOLD, Math.max(0, x * 1.5 - .6))));
  const shapes = [nameShape(), country(maps.ukraine, (x, y) => mixc(y < .47 ? BLUE : GOLD, WHITE, rnd() * .25)), uk, net(), voice(), land(), hellos[0]];
  const dust = cloud(() => { const a = rnd() * 6.283, z = rnd() * 2 - 1, r = 1.2 + rnd() * 1.6, q = Math.sqrt(1 - z * z); return [Math.cos(a) * q * r, z * r, Math.sin(a) * q * r, speck()]; });

  // Where each shape sits on wide and on tall screens: centre x, centre y, scale, spin.
  const seat = (i) => {
    const a = innerWidth / innerHeight, w = wideNow();
    const side = w ? [a * .46, 0, Math.min(.80, a * .45), 0] : [0, .44, Math.min(a * .84, .44), 0];
    return [
      w ? (() => { const s = Math.min(a * .84, 1.3); return [s - a * .925, .16, s, 0]; })() : [0, .4, a * .92, 0],
      side,
      w ? side : [0, .44, .46, 0],
      w ? [side[0], 0, side[2] * .82, .12] : [0, .44, side[2] * .95, .12],
      w ? [side[0], 0, side[2] * .82, .1] : [0, .46, side[2] * .85, .1],
      [0, -.62, 1, 0],
      w ? [0, .42, a * .62, 0] : [0, .50, a * .82, 0],
    ][i];
  };
  const glow = [1.35, 1, 1, 1, .95, .42, 1];
  // Every stage has its own ground colour. `cover` is 1 where dots should paint over it instead of adding light.
  const ground = [[6, 7, 14], [8, 26, 74], [58, 12, 30], [5, 44, 42], [44, 20, 10], [6, 7, 14], [31, 79, 224]];
  const cover = [0, .75, .6, .2, 0, 0, 1];

  /* ---------- GPU ---------- */
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog);
  const u = Object.fromEntries(["t", "time", "asp", "dpr", "vh", "wobA", "wobB", "landA", "landB", "bright", "touch", "sway", "ta", "tb", "mouse", "swirl", "boom", "over", "grain"].map((n) => [n, gl.getUniformLocation(prog, n)]));
  const buffer = (data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
  const upload = (s) => { s.p = buffer(s.pos); s.c = buffer(s.color); };
  [...shapes, ...hellos.slice(1), dust].forEach(upload);
  const bind = (slot, b, n = 3) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, n, gl.FLOAT, false, 0, 0); };
  bind(4, buffer(Float32Array.from({ length: N * 4 }, rnd)), 4);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  /* ---------- Motion ---------- */
  let W = 0, H = 0, dpr = 1, quality = 1, slow = 0, wasWide = wideNow();
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2) * quality;
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w !== W || h !== H) { canvas.width = W = w; canvas.height = H = h; gl.viewport(0, 0, w, h); }
    if (wideNow() !== wasWide) { wasWide = !wasWide; const s = nameShape(); gl.deleteBuffer(shapes[0].p); gl.deleteBuffer(shapes[0].c); upload(s); shapes[0] = s; }
  };
  // Stage number from the scroll position: each section pulls in the next shape as it rises.
  const stage = () => {
    const vh = innerHeight; let v = 0;
    for (const s of sections.slice(1)) v += Math.min(1, Math.max(0, (vh * .98 - s.getBoundingClientRect().top) / (vh * .8)));
    return v;
  };
  const mouse = [9, 9], to = [9, 9]; let touch = 0, touchTo = 0, sway = 0, swayTo = 0, at = stage(), time = 3, last = performance.now(), intro = still ? 1 : 0, raf = 0;
  let word = 0, wordT = 0, shade = "";
  const boom = [0, 0, 9];
  const point = (e) => { to[0] = (e.clientX / innerWidth * 2 - 1) * innerWidth / innerHeight; to[1] = 1 - e.clientY / innerHeight * 2; if (touch < .02) { mouse[0] = to[0]; mouse[1] = to[1]; } touchTo = 1; swayTo = (e.clientX / innerWidth - .5) * .5; };
  addEventListener("pointermove", point, { passive: true });
  addEventListener("pointerdown", (e) => { point(e); boom[0] = to[0]; boom[1] = to[1]; boom[2] = 0; }, { passive: true });
  addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") touchTo = 0; }, { passive: true });
  addEventListener("pointercancel", () => { touchTo = 0; }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { touchTo = 0; swayTo = 0; });

  const draw = () => {
    size();
    let i = Math.min(shapes.length - 2, Math.floor(at)), t = at - i, A = shapes[i], B = shapes[i + 1], sa = seat(i), sb = seat(i + 1), g = glow[i] + (glow[i + 1] - glow[i]) * t, wa = i === 4, wb = i + 1 === 4, la = i === 5, lb = i + 1 === 5;
    if (i + 1 === shapes.length - 1) {
      B = hellos[word];
      if (at > shapes.length - 1.02 && wordT > 0) { A = hellos[word]; B = hellos[(word + 1) % hellos.length]; t = wordT; sa = sb; la = false; g = 1; }
    }
    if (intro < 1 && at < .5) { A = dust; B = shapes[0]; sa = [0, 0, 1, .25]; sb = seat(0); t = 1 - Math.pow(1 - intro, 2.4); wa = wb = la = lb = false; g = .35 + .65 * intro; }
    bind(0, A.p); bind(1, B.p); bind(2, A.c); bind(3, B.c);
    gl.uniform1f(u.t, t); gl.uniform1f(u.time, time); gl.uniform1f(u.asp, W / H); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.vh, H);
    gl.uniform1f(u.wobA, wa ? 1 : 0); gl.uniform1f(u.wobB, wb ? 1 : 0); gl.uniform1f(u.landA, la ? 1 : 0); gl.uniform1f(u.landB, lb ? 1 : 0);
    gl.uniform1f(u.bright, g * (small ? .95 : .8)); gl.uniform1f(u.touch, touch); gl.uniform1f(u.sway, sway + (still ? 0 : Math.sin(time * .45) * .1));
    gl.uniform4fv(u.ta, sa); gl.uniform4fv(u.tb, sb); gl.uniform2fv(u.mouse, mouse); gl.uniform3f(u.swirl, 1, 0, 0);
    const k = Math.min(1, Math.max(0, at - i)), c = mixc(ground[i], ground[i + 1], k), css = `rgb(${c.map(Math.round).join(" ")})`;
    if (css !== shade) { shade = css; document.documentElement.style.setProperty("--ground", css); }
    gl.clearColor(c[0] / 255, c[1] / 255, c[2] / 255, 1);
    gl.uniform3fv(u.boom, boom); gl.uniform1f(u.grain, small ? 1 : 1 + .4 * Math.max(0, 1 - at)); gl.uniform1f(u.over, cover[i] + (cover[i + 1] - cover[i]) * k);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N);
  };
  const frame = (now) => {
    raf = 0;
    const gap = now - last, dt = Math.min(.05, gap / 1000); last = now; time += dt; boom[2] += dt;
    if (gap > 26 && gap < 300) { if (++slow > 45 && quality > .55) { quality *= .8; slow = 0; } } else if (slow > 0) slow -= .5;
    const ease = (k) => 1 - Math.exp(-dt * k);
    at += (stage() - at) * ease(7); if (intro < 1 && intro + dt / 2.4 >= 1 && at < .4) { boom[0] = seat(0)[0]; boom[1] = seat(0)[1]; boom[2] = 0; } // one ripple, to show the letters react
    intro = Math.min(1, intro + dt / 2.4);
    touch += (touchTo - touch) * ease(6); sway += (swayTo - sway) * ease(3);
    mouse[0] += (to[0] - mouse[0]) * ease(12); mouse[1] += (to[1] - mouse[1]) * ease(12);
    if (at > shapes.length - 1.02) { pause -= dt; if (pause < 0) { wordT += dt / 1.5; if (wordT >= 1) { word = (word + 1) % hellos.length; wordT = 0; pause = 1.8; } } } else { wordT = 0; pause = 1.8; }
    draw(); run();
  };
  let pause = 1.8;
  const run = () => { if (!raf && !document.hidden && !still) raf = requestAnimationFrame(frame); };
  document.addEventListener("visibilitychange", () => { last = performance.now(); run(); });
  canvas.addEventListener("webglcontextlost", () => { canvas.style.display = "none"; });
  if (still) { const once = () => { at = Math.round(stage()); draw(); }; addEventListener("scroll", once, { passive: true }); addEventListener("resize", once); once(); }
  draw(); run();
  return { skipIntro() { intro = 1; } };
}
