/* Servidor do Lax (Cloudflare Worker)
   POST /understand  {text, hoje, conta, categorias}  -> {items:[...]}   frase difícil -> lançamentos (Claude)
   POST /intent      {text}                           -> {acao, periodo, valor, categoria}  o que a pessoa quis (frase sem lançamento)
   POST /foto        {image, hoje, conta, categorias} -> {documento, item}   foto de boleto, nota ou comprovante (Claude)
   POST /aprender    {text}                           -> {ok}   frase que o Lax não entendeu (só com permissão, sem números)
   POST /aprender/lista (admin)                       -> {frases:[...]}   para revisar e ensinar o Lax
   POST /tts         {text, voice?}                   -> audio/mpeg      voz do Lax (ElevenLabs)
   POST /voz/design  {description, text}  (admin)    -> {previews:[...]}  cria opções de voz (Voice Design)
   POST /voz/salvar  {id, name, description} (admin)  -> {voice_id}        guarda a opção escolhida
   GET  /health                                       -> {ok, ia, voz, sync}
   GET  /sync/<id>    PUT /sync/<id>  {iv, ct, z}     -> pacote criptografado no aparelho (KV)
   A sincronização guarda só um pacote cifrado com uma chave que nasce do código de
   sincronização. O código nunca chega aqui (o <id> é um hash dele), então o servidor
   não consegue ler os lançamentos de ninguém.
   As chaves ficam só aqui, como "secrets" do Worker. O app nunca vê nenhuma chave. */
import Anthropic from "@anthropic-ai/sdk";

const MAX_TEXT = 600, MAX_TTS = 400, MAX_SYNC = 4 * 1024 * 1024;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["items"],
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["tipo", "valor", "descricao", "categoria", "subcategoria", "dias_atras", "conta"],
        properties: {
          tipo: { type: "string", enum: ["gasto", "receita"] },
          valor: { anyOf: [{ type: "number" }, { type: "null" }] },
          descricao: { type: "string" },
          categoria: { type: "string" },
          subcategoria: { type: "string" },
          dias_atras: { type: "integer" },
          conta: { type: "string", enum: ["pessoal", "empresa"] },
        },
      },
    },
  },
};

const SYSTEM = `Você transforma o que a pessoa falou (transcrição de voz em português do Brasil, às vezes com erros de reconhecimento) em lançamentos de uma planilha de finanças.
Regras:
- Um item por gasto ou entrada de dinheiro citado. Se a frase não tem nenhum gasto nem entrada, devolva items vazio.
- valor em reais, número com ponto decimal ("dois e cinquenta" = 2.5, "1,5 mil" = 1500, "trinta conto" = 30). Se a pessoa não disse o valor, use null. Quantidades ("2 pizzas") não são valor.
- descricao: curta, 1 a 4 palavras, com a marca ou o lugar se houver (ex.: "iFood", "Almoço", "Conta de luz").
- categoria e subcategoria: escolha EXATAMENTE uma das opções da lista enviada para aquela conta e aquele tipo. Na dúvida, use a categoria "Outros" e a subcategoria "A classificar" (ou "Outras receitas" para entrada).
- dias_atras: 0 para hoje; "ontem" = 1; "anteontem" = 2; "sexta passada" e datas: conte a partir da data de hoje informada.
- conta: "empresa" só se a pessoa disser que foi da empresa, do CNPJ, do negócio ou de cliente; senão use a conta padrão informada.
- Corrija erros óbvios de transcrição ("ai food" = iFood, "uber" etc.), mas não invente gastos.`;

const ACOES = ["gastos", "entradas", "saldo", "maior_gasto", "resumo", "previsao", "limites", "assinaturas", "gastar_hoje",
  "conta_zerada", "saldo_banco", "desfazer", "ajuda", "oi", "tchau", "obrigado", "nenhuma"];
const INTENT_SCHEMA = {
  type: "object", additionalProperties: false, required: ["acao", "periodo", "valor", "categoria"],
  properties: {
    acao: { type: "string", enum: ACOES },
    periodo: { type: "string", enum: ["hoje", "ontem", "semana", "mes", "ano"] },
    valor: { anyOf: [{ type: "number" }, { type: "null" }] },
    categoria: { anyOf: [{ type: "string" }, { type: "null" }] },
  },
};
const INTENT_SYSTEM = `Você é o Lax, assistente de finanças pessoais por voz (português do Brasil, transcrição às vezes com erros).
A frase NÃO foi entendida como lançamento. Diga o que a pessoa quis, escolhendo UMA acao:
- gastos: quer saber quanto gastou (categoria: o assunto, se houver, ex. "mercado"; senão null)
- entradas: quanto recebeu/entrou
- saldo: quanto sobrou, como estão as contas
- maior_gasto: com o que mais gastou
- resumo: resumo da semana ou do mês
- previsao: como vai fechar o mês, se vai sobrar
- limites: como estão os limites de cada categoria
- gastar_hoje: quanto pode gastar hoje ou por dia até o fim do mês, quanto dá pra gastar
- assinaturas: quais assinaturas paga
- conta_zerada: diz que o dinheiro ACABOU, a conta zerou, está sem saldo, gastou tudo, está liso/duro
- saldo_banco: diz QUANTO tem na conta agora (valor = esse número em reais)
- desfazer: quer apagar/desfazer o último lançamento
- ajuda: pergunta o que o Lax faz ou como usar
- oi / tchau / obrigado: cumprimento, despedida, agradecimento
- nenhuma: nada disso, ou não dá para saber
periodo: o que a pessoa disse (hoje, ontem, semana, mes, ano); se não disse, "mes".
valor: só para saldo_banco ("mil e duzentos" = 1200); senão null. Não invente.`;

async function intentOf(body, env, h) {
  if (!env.ANTHROPIC_API_KEY) return json({ error: "IA não configurada" }, 501, h);
  const text = String(body.text || "").slice(0, 300).trim();
  if (!text) return json({ acao: "nenhuma" }, 200, h);
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const model = env.CLAUDE_MODEL || "claude-haiku-5-5";
  const reserva = /haiku/.test(model) ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" };
  const res = await client.beta.messages.create({
    model, max_tokens: 300, ...reserva,
    output_config: { effort: "low", format: { type: "json_schema", schema: INTENT_SCHEMA } },
    system: INTENT_SYSTEM,
    messages: [{ role: "user", content: `A pessoa falou: """${text}"""` }],
  });
  const block = res.stop_reason == "end_turn" && res.content.find(b => b.type == "text");
  let o = {}; try { o = block ? JSON.parse(block.text) : {} } catch {}
  const acao = ACOES.includes(o.acao) ? o.acao : "nenhuma";
  return json({
    acao, periodo: ["hoje", "ontem", "semana", "mes", "ano"].includes(o.periodo) ? o.periodo : "mes",
    valor: acao == "saldo_banco" && typeof o.valor == "number" && isFinite(o.valor) && o.valor >= 0 ? Math.round(o.valor * 100) / 100 : null,
    categoria: typeof o.categoria == "string" ? o.categoria.slice(0, 40) : null,
  }, 200, h);
}

/* ---------- foto de boleto, nota fiscal ou comprovante ---------- */
const MAX_IMG = 2_800_000;
const FOTO_SCHEMA = {
  type: "object", additionalProperties: false,
  required: ["documento", "tipo", "valor", "descricao", "categoria", "subcategoria", "data", "vencimento", "conta"],
  properties: {
    documento: { type: "string", enum: ["boleto", "nota", "comprovante", "fatura", "outro"] },
    tipo: { type: "string", enum: ["gasto", "receita"] },
    valor: { anyOf: [{ type: "number" }, { type: "null" }] },
    descricao: { type: "string" },
    categoria: { type: "string" },
    subcategoria: { type: "string" },
    data: { anyOf: [{ type: "string" }, { type: "null" }] },
    vencimento: { anyOf: [{ type: "string" }, { type: "null" }] },
    conta: { type: "string", enum: ["pessoal", "empresa"] },
  },
};
const FOTO_SYSTEM = `Você lê a foto de um documento financeiro para o Lax, um app de finanças pessoais do Brasil.
Diga o que é e extraia um lançamento:
- documento: "boleto" (conta a pagar com vencimento e código de barras), "nota" (nota fiscal, cupom fiscal ou recibo de compra), "comprovante" (comprovante de Pix, transferência ou pagamento já feito), "fatura" (fatura de cartão de crédito) ou "outro" (não é documento financeiro ou não dá para ler).
- valor: o valor TOTAL a pagar ou pago, em reais (número com ponto decimal). Em boleto, o "valor do documento"/"valor cobrado". Em nota, o total. Se não der para ler com segurança, null.
- tipo: "receita" só se for um comprovante de dinheiro que a pessoa RECEBEU; senão "gasto".
- descricao: curta, 1 a 4 palavras, com o nome da empresa, loja ou beneficiário (ex.: "Conta de luz Enel", "Carrefour", "Escola Aquarela").
- categoria e subcategoria: EXATAMENTE uma das opções da lista enviada. Na dúvida, "Outros" e "A classificar".
- data: data da compra ou do pagamento (AAAA-MM-DD), se aparecer; senão null.
- vencimento: só para boleto ou fatura (AAAA-MM-DD); senão null.
- conta: "empresa" só se o documento for claramente em nome de CNPJ e a conta padrão for empresa; senão a conta padrão.
Nunca copie números de documento, CPF, código de barras ou dados pessoais. Não invente valores.`;

async function foto(body, env, h) {
  if (!env.ANTHROPIC_API_KEY) return json({ error: "IA não configurada" }, 501, h);
  const img = String(body.image || "").replace(/^data:image\/\w+;base64,/, "");
  if (!img || img.length > MAX_IMG || !/^[A-Za-z0-9+/=]+$/.test(img.slice(0, 200))) return json({ error: "imagem inválida" }, 400, h);
  const mime = ["image/jpeg", "image/png", "image/webp"].includes(body.mime) ? body.mime : "image/jpeg";
  const hoje = /^\d{4}-\d{2}-\d{2}$/.test(body.hoje) ? body.hoje : new Date().toISOString().slice(0, 10);
  const conta = body.conta == "empresa" ? "empresa" : "pessoal";
  const cats = JSON.stringify(body.categorias || {}).slice(0, 12000);
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const model = env.CLAUDE_MODEL || "claude-haiku-5-5";
  const reserva = /haiku/.test(model) ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" };
  const res = await client.beta.messages.create({
    model, max_tokens: 1000, ...reserva,
    output_config: { effort: "low", format: { type: "json_schema", schema: FOTO_SCHEMA } },
    system: FOTO_SYSTEM,
    messages: [{ role: "user", content: [
      { type: "image", source: { type: "base64", media_type: mime, data: img } },
      { type: "text", text: `Hoje é ${hoje}. Conta padrão: ${conta}.\nCategorias permitidas por conta (conta -> tipo -> categoria -> subcategorias): ${cats}` },
    ] }],
  });
  if (res.stop_reason == "refusal") return json({ documento: "outro", item: null }, 200, h);
  const block = res.stop_reason == "end_turn" && res.content.find(b => b.type == "text");
  let o = {}; try { o = block ? JSON.parse(block.text) : {} } catch {}
  const dt = v => typeof v == "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
  const documento = ["boleto", "nota", "comprovante", "fatura", "outro"].includes(o.documento) ? o.documento : "outro";
  const valor = typeof o.valor == "number" && isFinite(o.valor) && o.valor > 0 && o.valor < 1e7 ? Math.round(o.valor * 100) / 100 : null;
  return json({
    documento,
    item: documento == "outro" && valor == null ? null : {
      tipo: o.tipo == "receita" ? "receita" : "gasto", valor,
      descricao: String(o.descricao || "").slice(0, 60), categoria: String(o.categoria || ""), subcategoria: String(o.subcategoria || ""),
      data: dt(o.data), vencimento: dt(o.vencimento), conta: o.conta == "empresa" ? "empresa" : "pessoal",
    },
  }, 200, h);
}

/* ---------- frases que o Lax não entendeu (com permissão da pessoa) ----------
   Chega só a frase, sem números (o app troca por #), e o servidor confere de novo.
   Fica 120 dias e serve só para ensinar o Lax a entender mais jeitos de falar. */
const limpaFrase = t => String(t || "").toLowerCase().replace(/\S+@\S+/g, "@").replace(/\d[\d.,]*/g, "#").replace(/\s+/g, " ").trim().slice(0, 160);
async function aprender(body, env, h) {
  if (!env.SYNC) return json({ ok: false }, 200, h);
  const text = limpaFrase(body.text);
  if (text.length < 3) return json({ ok: false }, 200, h);
  const k = "aprender:" + new Date().toISOString().slice(0, 10) + ":" + crypto.randomUUID().slice(0, 8);
  await env.SYNC.put(k, JSON.stringify({ t: text, m: body.modo == "empresa" ? "empresa" : "pessoal", ia: [...ACOES, "lancamento"].includes(body.ia) ? body.ia : null }), { expirationTtl: 120 * 864e2 });
  return json({ ok: true }, 200, h);
}
async function aprenderLista(env, h) {
  const frases = []; let cursor;
  do {
    const r = await env.SYNC.list({ prefix: "aprender:", cursor, limit: 1000 });
    for (const k of r.keys) { const v = await env.SYNC.get(k.name); if (v) try { frases.push({ dia: k.name.slice(9, 19), ...JSON.parse(v) }) } catch {} }
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor && frases.length < 3000);
  return json({ frases }, 200, h);
}

function cors(origin) {
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "POST, GET, PUT, DELETE, OPTIONS",
    "access-control-allow-headers": "content-type, x-admin",
    "access-control-max-age": "86400",
    vary: "origin",
  };
}
const json = (obj, status, h) => new Response(JSON.stringify(obj), { status, headers: { ...h, "content-type": "application/json; charset=utf-8" } });

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const origin = req.headers.get("origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
    const okOrigin = allowed.includes(origin);
    const h = okOrigin ? cors(origin) : {};

    if (req.method == "OPTIONS") return new Response(null, { status: okOrigin ? 204 : 403, headers: h });
    if (url.pathname == "/health") return json({ ok: true, ia: !!env.ANTHROPIC_API_KEY, voz: !!env.ELEVENLABS_API_KEY, sync: !!env.SYNC }, 200, h);
    if (!okOrigin) return json({ error: "origem não permitida" }, 403, h);
    if (url.pathname.startsWith("/voz/")) {
      // rotas de produção da voz: só com o token de administrador (secret ADMIN_TOKEN)
      if (!env.ADMIN_TOKEN || req.headers.get("x-admin") !== env.ADMIN_TOKEN) return json({ error: "não autorizado" }, 401, h);
      let b; try { b = await req.json() } catch { return json({ error: "json inválido" }, 400, h) }
      return await voz(url.pathname, b, env, h);
    }
    if (url.pathname == "/aprender/lista") {
      if (!env.ADMIN_TOKEN || req.headers.get("x-admin") !== env.ADMIN_TOKEN) return json({ error: "não autorizado" }, 401, h);
      return await aprenderLista(env, h);
    }
    const isSync = url.pathname.startsWith("/sync/");
    if (!isSync && req.method != "POST") return json({ error: "use POST" }, 405, h);

    // limite por IP (binding opcional de rate limit do Cloudflare)
    if (env.LIMITER) {
      const ip = req.headers.get("cf-connecting-ip") || "x";
      const { success } = await env.LIMITER.limit({ key: ip + (isSync ? "/sync" : url.pathname) });
      if (!success) return json({ error: "muitas chamadas, espera um pouco" }, 429, h);
    }
    if (isSync) return await sync(req, url, env, h);

    let body;
    try { body = await req.json() } catch { return json({ error: "json inválido" }, 400, h) }

    try {
      if (url.pathname == "/understand") return await understand(body, env, h);
      if (url.pathname == "/intent") return await intentOf(body, env, h);
      if (url.pathname == "/foto") return await foto(body, env, h);
      if (url.pathname == "/aprender") return await aprender(body, env, h);
      if (url.pathname == "/tts") return await tts(body, env, h, ctx, req.headers.get("x-admin") === env.ADMIN_TOKEN && !!env.ADMIN_TOKEN);
    } catch (e) {
      console.error(e);
      if (e instanceof Anthropic.RateLimitError) return json({ error: "IA ocupada, tenta de novo" }, 429, h);
      if (e instanceof Anthropic.APIError) return json({ error: "erro na IA (" + e.status + ")" }, 502, h);
      return json({ error: "erro no servidor" }, 500, h);
    }
    return json({ error: "não encontrado" }, 404, h);
  },
};

async function understand(body, env, h) {
  if (!env.ANTHROPIC_API_KEY) return json({ error: "IA não configurada" }, 501, h);
  const text = String(body.text || "").slice(0, MAX_TEXT).trim();
  if (!text) return json({ items: [] }, 200, h);
  const hoje = /^\d{4}-\d{2}-\d{2}$/.test(body.hoje) ? body.hoje : new Date().toISOString().slice(0, 10);
  const conta = body.conta == "empresa" ? "empresa" : "pessoal";
  const cats = JSON.stringify(body.categorias || {}).slice(0, 12000);

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  /* Haiku 5.5: feito para extrair e classificar, e muito mais barato. Ele não tem modelo reserva no servidor
     (o parâmetro fallbacks dá erro nele); os outros modelos continuam com a reserva. */
  const model = env.CLAUDE_MODEL || "claude-haiku-5-5";
  const reserva = /haiku/.test(model) ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" };
  const res = await client.beta.messages.create({
    model,
    max_tokens: 4000,
    ...reserva,
    output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
    system: SYSTEM,
    messages: [{
      role: "user",
      content: `Hoje é ${hoje}. Conta padrão: ${conta}.\nCategorias permitidas por conta (conta -> tipo -> categoria -> subcategorias): ${cats}\n\nA pessoa falou: """${text}"""`,
    }],
  });

  if (res.stop_reason == "refusal") return json({ items: [], refused: true }, 200, h);
  if (res.stop_reason == "max_tokens") return json({ error: "resposta cortada" }, 502, h);
  const block = res.content.find(b => b.type == "text");
  if (!block) return json({ items: [] }, 200, h);
  let out;
  try { out = JSON.parse(block.text) } catch { return json({ error: "resposta inválida" }, 502, h) }
  const items = (out.items || []).slice(0, 20).map(it => ({
    tipo: it.tipo == "receita" ? "receita" : "gasto",
    valor: typeof it.valor == "number" && isFinite(it.valor) && it.valor > 0 ? Math.round(it.valor * 100) / 100 : null,
    descricao: String(it.descricao || "").slice(0, 60),
    categoria: String(it.categoria || ""),
    subcategoria: String(it.subcategoria || ""),
    dias_atras: Math.max(0, Math.min(400, it.dias_atras | 0)),
    conta: it.conta == "empresa" ? "empresa" : "pessoal",
  }));
  return json({ items }, 200, h);
}

// ajustes do guia de voz: estabilidade 55%, similaridade 80%, estilo 15%, speaker boost
const VOZ = { stability: 0.55, similarity_boost: 0.8, style: 0.15, use_speaker_boost: true, speed: 1.0 };

async function voz(path, b, env, h) {
  if (!env.ELEVENLABS_API_KEY) return json({ error: "voz não configurada" }, 501, h);
  const hk = { "xi-api-key": env.ELEVENLABS_API_KEY, "content-type": "application/json" };
  let r;
  if (path == "/voz/design") {
    r = await fetch("https://api.elevenlabs.io/v1/text-to-voice/design?output_format=mp3_44100_128", {
      method: "POST", headers: hk,
      body: JSON.stringify({ voice_description: String(b.description || "").slice(0, 1000), text: String(b.text || "").slice(0, 1000),
        model_id: b.model || "eleven_multilingual_ttv_v2", guidance_scale: b.guidance ?? 5, loudness: 0.5, ...(b.seed != null ? { seed: b.seed } : {}) }),
    });
  } else if (path == "/voz/salvar") {
    r = await fetch("https://api.elevenlabs.io/v1/text-to-voice", {
      method: "POST", headers: hk,
      body: JSON.stringify({ voice_name: String(b.name || "Lax"), voice_description: String(b.description || "").slice(0, 1000), generated_voice_id: String(b.id || "") }),
    });
  } else return json({ error: "não encontrado" }, 404, h);
  const t = await r.text();
  return new Response(t, { status: r.ok ? 200 : 502, headers: { ...h, "content-type": "application/json" } });
}

async function tts(body, env, h, ctx, admin = false) {
  if (!env.ELEVENLABS_API_KEY) return json({ error: "voz não configurada" }, 501, h);
  const text = String(body.text || "").slice(0, MAX_TTS).trim();
  if (!text) return json({ error: "sem texto" }, 400, h);
  const voice = /^[A-Za-z0-9]{10,40}$/.test(body.voice || "") ? body.voice : env.ELEVENLABS_VOICE_ID;
  if (!voice) return json({ error: "sem voz definida" }, 501, h);
  const model = (admin && /^eleven_[a-z0-9_]+$/.test(body.model || "")) ? body.model : (env.ELEVENLABS_MODEL || "eleven_multilingual_v2");
  const settings = admin && body.settings ? { ...VOZ, ...body.settings } : VOZ;

  // a mesma frase com a mesma voz sai do cache (economiza créditos: "Anotado." se repete muito)
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(voice + "|" + model + "|" + JSON.stringify(settings) + "|" + text));
  const key = new Request("https://lax-cache/tts/" + [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join(""));
  const cache = caches.default;
  const hit = await cache.match(key);
  if (hit) return new Response(hit.body, { headers: { ...h, "content-type": "audio/mpeg", "x-cache": "hit" } });

  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
    method: "POST",
    headers: { "xi-api-key": env.ELEVENLABS_API_KEY, "content-type": "application/json", accept: "audio/mpeg" },
    body: JSON.stringify({ text, model_id: model, voice_settings: settings }),
  });
  if (!r.ok) { console.error("elevenlabs", r.status, await r.text()); return json({ error: "erro na voz (" + r.status + ")" }, 502, h) }
  const audio = await r.arrayBuffer();
  ctx.waitUntil(cache.put(key, new Response(audio, { headers: { "content-type": "audio/mpeg", "cache-control": "public, max-age=2592000" } })));
  return new Response(audio, { headers: { ...h, "content-type": "audio/mpeg", "x-cache": "miss" } });
}

async function sync(req, url, env, h) {
  if (!env.SYNC) return json({ error: "sincronização não configurada" }, 501, h);
  const id = url.pathname.slice(6);
  if (!/^[0-9a-f]{64}$/.test(id)) return json({ error: "id inválido" }, 400, h);
  const key = "s:" + id;
  if (req.method == "GET") {
    const v = await env.SYNC.get(key);
    return v ? new Response(v, { headers: { ...h, "content-type": "application/json" } }) : json({ empty: true }, 200, h);
  }
  if (req.method == "PUT") {
    const txt = await req.text();
    if (txt.length > MAX_SYNC) return json({ error: "dados grandes demais" }, 413, h);
    let b;
    try { b = JSON.parse(txt) } catch { return json({ error: "json inválido" }, 400, h) }
    if (!b || typeof b.iv != "string" || typeof b.ct != "string") return json({ error: "formato inválido" }, 400, h);
    // apagado depois de 1 ano sem uso
    await env.SYNC.put(key, JSON.stringify({ iv: b.iv, ct: b.ct, z: !!b.z }), { expirationTtl: 365 * 864e2 });
    return json({ ok: true }, 200, h);
  }
  if (req.method == "DELETE") { await env.SYNC.delete(key); return json({ ok: true }, 200, h) }
  return json({ error: "método não permitido" }, 405, h);
}
