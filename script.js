const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

/* Header: hairline border once the page scrolls */
const header = $("#header");
const onScroll = () => header.classList.toggle("scrolled", scrollY > 8);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* Mobile menu */
const menu = $("#menu"), nav = $("#nav");
const setMenu = (open) => {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
};
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

/* Highlight the nav link for the section on screen */
const navLinks = $$("#nav a");
const sectionObserver = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle("active", a.hash === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach((s) => sectionObserver.observe(s));

/* Local time in Canterbury */
const timeEl = $("#local-time");
if (timeEl) {
  const tick = () => {
    timeEl.textContent = "· " + new Date().toLocaleTimeString("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit" }) + " local";
  };
  tick();
  setInterval(tick, 30_000);
}

/* Copy email */
const copyBtn = $("#copy-email");
copyBtn?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(copyBtn.dataset.email);
    copyBtn.classList.add("copied");
    $("#copy-tag").textContent = "Copied ✓";
    setTimeout(() => { copyBtn.classList.remove("copied"); $("#copy-tag").textContent = "Copy"; }, 2200);
  } catch {
    location.href = `mailto:${copyBtn.dataset.email}`;
  }
});

/* Project videos: posters load near the screen; videos load and play only while visible */
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const posterObserver = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.poster = e.target.dataset.poster;
  posterObserver.unobserve(e.target);
}), { rootMargin: "600px" });
const videoObserver = new IntersectionObserver((entries) => entries.forEach((e) => {
  const v = e.target;
  if (!e.isIntersecting) { v.pause(); return; }
  if (!v.src) v.src = v.dataset.src;
  const p = v.play();
  if (p) p.catch(() => {});
}), { threshold: 0.3 });
$$("video[data-src]").forEach((v) => {
  posterObserver.observe(v);
  if (!reduceMotion) videoObserver.observe(v);
});
