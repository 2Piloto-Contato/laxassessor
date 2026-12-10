# Servidor do Lax (Cloudflare Worker)

Um servidor pequeno, opcional, que guarda as chaves e faz duas coisas para o app:

| Rota | O que faz |
|---|---|
| `POST /understand` | Frase difícil → lançamentos. Usa o Claude (API da Anthropic) com saída em JSON validado. O app só chama quando o parser local fica em dúvida, e sempre mostra o cartão "Entendi assim" antes de salvar. |
| `POST /tts` | Texto → áudio MP3 com a voz da ElevenLabs. Frases repetidas ("Anotado.") saem do cache e não gastam créditos. |
| `GET/PUT /sync/<id>` | Sincronização entre aparelhos e espaço **Contas a dois** (cada um com id e chave próprios). Guarda só um pacote **criptografado no aparelho**; o servidor não consegue ler nada. |
| `POST /codigo` | Confere um código de acesso (testador ou revisão) e conta em quantos aparelhos ele já foi usado. |
| `GET /health` | Diz se a IA, a voz e a sincronização estão configuradas. |

As chaves **nunca** vão para o site nem para o app: ficam só como *secrets* do Worker.

## Publicar (uma vez)

Precisa de: conta grátis na Cloudflare, uma chave da API da Anthropic (console.anthropic.com) e, para a voz, uma conta na ElevenLabs com o id da voz escolhida.

```bash
cd server
npm install
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler secret put ELEVENLABS_API_KEY
npx wrangler secret put ELEVENLABS_VOICE_ID
npx wrangler deploy
```

Para a sincronização entre aparelhos (opcional), crie um espaço de dados e ligue no `wrangler.toml`:

```bash
npx wrangler kv namespace create SYNC
```

Copie o `id` que aparecer, cole nas linhas `[[kv_namespaces]]` do `wrangler.toml` (tirando o `#` da frente) e rode `npx wrangler deploy` de novo.

O deploy mostra o endereço (algo como `https://lax-servidor.SEU-USUARIO.workers.dev`). No app: **Ajustes › Servidor do Lax**, cole o endereço, toque em **Testar conexão** e ligue "IA para frases difíceis" e/ou "Voz ElevenLabs".

Só a IA ou só a voz? Configure só a chave correspondente; a outra rota responde "não configurada" e o app segue sem ela.

## Segurança e custo

- `ALLOWED_ORIGINS` (em `wrangler.toml`) lista quem pode chamar: o site no GitHub Pages e os apps nativos (Capacitor usa `capacitor://localhost` no iPhone e `https://localhost` no Android).
- Limite de 30 chamadas por minuto por IP (binding `LIMITER`). Ajuste em `wrangler.toml`.
- Textos limitados (600 caracteres para a IA, 400 por pedaço de voz).
- **Cota diária da IA** (Durable Object `Cota`, já declarado no `wrangler.toml`): cada aparelho manda um número aleatório no campo `inst` do pedido (o cabeçalho `x-lax-inst` também vale). Por dia: 60 frases e 15 fotos por aparelho, 300 chamadas por IP, e no total 3000 frases e 500 fotos. Passou do limite, a rota responde 429 com `code: "cota"` e o app avisa a pessoa. Os números ficam em `COTA_*` no `wrangler.toml`. Como o número do aparelho pode ser inventado, o limite por IP e o total do dia são o que segura o gasto de verdade.
- **Códigos de acesso** (`CODIGOS` no `wrangler.toml`): só o *hash* SHA-256 de cada código fica ali, com o tipo, a validade e o máximo de aparelhos. Para criar um código novo: gere 16 letras e números (sem 0, O, 1 e I), calcule `sha256` do código **sem traços e em maiúsculas** e acrescente a linha. O código em si nunca entra no repositório.
- Na primeira publicação com a cota, o `wrangler deploy` cria o Durable Object sozinho (bloco `[[migrations]]`). Na conta grátis da Cloudflare, Durable Objects com SQLite estão incluídos.
- A origem não é uma senha: alguém fora do navegador pode imitá-la. O limite por IP e um teto de gastos na Anthropic e na ElevenLabs são a proteção real. Configure esse teto nos painéis das duas.

## Como a sincronização protege os dados

- No app, **Ajustes › Dados › Sincronizar** cria um código como `K7QM-2XPA-9RTD-H4WN`. O mesmo código no outro aparelho junta os dois.
- Do código saem duas coisas: um *hash* (é o endereço do pacote no servidor) e uma chave AES-256 (só existe nos aparelhos). O código em si nunca é enviado.
- O pacote vai cifrado (AES-GCM) e comprimido. Quem tiver acesso à Cloudflare vê só bytes embaralhados.
- Perdeu o código? Não há como recuperar pelo servidor. Por isso o app mostra o código em Ajustes e continua oferecendo o backup em arquivo.
- Lançamentos de dois aparelhos se somam; o que foi apagado num some no outro; para metas, limites e ajustes vale a mudança mais recente.
- Pacotes sem uso por 1 ano são apagados sozinhos.

## Detalhes da IA

- Modelo: `claude-haiku-5-5` (troque em `CLAUDE_MODEL`), com `effort: "low"`. É o modelo feito para extrair e classificar, rápido e barato (centavos por assinante por mês). Para voltar ao Opus, use `claude-opus-5-5`.
- Saída com JSON Schema: o modelo só pode responder no formato que o app entende.
- Fallback do lado da Anthropic ligado (`fallbacks: "default"`): se o modelo recusar uma frase por engano, a própria API tenta outro modelo na mesma chamada.
- Se a IA falhar ou demorar mais de 9 s, o app usa o que o parser local entendeu.

## Testar localmente

```bash
cd server
printf 'ANTHROPIC_API_KEY=...\nELEVENLABS_API_KEY=...\nELEVENLABS_VOICE_ID=...\n' > .dev.vars
npx wrangler dev
```

`.dev.vars` está no `.gitignore`: nunca faça commit dele.
