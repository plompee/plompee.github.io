// Runs one full-screen WebGL2 fragment shader. Pointer, scroll and time go in; quality drops if a device is slow.
export function shade(canvas, frag, { scale = .7, max = 1.5, paint } = {}) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) { canvas.remove(); return; }
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}"], [gl.FRAGMENT_SHADER, "#version 300 es\nprecision highp float;uniform vec2 R,M;uniform float T,S,I;out vec4 O;\n" + frag]]) {
    const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o));
    gl.attachShader(p, o);
  }
  gl.linkProgram(p); gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray());
  const u = Object.fromEntries(["R", "M", "T", "S", "I"].map((n) => [n, gl.getUniformLocation(p, n)]));
  let W = 0, H = 0, q = 1, slow = 0, last = performance.now(), T = 0, raf = 0, on = true;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, m = [0, 0], to = [0, 0];
  const tex = paint && gl.createTexture();
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2) * scale * q, k = Math.min(1, max * 1e6 / (canvas.clientWidth * canvas.clientHeight * d * d)) ** .5, w = Math.round(canvas.clientWidth * d * k), h = Math.round(canvas.clientHeight * d * k);
    if (w === W && h === H) return;
    canvas.width = W = w; canvas.height = H = h; gl.viewport(0, 0, w, h);
    if (paint) repaint();
  };
  const repaint = () => {
    const c = document.createElement("canvas"), d = Math.min(devicePixelRatio || 1, 2);
    c.width = canvas.clientWidth * d; c.height = canvas.clientHeight * d; paint(c.getContext("2d"), c.width, c.height);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
  };
  const draw = (now) => {
    raf = 0; const gap = now - last; last = now;
    if (gap > 24 && gap < 200) { if (++slow > 30 && q > .5) { q *= .82; slow = 0; } } else if (slow) slow -= .5;
    T += Math.min(.05, gap / 1000); size();
    const e = 1 - Math.exp(-Math.min(.05, gap / 1000) * 4); m[0] += (to[0] - m[0]) * e; m[1] += (to[1] - m[1]) * e;
    gl.uniform2f(u.R, W, H); gl.uniform2f(u.M, m[0], m[1]); gl.uniform1f(u.T, still ? 4 : T); gl.uniform1f(u.S, scrollY / innerHeight); gl.uniform1f(u.I, still ? 1 : 1 - Math.exp(-T * 1.6));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (on && !still && !document.hidden) raf = requestAnimationFrame(draw);
  };
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); } };
  const move = (e) => { to[0] = (e.clientX * 2 - innerWidth) / innerHeight; to[1] = 1 - e.clientY / innerHeight * 2; };
  addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", move, { passive: true });
  document.addEventListener("visibilitychange", go); addEventListener("resize", go);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) go(); }).observe(canvas);
  if (paint) document.fonts.ready.then(() => { if (W) repaint(); go(); });
  go();
}
export const work = [
  ["Plomp Agent", "Answers the phone when a tradesperson can't. Early version, no customers yet.", "plomp-agent", "../plomp-agent/"],
  ["AI Receptionist", "Checks the diary, books, moves and cancels. You can call him.", "receptionist", "../jack/"],
  ["Glassbox Transformer", "A tiny language model you can take apart in your browser.", "glassbox", "../projects/glassbox/"],
];
export const rise = () => { const o = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); o.unobserve(e.target); } }), { rootMargin: "0px 0px -8%" }); document.querySelectorAll(".rise").forEach((x) => o.observe(x)); };
