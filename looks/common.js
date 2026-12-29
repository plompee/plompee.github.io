import { projects, history, skills } from "../js/content.js?v=25";
export { projects, history, skills };
export const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const picture = (p) => {
  const box = el("div", { className: "shot" }, el("img", { src: `../assets/video/${p.media}.webp`, alt: `${p.name}: ${p.caption}`, loading: "lazy", width: 800, height: 500 }));
  if (!p.still && !still) { const v = el("video", { muted: true, loop: true, playsInline: true, preload: "none" }); v.dataset.src = `../assets/video/${p.media}.mp4`; box.append(v); }
  return box;
};
export const link = (p) => (p.demo ? ["Open the demo", "../" + p.demo] : p.call ? ["Call him", "../jack/"] : p.links[0].href.startsWith("http") ? ["See the code", p.links[0].href] : null);
export const start = () => {
  const o = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); o.unobserve(e.target); } }), { rootMargin: "0px 0px -10%" });
  document.querySelectorAll(".rise").forEach((x) => (still ? x.classList.add("in") : o.observe(x)));
  const w = new IntersectionObserver((l) => l.forEach(({ target: v, isIntersecting }) => { if (isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); }));
  document.querySelectorAll("video[data-src]").forEach((v) => w.observe(v));
};
