// A small window manager: drag, resize, minimise, full screen, stacking and Esc.
const layer = document.getElementById("windows");
const open = new Map();
let z = 50, placed = 0;
const phone = () => innerWidth <= 760;
const changed = () => dispatchEvent(new CustomEvent("windows", { detail: [...open.keys()] }));

const front = (w) => {
  if (!w.classList.contains("top")) w.style.zIndex = ++z;
  for (const other of open.values()) other.classList.toggle("top", other === w);
};
const topmost = () => [...open.values()].filter((w) => !w.hidden).sort((a, b) => b.style.zIndex - a.style.zIndex)[0];

export function closeWindow(id) {
  const w = open.get(id);
  if (!w) return;
  open.delete(id); changed();
  w.classList.add("bye");
  setTimeout(() => { w.remove(); }, 230);
  const next = topmost();
  if (next) front(next); else { document.documentElement.style.overflow = ""; w.opener?.focus?.({ preventScroll: true }); }
}

export function openWindow({ id, title, src, content, width = 980, height = 660, newTab = true }) {
  if (open.has(id)) {
    const w = open.get(id);
    w.hidden = false; front(w); w.focus({ preventScroll: true });
    return w;
  }
  const w = document.createElement("section");
  w.className = "win"; w.tabIndex = -1; w.setAttribute("role", "dialog"); w.setAttribute("aria-label", title);
  w.opener = document.activeElement;
  w.innerHTML = `<div class="win-top"><div class="lights"><button type="button" class="cls" aria-label="Close"><i></i></button><button type="button" class="min" aria-label="Minimise"><i></i></button><button type="button" class="max" aria-label="Full screen"><i></i></button></div><b></b></div><div class="win-grip"></div>`;
  w.querySelector("b").textContent = title;
  const bar = w.querySelector(".win-top"), grip = w.querySelector(".win-grip");
  if (src && newTab) {
    const a = document.createElement("a");
    a.href = src; a.target = "_blank"; a.rel = "noopener"; a.textContent = "New tab";
    bar.append(a);
  }
  if (src) {
    const f = document.createElement("iframe");
    f.src = src; f.title = title; f.allow = "microphone; autoplay; fullscreen";
    const wait = document.createElement("div"); wait.className = "wait"; wait.innerHTML = "<i></i><i></i><i></i><i></i>"; wait.setAttribute("role", "status"); wait.setAttribute("aria-label", "Loading " + title);
    f.addEventListener("load", () => {
      wait.remove();
      // Same-site pages have a "back to portfolio" link. Inside a window it closes the window.
      try {
        const doc = f.contentDocument;
        doc.addEventListener("click", (e) => {
          if (e.target.closest?.("a.back, a.nav-back, a.nav-mark")) { e.preventDefault(); closeWindow(id); }
        });
        doc.addEventListener("pointerdown", () => front(w));
        doc.addEventListener("keydown", (e) => { if (e.key === "Escape") closeWindow(id); });
      } catch { /* a PDF viewer has no document to reach */ }
    });
    grip.before(f, wait);
  } else grip.before(content);

  const W = Math.min(width, innerWidth - 48), H = Math.min(height, innerHeight - 150), step = (placed++ % 5) * 28;
  Object.assign(w.style, { width: W + "px", height: H + "px", left: Math.max(12, Math.min(innerWidth - W - 12, (innerWidth - W) / 2 - 40 + step)) + "px", top: 56 + step / 2 + "px" });
  open.set(id, w); layer.append(w); front(w); changed();
  if (phone()) document.documentElement.style.overflow = "hidden";
  w.focus({ preventScroll: true });

  w.addEventListener("pointerdown", () => front(w));
  w.querySelector(".cls").onclick = () => closeWindow(id);
  w.querySelector(".min").onclick = () => { w.hidden = true; const n = topmost(); if (n) front(n); };
  const full = () => w.classList.toggle("full");
  w.querySelector(".max").onclick = full;
  bar.addEventListener("dblclick", (e) => { if (!phone() && !e.target.closest("button, a")) full(); });

  const drag = (handle, move) => handle.addEventListener("pointerdown", (e) => {
    if (phone() || e.button || e.target.closest("button, a") || w.classList.contains("full")) return;
    e.preventDefault();
    const r = w.getBoundingClientRect(), x = e.clientX, y = e.clientY;
    handle.setPointerCapture(e.pointerId); document.body.classList.add("dragging");
    const on = (ev) => move(r, ev.clientX - x, ev.clientY - y);
    const off = () => { document.body.classList.remove("dragging"); handle.removeEventListener("pointermove", on); handle.removeEventListener("pointerup", off); handle.removeEventListener("pointercancel", off); };
    handle.addEventListener("pointermove", on); handle.addEventListener("pointerup", off); handle.addEventListener("pointercancel", off);
  });
  drag(bar, (r, dx, dy) => {
    w.style.left = Math.max(80 - r.width, Math.min(innerWidth - 80, r.left + dx)) + "px";
    w.style.top = Math.max(44, Math.min(innerHeight - 60, r.top + dy)) + "px";
  });
  drag(grip, (r, dx, dy) => { w.style.width = Math.max(320, r.width + dx) + "px"; w.style.height = Math.max(240, r.height + dy) + "px"; });
  return w;
}

addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
  for (const [id, w] of open) if (w === topmost()) return closeWindow(id);
});
// Keep windows reachable when the browser window shrinks.
addEventListener("resize", () => { for (const w of open.values()) {
  if (parseFloat(w.style.left) > innerWidth - 80) w.style.left = Math.max(0, innerWidth - 400) + "px";
  if (parseFloat(w.style.top) > innerHeight - 60) w.style.top = "56px";
} });
