/* Servidor do Lax (Cloudflare Worker)
   POST /understand  {text, hoje, conta, categorias}  -> {items:[...]}   frase difícil -> lançamentos (Claude)
   POST /intent      {text}                           -> {acao, periodo, valor, categoria}  o que a pessoa quis (frase sem lançamento)
   POST /foto        {image, hoje, conta, categorias} -> {documento, item}   foto de boleto, nota ou comprovante (Claude)
   POST /aprender    {text}                           -> {ok}   frase que o Lax não entendeu (só com permissão, sem números)
   POST /aprender/lista (admin)                       -> {frases:[...]}   para revisar e ensinar o Lax
   POST /tts         {text, voice?}                   -> audio/mpeg      voz do Lax (ElevenLabs)
   POST /voz/design  {description, text}  (admin)    -> {previews:[...]}  cria opções de voz (Voice Design)
   POST /voz/salvar  {id, name, description} (admin)  -> {voice_id}        guarda a opção escolhida
   POST /codigo      {codigo, inst}                   -> {ok, tipo, ate, passe}  código de revisão ou de testador, conferido aqui
   POST /assinatura  {loja, token, produto, inst}     -> {ok, ate, passe}  confere a assinatura na Google Play ou na Apple
   POST /teste       {inst, desde}                    -> {ok, ate, passe}  registra o teste grátis de 7 dias deste aparelho
   GET  /health                                       -> {ok, ia, voz, sync}
   GET  /sync/<id>    PUT /sync/<id>  {iv, ct, z, base} -> pacote criptografado no aparelho (Durable Object PACOTE; KV nos antigos)
   Passe da IA: quem assina, está no teste grátis ou tem código recebe um "passe" assinado pelo servidor
   (secret PASSE_SEGREDO), preso ao aparelho e com data de validade. Com PASSE_SEGREDO configurado,
   /understand, /intent e /foto só respondem com um passe válido (402 com code "assinatura" sem ele).
   A sincronização guarda só um pacote cifrado com uma chave que nasce do código de
   sincronização. O código nunca chega aqui (o <id> é um hash dele), então o servidor
   não consegue ler os lançamentos de ninguém.
   As chaves ficam só aqui, como "secrets" do Worker. O app nunca vê nenhuma chave.
   Cota da IA (binding COTA, um Durable Object): cada aparelho, cada IP e o servidor inteiro têm um
   número máximo de chamadas por dia. Quem passa da cota recebe 429 e o app segue com o entendimento local.
   Os números ficam no wrangler.toml (COTA_*). */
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
  const f = { t: text, m: body.modo == "empresa" ? "empresa" : "pessoal", ia: [...ACOES, "lancamento"].includes(body.ia) ? body.ia : null };
  await env.SYNC.put(k, JSON.stringify(f), { expirationTtl: 120 * 864e2, metadata: f });
  return json({ ok: true }, 200, h);
}
async function aprenderLista(env, h) {
  const frases = []; let cursor, lidas = 0;
  do {
    const r = await env.SYNC.list({ prefix: "aprender:", cursor, limit: 1000 });
    // as novas trazem a frase nos metadados; as antigas precisam de uma leitura cada (no máximo 800, o limite do servidor é 1000 por chamada)
    for (const k of r.keys) { if (k.metadata) { frases.push({ dia: k.name.slice(9, 19), ...k.metadata }); continue } if (++lidas > 800) continue; const v = await env.SYNC.get(k.name); if (v) try { frases.push({ dia: k.name.slice(9, 19), ...JSON.parse(v) }) } catch {} }
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor && frases.length < 3000);
  return json({ frases }, 200, h);
}

// erros do app, só de quem deixou em Ajustes: a mensagem já vem sem números nem e-mails (e limpamos de novo aqui)
const limpaErro = t => String(t || "").replace(/\S+@\S+/g, "@").replace(/\d+/g, "#").replace(/\s+/g, " ").trim().slice(0, 200);
async function erro(body, env, h) {
  if (!env.SYNC) return json({ ok: false }, 200, h);
  const m = limpaErro(body.m);
  if (m.length < 3) return json({ ok: false }, 200, h);
  const curto = (v, n) => String(v || "").replace(/[^\w .:#\/()·-]/g, "").slice(0, n);
  const k = "erro:" + new Date().toISOString().slice(0, 10) + ":" + crypto.randomUUID().slice(0, 8);
  const e = { m, at: curto(body.at, 60), tela: curto(body.tela, 30), v: curto(body.v, 30), p: curto(body.p, 20), d: curto(body.d, 40), n: Math.min(99, Math.max(1, body.n | 0)) };
  // tudo vai também nos metadados da chave: a lista lê de uma vez, sem uma leitura por erro
  await env.SYNC.put(k, JSON.stringify(e), { expirationTtl: 60 * 864e2, metadata: e });
  return json({ ok: true }, 200, h);
}
async function erroLista(env, h) {
  const erros = []; let cursor;
  do {
    const r = await env.SYNC.list({ prefix: "erro:", cursor, limit: 1000 });
    for (const k of r.keys) {
      // chaves antigas, de antes dos metadados: lê o valor (são poucas)
      const md = k.metadata || await env.SYNC.get(k.name, "json").catch(() => null);
      if (md) erros.push({ dia: k.name.slice(5, 15), ...md });
    }
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor && erros.length < 3000);
  // agrupa a mesma mensagem: o que mais aparece vem primeiro
  const g = {};
  for (const e of erros) { const x = g[e.m] ||= { m: e.m, at: e.at, vezes: 0, dias: new Set(), versoes: new Set(), aparelhos: new Set() }; x.vezes += e.n || 1; x.dias.add(e.dia); x.versoes.add(e.v); x.aparelhos.add(e.p + " " + e.d) }
  const lista = Object.values(g).map(x => ({ ...x, dias: [...x.dias].sort(), versoes: [...x.versoes], aparelhos: [...x.aparelhos].slice(0, 8) })).sort((a, b) => b.vezes - a.vezes);
  return json({ total: erros.length, erros: lista }, 200, h);
}
// painel rápido: créditos da voz (ElevenLabs) e erros dos últimos dias
async function status(env, h) {
  const out = { ia: !!env.ANTHROPIC_API_KEY, sync: !!env.SYNC };
  if (env.ELEVENLABS_API_KEY) {
    try {
      const r = await fetch("https://api.elevenlabs.io/v1/user/subscription", { headers: { "xi-api-key": env.ELEVENLABS_API_KEY } });
      if (r.ok) { const s = await r.json(); out.voz = { usados: s.character_count, limite: s.character_limit, pct: s.character_limit ? Math.round(100 * s.character_count / s.character_limit) : null, renova: s.next_character_count_reset_unix ? new Date(s.next_character_count_reset_unix * 1000).toISOString().slice(0, 10) : null, plano: s.tier } }
      else out.voz = { erro: r.status };
    } catch (e) { out.voz = { erro: String(e.message || e) } }
  } else out.voz = null;
  if (env.SYNC) {
    const q = await env.SYNC.get("voz:cota"); out.vozSemCota = q || null;
    const r = await env.SYNC.list({ prefix: "erro:" + new Date(Date.now() - 864e5).toISOString().slice(0, 10) });
    const r2 = await env.SYNC.list({ prefix: "erro:" + new Date().toISOString().slice(0, 10) });
    out.errosOntemEHoje = r.keys.length + r2.keys.length;
  }
  return json(out, 200, h);
}

function cors(origin) {
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "POST, GET, PUT, DELETE, OPTIONS",
    "access-control-allow-headers": "content-type, x-admin, x-lax-inst",
    "access-control-max-age": "86400",
    vary: "origin",
  };
}
const json = (obj, status, h) => new Response(JSON.stringify(obj), { status, headers: { ...h, "content-type": "application/json; charset=utf-8" } });

export default {
  /* qualquer erro inesperado volta como JSON com os cabeçalhos de CORS (senão o app só vê "falha de rede") */
  async fetch(req, env, ctx) {
    try { return await handle(req, env, ctx) } catch (e) {
      console.error(e);
      const origin = req.headers.get("origin") || "", ok = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).includes(origin);
      return json({ error: "erro no servidor" }, 500, ok ? cors(origin) : {});
    }
  },
};
async function handle(req, env, ctx) {
  {
    const url = new URL(req.url);
    const origin = req.headers.get("origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
    const okOrigin = allowed.includes(origin);
    const h = okOrigin ? cors(origin) : {};

    if (req.method == "OPTIONS") return new Response(null, { status: okOrigin ? 204 : 403, headers: h });
    if (url.pathname == "/health") return json({ ok: true, ia: !!env.ANTHROPIC_API_KEY, voz: !!env.ELEVENLABS_API_KEY, sync: !!(env.SYNC || env.PACOTE),
      versao: !!env.PACOTE, passe: !!env.PASSE_SEGREDO, google: !!env.GOOGLE_PLAY_SA, apple: !!(env.APPLE_IAP_KEY && env.APPLE_KEY_ID && env.APPLE_ISSUER_ID) }, 200, h);
    if (!okOrigin) return json({ error: "origem não permitida" }, 403, h);
    if (url.pathname.startsWith("/voz/")) {
      // rotas de produção da voz: só com o token de administrador (secret ADMIN_TOKEN)
      if (!env.ADMIN_TOKEN || req.headers.get("x-admin") !== env.ADMIN_TOKEN) return json({ error: "não autorizado" }, 401, h);
      let b; try { b = await req.json() } catch { return json({ error: "json inválido" }, 400, h) }
      return await voz(url.pathname, b, env, h);
    }
    if (url.pathname == "/erro/lista" || url.pathname == "/status") {
      if (!env.ADMIN_TOKEN || req.headers.get("x-admin") !== env.ADMIN_TOKEN) return json({ error: "não autorizado" }, 401, h);
      return url.pathname == "/status" ? await status(env, h) : await erroLista(env, h);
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
    if (isSync) return await sync(req, url, env, h, ctx);

    let body;
    try { body = await req.json() } catch { return json({ error: "json inválido" }, 400, h) }

    if (IA_ROTAS.includes(url.pathname)) {
      // a IA é de quem assina, está no teste grátis ou tem código: o app manda o passe que o servidor deu
      const pode = await podeIA(env, req, body);
      if (!pode) return json({ error: "a IA é para assinantes", code: "assinatura" }, 402, h);
      // cota diária da IA: por aparelho, por IP e no total do servidor (o teto de gasto de verdade)
      const q = await usarCota(env, url.pathname, req, body);
      if (!q.ok) return json({ error: "limite de uso da IA por hoje", code: "cota", qual: q.qual }, 429, h);
    }

    try {
      if (url.pathname == "/understand") return await understand(body, env, h);
      if (url.pathname == "/intent") return await intentOf(body, env, h);
      if (url.pathname == "/foto") return await foto(body, env, h);
      if (url.pathname == "/aprender") return await aprender(body, env, h);
      if (url.pathname == "/erro") return await erro(body, env, h);
      if (url.pathname == "/codigo") return await codigo(body, env, h, req);
      if (url.pathname == "/assinatura") return await assinatura(body, env, h, req);
      if (url.pathname == "/teste") return await teste(body, env, h, req);
      if (url.pathname == "/tts") return await tts(body, env, h, ctx, req.headers.get("x-admin") === env.ADMIN_TOKEN && !!env.ADMIN_TOKEN);
    } catch (e) {
      console.error(e);
      if (e instanceof Anthropic.RateLimitError) return json({ error: "IA ocupada, tenta de novo" }, 429, h);
      if (e instanceof Anthropic.APIError) return json({ error: "erro na IA (" + e.status + ")" }, 502, h);
      return json({ error: "erro no servidor" }, 500, h);
    }
    return json({ error: "não encontrado" }, 404, h);
  }
}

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
  /* voz na nuvem desligada para o público: só gastava créditos e qualquer um podia chamar direto.
     O app usa as falas gravadas e a voz do aparelho. "quota" faz os apps já instalados irem direto para a voz do aparelho. */
  if (!admin) return json({ error: "voz na nuvem desligada", code: "quota" }, 410, h);
  if (!env.ELEVENLABS_API_KEY) return json({ error: "voz não configurada" }, 501, h);
  const text = String(body.text || "").slice(0, MAX_TTS).trim();
  if (!text) return json({ error: "sem texto" }, 400, h);
  // outra voz só com o token de administrador (sem isso, qualquer um gastaria os créditos com a voz que quisesse)
  const voice = admin && /^[A-Za-z0-9]{10,40}$/.test(body.voice || "") ? body.voice : env.ELEVENLABS_VOICE_ID;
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
  if (!r.ok) {
    const t = await r.text(); console.error("elevenlabs", r.status, t);
    // créditos da voz acabaram (ou a chave caiu): o app para de pedir voz na nuvem até o dia seguinte
    const semCota = r.status == 401 && /quota|credits|limit/i.test(t) || r.status == 402 || /quota_exceeded/i.test(t);
    if (semCota) { if (env.SYNC) ctx.waitUntil(env.SYNC.put("voz:cota", new Date().toISOString(), { expirationTtl: 3 * 864e2 })); return json({ error: "voz sem créditos", code: "quota" }, 503, h) }
    return json({ error: "erro na voz (" + r.status + ")" }, 502, h);
  }
  const audio = await r.arrayBuffer();
  ctx.waitUntil(cache.put(key, new Response(audio, { headers: { "content-type": "audio/mpeg", "cache-control": "public, max-age=2592000" } })));
  return new Response(audio, { headers: { ...h, "content-type": "audio/mpeg", "x-cache": "miss" } });
}

async function sync(req, url, env, h, ctx) {
  if (!env.SYNC && !env.PACOTE) return json({ error: "sincronização não configurada" }, 501, h);
  const id = url.pathname.slice(6);
  if (!/^[0-9a-f]{64}$/.test(id)) return json({ error: "id inválido" }, 400, h);
  const key = "s:" + id;
  /* com o Durable Object PACOTE, cada pacote tem um número de versão. O app manda a versão que leu ("base")
     e, se outro aparelho gravou no meio do caminho, recebe 409 e junta de novo antes de gravar.
     Assim dois aparelhos ao mesmo tempo não desfazem uma exclusão um do outro. */
  if (env.PACOTE) return await syncPacote(req, env, h, ctx, id, key);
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

/* ---------- cota diária da IA ----------
   Sem conferir a assinatura no servidor, não dá para saber quem pagou. Então cada chamada de IA conta
   em três lugares, por dia: o aparelho (id aleatório que o app cria na instalação), o IP e o servidor inteiro.
   O total do servidor é o teto de gasto: mesmo que alguém imite o app, o gasto do dia para nele.
   Os contadores ficam num Durable Object (um só, "global"), que faz conferir e somar de uma vez. */
const IA_ROTAS = ["/understand", "/intent", "/foto"];
const num = (v, d) => { const n = parseInt(v, 10); return Number.isFinite(n) && n >= 0 ? n : d };
const hoje = () => new Date().toISOString().slice(0, 10);
/* o app manda o id no corpo (campo "inst"); o cabeçalho x-lax-inst também vale */
const instDe = (req, body) => { const v = (body && typeof body.inst == "string" && body.inst) || req.headers.get("x-lax-inst") || ""; return /^[0-9a-f]{32}$/.test(v) ? v : null };

async function cotaDO(env, acao, dados) {
  const stub = env.COTA.get(env.COTA.idFromName("global"));
  const r = await stub.fetch("https://cota/" + acao, { method: "POST", body: JSON.stringify(dados) });
  return await r.json();
}

async function usarCota(env, rota, req, body) {
  if (!env.COTA) return { ok: true };   // sem o binding (servidor antigo): só o limite por minuto vale
  const ip = req.headers.get("cf-connecting-ip") || "x";
  const inst = instDe(req, body) || "ip:" + ip;   // apps antigos não mandam o id: contam pelo IP
  const foto = rota == "/foto";
  const regras = foto ? [
    { k: "foto:aparelho:" + inst, lim: num(env.COTA_FOTO_APARELHO, 15), qual: "aparelho" },
    { k: "ia:ip:" + ip, lim: num(env.COTA_IA_IP, 300), qual: "ip" },
    { k: "foto:total", lim: num(env.COTA_FOTO_DIA, 500), qual: "total" },
  ] : [
    { k: "ia:aparelho:" + inst, lim: num(env.COTA_IA_APARELHO, 60), qual: "aparelho" },
    { k: "ia:ip:" + ip, lim: num(env.COTA_IA_IP, 300), qual: "ip" },
    { k: "ia:total", lim: num(env.COTA_IA_DIA, 3000), qual: "total" },
  ];
  return await cotaDO(env, "usar", { dia: hoje(), regras });
}

/* ---------- códigos de revisão e de testador ----------
   O app manda o código digitado; aqui ele vira hash e é procurado em CODIGOS (wrangler.toml):
   {"<sha256 do código sem traços, em maiúsculas>": {"tipo": "revisao"|"testador", "ate": "AAAA-MM-DD", "max": aparelhos}}
   Cada código libera no máximo "max" aparelhos diferentes; o mesmo aparelho pode digitar de novo.
   Só o hash fica no repositório (que é público). Para cancelar um código, tire a linha dele e publique o servidor. */
async function codigo(body, env, h, req) {
  const t = String(body.codigo || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 64);
  const inst = /^[0-9a-f]{32}$/.test(body.inst || "") ? body.inst : null;
  if (t.length < 8 || !inst) return json({ ok: false, motivo: "invalido" }, 200, h);
  let lista = {};
  try { lista = JSON.parse(env.CODIGOS || "{}") } catch { lista = {} }
  const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, "0")).join("");
  const c = lista[hash];
  const ip = req.headers.get("cf-connecting-ip") || "x";
  if (!env.COTA) return json({ ok: false, motivo: "indisponivel" }, 503, h);
  // tentativas por IP por dia: barra quem tenta adivinhar códigos
  const t0 = await cotaDO(env, "usar", { dia: hoje(), regras: [{ k: "codigo:ip:" + ip, lim: num(env.COTA_CODIGO_IP, 20), qual: "ip" }] });
  if (!t0.ok) return json({ ok: false, motivo: "tentativas" }, 429, h);
  if (!c || typeof c.ate != "string" || hoje() > c.ate) return json({ ok: false, motivo: "invalido" }, 200, h);
  const r = await cotaDO(env, "ativar", { hash, inst, max: num(c.max, 10) });
  if (!r.ok) return json({ ok: false, motivo: "esgotado" }, 200, h);
  // o código também libera a IA neste aparelho até a data dele
  const ateMs = Date.parse(c.ate + "T23:59:59Z");
  const passe = await fazerPasse(env, inst, "codigo", ateMs);
  return json({ ok: true, tipo: c.tipo == "testador" ? "testador" : "revisao", ate: c.ate, ...(passe ? { passe, passeAte: ateMs } : {}) }, 200, h);
}

/* Durable Object dos contadores (SQLite). Um objeto só atende tudo, uma chamada de cada vez,
   então "conferir e somar" nunca se atropela. Contadores de dias anteriores são apagados no primeiro uso do dia. */
export class Cota {
  constructor(state) {
    this.sql = state.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS c (k TEXT PRIMARY KEY, n INTEGER NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS ativ (h TEXT NOT NULL, inst TEXT NOT NULL, em TEXT NOT NULL, PRIMARY KEY (h, inst))");
    this.sql.exec("CREATE TABLE IF NOT EXISTS teste (inst TEXT PRIMARY KEY, desde INTEGER NOT NULL)");
    this.dia = null;
  }
  async fetch(req) {
    const acao = new URL(req.url).pathname.slice(1);
    const b = await req.json();
    const out = acao == "usar" ? this.usar(b.dia, b.regras || []) : acao == "ativar" ? this.ativar(b.hash, b.inst, b.max)
      : acao == "teste" ? this.teste(b) : { ok: false };
    return new Response(JSON.stringify(out), { headers: { "content-type": "application/json" } });
  }
  /* teste grátis: o primeiro pedido de cada aparelho marca o começo. Aparelho novo conta no limite do IP por dia,
     para ninguém ganhar teste infinito trocando o número do aparelho. */
  teste({ inst, desde, dia, regra }) {
    const row = this.sql.exec("SELECT desde FROM teste WHERE inst = ?", inst).toArray()[0];
    if (row) return { ok: true, desde: row.desde };
    const q = this.usar(dia, [regra]);
    if (!q.ok) return { ok: false, motivo: "tentativas" };
    this.sql.exec("INSERT INTO teste (inst, desde) VALUES (?, ?)", inst, desde);
    return { ok: true, desde };
  }
  usar(dia, regras) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dia)) return { ok: false, qual: "dia" };
    if (this.dia != dia) { this.sql.exec("DELETE FROM c WHERE k NOT LIKE ?", dia + "|%"); this.dia = dia }
    for (const r of regras) {
      const row = this.sql.exec("SELECT n FROM c WHERE k = ?", dia + "|" + r.k).toArray()[0];
      if ((row ? row.n : 0) >= r.lim) return { ok: false, qual: r.qual };
    }
    for (const r of regras) this.sql.exec("INSERT INTO c (k, n) VALUES (?, 1) ON CONFLICT(k) DO UPDATE SET n = n + 1", dia + "|" + r.k);
    return { ok: true };
  }
  ativar(hash, inst, max) {
    if (this.sql.exec("SELECT 1 FROM ativ WHERE h = ? AND inst = ?", hash, inst).toArray().length) return { ok: true };
    const n = this.sql.exec("SELECT COUNT(*) AS n FROM ativ WHERE h = ?", hash).toArray()[0].n;
    if (n >= max) return { ok: false };
    this.sql.exec("INSERT INTO ativ (h, inst, em) VALUES (?, ?, ?)", hash, inst, new Date().toISOString());
    return { ok: true };
  }
}

/* ---------- passe da IA: assinatura, teste grátis ou código ----------
   O passe é um texto curto assinado com HMAC (secret PASSE_SEGREDO): {i: aparelho, t: tipo, a: validade em ms}.
   Só o servidor sabe assinar, então o app não consegue inventar nem esticar um passe.
   Sem PASSE_SEGREDO, nada muda: a IA continua aberta para todos, só com a cota diária. */
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const te = new TextEncoder();
const sha256hex = async t => [...new Uint8Array(await crypto.subtle.digest("SHA-256", te.encode(t)))].map(b => b.toString(16).padStart(2, "0")).join("");
async function hmacKey(env) {
  return crypto.subtle.importKey("raw", te.encode(env.PASSE_SEGREDO), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
async function fazerPasse(env, inst, tipo, ateMs) {
  if (!env.PASSE_SEGREDO || !inst || !(ateMs > Date.now())) return null;
  const corpo = b64u(te.encode(JSON.stringify({ i: inst, t: tipo, a: Math.floor(ateMs) })));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(env), te.encode(corpo));
  return corpo + "." + b64u(sig);
}
async function lerPasse(env, passe, inst) {
  if (!env.PASSE_SEGREDO || typeof passe != "string" || passe.length > 400 || !inst) return null;
  const [corpo, sig] = passe.split(".");
  if (!corpo || !sig) return null;
  let ok = false;
  try { ok = await crypto.subtle.verify("HMAC", await hmacKey(env), unb64u(sig), te.encode(corpo)) } catch { return null }
  if (!ok) return null;
  let o; try { o = JSON.parse(new TextDecoder().decode(unb64u(corpo))) } catch { return null }
  if (!o || o.i !== inst || !(o.a > Date.now())) return null;
  return o;
}
/* quem pode usar a IA agora. Apps antigos (de antes do passe) não mandam o campo "passe":
   com ACEITAR_SEM_PASSE = "1" eles continuam usando, até todo mundo atualizar o app */
async function podeIA(env, req, body) {
  if (!env.PASSE_SEGREDO) return true;
  if (await lerPasse(env, body.passe, instDe(req, body))) return true;
  const temCampo = body && typeof body == "object" && "passe" in body;
  return !temCampo && env.ACEITAR_SEM_PASSE == "1";
}

/* a validade do passe de assinante é curta (2 dias, ou o fim da assinatura, o que vier antes):
   assim um cancelamento ou reembolso tira a IA em poucos dias, e o app renova sozinho quando abre */
const PASSE_ASSINANTE_MS = 2 * 864e5;
async function assinatura(body, env, h, req) {
  const inst = instDe(req, body);
  const token = String(body.token || "").slice(0, 600);
  const produto = String(body.produto || "").slice(0, 60);
  if (!inst || token.length < 6 || !PRODUTOS.includes(produto)) return json({ ok: false, motivo: "invalido" }, 200, h);
  if (!env.PASSE_SEGREDO) return json({ ok: false, motivo: "indisponivel" }, 501, h);
  let r;
  try {
    if (body.loja == "apple") r = await conferirApple(env, token, produto);
    else r = await conferirGoogle(env, token, produto);
  } catch (e) { console.error("assinatura", e); return json({ ok: false, motivo: "loja" }, 502, h) }
  if (r == null) return json({ ok: false, motivo: "indisponivel" }, 501, h);   // credenciais da loja não configuradas
  if (!r.ativa) return json({ ok: false, motivo: "inativa" }, 200, h);
  // um mesmo comprovante libera no máximo alguns aparelhos (a pessoa pode ter celular e tablet)
  if (env.COTA) {
    const a = await cotaDO(env, "ativar", { hash: "assin:" + await sha256hex(token), inst, max: num(env.ASSINATURA_APARELHOS, 5) });
    if (!a.ok) return json({ ok: false, motivo: "esgotado" }, 200, h);
  }
  const ate = Math.min(r.ate, Date.now() + PASSE_ASSINANTE_MS);
  return json({ ok: true, ate: r.ate, passe: await fazerPasse(env, inst, "assinante", ate), passeAte: ate }, 200, h);
}
const PRODUTOS = ["lax_anual", "lax_trimestral", "lax_mensal"];

/* Google Play: conta de serviço (secret GOOGLE_PLAY_SA, o JSON inteiro) com acesso ao app na Play Console.
   Lê a assinatura em purchases.subscriptionsv2. Vale se a data de fim ainda não passou
   (cancelada continua valendo até o fim do período que já foi pago). */
let googleTok = null;
async function googleToken(env) {
  if (googleTok && googleTok.exp > Date.now() + 60e3) return googleTok.t;
  const sa = JSON.parse(env.GOOGLE_PLAY_SA);
  const agora = Math.floor(Date.now() / 1000);
  const cab = b64u(te.encode(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const pl = b64u(te.encode(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/androidpublisher",
    aud: "https://oauth2.googleapis.com/token", iat: agora, exp: agora + 3600 })));
  const chave = await crypto.subtle.importKey("pkcs8", pem(sa.private_key), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", chave, te.encode(cab + "." + pl));
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
    body: "grant_type=" + encodeURIComponent("urn:ietf:params:oauth:grant-type:jwt-bearer") + "&assertion=" + cab + "." + pl + "." + b64u(sig) });
  if (!r.ok) throw new Error("google token " + r.status);
  const j = await r.json();
  googleTok = { t: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 };
  return googleTok.t;
}
const pem = s => Uint8Array.from(atob(String(s).replace(/-----[^-]+-----/g, "").replace(/\s+/g, "")), c => c.charCodeAt(0));
async function conferirGoogle(env, token, produto) {
  if (!env.GOOGLE_PLAY_SA) return null;
  const pacote = env.PACOTE_ANDROID || "com.laxassessor.app";
  const r = await fetch(`https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${pacote}/purchases/subscriptionsv2/tokens/${encodeURIComponent(token)}`,
    { headers: { authorization: "Bearer " + await googleToken(env) } });
  if (r.status == 404 || r.status == 400 || r.status == 410) return { ativa: false };
  if (!r.ok) throw new Error("google " + r.status);
  const s = await r.json();
  const okEstado = ["SUBSCRIPTION_STATE_ACTIVE", "SUBSCRIPTION_STATE_IN_GRACE_PERIOD", "SUBSCRIPTION_STATE_CANCELED"].includes(s.subscriptionState);
  let ate = 0;
  for (const li of s.lineItems || []) if (PRODUTOS.includes(li.productId)) ate = Math.max(ate, Date.parse(li.expiryTime) || 0);
  return { ativa: okEstado && ate > Date.now(), ate };
}

/* Apple: chave da App Store Server API (secrets APPLE_IAP_KEY com o texto do .p8, vars APPLE_KEY_ID e APPLE_ISSUER_ID).
   O app manda o originalTransactionId. Primeiro tenta a produção; se não achar, o ambiente de testes (TestFlight). */
async function appleJWT(env) {
  const agora = Math.floor(Date.now() / 1000);
  const cab = b64u(te.encode(JSON.stringify({ alg: "ES256", kid: env.APPLE_KEY_ID, typ: "JWT" })));
  const pl = b64u(te.encode(JSON.stringify({ iss: env.APPLE_ISSUER_ID, iat: agora, exp: agora + 1200, aud: "appstoreconnect-v1", bid: env.APPLE_BUNDLE_ID || "com.laxassessor.app" })));
  const chave = await crypto.subtle.importKey("pkcs8", pem(env.APPLE_IAP_KEY), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, chave, te.encode(cab + "." + pl));
  return cab + "." + pl + "." + b64u(sig);
}
const jwsCorpo = jws => { try { return JSON.parse(new TextDecoder().decode(unb64u(String(jws).split(".")[1]))) } catch { return null } };
async function conferirApple(env, token, produto) {
  if (!env.APPLE_IAP_KEY || !env.APPLE_KEY_ID || !env.APPLE_ISSUER_ID) return null;
  if (!/^\d{1,30}$/.test(token)) return { ativa: false };
  const jwt = await appleJWT(env), bid = env.APPLE_BUNDLE_ID || "com.laxassessor.app";
  for (const host of ["https://api.storekit.itunes.apple.com", "https://api.storekit-sandbox.itunes.apple.com"]) {
    const r = await fetch(host + "/inApps/v1/subscriptions/" + token, { headers: { authorization: "Bearer " + jwt } });
    if (r.status == 404) continue;
    if (!r.ok) throw new Error("apple " + r.status);
    const j = await r.json();
    let ate = 0;
    for (const g of j.data || []) for (const t of g.lastTransactions || []) {
      // 1 ativa, 4 período de carência; 2 expirada, 3 cobrança falhando, 5 revogada (reembolso)
      if (t.status != 1 && t.status != 4) continue;
      const tx = jwsCorpo(t.signedTransactionInfo);
      if (!tx || tx.bundleId != bid || !PRODUTOS.includes(tx.productId) || tx.revocationDate) continue;
      ate = Math.max(ate, +tx.expiresDate || 0);
    }
    return { ativa: ate > Date.now(), ate };
  }
  return { ativa: false };
}

/* teste grátis: 7 dias a partir do primeiro pedido deste aparelho (ou antes, se o app diz que começou antes).
   O app pede o passe sozinho; quando o teste acaba, a resposta é ok:false e a IA para (o app segue sem ela). */
async function teste(body, env, h, req) {
  const inst = instDe(req, body);
  if (!inst) return json({ ok: false, motivo: "invalido" }, 200, h);
  if (!env.PASSE_SEGREDO || !env.COTA) return json({ ok: false, motivo: "indisponivel" }, 501, h);
  const dias = num(env.TESTE_DIAS, 7), agora = Date.now();
  // o app pode dizer que o teste começou antes (só encurta, nunca alonga)
  const desdeApp = +body.desde > agora - 60 * 864e5 && +body.desde < agora ? +body.desde : agora;
  const ip = req.headers.get("cf-connecting-ip") || "x";
  const r = await cotaDO(env, "teste", { inst, desde: desdeApp, dia: hoje(), regra: { k: "teste:ip:" + ip, lim: num(env.COTA_TESTE_IP, 5), qual: "ip" } });
  if (!r.ok) return json({ ok: false, motivo: r.motivo || "tentativas" }, 429, h);
  const ate = r.desde + dias * 864e5;
  if (ate <= agora) return json({ ok: false, motivo: "fim", ate }, 200, h);
  return json({ ok: true, ate, passe: await fazerPasse(env, inst, "teste", ate), passeAte: ate }, 200, h);
}

/* ---------- sincronização com versão (Durable Object PACOTE, um por código) ---------- */
async function syncPacote(req, env, h, ctx, id, key) {
  const stub = env.PACOTE.get(env.PACOTE.idFromName(id));
  if (req.method == "GET") {
    const r = await (await stub.fetch("https://pacote/ler", { method: "POST" })).json();
    if (r.box) return json({ ...r.box, v: r.v }, 200, h);
    // pacote de antes do Durable Object: continua no KV até a próxima gravação
    const velho = env.SYNC ? await env.SYNC.get(key) : null;
    if (velho) { try { return json({ ...JSON.parse(velho), v: 0 }, 200, h) } catch {} }
    return json({ empty: true, v: 0 }, 200, h);
  }
  if (req.method == "PUT") {
    const txt = await req.text();
    if (txt.length > MAX_SYNC) return json({ error: "dados grandes demais" }, 413, h);
    let b;
    try { b = JSON.parse(txt) } catch { return json({ error: "json inválido" }, 400, h) }
    if (!b || typeof b.iv != "string" || typeof b.ct != "string") return json({ error: "formato inválido" }, 400, h);
    const box = { iv: b.iv, ct: b.ct, z: !!b.z };
    // sem "base" (app antigo) grava como antes; com "base", só grava se ninguém gravou depois da leitura
    const base = Number.isInteger(b.base) && b.base >= 0 ? b.base : null;
    const r = await (await stub.fetch("https://pacote/gravar", { method: "POST", body: JSON.stringify({ box, base }) })).json();
    if (!r.ok) return json({ error: "outro aparelho gravou antes", code: "versao", v: r.v }, 409, h);
    // cópia no KV, para o servidor antigo continuar achando os dados se um dia voltar
    if (env.SYNC) ctx.waitUntil(env.SYNC.put(key, JSON.stringify(box), { expirationTtl: 365 * 864e2 }));
    return json({ ok: true, v: r.v }, 200, h);
  }
  if (req.method == "DELETE") {
    await stub.fetch("https://pacote/apagar", { method: "POST" });
    if (env.SYNC) await env.SYNC.delete(key);
    return json({ ok: true }, 200, h);
  }
  return json({ error: "método não permitido" }, 405, h);
}

/* Um pacote de sincronização: o texto cifrado (em pedaços de até 1 MB) e o número da versão.
   Um objeto por código atende uma chamada de cada vez, então conferir a versão e gravar nunca se atropelam.
   Pacote sem uso por 1 ano é apagado sozinho (alarme). */
const PEDACO = 1_000_000;
export class Pacote {
  constructor(state) { this.st = state.storage }
  async fetch(req) {
    const acao = new URL(req.url).pathname.slice(1);
    const out = acao == "ler" ? await this.ler() : acao == "gravar" ? await this.gravar(await req.json()) : acao == "apagar" ? await this.apagar() : { ok: false };
    return new Response(JSON.stringify(out), { headers: { "content-type": "application/json" } });
  }
  async ler() {
    const m = await this.st.get("meta");
    if (!m) return { v: 0, box: null };
    const p = await this.st.get([...Array(m.n).keys()].map(i => "c" + i));
    let ct = ""; for (let i = 0; i < m.n; i++) ct += p.get("c" + i) || "";
    return { v: m.v, box: { iv: m.iv, ct, z: m.z } };
  }
  async gravar({ box, base }) {
    const m = await this.st.get("meta");
    const v = m ? m.v : 0;
    if (base != null && base !== v) return { ok: false, v };
    const partes = {}; let n = 0;
    for (let i = 0; i < box.ct.length || n == 0; i += PEDACO) partes["c" + n++] = box.ct.slice(i, i + PEDACO);
    partes.meta = { v: v + 1, n, iv: box.iv, z: !!box.z, at: Date.now() };
    if (m && m.n > n) await this.st.delete([...Array(m.n - n).keys()].map(i => "c" + (n + i)));
    await this.st.put(partes);
    await this.st.setAlarm(Date.now() + 365 * 864e5);
    return { ok: true, v: v + 1 };
  }
  async apagar() { await this.st.deleteAll(); try { await this.st.deleteAlarm() } catch {} return { ok: true } }
  async alarm() { await this.st.deleteAll() }
}
