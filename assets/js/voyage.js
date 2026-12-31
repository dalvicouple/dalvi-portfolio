/* Il viaggio sul mappamondo. Tappe: 0 = inizio (Milano), 1..N = STOPS, N+1 = chiusura.
   Lo scroll dà una posizione s fra 0 e N+1; fra una tappa e l'altra l'aereo segue la rotta più breve.
   Se si smette di scorrere a metà volo, il volo si completa da solo: uno scroll, un luogo. */
(() => {
  "use strict";
  const sec = document.querySelector(".world"); if (!sec) return;
  const stage = sec.querySelector(".stage"), canvas = sec.querySelector("canvas"), pinsEl = sec.querySelector(".pins"), clips = sec.querySelector(".clips"), stamp = sec.querySelector(".stamp.big"), album = sec.querySelector(".album"), seenStops = new Set();
  const flight = sec.querySelector(".flight"), list = sec.querySelector(".bar ol"), base = SITE.base, cabin = { name: flight.querySelector("b"), a: flight.querySelector(".a"), b: flight.querySelector(".z") };
  const calm = SITE.calm, RAD = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, cruise = (k, r = 0.08) => (k < r ? k * k / (2 * r * (1 - r)) : k > 1 - r ? 1 - (1 - k) * (1 - k) / (2 * r * (1 - r)) : (k - r / 2) / (1 - r)), soft = (t) => t * t * (3 - 2 * t);
  const N = STOPS.length, LAST = N + 1;
  const TAPPE = [{ k: "start", geo: HOME, view: { lat: 24, lon: 24, d: 4.15 }, tone: "light" }, ...STOPS.map((s) => ({ ...s, geo: s, view: { lat: s.lat, lon: s.lon, ...s.view, d: s.d } })), { k: "end", geo: STOPS[N - 1], view: { lat: 18, lon: 30, d: 4.3 }, tone: "dark" }];
  sec.style.setProperty("--legs", LAST);

  /* ---- Testi, schede, segnaposto, timbri ---- */
  const places = new Map(), byId = (id) => VIDEOS.find((v) => v.yt === id);
  STOPS.forEach((s, i) => {
    const a = document.createElement("article"); a.className = "place"; a.dataset.k = s.k; a.innerHTML = '<h3><span></span></h3><p class="place__note hand"></p>' + (SITE.more(s) ? `<a class="btn place__all" href="#${s.slug}"></a>` : ""); stage.append(a);
    const li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.addEventListener("click", () => { SOUND.tap(); jump(i + 1); }); li.append(b); list.append(li); s.btn = b;
    const st = document.createElement("button"); st.type = "button"; st.className = "stamp s-" + s.k; st.innerHTML = `<b>${s.code}</b><span></span>`; st.addEventListener("click", () => { SOUND.tap(); jump(i + 1); }); album.append(st); s.st = st;
  });
  sec.querySelectorAll(".place").forEach((p) => places.set(p.dataset.k, p));
  const pins = [...STOPS.map((s, i) => ({ s, i: i + 1 })), ...CITIES.map((s) => ({ s, city: true, i: STOPS.findIndex((x) => x.k === s.p) + 1 }))].map((p) => {
    const e = document.createElement("div"); e.className = "pin" + (p.city ? " city" : "") + (p.s.left ? " l" : ""); e.innerHTML = '<button type="button"><i></i><span></span></button>'; pinsEl.append(e);
    e.firstChild.addEventListener("click", () => { SOUND.tap(); p.city ? pickCity(p.s) : jump(p.i); }); return Object.assign(p, { e });
  });
  let city = null;
  function words() {
    const l = SITE.lang; [...hello.children].forEach((e, i) => (e.textContent = SITE.t("hello")[i]));
    STOPS.forEach((s) => { const p = places.get(s.k), all = p.querySelector(".place__all"); p.querySelector("h3 span").textContent = s[l]; p.querySelector(".place__note").textContent = s.note[l]; if (all) all.textContent = SITE.t("all") + " - " + s[l].toUpperCase(); s.btn.textContent = s[l]; s.st.lastChild.textContent = s[l]; });
    pins.forEach((p) => { p.e.querySelector("span").textContent = p.s[l]; p.e.firstChild.setAttribute("aria-label", p.s[l]); });
    let n = 0; sec.querySelectorAll(".place[data-k=start] h2 > span").forEach((e) => { const w = e.textContent.split(" "); e.replaceChildren(...w.flatMap((x, i) => { const o = document.createElement("i"), s = document.createElement("s"); s.textContent = x; s.style.setProperty("--i", n++); o.append(s); return i < w.length - 1 ? [o, " "] : [o]; })); }); legName = ""; if (at > 0 && at <= N) { inkStamp(STOPS[at - 1], false); setClips(); }
  }
  function setClips() { room(); // uno o due video del luogo (o della città scelta)
    const s = STOPS[at - 1], vs = (city ? VIDEOS.filter((v) => v.c === city.k) : s.show.map(byId)).slice(0, 2), cards = vs.map((v) => SITE.reel(v, "clip")); stopClips();
    clips.className = "clips on" + (vs.length > 1 ? (vs.some((v) => v.wide) ? " mix" : " duo") : vs[0].wide ? " one-wide" : ""); clips.replaceChildren(...cards); cards.forEach((c) => c.go());
  }
  const stopClips = () => clips.querySelectorAll(".clip").forEach((c) => c.stop());
  let wasOn = false; // mentre si sente un video i suoni del volo tacciono, poi tornano
  document.addEventListener("site:loud", (e) => { if (e.detail) { wasOn = SOUND.on; SOUND.set(false); } else if (wasOn) { wasOn = false; if (!SITE.mute) SOUND.set(true); } });
  function pickCity(s) { city = s; pins.forEach((p) => p.city && p.e.classList.toggle("on", p.s === s)); setClips(); }
  function inkStamp(s, fresh) { stamp.className = "stamp big on s-" + s.k + (fresh ? " fresh" : ""); stamp.firstChild.textContent = s.code; stamp.lastChild.textContent = s[SITE.lang]; }

  document.addEventListener("site:sound", () => ambient());

  // SITE.room = pagina del luogo aperta (land.js): il suo sottofondo continua. Altrimenti, sottofondo del luogo in cui siamo fermi; in volo si sente solo il motore
  const ambient = () => SITE.room ? SOUND.place(SITE.room) : SOUND.place(seen && at > 0 && at <= N ? STOPS[at - 1].k : null, (STOPS[at === -1 ? Math.round(sL) - 1 : at] || {}).k);

  /* Imbarco: campanello e annuncio della hostess, poi si decolla da soli. Se il visitatore scorre prima, si parte subito. */
  let boarding = false, said = false;
  function board() { SOUND.set(!SITE.mute); SOUND.hush(); boarding = said = true; glide(0); stage.dataset.p = "0"; stage.classList.add("boarding"); SOUND.fly(0.2, 0.1);
    const go = () => { if (!boarding) return; endBoard(); glide(1); }, [a, b, , d] = CUES[SITE.lang], at_ = (s, f) => cues.push(setTimeout(f, s * 1000));
    // il testo e le cinture seguono la voce, secondo per secondo
    const follow = () => { hello.dataset.n = "1"; at_(HELLO[SITE.lang], () => (hello.dataset.n = "2")); at_(a, () => { delete hello.dataset.n; stage.dataset.p = "1"; }); at_(b - 0.15, () => { stage.dataset.p = "2"; SOUND.buckle(); }); if (!SOUND.on) at_(d + 0.4, go); };
    if (SOUND.on) SOUND.say("takeoff", go, follow); else follow(); }
  const cues = [], hello = sec.querySelector(".hello");
  function endBoard() { boarding = false; delete hello.dataset.n; cues.splice(0).forEach(clearTimeout); delete stage.dataset.p; stage.classList.remove("boarding"); }
  sec.querySelector(".start").addEventListener("click", board);
  document.addEventListener("site:motion", () => { if (SITE.calm.matches) { endBoard(); stopGlide(); ghost = null; stopClips(); } else size(); wake(); });

  let at = null, legName = "", quiet = false, rev = false;
  function arrive(i) { // i = tappa in cui siamo fermi, -1 = in volo. Le tappe saltate non si annunciano
    if (i === at) return; const before = at, hush = quiet || before === null || (i >= 0 && !ghost && Math.abs(where() - i) > 0.5); at = i; const T = TAPPE[i]; if (T) quiet = false;
    places.forEach((p, k) => p.classList.toggle("on", !!T && T.k === k)); stage.classList.toggle("at", !!T); stage.classList.toggle("fly", !T);
    if (!T && before === 0 && !rev && !up && !said) { said = true; SOUND.say("takeoff"); }
    if (rev && !T) SOUND.hush(); // ripartendo all'indietro si interrompe; in salita annuncia solo i luoghi
    if (i === 0) said = boarding;
    const stop = i > 0 && i <= N ? STOPS[i - 1] : null; clips.classList.toggle("on", !!stop); pins.forEach((p) => p.e.classList.toggle("on", !p.city && p.i === i)); city = null;
    if (stop) {
      const fresh = !seenStops.has(stop.k); seenStops.add(stop.k); stop.st.classList.add("seen"); stop.btn.classList.add("seen"); inkStamp(stop, fresh); if (fresh && !hush) setTimeout(() => SOUND.stamp(), 380);
      stop.k === "it" ? pickCity(CITIES[0]) : setClips(); if (!hush) SOUND.say(stop.k);
    } else { stopClips(); stamp.classList.remove("on", "fresh"); if (i === LAST && !rev && !up && !hush) SOUND.say("end"); }
    ambient(); list.querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-current", String(j === i - 1)));
  }
  function ground(i) { const T = TAPPE[i]; if (stage.dataset.s === T.k) return; stage.dataset.s = T.k; stage.dataset.tone = T.tone; document.dispatchEvent(new Event("site:tone")); }

  /* ---- Scroll ---- */
  const run = () => Math.max(1, sec.offsetHeight - innerHeight), topY = () => scrollY + sec.getBoundingClientRect().top, where = () => clamp(-sec.getBoundingClientRect().top / run()) * LAST;
  let lastY = scrollY, up = false; // verso vero della pagina
  let glid = 0, ghost = null, sL = 0, vel = 0, lastS = 0, dir = 1, idle = 0, touching = false;
  const stopGlide = () => { cancelAnimationFrame(glid); glid = 0; };
  /* MOVIMENTO (27/12/2026, richiesto da Davide): velocità costante, senza rallentare al decollo e all'atterraggio. Un gesto = un volo intero, che nulla interrompe.
     Non cambiarlo senza una sua richiesta. */
  function glide(i) { // porta lo scroll alla tappa i; aereo e Terra seguono l'orologio, non i pixel dello scroll
    stopGlide(); const y0 = scrollY, top = topY(), y1 = top + (i / LAST) * run(), ms = calm.matches ? 0 : clamp(Math.abs(y1 - y0) / innerHeight, 0.15, 1) * 1750, t0 = performance.now();
    if (!ms) return scrollTo(0, y1); dir = y1 >= y0 ? 1 : -1;
    const step = (t) => { const k = clamp((t - t0) / ms), y = mix(y0, y1, cruise(k)); scrollTo(0, y); sL = clamp((y - top) / run()) * LAST; vel = 0; glid = k < 1 ? requestAnimationFrame(step) : 0; if (!glid) landed = performance.now(); }; glid = requestAnimationFrame(step); wake();
  }
  function jump(i) { // dal menu o da un segnaposto: volo diretto, senza passare dalle tappe in mezzo
    const from = Math.round(sL); stopGlide(); endBoard(); if (from === i && !ghost) return glide(i);
    ghost = calm.matches ? null : { a: from, b: i, t0: performance.now(), ms: 1950 }; scrollTo(0, topY() + (i / LAST) * run()); sL = lastS = i; vel = 0; wake();
  }
  window.VOYAGE = { board, jump, at(i) { size(); stopGlide(); ghost = null; quiet = at !== i; scrollTo(0, topY() + (i / LAST) * run()); sL = lastS = i; wake(); } };
  /* Un gesto (rotella, dito, tasti) = una tappa. Finché l'aereo vola gli altri gesti aspettano; l'inerzia del trackpad non fa partire un secondo volo. */
  let landed = 0, lastW = 0, lastD = 0, finger = null;
  const inside = () => { const r = sec.getBoundingClientRect(); return !calm.matches && r.top <= 1 && r.bottom >= innerHeight - 1; };
  const goal = (d) => { const s = where(), i = Math.round(s); return Math.abs(s - i) < 0.06 ? i + d : d > 0 ? Math.ceil(s) : Math.floor(s); };
  const busy = () => (glid && !boarding) || ghost;
  const fly = (d) => { const i = goal(d); if (i < 0 || i > LAST) return false; if (boarding) endBoard(); glide(i); return true; }; // false = si esce dalla sezione, scroll normale
  addEventListener("wheel", (e) => {
    if (e.ctrlKey) return; const now = performance.now(), size = Math.abs(e.deltaY) * (e.deltaMode ? 33 : 1), inertia = e.timeStamp - lastW < 300 && (size < lastD * 0.99 || now - landed < 450); lastW = e.timeStamp; lastD = size;
    if (!inside()) { if (!boarding) stopGlide(); landed = now; return; }
    if (busy() || inertia || size < 4) return e.preventDefault(); if (fly(e.deltaY > 0 ? 1 : -1)) e.preventDefault();
  }, { passive: false });
  addEventListener("keydown", (e) => {
    const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key] || (e.key === " " && !e.target.closest("button,a") ? (e.shiftKey ? -1 : 1) : 0); if (!d) return;
    if (!inside()) return stopGlide(); if (busy() || fly(d)) e.preventDefault();
  });
  addEventListener("touchstart", (e) => { touching = true; if (!inside() && !boarding) stopGlide(); finger = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, done: false } : null; }, { passive: true });
  addEventListener("touchmove", (e) => {
    if (!finger || !inside()) return; if (busy() || finger.done) { if (e.cancelable) e.preventDefault(); return; }
    const dy = finger.y - e.touches[0].clientY, dx = finger.x - e.touches[0].clientX; if (Math.abs(dy) <= Math.abs(dx) || !dy) return; const d = dy > 0 ? 1 : -1, i = goal(d); if (i < 0 || i > LAST) return;
    if (e.cancelable) e.preventDefault(); if (Math.abs(dy) > 24) { finger.done = true; fly(d); }
  }, { passive: false });
  for (const e of ["touchend", "touchcancel"]) addEventListener(e, () => { touching = false; finger = null; rest(); }, { passive: true });
  function rest() { clearTimeout(idle); idle = setTimeout(() => { if (touching || glid || ghost || hand.down || boarding) return; const s = where(), r = sec.getBoundingClientRect(); if (r.top > 1 || r.bottom < innerHeight - 1) return; const f = s % 1; if (f < 0.03 || f > 0.97) return; glide(dir > 0 ? Math.ceil(s) : Math.floor(s)); }, 110); }
  addEventListener("scroll", () => { up = scrollY < lastY; lastY = scrollY; const s = where(); if (!glid && Math.abs(s - lastS) > 0.0005) dir = s > lastS ? 1 : -1; lastS = s; rest(); wake(); }, { passive: true });

  /* ---- Rotte ---- */
  let T3, renderer, scene, camera, tilt, earth, plane, europe, detail; const routes = new Map();
  const vec = (p, r = 1) => new T3.Vector3(r * Math.cos(p.lat * RAD) * Math.cos(p.lon * RAD), r * Math.sin(p.lat * RAD), -r * Math.cos(p.lat * RAD) * Math.sin(p.lon * RAD));
  const angle = (a, b) => { const f = Math.sin(a.lat * RAD) * Math.sin(b.lat * RAD) + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.cos((a.lon - b.lon) * RAD); return Math.acos(clamp(f, -1, 1)); };
  function route(a, b) {
    const id = a + "-" + b, fwd = b === a + 1 && a < N; if (routes.has(id)) return routes.get(id);
    const A = TAPPE[a].geo, B = TAPPE[b].geo, om = angle(A, B), r = { om, fwd };
    if (T3 && om > 0.001) {
      const p = vec(A), q = vec(B), h = 0.02 + om * 0.13; r.point = (u) => p.clone().multiplyScalar(Math.sin((1 - u) * om) / Math.sin(om)).add(q.clone().multiplyScalar(Math.sin(u * om) / Math.sin(om))).normalize().multiplyScalar(1.004 + h * Math.sin(Math.PI * u));
      const pts = Array.from({ length: 97 }, (_, i) => r.point(i / 96)), dash = new T3.Line(new T3.BufferGeometry().setFromPoints(pts), new T3.LineDashedMaterial({ color: 0xffe9e2, dashSize: 0.016, gapSize: 0.016, transparent: true, opacity: 0 })); dash.computeLineDistances();
      const path = new T3.Curve(); path.getPoint = path.getPointAt = r.point; path.getTangentAt = path.getTangent; // stessa misura dell'aereo: la scia finisce sempre sotto di lui
      const tube = new T3.Mesh(new T3.TubeGeometry(path, 480, 0.0034, 6), new T3.MeshBasicMaterial({ color: 0xfff1ea, transparent: true, opacity: 0 })); r.draw = (u, o, od) => { tube.geometry.setDrawRange(0, Math.floor(u * 480) * 36); tube.material.opacity = o; dash.material.opacity = od; tube.visible = o > 0.01; dash.visible = od > 0.01; };
      earth.add(dash, tube);
    }
    routes.set(id, r); return r;
  }

  /* ---- Terra, atmosfera, aereo ---- */
  function build() {
    T3 = window.THREE; renderer = new T3.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    scene = new T3.Scene(); camera = new T3.PerspectiveCamera(32, 1, 0.1, 40); tilt = new T3.Group(); earth = new T3.Group(); scene.add(tilt); tilt.add(earth);
    const load = new T3.TextureLoader(), ready = (t) => { const up = () => { renderer.initTexture(t); wake(); }; t.image.decode ? t.image.decode().then(up, up) : up(); }; // immagini decodificate e passate alla scheda grafica subito: niente pausa quando il globo appare
    const ext = Math.min(screen.width, screen.height) < 600 ? "-m.webp" : ".webp"; // telefoni: immagini più leggere, stessa resa
    const tx = (n) => { const t = load.load(base + "globe/" + n + ext, ready); t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
    detail = { value: 0 }; const sun = { value: new T3.Vector3(-0.5, 0.42, 0.78).normalize() };
    const V = "varying vec2 u;varying vec3 n,p;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*q;}";
    earth.add(new T3.Mesh(new T3.SphereGeometry(1, 96, 96), new T3.ShaderMaterial({ uniforms: { day: { value: tx("day") }, night: { value: tx("night") }, spec: { value: tx("spec") }, bump: { value: tx("bump") }, sun, sharp: detail }, vertexShader: V, fragmentShader: `
      uniform sampler2D day,night,spec,bump;uniform vec3 sun;uniform float sharp;varying vec2 u;varying vec3 n,p;
      void main(){vec3 N=normalize(n),L=normalize(sun),W=normalize(-p);float x=1./4096.,d=dot(N,L);
        vec3 c=texture2D(day,u).rgb,b=(texture2D(day,u+vec2(x,0.)).rgb+texture2D(day,u-vec2(x,0.)).rgb+texture2D(day,u+vec2(0.,x*2.)).rgb+texture2D(day,u-vec2(0.,x*2.)).rgb)*.25;
        c=clamp(c+(c-b)*sharp,0.,1.);vec3 dc=pow(c,vec3(2.2)),nc=pow(texture2D(night,u).rgb,vec3(2.2));float lit=smoothstep(-.12,.3,d);
        vec3 k=dc*(.2+1.3*max(d,0.))*(.92+.2*texture2D(bump,u).r)+nc*1.7*(1.-lit)*(1.-lit);
        k+=vec3(1.,.95,.88)*pow(max(dot(N,normalize(L+W)),0.),260.)*texture2D(spec,u).r*.07*lit;
        k+=vec3(1.,.62,.58)*pow(1.-max(dot(N,W),0.),3.)*(.12+.4*lit);gl_FragColor=vec4(pow(k,vec3(1./2.2)),1.);}` })));
    // alone rosato intorno alla Terra: colore e trasparenza normali, così funziona sui fondi chiari e su quelli scuri
    scene.add(new T3.Mesh(new T3.SphereGeometry(1.13, 64, 64), new T3.ShaderMaterial({ transparent: true, side: T3.BackSide, depthWrite: false, vertexShader: "varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 n;void main(){float i=pow(clamp(-n.z*1.55,0.,1.),2.6);gl_FragColor=vec4(1.,.86,.83,i*.62);}" })));
    // Europa ad alta risoluzione, compare avvicinandosi
    europe = { m: { value: null }, o: { value: 0 } }; load.load(base + "globe/europe" + ext, (t) => { t.anisotropy = 8; europe.m.value = t; ready(t); });
    const patch = new T3.Mesh(new T3.SphereGeometry(1.0008, 72, 44, 174 * RAD, 36 * RAD, 38 * RAD, 20 * RAD), new T3.ShaderMaterial({ uniforms: { ...europe, sun }, transparent: true, depthWrite: false, vertexShader: V, fragmentShader: "uniform sampler2D m;uniform float o;uniform vec3 sun;varying vec2 u;varying vec3 n,p;void main(){vec3 c=pow(texture2D(m,u).rgb,vec3(2.2));float e=smoothstep(0.,.13,u.x)*smoothstep(0.,.13,1.-u.x)*smoothstep(0.,.13,u.y)*smoothstep(0.,.07,1.-u.y);gl_FragColor=vec4(pow(c*(.3+1.05*max(dot(normalize(n),normalize(sun)),0.)),vec3(1./2.2)),e*o);}" })); patch.renderOrder = 1; earth.add(patch);
    // aereo: sagoma vista dall'alto, con la punta verso +y
    const s = new T3.Shape(); s.moveTo(0, 1.05); s.bezierCurveTo(0.1, 0.95, 0.13, 0.7, 0.13, 0.42); s.lineTo(0.98, -0.12); s.lineTo(0.98, -0.32); s.lineTo(0.13, -0.06); s.lineTo(0.09, -0.66); s.lineTo(0.38, -0.86); s.lineTo(0.38, -1.02); s.lineTo(0, -0.92); s.lineTo(-0.38, -1.02); s.lineTo(-0.38, -0.86); s.lineTo(-0.09, -0.66); s.lineTo(-0.13, -0.06); s.lineTo(-0.98, -0.32); s.lineTo(-0.98, -0.12); s.lineTo(-0.13, 0.42); s.bezierCurveTo(-0.13, 0.7, -0.1, 0.95, 0, 1.05);
    const g = new T3.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.03, bevelSegments: 2 }); plane = new T3.Group();
    const body = new T3.Mesh(g, new T3.MeshBasicMaterial({ color: 0xfffaf6 })), edge = new T3.Mesh(g, new T3.MeshBasicMaterial({ color: 0x7a1b30, side: T3.BackSide })); edge.scale.setScalar(1.0); edge.geometry = new T3.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.12, bevelSegments: 2 }); edge.position.z = -0.06; edge.material.side = T3.FrontSide; edge.renderOrder = 0; plane.add(edge, body); earth.add(plane);
    for (let i = 0; i <= N; i++) { route(i, i + 1); route(i + 1, i); } renderer.compile(scene, camera); // rotte pronte prima di partire: niente pausa al decollo
    size(); sec.classList.add("ready");
  }
  let W = 1, H = 1, tall = false;
  /* Telefono e tablet in verticale: video, segnaposto e timbro si dividono lo spazio sopra il titolo, senza coprirsi.
     up = i video stanno sopra e il segnaposto sotto (la rotta arriva da sud); altrimenti segnaposto in alto e video sotto (la rotta arriva da nord).
     y = altezza del segnaposto sullo schermo (0-1), z = quanto si allontana la Terra. */
  function plan() {
    TAPPE.forEach((T) => { T.y = 0.37; T.z = 1; }); if (!tall) return;
    const pad = sec.querySelector(".bar").offsetLeft, w = W - pad * 2, g = 10;
    STOPS.forEach((s, i) => {
      const T = TAPPE[i + 1], top = places.get(s.k).offsetTop, wide = s.show.map(byId).filter((v) => v.wide).length, n = s.show.length, m = (s.m = {});
      if (s.up) { m.v = Math.min((top - 175) * 0.5625, wide ? (n > 1 ? (w - g) / 2.7778 : w * 0.5625) : w / 2, 250); m.t = 70; const low = m.t + (n > 1 || !wide ? m.v * 16 / 9 : m.v); T.y = (low + Math.max(48, (top - low) * 0.4)) / H; m.st = top - 100; m.sc = 0.7; }
      else { const zone = clamp(H * (s.k === "it" ? 0.3 : 0.25), 128, s.k === "it" ? 260 : 210); m.v = Math.min((top - 12 - zone) * 0.5625, n > 1 ? (w - g) / 2 : w * 0.5, 250); m.t = top - 12 - m.v * 16 / 9; T.y = (zone * (s.k === "it" ? 0.66 : 0.62)) / H; const beside = n < 2 || s.k === "it"; m.st = beside ? top - 100 : 66; m.sc = clamp(beside ? (w - m.v * n - g * n) / 126 : (zone - 74) / 122, 0, 0.7); if (m.sc < 0.45) m.sc = 0; } // accanto ai video se in alto coprirebbe i nomi
    });
    const end = sec.querySelector(".place[data-k=end]"), a = end.offsetTop + end.querySelector("h2").offsetHeight + (H > 640 ? 56 : 34), b = end.offsetTop + end.querySelector(".place__info").offsetTop - 22, E = TAPPE[LAST]; // alla fine: titolo in alto, Terra in mezzo, pulsante sotto
    E.z = clamp((H * 0.392) / Math.max(60, b - a), 1, 3); E.y = (a + (b - a) * 0.49) / H; stage.style.setProperty("--ey", (E.y * 100).toFixed(1) + "%"); stage.style.setProperty("--ez", E.z.toFixed(3));
    room();
  }
  function room() { const s = STOPS[at - 1]; if (!tall || !s || !s.m) return; const p = (k, v) => stage.style.setProperty(k, v); p("--cv", s.m.v.toFixed(1) + "px"); p("--ct", s.m.t.toFixed(1) + "px"); p("--st", s.m.st.toFixed(1) + "px"); p("--sc", s.m.sc.toFixed(3)); }
  function size() { if (!stage.clientWidth) return; W = stage.clientWidth; H = stage.clientHeight; tall = H > W || (W <= 860 && H > 500); plan(); if (!renderer) return; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * quality); renderer.setSize(W, H, false); camera.aspect = W / H; camera.setViewOffset(W, H, tall ? 0 : -0.07 * W, tall ? 0.13 * H : 0, W, H); wake(); }

  /* ---- Mouse e dito: la Terra si può girare, poi torna al suo posto ---- */
  const hand = { down: false, x: 0, y: 0, lon: 0, lat: 0, t: 0 };
  canvas.addEventListener("pointerdown", (e) => { if (e.button) return; Object.assign(hand, { down: true, x: e.clientX, y: e.clientY }); stage.classList.add("held"); });
  addEventListener("pointermove", (e) => { if (!hand.down) return; const k = (view.d - 1) * 0.085; hand.lon -= (e.clientX - hand.x) * k; if (e.pointerType === "mouse") hand.lat = clamp(hand.lat + (e.clientY - hand.y) * k, -50, 50); hand.x = e.clientX; hand.y = e.clientY; hand.t = performance.now(); wake(); });
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { hand.down = false; stage.classList.remove("held"); });

  /* ---- Fotogrammi ---- */
  const view = { lat: 24, lon: 24, d: 4.15 }; let raf = 0, seen = false, before = 0, quality = 1, slow = 0, count = 0, tmp, eye;
  new IntersectionObserver(([v]) => { const was = seen; seen = v.intersectionRatio > 0; if (seen) { if (!was && !glid && !ghost && !boarding) { sL = lastS = where(); vel = 0; if (Math.round(sL) !== at) quiet = true; } wake(); } else { stopClips(); if (!boarding) SOUND.fly(0); if (!boarding && at !== LAST) SOUND.hush(); } ambient(); }, { threshold: [0, 0.01] }).observe(stage);
  function wake() { if (!raf && seen) { before = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0; if (!seen || document.hidden) return; raf = requestAnimationFrame(frame);
    const real = (now - before) / 1000, dt = Math.min(0.05, real || 0.016); before = now;
    if (renderer && real < 0.25) { count++; if (real > 0.026) slow++; if (count === 90) { if (slow > 45 && quality > 0.55) { quality *= 0.8; size(); } count = slow = 0; } }
    const s = where(); // la posizione insegue lo scroll come una molla smorzata: anche la velocità cambia in modo continuo, senza scatti a ogni tacca della rotella
    if (calm.matches) sL = Math.round(s); else if (!glid) { const w = 11, x = sL - s, k = (vel + w * x) * dt, q = Math.exp(-w * dt); sL = s + (x + k) * q; vel = (vel - w * k) * q; if (Math.abs(s - sL) < 0.0002 && Math.abs(vel) < 0.002) { sL = s; vel = 0; } }
    let a, b, t; // da dove, a dove, a che punto. Tornando indietro partenza e arrivo si scambiano: aereo e rotta seguono il verso vero
    if (ghost) { a = ghost.a; b = ghost.b; t = cruise(clamp((now - ghost.t0) / ghost.ms)); rev = b < a; if (t >= 1) { ghost = null; t = 1; landed = now; } }
    else { a = Math.min(LAST - 1, Math.floor(sL)); b = a + 1; t = clamp((sL - a - 0.02) / 0.96); rev = dir < 0; if (rev) { [a, b] = [b, a]; t = 1 - t; } }
    const e = clamp(t), A = TAPPE[a], B = TAPPE[b], r = route(a, b), travel = r.om > 0.001, mid = Math.sin(Math.PI * e);
    arrive(t < 0.05 ? a : t > 0.95 ? b : -1); ground(t < 0.5 ? a : b);
    if (at === -1 && travel) {
      const n = A.geo.code + B.geo.code + SITE.lang; if (n !== legName) { legName = n; cabin.name.textContent = SITE.t(rev ? "bwd" : "fwd"); cabin.a.textContent = A.geo.code; cabin.b.textContent = B.geo.code; }
      flight.style.setProperty("--p", e.toFixed(3));
    }
    flight.hidden = !travel;
    // motore: sale al decollo, regge in quota, cala in discesa
    if (at === -1 && travel) SOUND.fly(clamp(t / 0.12) * clamp((1 - t) / 0.16) * (0.95 - 0.35 * clamp((t - 0.3) / 0.3)), 0.25 + 0.75 * clamp(t / 0.3) - 0.6 * clamp((t - 0.62) / 0.38)); else if (!boarding) SOUND.fly(0, 0.2);

    const pos = travel ? { lat: mix(A.geo.lat, B.geo.lat, e), lon: mix(A.geo.lon, B.geo.lon, e) } : A.geo, far = (T) => (tall ? (T.k === "start" || T.k === "end" ? 1.38 : 1.16) : 1), near = mix(far(A) * (A.z || 1), far(B) * (B.z || 1), e);
    const lonOf = (T) => T.view.lon + (tall ? 0 : T.view.dx || 0); let dl = lonOf(B) - lonOf(A); dl = ((dl + 540) % 360) - 180; const w = travel ? mid * 0.35 : 0;
    view.lat = mix(mix(A.view.lat, B.view.lat, e), pos.lat, w); view.lon = mix(lonOf(A) + dl * e, pos.lon, w); view.d = (mix(A.view.d, B.view.d, e) + (travel ? mid * Math.min(1.1, 0.45 + r.om * 0.6) : 0)) * near;
    const still = (at === 0 || at === LAST) && !calm.matches; drift += ((still ? 1 : 0) - drift) * (1 - Math.exp(-dt * 2)); view.lon += Math.sin(now / 5200) * 9 * drift;
    if (!hand.down && (at === -1 || now - hand.t > 1800)) { const k = Math.exp(-dt * 3.2); hand.lon *= k; hand.lat *= k; }
    if (!renderer) { flat.style.backgroundPosition = `${((view.lon + 180) / 360) * 133 - 16}% ${50 - view.lat * 0.7}%`; return; }

    tilt.rotation.x = (view.lat + hand.lat) * RAD; earth.rotation.y = -Math.PI / 2 - (view.lon + hand.lon) * RAD; camera.position.z = view.d;
    const zoom = clamp((3.9 - view.d) / 1.7); detail.value = 1.1 * zoom; europe.o.value = europe.m.value ? clamp((3.25 - view.d) / 0.6) : 0;
    const tail = B.k === "end" ? e : A.k === "end" ? 1 - e : 0; // alla chiusura si vedono tutte le rotte
    if (tail > 0) for (let i = 0; i < N; i++) route(i, i + 1); routes.forEach((x) => x.draw && x !== r && x.draw(1, x.fwd ? 0.85 * tail : 0, 0));
    if (travel) {
      r.draw(e, clamp(t * 12), clamp(Math.min(t, 1 - t) * 9) * 0.8);
      const u = clamp(e, 0.002, 0.998), p = r.point(u), f = r.point(Math.min(1, u + 0.004)).sub(r.point(Math.max(0, u - 0.004))).normalize(), up = p.clone().normalize(), side = f.clone().cross(up).normalize(); up.crossVectors(side, f);
      const sc = 0.035 * (view.d - 1) * soft(clamp(Math.min(t, 1 - t) * 9 - 0.1)) * (tall ? 0.86 : 1); plane.visible = sc > 0.001; plane.matrixAutoUpdate = false; plane.matrix.makeBasis(side, f, up).scale(tmp.setScalar(Math.max(sc, 0.0001))).setPosition(p.addScaledVector(up, 0.012)); plane.matrixWorldNeedsUpdate = true;
    } else plane.visible = false;
    if (tall) camera.setViewOffset(W, H, 0, (0.5 - mix(A.y, B.y, e)) * H, W, H);
    camera.updateMatrixWorld(); scene.updateMatrixWorld(true); renderer.render(scene, camera);
    const inIt = at > 0 && at <= N && STOPS[at - 1].k === "it";
    const tags = [], first = (p) => (p.i === at ? 0 : 1); // nomi già scritti: se due si toccano resta solo il primo (la tappa attuale ha la precedenza)
    [...pins].sort((a, b) => first(a) - first(b)).forEach((p) => {
      p.v = p.v || vec(p.s, 1.004); tmp.copy(p.v).applyMatrix4(earth.matrixWorld); const face = tmp.clone().normalize().dot(eye.copy(camera.position).sub(tmp).normalize()); tmp.project(camera);
      const show = face > 0.1 && (p.city ? inIt : !inIt) ? 1 : 0; if (p.o !== show) { p.o = show; p.e.style.opacity = show; p.e.firstChild.style.pointerEvents = show ? "auto" : "none"; p.e.firstChild.tabIndex = show ? 0 : -1; }
      const x = (tmp.x * 0.5 + 0.5) * W, y = (-tmp.y * 0.5 + 0.5) * H, tag = p.e.querySelector("span"), len = 24 + tag.textContent.length * 8.6, box = p.s.left ? [x - len, x] : [x, x + len], hit = tags.some((t) => Math.abs(t[2] - y) < 21 && t[0] < box[1] && box[0] < t[1]) || (y < 76 && W < 1000), room = (p.s.left ? x : W - x) > 10 + len && !hit; if (show && room) tags.push([...box, y]); if (p.room !== room) { p.room = room; tag.style.opacity = room ? 1 : 0; }
      p.e.style.transform = `translate(${((tmp.x * 0.5 + 0.5) * W).toFixed(1)}px,${((-tmp.y * 0.5 + 0.5) * H).toFixed(1)}px)`;
    });
  }
  let drift = 0; const flat = sec.querySelector(".flat");

  /* ---- Avvio: il 3D si scarica quando la sezione si avvicina ---- */
  document.addEventListener("site:lang", () => { words(); plan(); }); words(); arrive(0); ground(0); addEventListener("resize", size); size(); document.fonts.ready.then(plan);
  document.addEventListener("visibilitychange", wake);
  const globe = () => new IntersectionObserver(([v], o) => {
    if (!v.isIntersecting) return; o.disconnect(); const j = document.createElement("script"); j.src = SITE.base + "js/three-r149.min.js";
    j.onload = () => { try { tmp = new THREE.Vector3(); eye = new THREE.Vector3(); routes.clear(); build(); } catch (e) { renderer = null; T3 = null; sec.classList.add("no3d"); console.warn("3D non disponibile:", e.message); } quiet = Math.round(where()) !== at; sL = where(); vel = 0; wake(); };
    j.onerror = () => sec.classList.add("no3d"); document.head.append(j);
  }, { rootMargin: "120% 0px" }).observe(sec);
  document.readyState === "complete" ? globe() : addEventListener("load", globe, { once: true }); // prima la foto di apertura, poi il globo
})();
