/* LAX no app (Capacitor): ponte entre o app web e o Android/iOS.
   Roda antes de tudo no index.html do app e troca o que o navegador fazia pelo que o celular faz:
   - ouvir (reconhecimento de voz do aparelho) e falar (voz do aparelho);
   - assinatura pela Google Play ou pela App Store (plugin "Lax": LaxPlugin.java / LaxPlugin.swift);
   - digital ou rosto (BiometricPrompt no Android, Face ID / Touch ID no iPhone);
   - avisos de contas e resumo da semana como notificações agendadas no próprio celular;
   - compartilhar e salvar arquivos (backup, planilha, PDF, agenda) pela folha de compartilhar;
   - atalhos do ícone, texto compartilhado com o Lax e toques nas notificações.
   No navegador comum este arquivo nem é carregado. */
(function () {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = C.Plugins, Lax = P.Lax;
  const IOS = C.getPlatform() == "ios";
  /* ícones da barra de status: claros no tema escuro, escuros no claro. WebView antigo (antes do 140) deixa as barras no fundo escuro da abertura: aí sempre claros */
  const wv = +((navigator.userAgent.match(/Chrome\/(\d+)/) || [])[1] || 999);
  window.laxBars = dk => { try { P.SystemBars && P.SystemBars.setStyle({ style: dk || (!IOS && wv < 140) ? "DARK" : "LIGHT" }).catch(() => {}) } catch (e) {} };
  try { sessionStorage.setItem("lax.twa", "1") } catch (e) {}   // liga a assinatura (Sub.on)
  const err = (name, msg) => { const e = new Error(msg || name); e.name = name; return e };

  /* ---------------- ouvir: imita o SpeechRecognition do navegador ---------------- */
  const SRP = P.SpeechRecognition;
  let srActive = null;
  if (SRP) {
    /* o Android avisa "parou" ANTES de mandar a frase final (a última palavra, tipo "iptu", só vem nela):
       depois do "parou", espera o resultado final um pouco antes de encerrar */
    SRP.addListener("partialResults", d => { const r = srActive; if (!r || !r._t0 || !d || !d.matches || !d.matches.length) return; r._last = d.matches[0]; r._emit(false);
      if (r._stopping) { clearTimeout(r._endT); r._endT = setTimeout(() => r._end(), 150) } });
    SRP.addListener("listeningState", d => { const r = srActive; if (!r) return;
      if (d.status == "started" && !r._started) { r._started = true; r.onstart && r.onstart() }
      /* "parou" que chega logo depois de começar é o fim atrasado da escuta anterior: ignora */
      if (d.status == "stopped" && !r._stopping && r._t0 && Date.now() - r._t0 > 400) { r._stopping = true; r._endT = setTimeout(() => r._end(), 1000) } });
    /* iPhone: depois de ouvir, devolve o áudio para "tocar" no alto-falante (senão a voz do Lax sai muda) */
    const audioBack = () => { if (Lax && Lax.audioPlayback) Lax.audioPlayback().catch(() => {}) };
    class LaxSR {
      constructor() { this.lang = "pt-BR"; this.interimResults = true; this.continuous = true; this.maxAlternatives = 1; this._last = ""; this._done = false; this._started = false }
      _emit(fin) { if (this._done || !this._last) return; const x = [{ transcript: this._last, confidence: 1 }]; x.isFinal = fin; this.onresult && this.onresult({ results: [x], resultIndex: 0 }) }
      _end() { clearTimeout(this._endT); if (this._done) return; this._done = true; audioBack(); if (srActive == this) srActive = null; this._emit(false); if (this._last) { const x = [{ transcript: this._last }]; x.isFinal = true; this.onresult && this.onresult({ results: [x], resultIndex: 0 }) } this.onend && this.onend() }
      _fail(code) { audioBack(); if (this._done) return; if (this._last) return this._end(); this.onerror && this.onerror({ error: code }); this._done = true; if (srActive == this) srActive = null; this.onend && this.onend() }
      async start() {
        srActive = this;
        try {
          let p = await SRP.checkPermissions();
          if (p.speechRecognition != "granted") p = await SRP.requestPermissions();
          if (p.speechRecognition != "granted") return this._fail("not-allowed");
          if (this._done) return;
          this._t0 = Date.now();
          await SRP.start({ language: this.lang || "pt-BR", maxResults: 1, partialResults: true, popup: false });
          if (!this._started) { this._started = true; this.onstart && this.onstart() }
        } catch (e) {
          const m = String(e && e.message || e);
          this._fail(/permission/i.test(m) ? "not-allowed" : /not available|unavailable|no recognition/i.test(m) ? "no-service" : /match|speech|timeout/i.test(m) ? "no-speech" : "network");
        }
      }
      stop() { if (!this._stopping) { this._stopping = true; clearTimeout(this._endT); this._endT = setTimeout(() => this._end(), 1000) } SRP.stop().catch(() => {}) }
      abort() { this._done = true; if (srActive == this) srActive = null; SRP.stop().catch(() => {}) }
    }
    window.SpeechRecognition = window.webkitSpeechRecognition = LaxSR;
  }
  /* iPhone: escuta própria do Lax (LaxPlugin.swift). Cada escuta tem um número e o que chega de uma escuta
     antiga é ignorado. Com o plugin genérico, o fim atrasado da escuta anterior derrubava a nova logo depois
     do "Tô ouvindo" (o "Não ouvi nada" na hora) e cortava o fim das frases. */
  if (IOS && Lax && Lax.listenStart) {
    let cur = null;
    const mine = (r, d) => r && d && r._sid != null && d.session === r._sid;
    Lax.addListener("srResult", d => { const r = cur; if (!mine(r, d)) return; r._last = d.text; r._emit(false) });
    Lax.addListener("srState", d => { const r = cur; if (!mine(r, d)) return;
      if (d.status == "started" && !r._started) { r._started = true; r.onstart && r.onstart() }
      if (d.status == "stopped") { if (d.text) r._last = d.text; if (d.error && !r._last) r._fail(d.error); else r._end() } });
    class IosSR {
      constructor() { this.lang = "pt-BR"; this.interimResults = true; this.continuous = true; this.maxAlternatives = 1; this._last = ""; this._done = false; this._started = false; this._sid = null }
      _emit(fin) { if (this._done || !this._last) return; const x = [{ transcript: this._last, confidence: 1 }]; x.isFinal = fin; this.onresult && this.onresult({ results: [x], resultIndex: 0 }) }
      _end() { clearTimeout(this._endT); if (this._done) return; this._emit(true); this._done = true; if (cur == this) cur = null; this.onend && this.onend() }
      _fail(code) { clearTimeout(this._endT); if (this._done) return; if (this._last) return this._end(); this._done = true; if (cur == this) cur = null; this.onerror && this.onerror({ error: code }); this.onend && this.onend() }
      async start() {
        cur = this;
        try {
          if (SRP) { let p = await SRP.checkPermissions(); if (p.speechRecognition != "granted") p = await SRP.requestPermissions(); if (p.speechRecognition != "granted") return this._fail("not-allowed") }
          if (this._done) return;
          const r = await Lax.listenStart({ lang: this.lang || "pt-BR" });
          if (this._done) { Lax.listenAbort().catch(() => {}); return }
          if (this._sid == null) this._sid = r.session;
          if (!this._started) { this._started = true; this.onstart && this.onstart() }
        } catch (e) { this._fail(e && e.code == "busy" ? "audio-capture" : "network") }
      }
      stop() { if (this._done) return; Lax.listenStop().catch(() => {}); clearTimeout(this._endT); this._endT = setTimeout(() => this._end(), 2200) }
      abort() { this._done = true; if (cur == this) cur = null; Lax.listenAbort().catch(() => {}) }
    }
    window.SpeechRecognition = window.webkitSpeechRecognition = IosSR;
  }

  /* ---------------- falar: imita o speechSynthesis do navegador ---------------- */
  const TTS = P.TextToSpeech;
  if (TTS) {
    let voices = [], cur = null, run = 0, beat = null;
    const evs = {};
    const fire = t => (evs[t] || []).forEach(f => { try { f() } catch (e) {} });
    const loadVoices = () => TTS.getSupportedVoices().then(r => { voices = (r.voices || []).map((v, i) => ({ ...v, _i: i })); fire("voiceschanged") }).catch(() => {});
    setTimeout(loadVoices, 50);
    class Utt { constructor(t) { this.text = t || ""; this.lang = "pt-BR"; this.rate = 1; this.pitch = 1; this.volume = 1; this.voice = null } }
    const synth = {
      get speaking() { return !!cur }, pending: false, paused: false,
      getVoices: () => voices,
      addEventListener: (t, f) => { (evs[t] = evs[t] || []).push(f) }, removeEventListener: (t, f) => { evs[t] = (evs[t] || []).filter(x => x != f) },
      speak(u) {
        const my = ++run; cur = u; clearInterval(beat);
        u.onstart && u.onstart({});
        beat = setInterval(() => { if (my == run && u.onboundary) u.onboundary({}) }, 170);
        const done = ok => { if (my != run) return; clearInterval(beat); cur = null; (ok ? u.onend : u.onerror || u.onend) && (ok ? u.onend : u.onerror || u.onend)({}) };
        TTS.speak({ text: u.text, lang: u.lang || "pt-BR", rate: Math.max(0.3, Math.min(2, u.rate || 1)), pitch: u.pitch || 1, volume: u.volume == null ? 1 : u.volume,
          voice: u.voice && u.voice._i != null ? u.voice._i : undefined, queueStrategy: 0 }).then(() => done(true), () => done(false));
      },
      cancel() { run++; clearInterval(beat); cur = null; TTS.stop().catch(() => {}) },
      pause() {}, resume() {}
    };
    Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
    window.SpeechSynthesisUtterance = Utt;
  }

  /* ---------------- assinatura: imita a Digital Goods API + Payment Request ---------------- */
  if (Lax) {
    /* consultas à loja com tempo limite: se a Google Play ou a App Store não responder, o app segue e avisa, sem travar */
    const limite = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("loja não respondeu (tempo esgotado)")), ms))]);
    window.getDigitalGoodsService = async () => ({
      getDetails: async ids => (await limite(Lax.billingDetails({ ids }), 20000)).items || [],
      listPurchases: async () => (await limite(Lax.billingPurchases(), 20000)).items || []
    });
    window.PaymentRequest = class {
      constructor(methods) { this.sku = methods && methods[0] && methods[0].data && methods[0].data.sku }
      async show() {
        try { await Lax.billingBuy({ sku: this.sku }) }
        catch (e) { throw /cancel/i.test(String(e && e.message)) ? err("AbortError", "cancelado") : e }
        return { complete: async () => {} };
      }
    };
  }

  /* ---------------- digital ou rosto: imita o WebAuthn que o código do PIN usa ---------------- */
  if (Lax) {
    window.PublicKeyCredential = { isUserVerifyingPlatformAuthenticatorAvailable: () => Lax.bioAvailable().then(r => !!r.ok, () => false) };
    const auth = async title => { try { await Lax.bioAuth({ title }) } catch (e) { throw err("NotAllowedError", "não confirmou") } };
    Object.defineProperty(navigator, "credentials", { configurable: true, value: {
      create: async () => { await auth("Ativar digital no LAX"); return { rawId: crypto.getRandomValues(new Uint8Array(16)).buffer } },
      get: async () => { await auth("Abrir o LAX"); const d = new Uint8Array(37); d[32] = 5; return { response: { authenticatorData: d.buffer } } }
    } });
  }

  /* ---------------- compartilhar e salvar arquivos ---------------- */
  const Share = P.Share, FS = P.Filesystem;
  const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = () => no(r.error); r.readAsDataURL(blob) });
  async function shareFile(blob, name, title) {
    const path = "lax/" + (name || "arquivo").replace(/[^\w.\-]+/g, "-");
    const w = await FS.writeFile({ path, data: await b64(blob), directory: "CACHE", recursive: true });
    await Share.share({ title: title || name, files: [w.uri], dialogTitle: "Salvar ou enviar" });
  }
  if (Share && FS) {
    navigator.canShare = () => true;
    navigator.share = async d => {
      d = d || {};
      try {
        if (d.files && d.files.length) { const f = d.files[0]; return await shareFile(f, f.name, d.title) }
        await Share.share({ title: d.title, text: [d.text, d.url].filter(Boolean).join("\n"), dialogTitle: d.title || "Compartilhar" });
      } catch (e) { if (/cancel/i.test(String(e && e.message))) throw err("AbortError"); throw e }
    };
    /* <a download> não funciona dentro do app: vira "salvar ou enviar" */
    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      if (this.download && /^(blob|data):/.test(this.href)) {
        const name = this.download, href = this.href;
        fetch(href).then(r => r.blob()).then(b => shareFile(b, name)).catch(e => { if (!/cancel/i.test(String(e && e.message))) console.warn("salvar arquivo:", e) });
        return;
      }
      return click.call(this);
    };
  }

  /* ---------------- notificações agendadas no celular ---------------- */
  /* Android: o Voltar fecha janela aberta / volta de tela pelo app (window.laxBack); no início, minimiza */
  if (!IOS && P.App && P.App.addListener) P.App.addListener("backButton", () => {
    let done = false; try { done = !!(window.laxBack && window.laxBack()) } catch (e) {}
    if (!done && P.App.minimizeApp) P.App.minimizeApp().catch(() => {});
  });
  /* os avisos não precisam cair no minuto exato: pedir alarme "exato" faz o Android 12+ abrir a tela
     "Alarmes e lembretes" a cada agendamento (o app não tem essa permissão) */
  const LN0 = P.LocalNotifications, LN = LN0 && {
    checkPermissions: () => LN0.checkPermissions(), requestPermissions: () => LN0.requestPermissions(),
    registerActionTypes: o => LN0.registerActionTypes(o), addListener: (e, f) => LN0.addListener(e, f), cancel: o => LN0.cancel(o),
    schedule: o => LN0.schedule({ ...o, notifications: (o.notifications || []).map(n => ({ isExactNotification: false, ...n })) }) };
  let perm = "default";
  if (LN) {
    LN.checkPermissions().then(r => { perm = r.display == "granted" ? "granted" : r.display == "denied" ? "denied" : "default" }).catch(() => {});
    window.Notification = { get permission() { return perm },
      requestPermission: async () => { try { const r = await LN.requestPermissions(); perm = r.display == "granted" ? "granted" : "denied" } catch (e) { perm = "denied" } return perm } };
    LN.registerActionTypes({ types: [
      { id: "lax-conta", actions: [{ id: "paguei", title: "Já paguei" }, { id: "ver", title: "Ver contas" }] },
      { id: "lax-contas", actions: [{ id: "ver", title: "Ver contas" }] },
      { id: "lax-dia", actions: [{ id: "falar", title: "Anotar agora" }, { id: "nada", title: "Hoje não gastei" }] }] }).catch(() => {});
    LN.addListener("localNotificationActionPerformed", e => {
      const x = (e.notification && e.notification.extra) || {}, u = (e.actionId == "paguei" && x.pay) || (e.actionId == "nada" && "./?a=semgasto") || x.url || "";
      open(u);
    });
  }
  const brl = v => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);
  const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const at9 = s => new Date(s + "T09:00:00");
  const quando = n => n == 0 ? "hoje" : n == 1 ? "amanhã" : "em " + n + " dias";
  const nid = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) % 2000000000 || 1 };
  const loadJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } };
  /* mesmas contas do resumo do service worker: semana que terminou no domingo antes de "seg" contra a anterior */
  function semana(w, seg) {
    const soma = (a, b) => { let t = 0; const c = {}; for (const k in w.days || {}) { const n = Math.round((seg - new Date(k + "T12:00:00")) / 864e5); if (n >= a && n <= b) { t += w.days[k].t; for (const q in w.days[k].c) c[q] = (c[q] || 0) + w.days[k].c[q] } } return { t: Math.round(t * 100) / 100, c } };
    const A = soma(1, 7), B = soma(8, 14);
    if (!A.t) return { body: "Nenhum gasto anotado na semana passada. Que tal contar pro Lax o que saiu? Leva 5 segundos.", url: "./?a=falar" };
    const pc = B.t ? Math.round(Math.abs(A.t - B.t) / B.t * 100) : 0, menos = A.t <= B.t, top = Object.entries(A.c).sort((a, b) => b[1] - a[1])[0];
    const body = w.hide ? (B.t ? "Sua semana fechou " + (pc ? pc + "% " + (menos ? "abaixo" : "acima") + " da anterior" : "igual à anterior") + ". Abra o Lax para ver os valores." : "Sua semana fechou. Abra o Lax para ver os valores.")
      : "Você gastou " + brl(A.t) + (B.t ? (pc ? ", " + pc + "% " + (menos ? "menos" : "mais") + " que na semana anterior" : ", igual à semana anterior") : "") + "." + (top ? " O que mais pesou: " + top[0].toLowerCase() + " (" + brl(top[1]) + ")." : "") + (B.t && menos && pc >= 5 ? " Boa!" : "");
    return { body, url: "./?a=semana" };
  }
  let schedT = 0;
  /* lembrete do dia: os próximos 7 dias no horário escolhido; hoje fica de fora se já tem algo anotado */
  const DIA = ["Hoje ainda não tem nada anotado. Gastou alguma coisa? É só falar.", "Fechando o dia: conta pro Lax o que saiu hoje. Leva 10 segundos.",
    "Passa aqui rapidinho? Anotar o dia deixa o fim do mês sem susto.", "Como foi hoje? Se lembrar de algum gasto, é só me contar.", "Dois minutos pro seu dinheiro: o que saiu hoje?"];
  function daily(d, now) {
    const out = [], [h, m] = String(d.time || "21:00").split(":").map(Number);
    for (let i = 0; i < 8 && out.length < 7; i++) {
      const at = new Date(now); at.setDate(at.getDate() + i); at.setHours(h, m || 0, 0, 0);
      if (at <= now || (i == 0 && d.done) || (d.days == "week" && (at.getDay() == 0 || at.getDay() == 6))) continue;
      const body = DIA[(at.getDate() + i) % DIA.length]   // sem pressão de sequência: só um convite leve;
      out.push({ id: 9100 + i, title: (d.name ? d.name.split(" ")[0] + ", " : "") + "hora de anotar o dia", body, largeBody: body,
        schedule: { at, allowWhileIdle: true }, actionTypeId: "lax-dia", extra: { url: "./?a=falar" } });
    }
    return out;
  }
  async function schedule(due, week, more) {
    if (!LN) return;
    const now = new Date(), hoje = ymd(now), N = [];
    const sent = loadJ("lax.nSent", {});
    if (due && due.list) {
      const grupos = {};
      for (const x of due.list) {
        const d = at9(x.due); d.setDate(d.getDate() - (due.ahead || 0));
        if (x.due < hoje) continue;
        let when = d; const key = x.kind + x.id + "|" + x.due;
        /* a hora já passou hoje: avisa daqui a 1 minuto (uma vez só). Se o app reagendar nesse minuto, mantém o mesmo aviso em vez de perdê-lo */
        if (when <= now) { const t = +String(sent[key] || "").split("|")[1] || 0; if (sent[key] && t <= now.getTime()) continue; when = t ? new Date(t) : new Date(now.getTime() + 60e3); if (perm == "granted") sent[key] = hoje + "|" + when.getTime() }
        /* ainda vai tocar hoje: anota a hora, assim quem abrir o app depois que tocou não recebe o aviso de novo */
        else if (perm == "granted" && ymd(when) == hoje) sent[key] = hoje + "|" + when.getTime();
        const g = ymd(when) + (when.getHours() == 9 ? "" : "*");
        (grupos[g] = grupos[g] || { when, L: [] }).L.push({ ...x, n: Math.round((new Date(x.due + "T12:00:00") - new Date(ymd(when) + "T12:00:00")) / 864e5) });
      }
      for (const g in grupos) {
        const { when, L } = grupos[g], one = L.length == 1, x = L[0];
        N.push({ id: nid("due" + g), schedule: { at: when, allowWhileIdle: true },
          title: one ? x.desc + " vence " + quando(x.n) : L.length + " contas vencem em breve",
          body: one ? (due.hide ? "Abra o Lax para ver o valor." : brl(x.val) + ". Quando pagar, toque em Já paguei.") : L.slice(0, 4).map(y => y.desc + " " + quando(y.n) + (due.hide ? "" : " · " + brl(y.val))).join("\n"),
          largeBody: one ? undefined : L.slice(0, 6).map(y => y.desc + " " + quando(y.n) + (due.hide ? "" : " · " + brl(y.val))).join("\n"),
          actionTypeId: one ? "lax-conta" : "lax-contas",
          extra: { url: one && x.kind == "casal" ? "./?a=casa&r=" + encodeURIComponent(x.id) : one && x.kind == "card" ? "./?a=cartoes&r=" + encodeURIComponent(x.id) : "./?a=contas", pay: one ? (x.kind == "casal" ? "./?a=casa&r=" : x.kind == "card" ? "./?a=fatura&r=" : "./?a=paguei&r=") + encodeURIComponent(x.id) : null } });
      }
      for (const k in sent) if ((now - new Date(String(sent[k]).slice(0, 10) + "T12:00:00")) / 864e5 > 70 || isNaN(new Date(String(sent[k]).slice(0, 10)))) delete sent[k];
      try { localStorage.setItem("lax.nSent", JSON.stringify(sent)) } catch (e) {}
    }
    if (week) {
      const seg = new Date(now); seg.setHours(9, 0, 0, 0); seg.setDate(seg.getDate() + ((8 - seg.getDay()) % 7));
      if (seg <= now) seg.setDate(seg.getDate() + 7);
      const s = semana(week, new Date(seg.getFullYear(), seg.getMonth(), seg.getDate(), 12));
      N.push({ id: 9001, title: "Sua semana no Lax", body: s.body, largeBody: s.body, schedule: { at: seg, allowWhileIdle: true }, extra: { url: s.url } });
    }
    if (more && more.daily) N.push(...daily(more.daily, now));
    if (more && more.alerts) for (const a of more.alerts) { const at = new Date(a.at + "T09:00:00"); if (at > now) N.push({ id: nid(a.id), title: a.title, body: a.body, largeBody: a.body, schedule: { at, allowWhileIdle: true }, extra: { url: "./?h=limites" } }) }
    const old = loadJ("lax.nIds", []);
    if (old.length) await LN.cancel({ notifications: old.map(id => ({ id })) }).catch(() => {});
    if (N.length && perm == "granted") await LN.schedule({ notifications: N.slice(0, 48) }).catch(e => console.warn("agendar avisos:", e));
    try { localStorage.setItem("lax.nIds", JSON.stringify(N.map(n => n.id))) } catch (e) {}
  }

  /* ---------------- atalhos, texto compartilhado e toques em notificação ---------------- */
  function open(u) {
    if (!u) return;
    const q = new URLSearchParams(String(u).replace(/^[^?]*\?/, "")), go = () => {
      if (q.get("h")) location.hash = "#" + q.get("h");
      if (q.get("text") && window.laxShared) window.laxShared(q.get("text"));
      if (q.get("a") && window.laxAction) window.laxAction(q.get("a"), q.get("r"));
    };
    if (window.laxAction) go(); else addEventListener("load", () => setTimeout(go, 50));
  }
  if (Lax) {
    Lax.addListener("intent", d => open(d && d.url));
    addEventListener("load", () => Lax.pending().then(d => open(d && d.url)).catch(() => {}));
  }

  /* iPhone: a voz do Lax (gravada ou do servidor) toca pelo AVAudioPlayer; a promessa termina quando a fala acaba */
  let audSeq = 0; const audWait = {};
  if (Lax && IOS) Lax.addListener("audioEnd", d => { const f = audWait[d && d.id]; if (f) { delete audWait[d.id]; f(d) } });
  /* ---------------- cópia de segurança no armazenamento do app ----------------
     O localStorage da WebView pode sumir (limpeza do sistema, troca de WebView). Uma cópia dos dados fica
     também num arquivo do próprio app, que entra no backup automático do Android/iCloud e é lida se o
     localStorage voltar vazio. Fica só no aparelho; não vai para servidor nenhum. */
  const MIRROR = { path: "lax-dados.json", directory: IOS ? "LIBRARY" : "DATA" };
  const mirror = FS && {
    save: async txt => { await FS.writeFile({ ...MIRROR, data: txt, encoding: "utf8", recursive: true }) },
    load: async () => { try { return (await FS.readFile({ ...MIRROR, encoding: "utf8" })).data || null } catch (e) { return null } },
    remove: async () => { try { await FS.deleteFile(MIRROR) } catch (e) {} }
  };
  const playAudio = o => new Promise((ok, bad) => {
    const id = ++audSeq; audWait[id] = ok;
    Lax.playAudio({ ...o, id }).then(r => { if (!r || !r.ok) { delete audWait[id]; bad(new Error("áudio: " + (r && r.error || "falhou"))) } })
      .catch(e => { delete audWait[id]; bad(e) });
  });

  window.LaxNative = {
    platform: C.getPlatform(),
    setIcon: id => Lax && Lax.setIcon({ id }).catch(e => console.warn("ícone:", e)),
    schedule: (due, week, more) => { clearTimeout(schedT); schedT = setTimeout(() => schedule(due, week, more), 300) },
    notify: (title, body) => LN && perm == "granted" && LN.schedule({ notifications: [{ id: nid("now" + Date.now()), title, body, schedule: { at: new Date(Date.now() + 1500) } }] }).catch(() => {}),
    store: IOS ? "apple" : "google",
    /* "Restaurar compras" (exigido pela Apple): pergunta à loja de novo pelas assinaturas desta conta */
    restore: () => Lax && IOS ? Lax.billingRestore().catch(e => { if (/cancel/i.test(String(e && e.message))) throw err("AbortError"); throw e }) : Promise.resolve(),
    /* widget da tela inicial (Android e iPhone): o resumo já formatado; minimizar volta pra tela inicial (só Android) */
    widget: d => Lax ? Lax.widget({ data: d }).catch(() => {}) : Promise.resolve(),
    widgetInfo: () => Lax ? Lax.widgetCount() : Promise.resolve(null),
    widgetPin: () => Lax && !IOS ? Lax.widgetPin() : Promise.resolve({ ok: false }),
    minimize: () => !IOS && P.App && P.App.minimizeApp ? P.App.minimizeApp().catch(() => {}) : null,
    playAudio: Lax && IOS ? playAudio : null,
    stopAudio: () => Lax && IOS ? Lax.stopAudio({ upTo: audSeq }).catch(() => {}) : null,
    mirror, shareFile, _semana: semana, _schedule: schedule
  };
})();
