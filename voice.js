/* Laxassessor: a voz do Lax (síntese de fala do próprio aparelho, em português).
   Sem distorcer o tom (é isso que deixa a voz robótica): cada modo escolhe a voz mais
   natural instalada e muda só o ritmo. "natural" = conversa normal; "tranquila" = calma, pausada.
   O texto é dito frase por frase, com pausas, e valores em reais viram fala ("30 reais e 50 centavos").
   LaxVoice.mouth(t) devolve quanto a boca deve abrir agora (0 a 1), para o Lax "falar". */
(function () {
  const synth = window.speechSynthesis;
  const KEY = "lax.voice";
  const def = { mode: "natural", quotes: false, keepListening: false, pick: {}, ai: false, cloud: false };
  let cfg = def;
  try { cfg = Object.assign({}, def, JSON.parse(localStorage.getItem(KEY) || "{}")) } catch (e) {}
  if (cfg.mode === "animado") cfg.mode = "natural";          // modos antigos
  if (cfg.mode === "tranquilo") cfg.mode = "tranquila";
  cfg.pick = cfg.pick || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)) } catch (e) {} };

  const PROFILES = {
    natural: { label: "Natural", rate: 1.02, pitch: 1.0, gap: 140 },
    tranquila: { label: "Tranquila", rate: 0.88, pitch: 0.98, gap: 380 }
  };

  /* vozes "de brinquedo" do iPhone/Mac e vozes antigas: soam robóticas */
  const NOVELTY = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|wobble|eddy|flo|grandma|grandpa|jester|organ|reed|rocko|sandy|shelley|superstar|trinoids|whisper|zarvox|good news|junior|ralph|fred|kathy|espeak|compact)\b/i;
  const score = v => {
    const n = v.name || ""; let s = 0;
    if (/pt[-_]BR/i.test(v.lang)) s += 30; else if (/^pt/i.test(v.lang)) s += 10;
    if (/natural|neural|online/i.test(n)) s += 25;
    if (/premium|enhanced|aprimorad|melhorad|siri/i.test(n)) s += 20;
    if (/google/i.test(n)) s += 14;
    if (/luciana|felipe|fernanda|francisca|antonio|thalita|camila|vitoria|ricardo|daniel/i.test(n)) s += 6;
    if (v.localService === false) s += 3;
    if (NOVELTY.test(n)) s -= 100;
    return s;
  };
  let voices = [];
  const load = () => {
    if (!synth) return;
    voices = synth.getVoices().filter(v => /^pt/i.test(v.lang) && !NOVELTY.test(v.name)).sort((a, b) => score(b) - score(a));
  };
  if (synth) { load(); synth.addEventListener?.("voiceschanged", load) }
  /* a voz de cada modo: a escolhida pela pessoa, ou a melhor; a tranquila prefere uma voz diferente da natural */
  const voiceFor = mode => {
    const chosen = voices.find(v => v.voiceURI === cfg.pick[mode]); if (chosen) return chosen;
    if (mode === "tranquila" && voices.length > 1) {
      const nat = voiceFor("natural"), best = voices[0], alt = voices.find(v => v !== nat && score(v) >= score(best) - 8);
      return alt || nat;
    }
    return voices[0];
  };

  /* texto -> fala */
  const num = s => s.replace(/\./g, "");
  const toSpeech = s => String(s)
    .replace(/R\$\s*([\d.]+),(\d{2})/g, (m, i, c) => num(i) + (num(i) === "1" ? " real" : " reais") + (c !== "00" ? " e " + (+c) + " centavos" : ""))
    .replace(/R\$\s*([\d.]+)/g, (m, i) => num(i) + " reais")
    .replace(/(\d+)%/g, "$1 por cento")
    .replace(/›/g, ",").replace(/[“”"«»]/g, "").replace(/·/g, ",")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/\s+/g, " ").trim();
  const sentences = s => (toSpeech(s).replace(/:\s/g, ". ").replace(/;\s/g, ". ").match(/[^.!?…]+[.!?…]*/g) || []).map(x => x.trim()).filter(Boolean);

  let speaking = false, lastBoundary = 0, token = 0, endTimer = null;
  function speak(text, opts = {}) {
    if (cfg.mode === "off" || !text) { opts.onEnd && opts.onEnd(); return false }
    const srv = server();
    if (cfg.cloud && srv) { cloudSpeak(srv, text, opts); return true }   // voz ElevenLabs, pelo servidor do Lax
    const AI = window.LaxAI;
    if (cfg.ai && AI && AI.state === "ready") {   // voz de IA (Piper), quando baixada
      stop(); AI.speak(toSpeech(text).replace(/:\s/g, ". "), cfg.mode, opts).then(ok => { if (!ok) systemSpeak(text, opts) }); return true;
    }
    return systemSpeak(text, opts);
  }
  function systemSpeak(text, opts) {
    if (!synth) { opts.onEnd && opts.onEnd(); return false }
    stop();
    const my = ++token, p = PROFILES[cfg.mode] || PROFILES.natural, v = voiceFor(cfg.mode), parts = sentences(text);
    if (!parts.length) { opts.onEnd && opts.onEnd(); return false }
    let i = 0, started = false;
    const finish = () => { if (my !== token) return; speaking = false; clearTimeout(endTimer); opts.onEnd && opts.onEnd() };
    const next = () => {
      if (my !== token) return;
      if (i >= parts.length) return finish();
      const u = new SpeechSynthesisUtterance(parts[i++]);
      u.lang = v ? v.lang : "pt-BR"; if (v) u.voice = v;
      /* gente não fala tudo no mesmo ritmo: frases curtas saem mais devagar, perguntas sobem um pouco no fim */
      const words = u.text.split(" ").length, q = /\?$/.test(u.text), ex = /!$/.test(u.text);
      u.rate = p.rate * (1 + (Math.random() - 0.5) * 0.06) * (words <= 3 ? 0.94 : 1);
      u.pitch = p.pitch + (q ? 0.04 : ex ? 0.03 : 0) + (Math.random() - 0.5) * 0.02;
      u.onstart = () => { speaking = true; lastBoundary = performance.now() / 1000; if (!started) { started = true; opts.onStart && opts.onStart() } };
      u.onboundary = () => { lastBoundary = performance.now() / 1000 };
      u.onend = u.onerror = () => { clearTimeout(endTimer); if (my !== token) return; speaking = false; setTimeout(next, p.gap) };
      // alguns aparelhos não avisam o fim: segurança pelo tamanho da frase
      clearTimeout(endTimer); endTimer = setTimeout(() => { if (my === token) { speaking = false; next() } }, 2500 + u.text.length * 110 / p.rate);
      synth.speak(u);
    };
    next(); return true;
  }
  /* ---- voz ElevenLabs: o servidor do Lax gera o áudio; a boca segue o volume real ---- */
  const server = () => { try { return (JSON.parse(localStorage.getItem("lax.server") || "{}").url || "").replace(/\/+$/, "") } catch (e) { return "" } };
  let actx = null, an = null, src = null, buf = null, cloudOn = false;
  const chunks = t => { const out = []; let cur = ""; for (const s of sentences(t)) { if ((cur + " " + s).length > 380 && cur) { out.push(cur); cur = s } else cur = (cur + " " + s).trim() } if (cur) out.push(cur); return out.map(c => c.slice(0, 400)) };
  async function getAudio(srv, text) {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 7000);
    try {
      const r = await fetch(srv + "/tts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }), signal: ac.signal });
      if (!r.ok) throw new Error("tts " + r.status);
      return await r.arrayBuffer();
    } finally { clearTimeout(to) }
  }
  async function cloudSpeak(srv, text, opts) {
    stop(); const my = token, parts = chunks(text);
    if (!parts.length) { opts.onEnd && opts.onEnd(); return }
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") await actx.resume();
      if (!an) { an = actx.createAnalyser(); an.fftSize = 512; an.connect(actx.destination); buf = new Uint8Array(an.fftSize) }
      const audios = parts.map(t => getAudio(srv, t));   // pede tudo de uma vez, toca em ordem
      let started = false;
      for (const a of audios) {
        const data = await actx.decodeAudioData(await a);
        if (my !== token) return;
        await new Promise(res => {
          src = actx.createBufferSource(); src.buffer = data; src.connect(an);
          src.onended = res; cloudOn = true; src.start();
          if (!started) { started = true; opts.onStart && opts.onStart() }
        });
        if (my !== token) return;
      }
      cloudOn = false; opts.onEnd && opts.onEnd();
    } catch (e) {
      cloudOn = false; if (my !== token) return;
      console.warn("voz do servidor falhou, usando a do aparelho", e);
      systemSpeak(text, opts);
    }
  }
  const cloudLevel = () => { if (!an || !cloudOn) return 0; an.getByteTimeDomainData(buf); let s = 0; for (const v of buf) s += ((v - 128) / 128) ** 2; return Math.min(1, Math.sqrt(s / buf.length) * 5) };

  function stop() { token++; cloudOn = false; if (src) { try { src.onended = null; src.stop() } catch (e) {} src = null } window.LaxAI && window.LaxAI.stop(); if (synth) synth.cancel(); speaking = false; clearTimeout(endTimer) }

  window.LaxVoice = {
    get mode() { return cfg.mode },
    set mode(m) { cfg.mode = m; save(); if (m === "off") stop() },
    get quotes() { return cfg.quotes }, set quotes(b) { cfg.quotes = !!b; save() },
    get ai() { return cfg.ai }, set ai(b) { cfg.ai = !!b; save() },
    get cloud() { return cfg.cloud }, set cloud(b) { cfg.cloud = !!b; save() },
    get keepListening() { return cfg.keepListening }, set keepListening(b) { cfg.keepListening = !!b; save() },
    available: !!synth || !!window.AudioContext,
    profiles: PROFILES,
    /* vozes instaladas, da mais natural para a menos */
    voices: () => (load(), voices.map(v => ({ id: v.voiceURI, name: v.name.replace(/\s*\(.*?\)\s*/g, " ").trim(), lang: v.lang, good: score(v) >= 44 }))),
    chosen: mode => (voiceFor(mode) || {}).voiceURI || "",
    choose(mode, id) { cfg.pick[mode] = id; save() },
    toSpeech, speak, stop,
    get speaking() { return speaking || cloudOn || !!(window.LaxAI && window.LaxAI.speaking) },
    mouth() {
      if (cloudOn) return cloudLevel();
      if (window.LaxAI && window.LaxAI.speaking) return Math.min(1, window.LaxAI.level() * 1.4);
      if (!speaking) return 0;
      const now = performance.now() / 1000, fresh = now - lastBoundary < 0.4 ? 1 : 0.6;
      return Math.max(0, Math.min(1, (0.2 + 0.8 * Math.abs(Math.sin(now * 10.5)) * (0.6 + 0.4 * Math.sin(now * 2.7))) * fresh));
    }
  };
})();
