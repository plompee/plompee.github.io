export const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
