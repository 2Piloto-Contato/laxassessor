/* Laxassessor: voz de IA do Lax, gratuita, que roda dentro do próprio aparelho.
   Usa o Piper (modelo de voz neural aberto, licença MIT) em português do Brasil, com o
   ONNX Runtime em WebAssembly. Não precisa de conta nem de chave e não envia o que o Lax fala
   pra nenhum servidor. Na primeira vez baixa ~80 MB (voz + motor), depois fica guardado.
   API: LaxAI.state ('off'|'loading'|'ready'|'error'), LaxAI.enable(onProgress), LaxAI.speak(text, style, {onStart,onEnd}),
        LaxAI.stop(), LaxAI.level() (volume atual 0..1, para a boca), LaxAI.cached() */
(function () {
  /* No app de celular (Android/iOS) o motor da voz (código e WebAssembly) vai DENTRO do app,
     montado pelo mobile/build-web.js: a Apple não aceita app que baixa código para rodar (regra 2.5.2).
     De fora vêm só arquivos de dados (a pronúncia e a voz), e cada um é conferido pela impressão
     digital (SHA-256) antes de ser usado. No site, o motor continua vindo do jsDelivr, na versão fixa. */
  const CDN_ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/";
  const CDN_PHON = "https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize";
  const LOCAL = !!window.LaxNative, HERE = new URL("vendor/voz-ia/", location.href).href;
  const ORT = LOCAL ? HERE : CDN_ORT;
  const PHON = LOCAL ? HERE + "piper_phonemize" : CDN_PHON;
  const PHON_DATA = CDN_PHON + ".data";   // 18 MB de dados do espeak: vem de fora, conferido
  /* impressões digitais dos arquivos que vêm de fora. null = ainda não conferido (o arquivo é usado sem conferir) */
  const SHA = {
    [PHON_DATA]: "29f1025eb23a5b5c192cd14a6efbce4509402ff265405072ee6f7d1a09b78f8c",
    voz: null,       // pt_BR-faber-medium.onnx: preencher (veja mobile/README ou o PR)
    vozJson: null    // pt_BR-faber-medium.onnx.json
  };
  const PATH = "/resolve/main/pt/pt_BR/faber/medium/pt_BR-faber-medium.onnx";
  const MIRRORS = ["https://huggingface.co/rhasspy/piper-voices" + PATH, "https://huggingface.co/diffusionstudio/piper-voices" + PATH];
  let VOICE = MIRRORS[0];
  const CACHE = "lax-voz-ia-v1";
  /* estilo: lengthScale > 1 fala mais devagar; noise dá variação natural na entonação */
  const STYLE = {
    natural: { length: 0.97, noise: 0.667, noiseW: 0.85 },
    tranquila: { length: 1.2, noise: 0.6, noiseW: 0.7 }
  };

  let phonData = null, state = "off", ort = null, session = null, config = null, ctx = null, analyser = null, srcs = [], token = 0, buf = null;
  const listeners = new Set();
  const setState = s => { state = s; listeners.forEach(f => f(s)) };

  const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, "0")).join("");
  async function check(buf, sha, url, cache) {
    if (!sha || !(crypto && crypto.subtle)) return buf;
    if (hex(await crypto.subtle.digest("SHA-256", buf)) === sha) return buf;
    if (cache) try { await cache.delete(url) } catch (e) {}
    throw new Error("arquivo diferente do esperado: " + url.split("/").pop());
  }
  /* arquivo grande com cache permanente e progresso. Com sha, confere antes de usar (também o que veio do cache) */
  async function fetchCached(url, onProgress, label, sha) {
    let cache = null;
    try { cache = await caches.open(CACHE) } catch (e) {}
    if (cache) { const hit = await cache.match(url); if (hit) { const b = await hit.arrayBuffer(); try { return await check(b, sha, url, cache) } catch (e) { console.warn("voz IA:", e) } } }
    const res = await fetch(url, { mode: "cors" });
    if (!res.ok) throw new Error("download " + res.status);
    const total = +res.headers.get("content-length") || 0, reader = res.body.getReader(), parts = []; let got = 0;
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      parts.push(value); got += value.length; onProgress && onProgress(label, got, total);
    }
    const blob = new Blob(parts), buf = await check(await blob.arrayBuffer(), sha, url, null);
    if (cache) try { await cache.put(url, new Response(blob)) } catch (e) {}
    return buf;
  }
  const loadScript = u => new Promise((ok, no) => { const s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s) });

  async function enable(onProgress) {
    if (state === "ready") return true;
    if (state === "loading") return new Promise(ok => { const f = s => { if (s !== "loading") { listeners.delete(f); ok(s === "ready") } }; listeners.add(f) });
    setState("loading");
    try {
      ort = await import(ORT + "esm/ort.wasm.min.js"); ort = ort.default || ort;
      ort.env.wasm.wasmPaths = ORT; ort.env.wasm.numThreads = 1;
      if (!window.createPiperPhonemize) await loadScript(PHON + ".js");
      // aquece o arquivo de dados do fonetizador (18 MB) no cache, com progresso
      phonData = await fetchCached(PHON_DATA, onProgress, "pronúncia", SHA[PHON_DATA]);
      let model = null, err = null;
      for (const m of MIRRORS) {   // se um endereço falhar, tenta o espelho
        try { VOICE = m; config = JSON.parse(new TextDecoder().decode(await fetchCached(VOICE + ".json", null, "config", SHA.vozJson))); model = await fetchCached(VOICE, onProgress, "voz", SHA.voz); break }
        catch (e) { err = e }
      }
      if (!model) throw err;
      session = await ort.InferenceSession.create(model, { executionProviders: ["wasm"] });
      setState("ready"); return true;
    } catch (e) { console.warn("voz IA:", e); setState("error"); return false }
  }

  /* texto -> fonemas (espeak-ng em português do Brasil) */
  async function phonemes(text) {
    if (!phonData) phonData = await fetchCached(PHON_DATA, null, "", SHA[PHON_DATA]);
    return new Promise((resolve, reject) => {
      window.createPiperPhonemize({
        print: d => { try { resolve(JSON.parse(d).phoneme_ids) } catch (e) { reject(e) } },
        printErr: m => reject(new Error(m)),
        locateFile: u => u.endsWith(".wasm") ? PHON + ".wasm" : u.endsWith(".data") ? PHON_DATA : u,
        getPreloadedPackage: () => phonData.slice(0)
      }).then(m => m.callMain(["-l", config.espeak.voice, "--input", JSON.stringify([{ text }]), "--espeak_data", "/espeak-ng-data"])).catch(reject);
    });
  }
  async function synth(text, style) {
    const st = STYLE[style] || STYLE.natural, ids = await phonemes(text);
    const feeds = {
      input: new ort.Tensor("int64", BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
      input_lengths: new ort.Tensor("int64", BigInt64Array.from([BigInt(ids.length)]), [1]),
      scales: new ort.Tensor("float32", Float32Array.from([st.noise, st.length, st.noiseW]), [3])
    };
    if (config.num_speakers > 1) feeds.sid = new ort.Tensor("int64", BigInt64Array.from([0n]), [1]);
    const out = await session.run(feeds), pcm = out.output.data;
    let peak = 0; for (const x of pcm) peak = Math.max(peak, Math.abs(x));
    if (peak > 0) { const g = Math.min(4, 0.85 / peak); for (let i = 0; i < pcm.length; i++) pcm[i] *= g }   // volume parecido com a voz do aparelho
    return pcm;
  }

  /* áudio: o iPhone só libera som depois de um toque, então destrava no primeiro toque */
  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC(); analyser = ctx.createAnalyser(); analyser.fftSize = 512; analyser.connect(ctx.destination);
      buf = new Float32Array(analyser.fftSize);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const unlock = () => { const c = audio(); if (c) { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0) } };
  addEventListener("pointerdown", unlock, { capture: true });

  let speaking = false;
  /* fala frase por frase: enquanto uma toca, a próxima já está sendo gerada */
  async function speak(text, style, opts = {}) {
    if (state !== "ready") return false;
    stop(); const my = ++token, c = audio(); if (!c) return false;
    const parts = (text.match(/[^.!?…]+[.!?…]*/g) || [text]).map(s => s.trim()).filter(Boolean);
    const pause = (STYLE[style] || STYLE.natural) === STYLE.tranquila ? 0.32 : 0.16;
    let at = 0, started = false, pending = synth(parts[0], style);
    try {
      for (let i = 0; i < parts.length; i++) {
        const pcm = await pending; if (my !== token) return true;
        if (i + 1 < parts.length) pending = synth(parts[i + 1], style);
        const ab = c.createBuffer(1, pcm.length, config.audio.sample_rate); ab.copyToChannel(pcm, 0);
        const s = c.createBufferSource(); s.buffer = ab; s.connect(analyser);
        at = Math.max(at, c.currentTime + 0.03); s.start(at); srcs.push(s);
        if (!started) { started = true; speaking = true; opts.onStart && opts.onStart() }
        at += ab.duration + pause;
        if (i === parts.length - 1) s.onended = () => { if (my === token) { speaking = false; srcs = []; opts.onEnd && opts.onEnd() } };
      }
    } catch (e) { console.warn("voz IA:", e); speaking = false; if (my === token) opts.onEnd && opts.onEnd(); return false }
    return true;
  }
  function stop() { token++; speaking = false; for (const s of srcs) { try { s.onended = null; s.stop() } catch (e) {} } srcs = [] }
  function level() {
    if (!speaking || !analyser) return 0;
    analyser.getFloatTimeDomainData(buf); let s = 0; for (const x of buf) s += x * x;
    return Math.min(1, Math.sqrt(s / buf.length) * 5);
  }
  async function cached() { try { const c = await caches.open(CACHE); for (const m of MIRRORS) if (await c.match(m)) return true; return false } catch (e) { return false } }

  window.LaxAI = { _synth: synth, get state() { return state }, enable, speak, stop, level, cached, get speaking() { return speaking }, on: f => listeners.add(f) };
  // se a voz já foi baixada antes e a pessoa escolheu usar, carrega sozinho
  try { if (JSON.parse(localStorage.getItem("lax.voice") || "{}").ai) cached().then(ok => ok && enable()) } catch (e) {}
})();
