/* Il biglietto. Finché non è strappato, scorrere verso il basso non fa partire la pagina: porta il biglietto in primo piano. Scorrendo verso l'alto si torna all'apertura normale.
   Restano liberi menu (Equipaggio, Contatti), "Scrivici" e la modalità semplice. Con le animazioni spente il blocco non c'è. */
(() => {
  "use strict";
  SITE.start();
  const hero = document.querySelector(".cover"), pass = hero.querySelector(".pass"), stub = hero.querySelector(".pass__stub"); let shut = true, torn = false, y0 = 0;
  /* Se l'apertura è più alta dello schermo (telefoni piccoli o in orizzontale) si scorre fino al biglietto, e solo lì ci si ferma. */
  const end = () => COVER.end(), here = () => shut && !SITE.calm.matches && !hero.closest("[hidden]") && scrollY >= end() - 2 && scrollY < end() + innerHeight * 0.95;
  const focus = (v) => { hero.classList.toggle("focus", v); if (v) { pass.classList.remove("nudge"); void pass.offsetWidth; pass.classList.add("nudge"); stub.focus({ preventScroll: true }); } };
  const open = () => { shut = false; torn = true; focus(false); hero.classList.add("open"); };
  const stop = (e) => { if (!here()) return; e.preventDefault(); if (scrollY > end() + 1) scrollTo(0, end()); if (!hero.classList.contains("focus") || !stop.t || performance.now() - stop.t > 900) { stop.t = performance.now(); focus(true); } };
  addEventListener("wheel", (e) => { if (e.ctrlKey) return; if (e.deltaY > 0) stop(e); else if (e.deltaY < 0) focus(false); }, { passive: false });
  addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; }, { passive: true });
  addEventListener("touchmove", (e) => { if (e.touches.length === 1 && y0 - e.touches[0].clientY > 6) stop(e); else if (e.touches[0].clientY - y0 > 14) focus(false); }, { passive: false });
  addEventListener("keydown", (e) => { if (["Escape", "ArrowUp", "PageUp", "Home"].includes(e.key)) focus(false); else if (["ArrowDown", "PageDown", "End"].includes(e.key) || (e.key === " " && !e.target.closest("button,a"))) stop(e); });
  addEventListener("scroll", () => { if (here() && scrollY > end() + 6) { scrollTo(0, end()); if (!hero.classList.contains("focus")) focus(true); } }, { passive: true }); // slancio del dito
  document.querySelectorAll('a[href="#world"]').forEach((a) => a.addEventListener("click", (e) => { if (!shut || SITE.calm.matches || hero.closest("[hidden]") || scrollY > end() + innerHeight * 0.95) return; e.preventDefault(); scrollTo(0, end()); COVER.now(); focus(true); }));
  document.addEventListener("site:motion", () => { if (SITE.calm.matches) { focus(false); shut = false; } else shut = !torn; });
  hero.querySelector(".veil").addEventListener("click", () => focus(false));
  // modalità semplice: niente musica, animazioni e volo, si passa direttamente ai video di viaggio
  document.querySelectorAll(".simple").forEach((b) => b.addEventListener("click", () => { if (SITE.calm.matches) document.getElementById("travel").scrollIntoView(); }));
  hero.querySelectorAll(".go").forEach((b) => b.addEventListener("click", () => { SOUND.set(!SITE.mute); SOUND.tear(); open(); pass.classList.add("torn"); setTimeout(() => { VOYAGE.board(); setTimeout(() => pass.classList.remove("torn"), 2500); }, SITE.calm.matches ? 0 : 700); }));
})();
