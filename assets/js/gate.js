/* Il biglietto. Finché non è strappato, scorrere verso il basso non fa partire la pagina: porta il biglietto in primo piano. Scorrendo verso l'alto si torna all'apertura normale.
   Con il biglietto in primo piano, un secondo gesto verso il basso (rotella, dito, tasti) vale come il clic: si parte. Si può cliccare tutto il biglietto, non solo il tagliando.
   Restano liberi menu (Equipaggio, Contatti), "Contattaci" e la modalità semplice. Con le animazioni spente il blocco non c'è. */
(() => {
  "use strict";
  SITE.start();
  const hero = document.querySelector(".cover"), pass = hero.querySelector(".pass"), stub = hero.querySelector(".pass__stub"); let shut = true, torn = false, y0 = 0, since = 0, lastW = -1e4, lastD = 0, fresh = false, pull = false;
  /* Se l'apertura è più alta dello schermo (telefoni piccoli o in orizzontale) si scorre fino al biglietto, e solo lì ci si ferma. */
  const end = () => COVER.end(), here = () => shut && !SITE.calm.matches && !hero.closest("[hidden]") && scrollY >= end() - 2 && scrollY < end() + innerHeight * 0.95;
  const focus = (v) => { if (v && !hero.classList.contains("focus")) since = performance.now(); hero.classList.toggle("focus", v); if (v) { pass.classList.remove("nudge"); void pass.offsetWidth; pass.classList.add("nudge"); stub.focus({ preventScroll: true }); } };
  const open = () => { shut = false; torn = true; focus(false); hero.classList.add("open"); };
  const up = () => hero.classList.contains("focus"), launch = () => { if (pass.classList.contains("torn") || !hero.classList.contains("done")) return; SOUND.set(!SITE.mute); SOUND.tear(); open(); pass.classList.add("torn"); setTimeout(() => { VOYAGE.board(); setTimeout(() => pass.classList.remove("torn"), 2500); }, SITE.calm.matches ? 0 : 700); };
  const stop = (e, again) => { if (pass.classList.contains("torn")) { if (scrollY < end() + innerHeight * 0.5) e.preventDefault(); return; } if (!here()) return; e.preventDefault(); if (scrollY > end() + 1) scrollTo(0, end()); if (!up()) focus(true); else if (again && performance.now() - since > 700) launch(); };
  /* L'inerzia del gesto che ha aperto il biglietto non deve far partire: serve una pausa, oppure una rotella che gira ancora. */
  addEventListener("wheel", (e) => { const size = Math.abs(e.deltaY) * (e.deltaMode ? 33 : 1); fresh = e.timeStamp - lastW > 250 || (size >= lastD && size >= 50); lastW = e.timeStamp; lastD = size; }, { passive: true, capture: true });
  addEventListener("wheel", (e) => { if (e.ctrlKey) return; if (e.deltaY > 0) stop(e, fresh); else if (e.deltaY < 0) focus(false); }, { passive: false });
  addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; pull = false; stop.up = up(); }, { passive: true });
  addEventListener("touchmove", (e) => { if (e.touches.length === 1 && y0 - e.touches[0].clientY > 6) { if (stop.up && y0 - e.touches[0].clientY > 24) pull = true; stop(e); } else if (e.touches[0].clientY - y0 > 14) { pull = false; focus(false); } }, { passive: false });
  addEventListener("touchend", () => { if (pull && here() && up()) launch(); pull = false; }); // alla fine del gesto, così il browser permette l'audio
  addEventListener("keydown", (e) => { if (["Escape", "ArrowUp", "PageUp", "Home"].includes(e.key)) focus(false); else if (["ArrowDown", "PageDown", "End"].includes(e.key) || (e.key === " " && !e.target.closest("button,a"))) stop(e, !e.repeat); });
  addEventListener("scroll", () => { if (here() && scrollY > end() + 6) { scrollTo(0, end()); if (!hero.classList.contains("focus")) focus(true); } }, { passive: true }); // slancio del dito
  document.querySelectorAll('a[href="#world"]').forEach((a) => a.addEventListener("click", (e) => { if (!shut || SITE.calm.matches || hero.closest("[hidden]") || scrollY > end() + innerHeight * 0.95) return; e.preventDefault(); scrollTo(0, end()); COVER.now(); focus(true); }));
  document.addEventListener("site:motion", () => { if (SITE.calm.matches) { focus(false); shut = false; } else shut = !torn; });
  hero.querySelector(".veil").addEventListener("click", () => focus(false));
  // modalità semplice: niente musica, animazioni e volo, si passa direttamente ai video di viaggio
  document.querySelectorAll(".simple").forEach((b) => b.addEventListener("click", () => { if (SITE.calm.matches) document.getElementById("travel").scrollIntoView(); }));
  pass.addEventListener("click", launch);
})();
