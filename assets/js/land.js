/* Pagina di un luogo (#mauritius, #greece, #italy): tutti i video girati lì. Esiste per ogni tappa con più di un video. */
(() => {
  "use strict";
  const main = document.querySelector("main"), land = document.querySelector(".land"), foot = document.querySelector(".foot"), grid = land.querySelector(".land__grid"), $ = (s) => land.querySelector(s); let cur = null, then = null;
  const near = new Set(), eye = new IntersectionObserver((es) => es.forEach((e) => { const c = e.target, on = e.intersectionRatio >= 0.2; near[on ? "add" : "delete"](c); const go = on && !document.querySelector("dialog[open]"); if (go ? c.go : c.stop) c[go ? "go" : "stop"](); }), { threshold: [0, 0.2] }); // i video partono da soli quando si vedono
  const clear = () => { eye.disconnect(); near.forEach((c) => c.stop && c.stop()); near.clear(); };
  document.addEventListener("site:play", () => near.forEach((c) => c.stop && c.stop())); document.addEventListener("site:stop", () => cur && near.forEach((c) => c.go && c.go()));
  const find = () => { const h = location.hash.slice(1), s = STOPS.find((x) => x.slug === h); return s && SITE.of(s.k).length > 1 ? s : null; };
  function draw() {
    if (!cur) return; const l = SITE.lang, vs = SITE.of(cur.k), i = STOPS.indexOf(cur), nx = STOPS[i + 1];
    $("h1").textContent = cur[l]; $(".land__note").textContent = cur.note[l]; $(".land__n").textContent = SITE.t("videos")(vs.length); $(".land__next").hidden = !nx; if (nx) $(".land__next").textContent = SITE.t("next")(nx[l]);
    grid.classList.toggle("two", vs.length < 3); grid.classList.toggle("odd", vs.length % 2 === 1); clear(); grid.replaceChildren(...vs.map((v) => SITE.card(v, { grid: true }))); [...grid.children].forEach((c) => eye.observe(c));
  }
  function route() {
    const s = find(); if (s) { cur = s; SITE.room = s.k; SOUND.hush(); SOUND.fly(0); SOUND.place(s.k); main.hidden = true; land.hidden = false; land.dataset.s = s.k; draw(); scrollTo(0, 0); $("h1").focus({ preventScroll: true }); document.dispatchEvent(new Event("site:tone")); return; }
    if (!cur) return; const i = STOPS.indexOf(cur) + 1, go = then; cur = then = null; SITE.room = null; land.hidden = true; main.hidden = false; clear(); grid.replaceChildren();
    const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (el && main.contains(el)) { SOUND.place(null); el.scrollIntoView(); } else { VOYAGE.at(i); if (go) requestAnimationFrame(() => VOYAGE.jump(i + 1)); } document.dispatchEvent(new Event("site:tone"));
  }
  const leave = (next) => { then = next; location.hash = "flight"; };
  $(".land__back").addEventListener("click", () => leave(false)); $(".land__next").addEventListener("click", () => leave(true));
  addEventListener("hashchange", route); document.addEventListener("site:lang", draw); route();
})();
