/* File di tre video (Food, Esperienze): girano da soli, in loop e senza audio, finché sono sullo schermo.
   Pulsante in basso = accende o spegne l'audio di quel video. Clic sul video = lo apre in grande.
   I video senza file originale (Spa) girano da YouTube, solo online; nell'anteprima resta la copertina. */
(() => {
  "use strict";
  const lists = [...document.querySelectorAll("[data-row]")]; if (!lists.length) return;
  const online = window === window.top, ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500z"/><path class="w" d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/><path class="x" d="m16 9.500 5 5m0-5-5 5"/></svg>';
  const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  let open = false;

  const items = lists.flatMap((list) => ROWS[list.dataset.row].map((r) => {
    const v = VIDEOS.find((x) => x.yt === r.yt);
    const li = el("li"), box = el("div", "row__vid"), b = el("button", "row__open"), img = new Image(), h = el("h3"), s = el("button", "row__snd"), it = { v, r, li, b, h, s, seen: false, loud: false };
    b.type = s.type = "button"; b.dataset.plain = ""; s.innerHTML = ICON; s.hidden = true;
    img.alt = ""; img.width = 540; img.height = 960; img.loading = "lazy"; img.src = SITE.base + "covers/" + v.yt + ".jpg"; b.append(img); box.append(b, s); li.append(box); if (r.en) li.append(h); if (r.tag) { const t = el("b", "row__tag"); t.textContent = r.tag; box.append(t); } list.append(li);
    const shown = () => { box.classList.add("playing"); s.hidden = false; };
    if (v.file) {
      const m = el("video"); m.muted = m.loop = m.playsInline = true; m.preload = "none"; m.src = SITE.base + "clips/" + v.file + ".mp4"; b.append(m); m.addEventListener("playing", shown);
      it.play = () => m.play().catch(() => {}); it.pause = () => m.pause(); it.sound = (on) => { if (on) m.currentTime = 0; m.muted = !on; };
    } else {
      let f = null; const say = (func, args = []) => f && f.contentWindow.postMessage(JSON.stringify({ event: "command", func, args }), "*");
      addEventListener("message", (e) => { if (!f || e.source !== f.contentWindow) return; try { const d = JSON.parse(e.data); if (d.info && d.info.playerState === 1) setTimeout(shown, 350); } catch { /* altro messaggio */ } });
      it.play = () => { if (!online) return; if (f) return say("playVideo"); f = el("iframe"); f.tabIndex = -1; f.setAttribute("aria-hidden", "true"); f.allow = "autoplay"; f.src = `https://www.youtube-nocookie.com/embed/${v.yt}?autoplay=1&mute=1&controls=0&loop=1&playlist=${v.yt}&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`; f.onload = () => f.contentWindow.postMessage(JSON.stringify({ event: "listening", id: v.yt }), "*"); b.append(f); };
      it.pause = () => say("pauseVideo"); it.sound = (on) => { if (on) { say("seekTo", [0, true]); say("unMute"); say("setVolume", [100]); } else say("mute"); };
    }
    s.addEventListener("click", () => { const on = !it.loud; items.forEach((x) => volume(x, x === it && on)); });
    b.addEventListener("click", () => { open = true; items.forEach((x) => { volume(x, false); x.pause(); }); SITE.open(v, b); });
    return it;
  }));
  function volume(it, on) { if (it.loud !== on) { it.loud = on; it.sound(on); if (on) SOUND.hush(); } it.s.setAttribute("aria-pressed", String(on)); }
  const turn = (it) => { if (it.seen && !open && !document.hidden && !SITE.calm.matches) it.play(); else { volume(it, false); it.pause(); } };
  const eye = new IntersectionObserver((es) => es.forEach((e) => { const it = items.find((x) => x.li === e.target); it.seen = e.intersectionRatio >= 0.25; turn(it); }), { threshold: [0, 0.25] });
  function words() { const l = SITE.lang; items.forEach((it) => { it.h.textContent = it.r[l] || ""; it.b.setAttribute("aria-label", `${SITE.t("watch")}: ${it.v[l]}`); it.s.setAttribute("aria-label", `${SITE.t("fSnd")}: ${it.v[l]}`); }); }
  items.forEach((it) => { volume(it, false); eye.observe(it.li); });
  document.addEventListener("site:lang", words); document.addEventListener("site:motion", () => items.forEach(turn)); document.addEventListener("visibilitychange", () => items.forEach(turn));
  document.addEventListener("site:stop", () => { open = false; items.forEach(turn); });
})();
