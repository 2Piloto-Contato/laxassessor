/* Laxassessor: a voz do Lax (síntese de fala do próprio aparelho, em português).
   Duas vozes: "animado" (mais agudo e rápido) e "tranquilo" (mais grave e calmo).
   LaxVoice.mouth(t) devolve quanto a boca deve abrir agora (0 a 1), para o Lax "falar". */
(function () {
  const synth = window.speechSynthesis;
  const KEY = "lax.voice";
  const def = { mode: "animado", quotes: false, keepListening: false };
  let cfg = def;
  try { cfg = Object.assign({}, def, JSON.parse(localStorage.getItem(KEY) || "{}")) } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)) } catch (e) {} };

  const PROFILES = {
    animado: { label: "Lax Animado", pitch: 1.45, rate: 1.1, pick: 0 },
    tranquilo: { label: "Lax Tranquilo", pitch: 0.8, rate: 0.93, pick: 1 }
  };
  let voices = [];
  const load = () => {
    if (!synth) return;
    const all = synth.getVoices();
    const pt = all.filter(v => /^pt/i.test(v.lang));
    voices = pt.filter(v => /pt[-_]BR/i.test(v.lang)).concat(pt.filter(v => !/pt[-_]BR/i.test(v.lang)));
  };
  if (synth) { load(); synth.addEventListener?.("voiceschanged", load) }

  let speaking = false, lastBoundary = 0, endTimer = null;
  const clean = s => String(s).replace(/›/g, ",").replace(/[“”"]/g, "").replace(/\s+/g, " ").trim();

  function speak(text, opts = {}) {
    if (!synth || cfg.mode === "off" || !text) { opts.onEnd && opts.onEnd(); return false }
    synth.cancel();
    const p = PROFILES[cfg.mode] || PROFILES.animado;
    const u = new SpeechSynthesisUtterance(clean(text));
    u.lang = "pt-BR"; u.pitch = p.pitch; u.rate = p.rate;
    const v = voices[Math.min(p.pick, voices.length - 1)];
    if (v) u.voice = v;
    u.onstart = () => { speaking = true; lastBoundary = performance.now() / 1000; opts.onStart && opts.onStart() };
    u.onboundary = () => { lastBoundary = performance.now() / 1000 };
    const done = () => { if (!speaking && !endTimer) return; speaking = false; clearTimeout(endTimer); endTimer = null; opts.onEnd && opts.onEnd() };
    u.onend = done; u.onerror = done;
    // alguns aparelhos não avisam o fim: segurança pelo tamanho do texto
    endTimer = setTimeout(done, 1500 + clean(text).length * 95 / p.rate);
    synth.speak(u); return true;
  }

  window.LaxVoice = {
    get mode() { return cfg.mode },
    set mode(m) { cfg.mode = m; save(); if (m === "off") stop() },
    get quotes() { return cfg.quotes }, set quotes(b) { cfg.quotes = !!b; save() },
    get keepListening() { return cfg.keepListening }, set keepListening(b) { cfg.keepListening = !!b; save() },
    available: !!synth,
    profiles: PROFILES,
    speak, stop,
    get speaking() { return speaking },
    mouth(t) {
      if (!speaking) return 0;
      const now = performance.now() / 1000, fresh = now - lastBoundary < 0.4 ? 1 : 0.55;
      return Math.max(0, Math.min(1, (0.25 + 0.75 * Math.abs(Math.sin(now * 11.5)) * (0.6 + 0.4 * Math.sin(now * 3.1))) * fresh));
    }
  };
  function stop() { if (synth) synth.cancel(); speaking = false; clearTimeout(endTimer); endTimer = null }
})();
