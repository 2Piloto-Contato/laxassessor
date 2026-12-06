# Servidor do Lax (Cloudflare Worker)

Um servidor pequeno, opcional, que guarda as chaves e faz duas coisas para o app:

| Rota | O que faz |
|---|---|
| `POST /understand` | Frase difícil → lançamentos. Usa o Claude (API da Anthropic) com saída em JSON validado. O app só chama quando o parser local fica em dúvida, e sempre mostra o cartão "Entendi assim" antes de salvar. |
| `POST /tts` | Texto → áudio MP3 com a voz da ElevenLabs. Frases repetidas ("Anotado.") saem do cache e não gastam créditos. |
| `GET /health` | Diz se a IA e a voz estão configuradas. |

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

O deploy mostra o endereço (algo como `https://lax-servidor.SEU-USUARIO.workers.dev`). No app: **Ajustes › Servidor do Lax**, cole o endereço, toque em **Testar conexão** e ligue "IA para frases difíceis" e/ou "Voz ElevenLabs".

Só a IA ou só a voz? Configure só a chave correspondente; a outra rota responde "não configurada" e o app segue sem ela.

## Segurança e custo

- `ALLOWED_ORIGINS` (em `wrangler.toml`) lista quem pode chamar: o site no GitHub Pages e os apps nativos (Capacitor usa `capacitor://localhost` no iPhone e `https://localhost` no Android).
- Limite de 30 chamadas por minuto por IP (binding `LIMITER`). Ajuste em `wrangler.toml`.
- Textos limitados (600 caracteres para a IA, 400 por pedaço de voz).
- A origem não é uma senha: alguém fora do navegador pode imitá-la. O limite por IP e um teto de gastos na Anthropic e na ElevenLabs são a proteção real. Configure esse teto nos painéis das duas.

## Detalhes da IA

- Modelo: `claude-opus-5-5` (troque em `CLAUDE_MODEL`), com `effort: "low"`, que basta para frases curtas e responde rápido.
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
