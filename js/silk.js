// Moving silk, drawn by one WebGL2 fragment shader with no libraries.
// `light()` says how bright it is right now, 0 to 1. At 0 it stops drawing. Quality drops if a device is slow.
// Shadow, cloth, sheen, brightest sheen, light from the other side, edges.
const COLOURS = [.007, .003, .013, .155, .022, .330, .70, .42, 1, .94, .84, 1, .46, .10, .72, .22, .05, .42];
const SILK = `
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float H(vec2 p){ // height of the cloth
  float t=T*.16; p*=r2(-.62);
  p+=.30*vec2(sin(p.y*1.3+t*2.),cos(p.x*1.1-t*1.6));
  p+=.17*vec2(sin(p.y*2.7-t*2.3+p.x),cos(p.x*2.3+t*1.8));
  vec2 m=p-vec2(M.x,M.y-S*.35)*r2(-.62); p+=m*.34*exp(-dot(m,m)*2.2);
  float h=sin(p.x*2.6+1.1*sin(p.y*.8+t))*.52;
  h+=.23*sin(p.x*5.7+p.y*1.4-t*2.+1.6*sin(p.y*1.1));
  h+=.085*sin(p.x*12.+p.y*3.1+2.*sin(p.y*1.7+t));
  h+=.028*sin(p.x*25.-p.y*5.+3.*sin(p.y*2.2-t));
  return h;
}
void main(){
  vec2 p=(gl_FragCoord.xy*2.-R)/R.y; if(R.x<R.y)p*=.92; vec2 q=p; p.y-=S*.35;
  vec2 e=vec2(.006,0.); float h=H(p);
  vec3 n=normalize(vec3(-(H(p+e)-H(p-e))/(2.*e.x)*.42,-(H(p+e.yx)-H(p-e.yx))/(2.*e.x)*.42,1.));
  vec3 l=normalize(vec3(-.55+M.x*.25,.65+M.y*.2,.62)),l2=normalize(vec3(.8,-.35,.45)),v=vec3(0.,0.,1.);
  float dif=max(dot(n,l),0.),s1=pow(max(dot(n,normalize(l+v)),0.),22.),s2=pow(max(dot(n,normalize(l2+v)),0.),34.),fr=pow(1.-n.z,1.6);
  vec3 c=mix(C[0],C[1],dif*dif*1.15);
  c+=C[2]*s1*.62+C[3]*pow(s1,4.)*.45+C[4]*s2*.55+C[5]*fr*.5;
  c*=.42+.78*smoothstep(-.75,.55,h); c*=1.-.28*dot(q*.55,q*.55);
  c*=I; c=pow(max(c,0.),vec3(.90)); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)*.022;
  O=vec4(c,1.);
}`;

export function startSilk(canvas, light, scale = .8, max = 1.8) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) { canvas.remove(); return false; }
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}"], [gl.FRAGMENT_SHADER, "#version 300 es\nprecision highp float;uniform vec2 R,M;uniform float T,S,I;uniform vec3 C[6];out vec4 O;\n" + SILK]]) {
    const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o));
    gl.attachShader(p, o);
  }
  gl.linkProgram(p); gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray());
  gl.uniform3fv(gl.getUniformLocation(p, "C"), COLOURS);
  const u = Object.fromEntries(["R", "M", "T", "S", "I"].map((n) => [n, gl.getUniformLocation(p, n)]));
  let W = 0, H = 0, q = 1, slow = 0, last = performance.now(), T = 0, raf = 0, on = true, B = light();
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, m = [0, 0], to = [0, 0];
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2) * scale * q, k = Math.min(1, max * 1e6 / (canvas.clientWidth * canvas.clientHeight * d * d)) ** .5, w = Math.round(canvas.clientWidth * d * k), h = Math.round(canvas.clientHeight * d * k);
    if (w === W && h === H) return;
    canvas.width = W = w; canvas.height = H = h; gl.viewport(0, 0, w, h);
  };
  const draw = (now) => {
    raf = 0; const gap = now - last; last = now;
    if (gap > 24 && gap < 200) { if (++slow > 30 && q > .5) { q *= .82; slow = 0; } } else if (slow) slow -= .5;
    T += Math.min(.05, gap / 1000); size();
    const e = 1 - Math.exp(-Math.min(.05, gap / 1000) * 4); m[0] += (to[0] - m[0]) * e; m[1] += (to[1] - m[1]) * e;
    gl.uniform2f(u.R, W, H); gl.uniform2f(u.M, m[0], m[1]); gl.uniform1f(u.T, still ? 4 : T); gl.uniform1f(u.S, scrollY / innerHeight); B += (light() - B) * (still ? 1 : e); gl.uniform1f(u.I, B * (still ? 1 : 1 - Math.exp(-T * 1.6)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if ((on || B > .01) && !still && !document.hidden) raf = requestAnimationFrame(draw);
  };
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); } };
  const move = (e) => { to[0] = (e.clientX * 2 - innerWidth) / innerHeight; to[1] = 1 - e.clientY / innerHeight * 2; };
  addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", move, { passive: true });
  document.addEventListener("visibilitychange", go); addEventListener("resize", go);
  addEventListener("scroll", () => { const was = on; on = light() > .01; if (on && (!was || still)) go(); }, { passive: true });
  canvas.addEventListener("webglcontextlost", () => canvas.remove());
  go();
  return true;
}
