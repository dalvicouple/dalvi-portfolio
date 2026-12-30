/* Apertura: la foto occupa lo schermo e, scorrendo, rimpicciolisce fino a diventare la foto del biglietto.
   Il ritaglio è fatto con tre cornici che si spostano (destra+alto, sinistra, basso): solo transform, quindi nulla viene ridisegnato e il movimento resta fluido.
   Dentro il ritaglio c'è anche una copia chiara dei testi e della testata: titolo, logo e menu cambiano colore esattamente dove passa il bordo della foto.
   Mentre la foto si muove la testata vera è trasparente (resta cliccabile) e si vedono le due copie: scura sotto la foto, chiara sopra. */
const COVER = (() => {
  "use strict";
  const sec = document.querySelector(".cover"), $ = (s) => sec.querySelector(s), pin = $(".cover__pin"), pic = $(".cover__pic"), [img, soft] = pic.children, cuts = [0, 1, 2, 3].map((i) => Object.assign(document.createElement("div"), { className: "cut c" + i })), slot = $(".slot"), pass = $(".cover__pass"), calm = SITE.calm;
  const lite = $(".cover__text").cloneNode(true); lite.className += " lite"; lite.setAttribute("aria-hidden", "true"); lite.inert = true; cuts.reduce((a, b) => (a.append(b), b)); const under = soft.cloneNode(); cuts[3].append(under, img, soft, lite); // under = la stessa sfocatura sotto la foto: riempie il lato sinistro finché il riquadro non si è chiuso
  pic.append(cuts[0]);
  const head = document.querySelector(".top"), ghost = (cls) => { const g = head.cloneNode(true); g.className = "top ghost " + cls; g.removeAttribute("data-tone"); g.setAttribute("aria-hidden", "true"); g.inert = true; return g; };
  lite.append(ghost("milk")); pin.insertBefore(ghost("ink"), $(".cover__text"));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
  /* Foto intera e nitida (w, h; at = punto dei volti, 0-1). Sopra c'è uno strato sfocato che la prolunga di ext px verso il testo e svanisce mentre la foto entra nel biglietto. */
  const S = { w: 1512, h: 2016, at: [0.415, 0.36], ext: 1000, view: 2362 }; // view = px di foto visibili in larghezza
  let P = 0, Q = 1, raf = 0, last = 0, t0 = 0, W = 0, H = 0, box = null;
  const R = 24; let round = -1; // angoli della foto: retti a tutto schermo, si arrotondano appena i bordi si staccano, tutti e quattro insieme
  /* Fine corsa: poco più di un pixel prima che il blocco (sticky) si sganci, altrimenti gli arrotondamenti spostano la pagina di 1 px all'arrivo. */
  const end = () => Math.max(0, Math.floor(sec.getBoundingClientRect().height - innerHeight) - 1);
  const goal = () => { if (calm.matches) return 0; /* modalità semplice: foto ferma a tutto schermo, niente biglietto */ const r = end(); return r > 10 ? clamp(scrollY / r) : 1; };
  /* posizione della foto a tutto schermo: con lo strato sfocato copre lo schermo e porta i volti nel punto (tx, ty) */
  const fit = (tx, ty, zoom) => { const all = S.w + S.ext, s = Math.max(W / S.view, (H + R) / S.h) * zoom, x = clamp(W * tx - (S.ext + S.w * S.at[0]) * s, W - all * s, 0); return { s, x: x + S.ext * s, y: clamp(H * ty - S.h * S.at[1] * s, H - S.h * s, -R) }; };
  function measure() {
    W = pin.clientWidth; H = innerHeight; const tall = W < 861 && H > W; let n = slot, x = 0, y = 0; while (n && n !== pin) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    const s = { x, y, w: slot.offsetWidth, h: slot.offsetHeight }, wide = s.w > s.h * 1.15, c = Math.max(s.w / S.w, s.h / S.h) * (wide ? 1.12 : 1); // nel biglietto: solo la foto originale
    box = { s, a: tall ? fit(0.5, 0.62, 1.66) : fit(0.67, 0.325, 1), b: { s: c, x: s.x + clamp(s.w * 0.5 - S.w * S.at[0] * c, s.w - S.w * c, 0), y: s.y + clamp(s.h * (wide ? 0.42 : 0.44) - S.h * S.at[1] * c, s.h - S.h * c, 0) }, ty: [tall ? 0.6 : 0.42, wide ? 0.42 : 0.44] };
    slot.style.setProperty("--shot", `${S.w * c}px ${S.h * c}px`); slot.style.backgroundImage = `url("${img.src}")`; slot.style.backgroundPosition = `${box.b.x - s.x}px ${box.b.y - s.y}px`;
  }
  function paint() {
    if (!box || !W) return; const { s, a, b } = box, k = ease(P), z = 1 + 0.08 * Math.pow(1 - Q, 4), px = (v) => Math.round(v * 100) / 100, t = px(mix(0, s.y, k)), right = px(mix(0, W - s.x - s.w, k)), bottom = px(mix(0, H - s.y - s.h, k));
    /* Un solo avanzamento (k) per tutto: i quattro bordi, la posizione e la grandezza della foto partono e arrivano insieme, in linea retta. Non dare a un bordo un ritmo diverso: si vede come una correzione di traiettoria. */
    const l = px(mix(0, s.x, k));
    [[-right, t], [l + right, 0], [0, -bottom - t], [-l, bottom]].forEach(([x, y], i) => { cuts[i].style.transform = `translate3d(${px(x)}px,${px(y)}px,0)`; });
    const rr = Math.round(R * clamp(k / 0.12) * 10) / 10; if (rr !== round) { round = rr; cuts[0].style.borderTopRightRadius = cuts[1].style.borderTopLeftRadius = rr + "px"; }
    const m = mix(a.s, b.s, k), c = m * z, x = mix(a.x, b.x, k) - S.w * S.at[0] * (c - m), y = mix(a.y, b.y, k) - S.h * S.at[1] * (c - m);
    img.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${c.toFixed(5)})`; under.style.transform = soft.style.transform = `translate3d(${(x - S.ext * c).toFixed(2)}px,${y.toFixed(2)}px,0) scale(${c.toFixed(5)})`; soft.style.opacity = (1 - ease(clamp((k - 0.92) / 0.079))).toFixed(3);
    sec.classList.toggle("done", P > 0.9995); sec.classList.toggle("near", P > 0.05); sec.classList.toggle("fly", !!play);
    const swap = P > 0.0005 && P <= 0.9995; sec.classList.toggle("swap", swap); head.classList.toggle("swap", swap);
    const tone = t < 40 ? "dark" : "light"; if (sec.dataset.tone !== tone) { sec.dataset.tone = tone; document.dispatchEvent(new Event("site:tone")); }
  }
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; let g;
    if (play) { const k = clamp((t - play.t) / play.ms); g = P = mix(play.from, play.to, k); if (k === 1) { scrollTo(0, Math.round(P * end())); play = null; landed = t; } } else { g = goal(); P = Math.abs(g - P) < 0.0006 ? g : P + (g - P) * (1 - Math.exp(-dt * 11)); }
    Q = t0 ? clamp((t - t0) / 1300) : 1; if (Q === 1) t0 = 0; paint(); raf = play || P !== g || t0 ? requestAnimationFrame(frame) : 0; if (!raf) sec.classList.remove("fly");
  }
  const wake = () => { if (raf || sec.closest("[hidden]")) return; last = performance.now(); raf = requestAnimationFrame(frame); };
  const now = () => { measure(); if (!play) P = goal(); paint(); };
  addEventListener("scroll", wake, { passive: true }); addEventListener("resize", now); new ResizeObserver(now).observe(pass);
  document.addEventListener("site:lang", () => requestAnimationFrame(now)); document.addEventListener("site:motion", () => { t0 = 0; Q = 1; now(); });

  /* Un gesto (rotella, dito, tasti) = tutto il movimento, a velocità regolare e senza scatti. Finché la foto si muove gli altri gesti aspettano. */
  let play = null, landed = 0, lastW = 0, lastD = 0, y0 = null; const inside = () => !calm.matches && !sec.closest("[hidden]") && !document.querySelector("dialog[open]") && scrollY <= end() + 1;
  const eat = (e) => { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); };
  const go = (d) => { const to = d > 0 ? 1 : 0; if (Math.abs(P - to) < 0.002 && Math.abs(goal() - to) < 0.002) return false; sec.classList.remove("focus"); play = { from: P, to, t: performance.now(), ms: 250 + 800 * Math.abs(to - P) }; wake(); return true; };
  addEventListener("wheel", (e) => {
    if (e.ctrlKey) return; const size = Math.abs(e.deltaY) * (e.deltaMode ? 33 : 1), inertia = e.timeStamp - lastW < 300 && (size < lastD * 0.99 || performance.now() - landed < 450); lastW = e.timeStamp; lastD = size;
    if (play) return eat(e); if (!inside()) return; if (inertia && performance.now() - landed < 1500) return eat(e); if (size >= 4 && go(e.deltaY)) eat(e);
  }, { passive: false });
  addEventListener("keydown", (e) => { const d = { ArrowDown: 1, PageDown: 1, End: 0, ArrowUp: -1, PageUp: -1 }[e.key] || (e.key === " " && !e.target.closest("button,a") ? (e.shiftKey ? -1 : 1) : 0); if (d && (play || (inside() && go(d)))) eat(e); });
  addEventListener("touchstart", (e) => { y0 = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
  addEventListener("touchmove", (e) => { if (play) return eat(e); if (y0 === null || !inside()) return; const dy = y0 - e.touches[0].clientY; if (performance.now() - landed < 350) return eat(e); if (Math.abs(dy) < 5) return; const to = dy > 0 ? 1 : 0; if (Math.abs(P - to) < 0.002) return; eat(e); if (Math.abs(dy) > 14) go(dy); }, { passive: false });
  if (document.fonts) document.fonts.ready.then(now); img.addEventListener("load", now); if (!calm.matches && scrollY < innerHeight) { sec.classList.add("go"); t0 = performance.now(); Q = 0; } now(); wake();
  return { now, end };
})();
