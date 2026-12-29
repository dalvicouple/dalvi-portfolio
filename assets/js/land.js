/* Pagina di un luogo (#mauritius, #italy): tutti i video girati lì. Esiste per ogni tappa che ha più video di quelli mostrati all'arrivo. Nella modalità semplice non c'è: si va a Viaggi. */
(() => {
  "use strict";
  const main = document.querySelector("main"), land = document.querySelector(".land"), foot = document.querySelector(".foot"), grid = land.querySelector(".mosaic"), $ = (s) => land.querySelector(s); let cur = null, then = null;
  const eye = new IntersectionObserver((es) => es.forEach((e) => e.target[e.intersectionRatio >= 0.25 ? "go" : "stop"]()), { threshold: [0, 0.25] }); // i video partono da soli quando si vedono
  const cards = () => grid.querySelectorAll(".row__vid"), clear = () => { eye.disconnect(); cards().forEach((c) => c.stop()); };
  const find = () => { const h = location.hash.slice(1), s = STOPS.find((x) => x.slug === h); if (s && SITE.calm.matches) location.replace("#travel"); return s && !SITE.calm.matches && SITE.more(s) ? s : null; };
  function draw() {
    if (!cur) return; const l = SITE.lang, vs = SITE.of(cur.k), i = STOPS.indexOf(cur), nx = STOPS[i + 1];
    $("h1").textContent = cur[l]; $(".land__note").textContent = cur.note[l]; $(".land__next").hidden = !nx; if (nx) { $(".land__next").textContent = SITE.t("next"); $(".land__next").setAttribute("aria-label", SITE.t("next") + ": " + nx[l]); }
    clear(); SITE.mosaic(grid, vs); cards().forEach((c) => eye.observe(c));
  }
  function route() {
    const s = find(); if (s) { cur = s; SITE.room = s.k; SOUND.hush(); SOUND.fly(0); SOUND.place(s.k); main.hidden = true; land.hidden = false; land.dataset.s = s.k; draw(); scrollTo(0, 0); $("h1").focus({ preventScroll: true }); document.dispatchEvent(new Event("site:tone")); return; }
    if (!cur) return; const i = STOPS.indexOf(cur) + 1, go = then; cur = then = null; SITE.room = null; land.hidden = true; main.hidden = false; under(); clear(); grid.replaceChildren();
    const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (el && main.contains(el)) { SOUND.place(null); el.scrollIntoView(); } else { VOYAGE.at(i); if (go) requestAnimationFrame(() => VOYAGE.jump(i + 1)); } document.dispatchEvent(new Event("site:tone"));
  }
  const top = document.querySelector(".top"), under = () => top.classList.toggle("under", !land.hidden && scrollY > 12); addEventListener("scroll", under, { passive: true });
  const leave = (next) => { then = next; location.hash = "flight"; };
  $(".land__back").addEventListener("click", () => leave(false)); $(".land__next").addEventListener("click", () => leave(true));
  addEventListener("hashchange", route); document.addEventListener("site:lang", draw); document.addEventListener("site:motion", route); route();
})();
