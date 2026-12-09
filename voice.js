/* Laxassessor: a voz do Lax (síntese de fala do próprio aparelho, em português).
   Sem distorcer o tom (é isso que deixa a voz robótica): cada modo escolhe a voz mais
   natural instalada e muda só o ritmo. "natural" = conversa normal; "tranquila" = calma, pausada.
   O texto é dito frase por frase, com pausas, e valores em reais viram fala ("30 reais e 50 centavos").
   Modo "lax" (padrão): a voz oficial do Lax, gravada uma vez (voz/*.mp3, catálogo em falas.js).
   Ele só fala as frases prontas de cada situação; o resto (valores, nomes) fica escrito no balão.
   LaxVoice.mouth(t) devolve quanto a boca deve abrir agora (0 a 1), para o Lax "falar". */
(function () {
  const synth = window.speechSynthesis;
  const KEY = "lax.voice";
  const def = { mode: "lax", talk: "discreto", quotes: false, keepListening: false, pick: {}, ai: false, cloud: false };
  let cfg = def;
  try { cfg = Object.assign({}, def, JSON.parse(localStorage.getItem(KEY) || "{}")) } catch (e) {}
  if (cfg.mode === "animado") cfg.mode = "natural";          // modos antigos
  if (cfg.mode === "tranquilo") cfg.mode = "tranquila";
  cfg.pick = cfg.pick || {};
  /* a voz oficial do Lax começa ligada para todo mundo, uma vez; depois vale o que a pessoa escolher em Ajustes › Voz */
  if (!cfg.v3) { cfg.mode = "lax"; cfg.v2 = cfg.v3 = 1; try { localStorage.setItem(KEY, JSON.stringify(cfg)) } catch (e) {} }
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
    if (cfg.mode === "lax") { const c = clip(opts.fala, opts); if (!c && opts.onEnd) opts.onEnd(); return !!c }
    if (cfg.mode === "off" || !text) { opts.onEnd && opts.onEnd(); return false }
    const srv = server();
    if (cfg.cloud && srv && cloudOk()) { cloudSpeak(srv, text, opts); return true }   // voz ElevenLabs, pelo servidor do Lax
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
  /* servidor fora do ar ou créditos da voz acabaram: usa a voz do aparelho por um tempo, sem ficar esperando a cada frase */
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate() };
  let cloudFails = 0, cloudPauseTill = 0, failTok = -1;
  const cloudOk = () => { try { if (localStorage.getItem("lax.vozCota") == today()) return false } catch (e) {} return Date.now() >= cloudPauseTill };
  async function getAudio(srv, text) {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 7000);
    try {
      const r = await fetch(srv + "/tts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }), signal: ac.signal });
      if (!r.ok) {
        let code = ""; try { code = (await r.json()).code || "" } catch (e) {}
        if (code == "quota") { try { localStorage.setItem("lax.vozCota", today()) } catch (e) {} window.laxErr && window.laxErr("voz: sem créditos na nuvem", "aviso") }
        throw new Error("tts " + r.status);
      }
      const b = await r.arrayBuffer(); cloudFails = 0; return b;
    } catch (e) {
      if (failTok !== token && (failTok = token, ++cloudFails >= 3)) {   cloudFails = 0; cloudPauseTill = Date.now() + 10 * 60e3; window.laxErr && window.laxErr("voz: servidor não respondeu 3 vezes", "aviso") }   // conta uma falha por frase, não por pedaço
      throw e;
    } finally { clearTimeout(to) }
  }
  async function cloudSpeak(srv, text, opts) {
    stop(); const my = token, parts = chunks(text);
    if (!parts.length) { opts.onEnd && opts.onEnd(); return }
    if (nat() && !natOff) {
      try {
        const audios = parts.map(t => { const a = getAudio(srv, t); a.catch(() => {}); return a }); let started = false;   // .catch: se parar no meio, os pedidos que sobraram não viram erro solto
        for (const a of audios) {
          const data = await a; if (my !== token) return;
          if (!started) { started = true; opts.onStart && opts.onStart() }
          if (!(await natPlay({ b64: b64(data) }, opts, my))) throw new Error("iPhone não tocou");
          if (my !== token) return;
        }
        opts.onEnd && opts.onEnd(); return;
      } catch (e) {
        if (my !== token) return;
        console.warn("voz do servidor falhou, usando a do aparelho", e);
        return systemSpeak(text, opts);
      }
    }
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") await actx.resume();
      if (!an) { an = actx.createAnalyser(); an.fftSize = 512; an.connect(actx.destination); buf = new Uint8Array(an.fftSize) }
      const audios = parts.map(t => { const a = getAudio(srv, t); a.catch(() => {}); return a });   // pede tudo de uma vez, toca em ordem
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

  /* ---- voz do Lax gravada: sorteia uma frase da situação, sem repetir as últimas ---- */
  /* fora do modo discreto ficam só no comunicativo: saudações, despedidas, dicas, bordões */
  const CHATTY = /^(ola|volta|tchau|dica|marca|seq|gasto_peq|retro|processando|geral|humor|reflexao|curiosidade|compras|negocio)$/;
  /* as últimas frases de cada grupo ficam guardadas: nem depois de fechar e abrir o app ele repete a mesma */
  const recent = (() => { try { return JSON.parse(localStorage.getItem("lax.falaRec")) || {} } catch (e) { return {} } })(), clips = {};
  /* id = "grupo" (qualquer frase) ou "grupo#1,3" (só essas frases do grupo, contando de 1) */
  function clipPick(full) {
    const [id, only] = String(full).split("#"), L = (window.LaxFalas || {})[id]; if (!L || !L.length) return null;
    const pool = only ? only.split(",").map(n => +n - 1).filter(i => L[i]) : L.map((x, i) => i); if (!pool.length) return null;
    const r = recent[id] || (recent[id] = []), lim = Math.min(5, pool.length - 1), last = r.slice(Math.max(0, r.length - lim));
    const c = pool.filter(i => !lim || !last.includes(i)), i = c[Math.floor(Math.random() * c.length)];
    r.push(i); if (r.length > 8) r.shift();
    try { localStorage.setItem("lax.falaRec", JSON.stringify(recent)) } catch (e) {}
    return { id, emo: L[i][0], text: L[i][1], file: L[i][2] };
  }
  function clip(id, opts = {}) {
    if (!id || cfg.mode === "off" || (cfg.talk !== "comunicativo" && CHATTY.test(String(id).split("#")[0]) && !opts.force)) return null;
    const p = clipPick(id); if (!p) return null;
    playClip(p, opts); return p;
  }
  /* iPhone: o som só pode começar dentro de um toque. A resposta chega depois (o microfone é assíncrono),
     então a cada toque o áudio é "destravado": o AudioContext volta a rodar e um <audio> fica liberado
     como reserva. E "playback" faz a voz tocar mesmo com a chave de silencioso ligada (iOS 17+). */
  try { if (navigator.audioSession) navigator.audioSession.type = "playback" } catch (e) {}
  const nat = () => { const N = window.LaxNative; return N && N.platform === "ios" && N.playAudio ? N : null };
  let natOff = false;
  const getCtx = () => (actx = actx || new (window.AudioContext || window.webkitAudioContext)());
  let el = null, elOk = false;
  const unlock = () => {
    if (nat() && !natOff) return;   // app do iPhone: a fala toca pelo próprio iPhone, não precisa destravar a página
    try {
      const a = getCtx();
      if (a.state !== "running") { a.resume().catch(() => {}); const b = a.createBuffer(1, 1, 22050), s = a.createBufferSource(); s.buffer = b; s.connect(a.destination); s.start(0) }
    } catch (e) {}
    if (!elOk) {
      try {
        el = el || new Audio(); el.muted = true; el.src = "voz/ouvindo_3.mp3";
        const pr = el.play(); if (pr) pr.then(() => { if (el.muted) { el.pause(); el.muted = false } elOk = true }).catch(() => {});
      } catch (e) {}
    }
  };
  for (const ev of ["touchend", "pointerup", "click", "keydown"]) window.addEventListener(ev, unlock, { capture: true, passive: true });
  const running = async () => {
    const a = getCtx(); if (a.state === "running") return true;
    try { await Promise.race([a.resume(), new Promise(r => setTimeout(r, 300))]) } catch (e) {}
    return a.state === "running";
  };
  /* reserva: toca pelo <audio> destravado (a boca mexe pelo ritmo, sem medir volume) */
  function playEl(p, opts, my) {
    if (!el) { el = new Audio() }
    el.muted = false; el.src = "voz/" + p.file;
    let fired = false;
    const done = () => { if (fired) return; fired = true; clearInterval(beat); if (my !== token) return; speaking = false; opts.onEnd && opts.onEnd() };
    const beat = setInterval(() => { lastBoundary = performance.now() / 1000 }, 200);
    el.onended = done; el.onerror = done;
    const pr = el.play(); speaking = true; opts.onStart && opts.onStart();
    if (pr) pr.catch(e => { console.warn("iPhone bloqueou o som", e); done() });
  }
  /* app do iPhone: a fala toca pelo próprio iPhone (AVAudioPlayer). A boca mexe pelo ritmo.
     Se o app for de uma versão sem isso, cai no som da página. */
  function natPlay(o, opts, my) {
    const N = nat(); speaking = true;
    const beat = setInterval(() => { lastBoundary = performance.now() / 1000 }, 200);
    return N.playAudio(o).then(() => { clearInterval(beat); if (my === token) speaking = false; return true },
      e => { clearInterval(beat); if (my === token) speaking = false; console.warn("voz pelo iPhone falhou", e); if (/not implemented|não implementad/i.test(String(e && e.message))) natOff = true; return false });
  }
  const b64 = ab => { const u = new Uint8Array(ab); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s) };
  async function playClip(p, opts) {
    stop(); const my = token;
    if (nat() && !natOff) {
      opts.onStart && opts.onStart();
      const ok = await natPlay({ file: "voz/" + p.file }, opts, my);
      if (my !== token) return;
      if (ok) { opts.onEnd && opts.onEnd(); return }
    }
    try {
      getCtx();
      if (!(await running())) { if (my === token) playEl(p, opts, my); return }
      if (!an) { an = actx.createAnalyser(); an.fftSize = 512; an.connect(actx.destination); buf = new Uint8Array(an.fftSize) }
      const data = await (clips[p.file] || (clips[p.file] = fetch("voz/" + p.file).then(r => { if (!r.ok) throw new Error("fala " + r.status); return r.arrayBuffer() }).then(b => actx.decodeAudioData(b))));
      if (my !== token) return;
      await new Promise(res => {
        src = actx.createBufferSource(); src.buffer = data; src.connect(an);
        src.onended = res; cloudOn = true; src.start();
        opts.onStart && opts.onStart();
      });
      if (my !== token) return;
      cloudOn = false; opts.onEnd && opts.onEnd();
    } catch (e) {
      delete clips[p.file]; cloudOn = false; console.warn("fala gravada falhou", e);
      if (my === token) opts.onEnd && opts.onEnd();
    }
  }

  function stop() { token++; cloudOn = false; if (nat() && !natOff && speaking) window.LaxNative.stopAudio(); if (el && !el.paused && !el.muted) { try { el.pause() } catch (e) {} } if (src) { try { src.onended = null; src.stop() } catch (e) {} src = null } window.LaxAI && window.LaxAI.stop(); if (synth) synth.cancel(); speaking = false; clearTimeout(endTimer) }

  window.LaxVoice = {
    get mode() { return cfg.mode },
    set mode(m) { cfg.mode = m; save(); if (m === "off") stop() },
    get quotes() { return cfg.quotes }, set quotes(b) { cfg.quotes = !!b; save() },
    get ai() { return cfg.ai }, set ai(b) { cfg.ai = !!b; save() },
    get cloud() { return cfg.cloud }, set cloud(b) { cfg.cloud = !!b; save() },
    get talk() { return cfg.talk }, set talk(t) { cfg.talk = t === "comunicativo" ? "comunicativo" : "discreto"; save() },
    clip, chatty: id => CHATTY.test(id),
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
