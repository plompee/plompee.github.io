// Draws the two boards behind the page and flies the camera over them as you scroll.
// The first one (diagram.js) shows how the projects work, the second (path.js) how Dima got here.
import { T, V, ease } from "./parts.js?v=40";
import { diagram } from "./diagram.js?v=40";
import { pathBoard } from "./path.js?v=40";
import { clamp, still } from "./common.js?v=40";
const BG = 0x0a36bd;

export async function startBoard(canvas, { stops, ...rest }) {
  let gl; try { gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch { return null; }
  await Promise.all(["600 40px 'JetBrains Mono'", "900 40px 'Sofia Sans Extra Condensed'", "500 40px 'Sofia Sans'"].map((f) => document.fonts.load(f, "A\u0411\u0107"))).catch(() => {});
  let ratio = Math.min(2, devicePixelRatio); gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15;
  const env = new T.PMREMGenerator(gl).fromScene(new T.RoomEnvironment(), .04).texture, cam = new T.PerspectiveCamera(34, 1, .5, 200);
  const stage = (names, build) => {
    let made = null; const list = stops.filter((s) => names(s.dataset.stop));
    return { list, get made() { return made; }, make() {
      if (made) return made; const scene = new T.Scene(), sun = new T.DirectionalLight(0xfff6e4, 1.6), lamp = new T.PointLight(0xf2f6ff, 80, 22); scene.background = new T.Color(BG); scene.fog = new T.Fog(BG, 26, 74); scene.environment = env; scene.environmentIntensity = .24; scene.add(sun, sun.target, lamp);
      made = { scene, sun, lamp, ...build(scene) }; if (Array.isArray(made.views)) made.views = Object.fromEntries(list.map((s, i) => [s.dataset.stop, made.views[i]])); return made;
    } };
  };
  const second = (n) => n === "start" || n === "end" || n[0] === "s", stages = [stage((n) => !second(n), (s) => diagram(s, rest)), stage(second, pathBoard)];

  let w = 0, h = 0, tall = false, first = true, live = null, mx = 0, my = 0; const now = { f: V(0, 0, 0), a: 0, e: 0, d: 30 }, want = { f: V(0, 0, 0), a: 0, e: 0, d: 30 };
  const reach = ([, , , W, H]) => { const t = 2 * Math.tan(cam.fov * Math.PI / 360); return Math.max(H / (t * (tall ? .47 : .8)), W / (t * cam.aspect * (tall ? .97 : .5))); };
  const size = () => { const W = canvas.clientWidth, H = canvas.clientHeight; if (W === w && H === h || !W) return; w = W; h = H; tall = w / h < 1; cam.aspect = w / h; gl.setPixelRatio(ratio); gl.setSize(w, h, false); cam.setViewOffset(w, h, tall ? 0 : -w * .21, tall ? h * .2 : 0, w, h); };
  // A view is [focus, angle, height, width and depth that must fit, and an optional version for phones].
  // Which board is in view, and between which two stops.
  const aim = () => {
    for (const st of stages) {
      const box = st.list.map((s) => s.getBoundingClientRect()), n = box.length - 1; if (box[n].bottom <= 0 || box[0].top >= innerHeight) continue;
      const set = st.make(), at = box.map((r) => (r.top + r.bottom) / 2 - innerHeight / 2); if (live !== set) { live?.pause?.(); live = set; live.play?.(); first = true; }
      let i = at.findIndex((y) => y > 0); if (i < 0) i = n + 1; const a = Math.max(0, i - 1), b = Math.min(n, i), from = st.list[a].dataset.stop, to = st.list[b].dataset.stop;
      let k = a === b ? 0 : clamp(-at[a] / (at[b] - at[a])); if (to === "end" && a !== b) k = clamp((innerHeight * 1.1 - box[n].top) / innerHeight); k = ease((k - .2) / .6);
      const view = (n) => (tall && set.views[n][5]) || set.views[n], A = view(from), B = view(to), da = reach(A), db = reach(B); want.f.lerpVectors(A[0], B[0], k); if (set.focus) want.f.add(set.focus); want.a = A[1] + (B[1] - A[1]) * k; want.e = A[2] + (B[2] - A[2]) * k; want.d = da + (db - da) * k + (a === b ? 0 : Math.sin(k * Math.PI) * 3);
      return { from, to, mix: k, p: a + (b - a) * k };
    }
    live?.pause?.(); live = null; return null;
  };
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true });
  const ray = new T.Raycaster();
  addEventListener("click", (e) => { if (!live?.tap || e.target.closest("a,button,input,textarea,dialog,.win,.panel,.solid,.bar")) return; ray.setFromCamera(new T.Vector2(e.clientX / w * 2 - 1, 1 - e.clientY / h * 2), cam); live.tap(ray); });
  let last = 0, slow = 0, count = 0, p = 0; const t0 = performance.now();
  const frame = (ms) => {
    requestAnimationFrame(frame); if (document.hidden) return; size(); if (!w) return; const at = aim(); if (!at) return;
    const { scene, sun, lamp } = live, dt = Math.min(.1, (ms - last) / 1000 || .016); last = ms; const time = Math.max(0, (ms - t0) / 1000), e = first || still ? 1 : 1 - Math.exp(-dt * 5.5);
    // If a phone can't keep up, draw fewer pixels rather than drop frames.
    if (time > 4 && dt < .099) { slow += dt; if (++count === 50) { if (slow / count > .024 && ratio > 1) { ratio = Math.max(1, ratio - .35); w = 0; } slow = count = 0; } }
    now.f.lerp(want.f, e); for (const k of ["a", "e", "d"]) now[k] += (want[k] - now[k]) * e; p = first ? at.p : p + (at.p - p) * e; first = false;
    const intro = still ? 0 : Math.exp(-time * 1.6), a = now.a + (still ? 0 : Math.sin(time * .35) * .06) + mx * .2 + intro, up = clamp(now.e + my * .1, .1, 1.45), d = now.d * (1 + intro * .7);
    cam.position.set(now.f.x + Math.sin(a) * Math.cos(up) * d, now.f.y + Math.sin(up) * d, now.f.z + Math.cos(a) * Math.cos(up) * d); cam.lookAt(now.f); scene.fog.near = d + 8; scene.fog.far = d + 52;
    sun.position.set(now.f.x - 8, now.f.y + 14, now.f.z + 6); sun.target.position.copy(now.f); live.tick(time, dt, { ...at, p });
    // The light goes where the work is.
    if (live.light) lamp.position.lerp(live.light, first ? 1 : Math.min(1, dt * 4)); else lamp.position.set(now.f.x + 4 * Math.sin(time * .5), now.f.y + 6, now.f.z + 5); gl.render(scene, cam);
  };
  stages[0].make(); requestAnimationFrame(frame); // building here lets main.js fall back to a flat page if it fails
  // Build the second board while nobody is waiting for it.
  setTimeout(() => { const m = stages[1].make(); gl.compile(m.scene, cam); }, 3500);
  return { signal: () => stages[0].made?.flash() };
}
