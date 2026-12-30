/* Suoni del volo, spenti finché il visitatore non accende l'audio. Motore, campanello, timbro, strappo e onde di Mauritius sono creati dal browser.
   Annunci registrati da Alvita (inglese) e Davide (italiano): assets/voice/<lingua>-<nome>.mp3; i tempi del decollo sono in HELLO e CUES (data.js). Sottofondi dei luoghi: assets/ambient/<gr|cz|be|it>.mp3. Per cambiarne uno basta sostituire il file.
   Musiche di dominio pubblico: Karagouna (danza greca), tema della Moldava (Smetana), Reuzelied (canto fiammingo), Santa Lucia (Napoli). */
(() => {
  "use strict";
  let ctx = null, out, on = false, eng, sea, talk = null, queue = null, duck = 1, last = [0, 0.5], here = null, amb = null; const bank = new Map();
  function engine(c, dest) { // turbina sentita dalla cabina: rombo, soffio d'aria, fischio
    const len = c.sampleRate * 4, brown = c.createBuffer(1, len, c.sampleRate), white = c.createBuffer(1, len, c.sampleRate), b = brown.getChannelData(0), w = white.getChannelData(0); let l = 0;
    for (let i = 0; i < len; i++) { const r = Math.random() * 2 - 1; w[i] = r; l = (l + 0.03 * r) / 1.03; b[i] = l * 7; }
    for (let i = 0; i < 4000; i++) { const k = i / 4000; b[i] = b[i] * k + b[len - 4000 + i] * (1 - k); } // giunta morbida
    const bus = c.createGain(); bus.gain.value = 0; bus.connect(dest);
    const noise = (buf, type, f, q, g) => { const s = c.createBufferSource(), k = c.createBiquadFilter(), a = c.createGain(); s.buffer = buf; s.loop = true; s.loopEnd = 4 - 4000 / c.sampleRate; k.type = type; k.frequency.value = f; k.Q.value = q; a.gain.value = g; s.connect(k).connect(a).connect(bus); s.start(0, Math.random() * 2); return k; };
    const rumble = noise(brown, "lowpass", 180, 0.7, 1.15), body = noise(brown, "bandpass", 420, 0.6, 1.5), roar = noise(white, "bandpass", 900, 0.45, 0.13), air = noise(white, "highpass", 3800, 0.3, 0.012);
    const wob = c.createOscillator(), depth = c.createGain(); wob.frequency.value = 0.9; depth.gain.value = 26; wob.connect(depth).connect(rumble.frequency); wob.start();
    const tones = [[88, 0.05, "sawtooth"], [176.7, 0.02, "sawtooth"], [1240, 0.0075, "sine"], [1253, 0.0065, "sine"], [2486, 0.0028, "sine"]].map(([f, g, type]) => { const o = c.createOscillator(), k = c.createBiquadFilter(), a = c.createGain(); o.type = type; o.frequency.value = f; k.type = "lowpass"; k.frequency.value = f < 500 ? 420 : 6000; a.gain.value = g; o.connect(k).connect(a).connect(bus); o.start(); return [o, f]; });
    return (level, pitch, t = 0.16) => { const n = c.currentTime; bus.gain.setTargetAtTime(level * 0.27, n, t); body.frequency.setTargetAtTime(240 + 340 * pitch, n, t); roar.frequency.setTargetAtTime(380 + 1100 * pitch, n, t); air.frequency.setTargetAtTime(5200 - 1600 * pitch, n, t); tones.forEach(([o, f]) => o.frequency.setTargetAtTime(f * (0.45 + 0.62 * pitch), n, t * 1.6)); };
  }
  function build() {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    ctx = new A(); out = ctx.createGain(); out.gain.value = 0; const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -9; limit.ratio.value = 8; out.connect(limit).connect(ctx.destination);
    eng = engine(ctx, out);
    const s = burstSrc(4, true), f = ctx.createBiquadFilter(), swell = ctx.createGain(), lfo = ctx.createOscillator(), d = ctx.createGain(); sea = ctx.createGain(); sea.gain.value = 0; f.type = "lowpass"; f.frequency.value = 750; swell.gain.value = 0.5; lfo.frequency.value = 0.13; d.gain.value = 0.42; lfo.connect(d).connect(swell.gain); lfo.start(); s.connect(f).connect(swell).connect(sea).connect(out); s.start();
    return true;
  }
  function burstSrc(sec, loop) { const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(); s.buffer = b; s.loop = !!loop; return s; }
  const ease = (p, v, t) => p.setTargetAtTime(v, ctx.currentTime, t);
  function note(f, at, len, vol, type = "sine") { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.05); }
  function burst(at, len, f, vol, type = "bandpass") { const s = burstSrc(len), k = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + at; k.type = type; k.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(k).connect(g).connect(out); s.start(t); }
  function load(name) { if (!bank.has(name)) bank.set(name, fetch(SITE.base + (TUNES.includes(name) ? "ambient/" : "voice/") + name + ".mp3").then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).catch(() => null)); return bank.get(name); }
  const TUNES = ["gr", "cz", "be", "it"], LOUD = 0.2; // volume dei sottofondi musicali
  const dim = (v) => { duck = v; if (!ctx) return; eng(last[0] * duck, last[1], 0.25); if (amb && amb.s) ease(amb.g.gain, LOUD * duck, 0.4); }; // mentre parla la hostess tutto si abbassa
  function tune(k) { // un solo sottofondo alla volta, entra ed esce in dissolvenza
    if (amb && amb.k === k) return; if (amb) { const a = amb; amb = null; ease(a.g.gain, 0, 0.35); if (a.s) a.s.stop(ctx.currentTime + 2); }
    if (!k) return; const me = (amb = { k, g: ctx.createGain() }); me.g.gain.value = 0; me.g.connect(out);
    load(k).then((buf) => { if (!buf || amb !== me) return; const s = (me.s = ctx.createBufferSource()); s.buffer = buf; s.loop = true; s.loopStart = 0.15; s.loopEnd = buf.duration - 0.35; s.connect(me.g); s.start(0, 0.15); ease(me.g.gain, LOUD * duck, 0.7); }); // il file ripete il suo inizio in coda: il giro non si sente
  }
  function around() { if (!ctx) return; ease(sea.gain, on && here === "mu" ? 0.16 : 0, 0.8); tune(on && TUNES.includes(here) ? here : null); }
  /* I browser permettono l'audio solo dopo un clic, un tocco o un tasto: chi parte scorrendo vola in silenzio e il suono entra alla prima azione. */
  let acted = false, wish = false; const locked = () => !(navigator.userActivation ? navigator.userActivation.hasBeenActive : acted);
  for (const n of ["pointerup", "touchend", "click", "keydown"]) addEventListener(n, () => { acted = true; if (wish && !locked()) { wish = false; if (!SITE.mute) SOUND.set(true); } }, { capture: true, passive: true });
  window.SOUND = {
    get on() { return on; },
    set(v) { wish = v && locked(); if (wish) return false; if (v && !ctx && !build()) return false; on = v; if (!ctx) return on; ctx.resume(); ease(out.gain, v ? 0.85 : 0, 0.1); if (v) load(SITE.lang + "-takeoff"); else this.hush(); around(); document.dispatchEvent(new Event("site:sound")); return on; },
    fly(level, pitch = 0.5) { if (level === last[0] && pitch === last[1]) return; last = [level, pitch]; if (ctx) eng(on ? level * duck : 0, pitch); },
    chime() { if (!on) return; for (const [f, at] of [[784, 0], [622, 0.42]]) { note(f, at, 1.5, 0.2); note(f * 2, at, 0.8, 0.035); note(f * 3.01, at, 0.35, 0.012); } },
    say(name, done, started) { // campanello, poi annuncio; se la hostess sta già parlando, aspetta
      if (!on) return; if (talk) { queue = [name, done, started]; return; }
      const me = (talk = {}); this.chime(); dim(0.3); const file = SITE.lang + "-" + name; const at = ctx.currentTime + 1.15;
      const end = () => { if (talk !== me) return; talk = null; dim(1); if (done) done(); if (queue) { const q = queue; queue = null; this.say(...q); } };
      load(file).then((buf) => { if (talk !== me) return; if (!buf) return void setTimeout(end, 1500); const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; g.gain.value = 0.95; s.connect(g).connect(out); s.onended = end; const when = Math.max(at, ctx.currentTime); s.start(when); if (started) setTimeout(() => talk === me && started(), (when - ctx.currentTime) * 1000); me.src = s; me.gain = g; });
    },
    hush() { queue = null; if (!talk) return; const m = talk; talk = null; dim(1); if (m.src) { ease(m.gain.gain, 0, 0.08); m.src.onended = null; try { m.src.stop(ctx.currentTime + 0.4); } catch { /* non ancora partito */ } } },
    tap() { if (!on) return; note(900, 0, 0.09, 0.08); note(1350, 0.03, 0.08, 0.05); },
    buckle() { if (!on) return; burst(0, 0.035, 3200, 0.5); note(1900, 0, 0.05, 0.12, "triangle"); burst(0.07, 0.05, 1500, 0.6); note(320, 0.07, 0.09, 0.3, "triangle"); },
    stamp() { if (!on) return; note(95, 0, 0.16, 0.5); burst(0, 0.07, 700, 0.35, "lowpass"); },
    tear() { if (!on) return; for (let i = 0; i < 9; i++) burst(i * 0.045, 0.07, 2600 + i * 260, 0.22); },
    place(k, next) { here = k; around(); if (ctx && on && TUNES.includes(next)) load(next); } // sottofondo del luogo; next = da scaricare in anticipo
  };
  document.addEventListener("visibilitychange", () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
})();
