/* Alone che segue il puntatore: bordeaux sui fondi chiari, rosa chiaro su quelli scuri (data-tone). Sta sopra lo sfondo e sotto testi, foto e video.
   Due macchie con ritardi diversi lasciano una scia. Solo con il mouse e con le animazioni accese. */
(() => {
  "use strict";
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  const hosts = [...document.querySelectorAll(".cover,.stage,.row,.us,.faq,.contact,.land,.legal,.foot")].map((host) => {
    const g = document.createElement("div"); g.className = "glow"; g.setAttribute("aria-hidden", "true"); g.innerHTML = "<i></i><i></i>"; host.prepend(g); return { host, g, blobs: [...g.children], near: false };
  });
  const SIZE = [2.5, 3.8]; // grandezza delle due macchie, in decine di rem
  const eye = new IntersectionObserver((es) => { es.forEach((e) => { const h = hosts.find((x) => x.host === e.target); h.near = e.isIntersecting; h.g.classList.toggle("near", h.near); }); wake(); }); // si muovono solo quelle sullo schermo
  const to = { x: 0, y: 0 }, dots = [{ x: 0, y: 0, k: 9 }, { x: 0, y: 0, k: 3.6 }]; let raf = 0, last = 0, live = false;
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; let far = 0;
    dots.forEach((d) => { const q = 1 - Math.exp(-dt * d.k); d.x += (to.x - d.x) * q; d.y += (to.y - d.y) * q; far = Math.max(far, Math.abs(to.x - d.x) + Math.abs(to.y - d.y)); });
    for (const h of hosts) { if (!h.near || h.host.classList.contains("fly")) continue; const r = h.host.getBoundingClientRect(); h.blobs.forEach((b, i) => { b.style.transform = `translate3d(${(dots[i].x - r.left).toFixed(1)}px,${(dots[i].y - r.top).toFixed(1)}px,0) scale(${SIZE[i]})`; }); }
    raf = far > 0.5 ? requestAnimationFrame(frame) : 0;
  }
  const wake = () => { if (!raf && live) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const show = (v) => { if (live === v) return; live = v; document.documentElement.classList.toggle("glowing", v); };
  addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse" || SITE.calm.matches) return show(false); to.x = e.clientX; to.y = e.clientY; if (!live) dots.forEach((d) => { d.x = to.x; d.y = to.y; }); show(true); wake(); }, { passive: true });
  hosts.forEach((h) => eye.observe(h.host)); addEventListener("scroll", wake, { passive: true }); document.documentElement.addEventListener("pointerleave", () => show(false)); document.addEventListener("site:motion", () => SITE.calm.matches && show(false));
})();
