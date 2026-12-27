/* Parti comuni: lingua, testata che cambia colore, schede e lettore video. */
(() => {
  "use strict";
  const root = document.documentElement, top = document.querySelector(".top"), $$ = (s) => [...document.querySelectorAll(s)], base = (document.body.dataset.root || "") + "assets/";
  let lang = "en"; try { lang = localStorage.getItem("dalvi-lang") || "en"; } catch { /* memoria non disponibile */ }
  /* Scelte del visitatore: animazioni e audio. Senza una scelta vale l'impostazione del dispositivo. */
  const less = matchMedia("(prefers-reduced-motion: reduce)"), read = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, keep = (k, v) => { try { localStorage.setItem(k, v); } catch { /* memoria non disponibile */ } };
  let motion = read("dalvi-motion"), sound = read("dalvi-sound"); const calm = { get matches() { return motion ? motion === "off" : less.matches; } };
  window.SITE = { get mute() { return sound === "off"; }, setMotion, setSound, get lang() { return lang; }, t: (k) => TEXT[lang][k], base, calm, of: (k) => VIDEOS.filter((v) => v.p === k) };
  /* Un solo pulsante in testata: versione semplice (senza musica e animazioni) o completa. */
  const reduced = () => calm.matches || sound === "off";
  function choices() {
    root.classList.toggle("calm", calm.matches);
    const s = document.querySelector(".simple"), k = reduced() ? "full" : "simple"; if (s) { s.innerHTML = "<span></span><span></span>"; s.firstChild.textContent = TEXT[lang][k]; s.lastChild.textContent = TEXT[lang][k + "S"]; s.title = TEXT[lang][k] + ", " + TEXT[lang][k + "X"]; s.setAttribute("aria-label", s.title); }
  }
  function setMotion(on) { motion = on ? "on" : "off"; keep("dalvi-motion", motion); choices(); document.dispatchEvent(new Event("site:motion")); setLang(lang); }
  function setSound(on) { sound = on ? "on" : "off"; keep("dalvi-sound", sound); choices(); SOUND.set(on); }
  less.addEventListener("change", () => { choices(); document.dispatchEvent(new Event("site:motion")); setLang(lang); });
  const simple = document.querySelector(".simple"); if (simple) simple.addEventListener("click", () => { const full = reduced(); setSound(full); setMotion(full); });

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
  const room = () => { const q = [...faq.children]; faq.style.minHeight = q.reduce((h, d) => h + d.querySelector("h3").offsetHeight, 0) + Math.max(0, ...q.map((d) => d.querySelector("p").offsetHeight)) + q.length * 2 + "px"; };
  if (faq) {
    document.addEventListener("site:lang", () => { faq.replaceChildren(...FAQ[lang].map(([q, a], i) => { const d = document.createElement("div"); d.className = "faq__q"; d.innerHTML = `<h3><button type="button" aria-controls="faq${i}"></button></h3><div class="faq__a" id="faq${i}"><div><p></p></div></div>`; const b = d.querySelector("button"); b.textContent = q; d.querySelector("p").textContent = a; b.addEventListener("click", () => pick(shown === i ? -1 : i)); return d; })); pick(shown); room(); });
    new ResizeObserver(room).observe(document.querySelector(".faq__text")); document.fonts.ready.then(room);
  }

  const tones = $$("[data-tone]").filter((e) => e !== top);
  const tone = () => { const e = tones.find((x) => { const r = x.getBoundingClientRect(); return r.top <= 38 && r.bottom > 38; }); top.dataset.tone = e ? e.dataset.tone : "light"; };
  addEventListener("scroll", tone, { passive: true }); document.addEventListener("site:tone", tone);

  /* Scheda di un video, che gira muto e in loop finché è sullo schermo (go e stop). grid: copertina verticale nella pagina del luogo. */
  SITE.card = (v, { grid = false } = {}) => {
    const b = document.createElement("button"), wide = !grid && v.pw; b.type = "button"; b.className = "clip" + (wide ? " wide" : "");
    const img = new Image(); img.alt = ""; img.src = base + "covers/" + v.yt + ".jpg"; if (grid) img.loading = "lazy";
    const label = document.createElement("b"), city = v.c && CITIES.find((c) => c.k === v.c);
    if (grid && city) { const s = document.createElement("small"); s.textContent = city[lang]; label.append(s); }
    label.append(v[lang]); b.append(img, label); b.setAttribute("aria-label", `${SITE.t("watch")}: ${v[lang]}`);
    if (v.file && !calm.matches) {
      const m = document.createElement("video"); m.muted = m.loop = m.playsInline = true; m.preload = "none"; m.src = base + "clips/" + v.file + ".mp4"; img.after(m);
      const go = () => m.play().then(() => b.classList.add("playing")).catch(() => {}), stop = () => { m.pause(); b.classList.remove("playing"); };
      b.go = go; b.stop = stop;
    } else if (!v.file && !calm.matches && window === window.top) { // solo online: video di YouTube muto sopra la copertina, visibile quando parte davvero
      let f = null; const hear = (e) => { if (!f || e.source !== f.contentWindow) return; try { const d = JSON.parse(e.data); if (d.info && d.info.playerState === 1) setTimeout(() => b.classList.add("playing"), 350); } catch { /* altro messaggio */ } };
      b.go = () => { if (f) return; f = document.createElement("iframe"); f.tabIndex = -1; f.setAttribute("aria-hidden", "true"); f.allow = "autoplay"; f.src = `https://www.youtube-nocookie.com/embed/${v.yt}?autoplay=1&mute=1&controls=0&loop=1&playlist=${v.yt}&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`; f.onload = () => f && f.contentWindow.postMessage(JSON.stringify({ event: "listening", id: v.yt }), "*"); addEventListener("message", hear); img.after(f); };
      b.stop = () => { if (f) f.remove(); f = null; removeEventListener("message", hear); b.classList.remove("playing"); };
    }
    b.addEventListener("click", () => { if (b.stop) b.stop(); document.dispatchEvent(new Event("site:play")); play(v, b); }); return b;
  };

  SITE.open = (v, from) => { document.dispatchEvent(new Event("site:play")); play(v, from); };

  const player = document.querySelector(".player"), stage = player.querySelector(".player__stage"), out = player.querySelector(".player__yt"); let opener = null;
  function play(v, from) {
    opener = from; player.classList.toggle("wide", !!v.wide); player.querySelector("h2").textContent = v[lang]; out.href = "https://www.youtube.com/watch?v=" + v.yt; out.hidden = !!v.file; stage.textContent = ""; stage.style.backgroundImage = `url("${base}covers/${v.yt}.jpg")`;
    if (v.file) { const m = document.createElement("video"); m.controls = m.playsInline = true; m.src = base + "clips/" + v.file + ".mp4"; stage.append(m); zoomIn(); m.play().catch(() => {}); return; }
    if (window === window.top) { const f = document.createElement("iframe"); f.allow = "autoplay; fullscreen; encrypted-media"; f.title = v[lang]; f.src = `https://www.youtube-nocookie.com/embed/${v.yt}?autoplay=1&playsinline=1&rel=0`; stage.append(f); }
    else { const i = new Image(), p = document.createElement("p"); i.alt = ""; i.src = base + "covers/" + v.yt + ".jpg"; p.textContent = SITE.t("ytHint"); stage.append(i, p); } // dentro una cornice (anteprima) YouTube non si può incorporare
    zoomIn();
  }
  /* Il video si apre ingrandendosi dalla scheda toccata e, chiudendo, ci rientra. */
  const EASE = "cubic-bezier(.2,.8,.2,1)"; let busy = false; const plain = () => calm.matches || (opener && opener.dataset.plain !== undefined); // data-plain: apre e chiude senza animazione
  const toCard = () => { const a = opener && opener.isConnected ? opener.getBoundingClientRect() : null, d = player.getBoundingClientRect(); if (!a || !a.width) return "scale(.86)"; return `translate(${a.left + a.width / 2 - d.left - d.width / 2}px,${a.top + a.height / 2 - d.top - d.height / 2}px) scale(${a.width / d.width})`; };
  function zoomIn() { player.classList.remove("leaving"); player.showModal(); if (plain()) return; const from = toCard(); if (opener) opener.style.visibility = "hidden"; player.animate([{ transform: from, opacity: 0.6 }, { opacity: 1, offset: 0.3 }, { transform: "none", opacity: 1 }], { duration: 560, easing: EASE }); }
  function zoomOut() { if (busy || !player.open) return; if (plain()) return player.close(); busy = true; player.classList.add("leaving"); const m = stage.querySelector("video"); if (m) m.pause(); player.animate([{ transform: "none", opacity: 1 }, { opacity: 1, offset: 0.7 }, { transform: toCard(), opacity: 0.4 }], { duration: 340, easing: "cubic-bezier(.5,0,.3,1)" }).finished.finally(() => { busy = false; player.close(); }); }
  player.querySelector("button").addEventListener("click", zoomOut); player.addEventListener("cancel", (e) => { e.preventDefault(); zoomOut(); });
  player.addEventListener("click", (e) => { if (e.target === player) zoomOut(); });
  player.addEventListener("close", () => { stage.textContent = ""; if (opener) opener.style.visibility = ""; document.dispatchEvent(new Event("site:stop")); if (opener && opener.isConnected) opener.focus({ preventScroll: true }); });
  SITE.start = () => { choices(); setLang(lang); tone(); };
})();
