/* File di video: Food, Esperienze e, nella modalità semplice, Viaggi. Contenuti in ROWS e TRAVEL (js/data.js), video da SITE.reel (js/site.js). */
(() => {
  "use strict";
  const eye = new IntersectionObserver((es) => es.forEach((e) => e.target[e.intersectionRatio >= 0.25 ? "go" : "stop"]()), { threshold: [0, 0.25] }), names = [];
  document.querySelectorAll("[data-row]").forEach((list) => ROWS[list.dataset.row].forEach((r) => {
    const li = document.createElement("li"), box = SITE.reel(VIDEOS.find((v) => v.yt === r.yt)); li.append(box); list.append(li); eye.observe(box);
    if (r.tag) { const t = document.createElement("b"); t.className = "row__tag"; t.textContent = r.tag; box.append(t); }
    if (r.en) { const h = document.createElement("h3"); li.append(h); names.push([h, r]); }
  }));
  const travel = document.querySelector("[data-travel]"); SITE.mosaic(travel, TRAVEL); travel.querySelectorAll(".row__vid").forEach((c) => eye.observe(c));
  document.addEventListener("site:lang", () => names.forEach(([h, r]) => (h.textContent = r[SITE.lang])));
})();
