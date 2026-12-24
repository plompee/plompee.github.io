// The wheat field behind the first screen. Plain WebGL2, no libraries.
// One full-screen pass draws the sky and hills, then thousands of stalks are drawn
// from far to near. Wind bends them, and they lean away from the pointer.

const SKY_V = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;

const SKY_F = `#version 300 es
precision highp float;
uniform vec2 res; uniform float time, night; out vec4 o;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+17.; a*=.5; } return s; }
void main(){
  vec2 uv=gl_FragCoord.xy/res; float asp=res.x/res.y; vec2 p=vec2(uv.x*asp,uv.y);
  float H=.36, k=clamp((uv.y-H)/(1.-H),0.,1.);
  vec3 day=mix(vec3(.74,.87,.98),vec3(.14,.39,.83),smoothstep(0.,.23,k)); day=mix(day,vec3(.085,.31,.77),smoothstep(.2,.8,k));
  vec3 nt=mix(vec3(.20,.29,.58),vec3(.055,.10,.30),smoothstep(0.,.5,k)); nt=mix(nt,vec3(.02,.04,.14),smoothstep(.4,1.,k));
  vec3 c=mix(day,nt,night);
  vec2 sp=vec2(asp*.62,H+.13); float d=length(p-sp);
  c+=mix(vec3(1.,.82,.45)*(.55*exp(-d*7.)+.16*exp(-d*3.2)),vec3(.35,.45,.8)*.22*exp(-d*3.),night);
  float cl=fbm(vec2(p.x*1.5-time*.012,(uv.y-H)*5.2/(.35+k)+time*.004));
  float m=smoothstep(.50,.80,cl)*smoothstep(.02,.16,k)*(1.-smoothstep(.35,.95,k)*.8);
  c=mix(c,mix(vec3(1.,.985,.95),vec3(.26,.34,.62),night),m*mix(.55,.42,night)*(1.-.6*smoothstep(.55,.25,uv.x)*(1.-night)));
  if(night>.01){
    vec2 g=p*vec2(95.); vec2 id=floor(g); float r=h(id); vec2 q=fract(g)-.5-(vec2(h(id+3.),h(id+7.))-.5)*.6;
    c+=night*step(.955,r)*smoothstep(.11,.0,length(q))*(.55+.45*sin(time*1.6+r*400.))*smoothstep(.1,.4,k)*(1.-m);
  }
  float h1=H+.055+.028*sin(uv.x*4.2+1.)+.012*sin(uv.x*11.+2.);
  float h2=H+.022+.020*sin(uv.x*3.1+4.)+.008*sin(uv.x*15.);
  float px=1.5/res.y;
  vec3 a1=mix(vec3(.45,.62,.80),vec3(.12,.18,.42),night), a2=mix(vec3(.42,.58,.47),vec3(.08,.13,.31),night);
  a2*=.92+.14*n(vec2(uv.x*90.,uv.y*60.));
  c=mix(c,a1,smoothstep(h1+px,h1-px,uv.y)); c=mix(c,a2,smoothstep(h2+px,h2-px,uv.y));
  float gy=H+.004*sin(uv.x*7.);
  if(uv.y<gy){
    float z=clamp((gy-uv.y)/gy,0.,1.); vec2 w=vec2((uv.x-.5)*asp/(z+.05),1./(z+.05));
    float band=n(vec2(w.x*.9-time*.55,w.y*1.3+time*.1));
    vec3 g=mix(vec3(.96,.78,.36),vec3(.55,.34,.07),smoothstep(0.,.8,z)); g*=.82+.36*band;
    vec3 gn=mix(vec3(.27,.31,.47),vec3(.05,.06,.14),smoothstep(0.,.7,z)); gn*=.8+.45*band;
    c=mix(g,gn,night);
  }
  c+=(h(gl_FragCoord.xy)-.5)/255.;
  o=vec4(c,1);
}`;

const STALK_V = `#version 300 es
precision highp float;
layout(location=0) in vec4 a; // x, depth, seed, tone
uniform vec2 res, mouse; uniform float time, night, push;
out vec2 q; out float vd, vt, vl;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){
  float t=float(gl_VertexID/2)/9., s=float(gl_VertexID%2)*2.-1., d=a.y, asp=res.x/res.y;
  float pd=pow(d,1.75), base=.365-pd*.60, ht=mix(.022,.50,pd)*(.8+.4*a.z);
  float x=a.x*(.5*asp+.12);
  float wind=n(vec2(x*2.2/(.25+d)-time*.75,d*7.+time*.12))*2.-.75;
  wind+=.16*sin(time*(1.7+a.z)+a.z*40.);
  float lean=(wind*.30+(a.z-.5)*.35)*ht;
  vec2 m=vec2((mouse.x-.5)*asp,mouse.y), tip=vec2(x,base+ht*.8); vec2 dl=tip-m;
  float near=exp(-dot(dl,dl)*mix(120.,34.,d))*push; lean+=sign(dl.x+.0001)*near*ht*.75;
  float ear=smoothstep(.60,.64,t), w=mix(.0010,.0050,ear)*mix(.35,1.75,pd);
  w=max(w,.8/res.y);
  vec2 dir=normalize(vec2(lean*2.*t+.0001,ht)); vec2 nrm=vec2(dir.y,-dir.x);
  vec2 pos=vec2(x+lean*t*t,base+ht*t-abs(lean)*t*t*.28)+nrm*s*w;
  q=vec2(s,t); vd=d; vt=a.w; vl=wind;
  gl_Position=vec4(pos.x/(.5*asp),pos.y*2.-1.,0,1);
}`;

const STALK_F = `#version 300 es
precision highp float;
in vec2 q; in float vd, vt, vl; uniform float night; out vec4 o;
void main(){
  float e=clamp((q.y-.62)/.38,0.,1.), al=1.; float shade=1.;
  if(q.y>.62){
    float row=e*8.+(q.x>0.?.5:0.), f=fract(row), body=smoothstep(0.,.08,e)*(1.-smoothstep(.72,1.,e)*.75);
    float edge=body*(.50+.50*sin(3.14159*pow(f,.75)));
    float x=abs(q.x); float grain=1.-smoothstep(edge-.12,edge+.05,x);
    float awn=(1.-smoothstep(.0,.10,abs(x-(.45+.5*f))))*.55*step(.1,e);
    al=max(grain,awn*smoothstep(.35,.6,vd)); shade=mix(1.15,.72,f)*(q.x<0.?1.08:.90);
  } else { al=1.-smoothstep(.6,1.,abs(q.x))*.5; shade=.86; }
  vec3 far=vec3(.97,.80,.40), nr=mix(vec3(.87,.58,.13),vec3(.97,.75,.27),vt);
  vec3 c=mix(far,nr,smoothstep(.05,.6,vd))*shade; c*=mix(.34,1.08,smoothstep(.1,.85,q.y))*mix(1.,.72+.4*vt,smoothstep(.2,.7,vd)); c+=vec3(.12,.09,.03)*vl;
  vec3 nf=vec3(.30,.34,.50), nn=mix(vec3(.14,.17,.34),vec3(.36,.36,.50),vt);
  vec3 cn=mix(nf,nn,smoothstep(.05,.6,vd))*shade*mix(.3,1.15,smoothstep(.05,.9,q.y))+vec3(.05,.06,.10)*vl;
  o=vec4(mix(c,cn,night),al);
}`;

export function startField(canvas, isNight) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "low-power" });
  if (!gl) { canvas.remove(); return { refresh() {} }; }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const program = (v, f) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (const name of ["res", "time", "night", "mouse", "push"]) u[name] = gl.getUniformLocation(p, name);
    return { p, u };
  };
  let sky, stalk;
  try { sky = program(SKY_V, SKY_F); stalk = program(STALK_V, STALK_F); }
  catch (e) { console.warn("Field animation is off:", e); canvas.remove(); return { refresh() {} }; }

  const count = innerWidth < 700 ? 2000 : 5600;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rows = Array.from({ length: count }, () => [rnd() * 2 - 1, Math.pow(rnd(), 1.25), rnd(), rnd()]).sort((a, b) => a[1] - b[1]);
  const skyVao = gl.createVertexArray(), vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rows.flat()), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(0, 1);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  let night = isNight() ? 1 : 0, push = 0, pushTo = 0, visible = true, raf = 0, last = 0, t = 20, slow = 0, scale = 1;
  const mouse = [.5, .2], to = [.5, .2];

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.75) * scale;
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  };
  const draw = () => {
    size();
    for (const { p, u } of [sky, stalk]) {
      gl.useProgram(p);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform1f(u.time, t); gl.uniform1f(u.night, night);
      if (p === stalk.p) {
        gl.uniform2f(u.mouse, mouse[0], mouse[1]); gl.uniform1f(u.push, push);
        gl.enable(gl.BLEND); gl.bindVertexArray(vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 20, count);
      } else { gl.disable(gl.BLEND); gl.bindVertexArray(skyVao); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    }
  };
  const frame = (now) => {
    raf = 0;
    const gap = now - last, dt = Math.min(.05, gap / 1000); last = now; t += dt;
    // If the machine cannot keep up, draw fewer pixels instead of dropping frames.
    if (gap > 28 && gap < 400) { if (++slow > 40 && scale > .6) { scale *= .8; slow = 0; } } else if (slow > 0) slow -= .5;
    const goal = isNight() ? 1 : 0; night += (goal - night) * Math.min(1, dt * 2.6); if (Math.abs(goal - night) < .004) night = goal;
    push += (pushTo - push) * Math.min(1, dt * 5);
    for (const i of [0, 1]) mouse[i] += (to[i] - mouse[i]) * Math.min(1, dt * 7);
    draw(); run();
  };
  const run = () => { if (!raf && visible && !document.hidden && !still) raf = requestAnimationFrame(frame); };

  const hero = canvas.parentElement;
  hero.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    to[0] = (e.clientX - r.left) / r.width; to[1] = 1 - (e.clientY - r.top) / r.height; pushTo = 1;
  }, { passive: true });
  hero.addEventListener("pointerleave", () => { pushTo = 0; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); run(); }).observe(canvas);
  document.addEventListener("visibilitychange", () => { last = performance.now(); run(); });
  addEventListener("resize", () => { if (still) draw(); });
  canvas.addEventListener("webglcontextlost", () => { visible = false; canvas.remove(); });

  draw(); run();
  return { refresh() { if (still) { night = isNight() ? 1 : 0; draw(); } } };
}
