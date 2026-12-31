/* Parti comuni: lingua, testata che cambia colore, domande e video in pagina. */
(() => {
  "use strict";
  const root = document.documentElement, top = document.querySelector(".top"), $$ = (s) => [...document.querySelectorAll(s)], base = (document.body.dataset.root || "") + "assets/";
  let lang = "en"; try { lang = localStorage.getItem("dalvi-lang") || "en"; } catch { /* memoria non disponibile */ }
  /* Scelte del visitatore: animazioni e audio. Senza una scelta vale l'impostazione del dispositivo. */
  const less = matchMedia("(prefers-reduced-motion: reduce)"), read = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, keep = (k, v) => { try { localStorage.setItem(k, v); } catch { /* memoria non disponibile */ } };
  let motion = read("dalvi-motion"), sound = read("dalvi-sound"); const calm = { get matches() { return motion ? motion === "off" : less.matches; } };
  if (sound === "off" && !calm.matches) sound = null; // resto del vecchio "Continua senza audio": oggi audio e animazioni si spengono solo insieme
  window.SITE = { get mute() { return sound === "off"; }, setMotion, setSound, get lang() { return lang; }, t: (k) => TEXT[lang][k], base, calm, of: (k) => VIDEOS.filter((v) => v.p === k) };
  /* Modalità semplice, nell'apertura e in basso a destra nel volo: versione semplice (senza musica e animazioni) o completa. */
  const reduced = () => calm.matches;
  function choices() {
    root.classList.toggle("calm", calm.matches);
    const k = reduced() ? "full" : "simple"; $$(".simple").forEach((s) => { s.innerHTML = "<span></span><span></span>"; s.firstChild.textContent = TEXT[lang][k]; s.lastChild.textContent = TEXT[lang][k + "S"]; s.title = TEXT[lang][k] + ", " + TEXT[lang][k + "X"]; s.setAttribute("aria-label", s.title); });
  }
  function setMotion(on) { motion = on ? "on" : "off"; keep("dalvi-motion", motion); choices(); document.dispatchEvent(new Event("site:motion")); setLang(lang); }
  function setSound(on) { sound = on ? "on" : "off"; keep("dalvi-sound", sound); choices(); SOUND.set(on); }
  less.addEventListener("change", () => { choices(); document.dispatchEvent(new Event("site:motion")); setLang(lang); });
  $$(".simple").forEach((b) => b.addEventListener("click", () => { const full = reduced(); setSound(full); setMotion(full); }));

  function setLang(l) {
    lang = TEXT[l] ? l : "en"; root.lang = lang; document.title = TEXT[lang].title; document.querySelector("meta[name=description]").content = TEXT[lang].desc;
    $$("[data-t]").forEach((e) => (e.textContent = TEXT[lang][e.dataset.t]));
    $$("[data-t-label]").forEach((e) => e.setAttribute("aria-label", TEXT[lang][e.dataset.tLabel]));
    $$("[data-t-alt]").forEach((e) => (e.alt = TEXT[lang][e.dataset.tAlt]));
    $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    choices(); document.dispatchEvent(new Event("site:lang"));
  }
  $$("[data-lang]").forEach((b) => b.addEventListener("click", () => { try { localStorage.setItem("dalvi-lang", b.dataset.lang); } catch { /* idem */ } setLang(b.dataset.lang); }));
  $$("[data-mail]").forEach((a) => { a.href = "mailto:" + EMAIL; if (a.dataset.mail === "text") a.textContent = EMAIL; });

  $$(".foot__find").forEach((d) => SOCIALS.forEach(([n, u, d1]) => { const a = document.createElement("a"); a.href = u; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", n); a.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d1}"/></svg>`; d.append(a); }));
  /* Domande: si apre una alla volta. L'altezza della risposta più lunga è già riservata, così foto e resto della pagina non si muovono. */
  const faq = document.querySelector(".faq__list"); let shown = -1;
  const pick = (n) => { shown = n; [...faq.children].forEach((d, i) => { d.classList.toggle("on", i === n); d.querySelector("button").setAttribute("aria-expanded", String(i === n)); }); };
  const phone = matchMedia("(max-width:860px) and (orientation:portrait)"); // su telefono niente spazio riservato: lasciava un vuoto prima dei contatti
  const room = () => { if (phone.matches) { faq.style.minHeight = ""; return; } const q = [...faq.children]; faq.style.minHeight = q.reduce((h, d) => h + d.querySelector("h3").offsetHeight, 0) + Math.max(0, ...q.map((d) => d.querySelector("p").offsetHeight)) + q.length * 2 + "px"; };
  if (faq) {
    document.addEventListener("site:lang", () => { faq.replaceChildren(...FAQ[lang].map(([q, a], i) => { const d = document.createElement("div"); d.className = "faq__q"; d.innerHTML = `<h3><button type="button" aria-controls="faq${i}"></button></h3><div class="faq__a" id="faq${i}"><div><p></p></div></div>`; const b = d.querySelector("button"); b.textContent = q; d.querySelector("p").textContent = a; b.addEventListener("click", () => pick(shown === i ? -1 : i)); return d; })); pick(shown); room(); });
    new ResizeObserver(room).observe(document.querySelector(".faq__text")); document.fonts.ready.then(room);
  }

  const tones = $$("[data-tone]").filter((e) => e !== top);
  const tone = () => { const e = tones.find((x) => { const r = x.getBoundingClientRect(); return r.top <= 38 && r.bottom > 38; }); top.dataset.tone = e ? e.dataset.tone : "light"; };
  /* Testata: ferma sull'apertura; dalla seconda schermata in poi sparisce scorrendo in giù e torna scorrendo in su. Con la tastiera torna sempre. */
  const hero = document.querySelector(".cover"), bar = { y: scrollY, from: scrollY };
  addEventListener("scroll", () => {
    const y = Math.min(Math.max(0, scrollY), root.scrollHeight - innerHeight), first = hero.offsetHeight ? hero.offsetHeight - innerHeight + 2 : 40;
    if ((y - bar.y) * (bar.y - bar.from) < 0) bar.from = bar.y; bar.y = y;
    if (y <= first) top.classList.remove("away"); else if (Math.abs(y - bar.from) > 8) top.classList.toggle("away", y > bar.from && !top.contains(document.activeElement?.matches(":focus-visible") ? document.activeElement : null));
  }, { passive: true });
  top.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) top.classList.remove("away"); });
  addEventListener("scroll", tone, { passive: true }); document.addEventListener("site:tone", tone);

  /* Un video in pagina, uguale ovunque: gira da solo, in loop e senza audio, finché è sullo schermo (go e stop). Non si apre mai a schermo intero.
     Pulsante in basso = audio, uno alla volta: mentre si sente un video la musica del sito tace. Clic sul video = pausa o ripresa.
     Modalità semplice: parte fermo, con il segno "play". */
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500z"/><path class="w" d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/><path class="x" d="m16 9.500 5 5m0-5-5 5"/></svg>';
  const reels = new Set(); let loud = null;
  const hear = (r) => { if (r === loud) return; const was = loud; loud = r; if (was) was.sound(false); if (r) r.sound(true); if (!was !== !r) document.dispatchEvent(new CustomEvent("site:loud", { detail: !!r })); };
  SITE.reel = (v, cls = "row__vid") => {
    const box = document.createElement("div"), b = document.createElement("button"), s = document.createElement("button"), img = new Image(), m = document.createElement("video"); let seen = false, held = calm.matches;
    box.className = cls + (v.wide ? " wide" : ""); b.type = s.type = "button"; b.className = "row__open"; s.className = "row__snd"; s.innerHTML = ICON; s.hidden = true; s.setAttribute("aria-pressed", "false");
    img.alt = ""; img.width = v.wide ? 960 : 540; img.height = v.wide ? 540 : 960; img.loading = "lazy"; img.src = base + "covers/" + v.yt + (v.wide ? "-wide.jpg" : ".jpg"); m.muted = m.loop = m.playsInline = true; m.preload = "none"; m.src = base + "clips/" + v.file + ".mp4"; b.append(img, m); box.append(b, s);
    m.addEventListener("playing", () => { box.classList.add("playing"); s.hidden = false; });
    const sync = () => { box.classList.toggle("held", held); b.setAttribute("aria-label", `${SITE.t(held ? "play" : "pause")}: ${v[lang]}`); s.setAttribute("aria-label", `${SITE.t("fSnd")}: ${v[lang]}`); if (seen && !held && !document.hidden) m.play().catch(() => {}); else { if (loud === r) hear(null); m.pause(); } };
    const r = { box, sync, sound(on) { if (on) m.currentTime = 0; m.muted = !on; s.setAttribute("aria-pressed", String(on)); }, motion() { held = calm.matches; sync(); } };
    b.addEventListener("click", () => { held = !held; sync(); }); s.addEventListener("click", () => { const on = loud !== r; if (held) { held = false; sync(); } hear(on ? r : null); });
    box.go = () => { seen = true; sync(); }; box.stop = () => { seen = false; sync(); }; reels.add(r); sync(); return box;
  };
  const each = (f) => reels.forEach((r) => (r.box.isConnected ? f(r) : reels.delete(r)));
  document.addEventListener("site:lang", () => each((r) => r.sync())); document.addEventListener("site:motion", () => each((r) => r.motion())); document.addEventListener("visibilitychange", () => each((r) => r.sync()));
  /* Griglia: file di tre verticali tutti uguali; gli orizzontali stanno in fondo, a sinistra, e riempiono lo spazio fino al titolo.
     Uno: accanto agli ultimi due verticali. Tre: uno sopra l'altro, alti insieme quanto due file, accanto a quattro verticali. Su telefono: due per fila e gli orizzontali da soli. */
  SITE.mosaic = (host, vs) => {
    const wide = vs.filter((v) => v.wide), tall = vs.filter((v) => !v.wide), div = (name, kids) => { const d = document.createElement("div"); d.className = "mosaic__" + name; d.append(...kids); return d; }, reels = (list) => list.map((v) => SITE.reel(v));
    const side = wide.length ? tall.splice(-(wide.length === 1 ? 2 : 4)) : [], rows = []; while (tall.length) rows.push(tall.splice(0, 3));
    host.replaceChildren(div("main", rows.map((l) => div("row", reels(l)))), ...(wide.length ? [div("last" + (wide.length > 1 ? " stack" : ""), [div("wide", reels(wide)), div("side", reels(side))])] : []));
  };
  SITE.more = (s) => SITE.of(s.k).length > s.show.length; // la pagina "Guarda tutti i video" esiste solo se c'è qualcosa in più rispetto alla tappa

  SITE.start = () => { choices(); setLang(lang); tone(); };
})();
