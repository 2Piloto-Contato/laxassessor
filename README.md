# LAX – Assistente Financeiro

Gestor financeiro por voz. Você toca no **Lax** (uma gosminha verde), fala o que gastou, e ele anota e organiza tudo numa planilha por categoria.

> "Gastei 20 reais numa barrinha de whey" → R$ 20,00 · Saúde › Suplementos

## Como usar no celular
- **Android:** abra o link no Chrome, toque no Lax e permita o microfone. Para instalar: menu ⋮ → *Adicionar à tela inicial*.
- **iPhone:** abra no Safari (com Siri/Ditado ativado nos Ajustes).

## Arquivos
| Arquivo | O que faz |
|---|---|
| `index.html` | Telas do app: início com o Lax e a planilha editável |
| `parser.js` | O "cérebro": entende frases em português (valor, tipo, categoria, data) e notificações do banco |
| `importer.js` | Lê o extrato do banco (CSV ou OFX) e categoriza cada linha |
| `voice.js` | Voz do Lax: do aparelho, Piper (IA local) ou ElevenLabs (pelo servidor) |
| `server/` | Servidor opcional (Cloudflare Worker): IA para frases difíceis e voz ElevenLabs. Veja `server/README.md` |
| `lax3d.js` | Lax 3D interativo (Three.js) com física de geleia |
| `laxsvg.js` | Lax 2D com reações animadas (GSAP); usado na planilha e como reserva |
| `manifest.json`, `icon-*.png` | Permitem instalar como app |
| `art/` | Arte renderizada no Blender: Lax transparente, ícone, splash e post |
| `blender/lax.py` | Modelo e render do Lax no Blender (`pip install bpy`, depois `python3 blender/lax.py art 160`) |
| `blender/compose.js` | Monta ícone, splash e post a partir do render (Playwright) |

Por enquanto os dados ficam salvos só no navegador do aparelho.

## Voz de IA

A opção "Voz de IA, mais humana" usa o [Piper](https://github.com/rhasspy/piper) (licença MIT) com a voz pt-BR "Faber",
rodando no próprio aparelho via ONNX Runtime Web. Na primeira vez baixa ~80 MB (modelo do Hugging Face + motor), que ficam em cache.

## Testes do entendimento de fala

O arquivo `tests/frases.json` guarda frases reais e o que o Lax deve entender de cada uma (valor, categoria, descrição, data, conta).
Para rodar:

```
node tests/run.js        # mostra só o que falhou
node tests/run.js -v     # mostra tudo
node tests/sync.js       # sincronização e Contas a dois (criptografia e junção)
node tests/avisos.js     # avisos de contas a vencer (service worker)
node tests/importer.js   # leitura dos extratos de exemplo em tests/extratos
```

As frases que o app guarda em Ajustes › "Ajudar a melhorar o Lax" (correções, itens tirados ou apagados) viram novos casos aqui.

## Testes de tela

`tests/e2e/telas.js` abre o app de verdade num Chromium e confere o que a pessoa vê e faz: todas as telas abrem sem erro, anotar e perguntar, previsão do fim do mês, PIN (início livre, saldo e telas protegidos, digital com leitor simulado), atalhos do ícone, código de acesso, metas, comparar e cadastro da empresa por voz. Não precisa de internet: os arquivos são servidos deste repositório e o Lax aparece desenhado (sem o 3D).

```
npm i -D playwright && npx playwright install chromium   # uma vez só
node tests/e2e/telas.js        # todos (uns 2 minutos)
node tests/e2e/telas.js pin    # só os que têm "pin" no nome
node tests/e2e/toque.js         # celular com toque: teclado só ao tocar no campo, janela fecha arrastando
node mobile/build-web.js && node tests/e2e/app-nativo.js   # o app nativo (Capacitor) com um Android e um iPhone simulados
```

Rode antes de publicar uma mudança grande. Quem mexer numa tela e quebrar algo vê o ✗ com o motivo.

## Extrato do banco e notificações

- **Extrato › Importar extrato do banco**: aceita CSV (Nubank conta e fatura, Itaú, Inter e o formato comum dos bancos) e OFX. O que já foi anotado por voz vem desmarcado, e pagamento de fatura fica de fora para não contar duas vezes.
- **Compartilhar com o Lax**: com o app instalado, compartilhe o texto de uma notificação ou comprovante ("Compra aprovada R$ 32,90 em IFOOD") e ele abre o cartão de conferência.

## Empresário

- **Relatório para o contador** (Extrato, conta da empresa): faturamento, custos por categoria, pró-labore e todos os lançamentos do mês, pronto para imprimir ou salvar em PDF.
- **MEI** (Ajustes): lembrete do DAS todo dia 20 e acompanhamento do limite de faturamento do ano (R$ 81.000, ajustável), com aviso a partir de 80%.
- **Pró-labore e retiradas**: "tirei 3 mil de pró-labore" anota a saída na empresa e a entrada no pessoal de uma vez.

## App para celular (Android e iPhone)

Desde a 1.4.0 o app da loja é feito com Capacitor, na pasta `mobile/`: os arquivos do app vão dentro dele
(funciona sem internet e não depende do site). `mobile/native.js` é a ponte com o celular (voz, assinatura da
Google Play ou App Store, avisos agendados, digital/Face ID, compartilhar). A parte nativa é `mobile/android/.../LaxPlugin.java`
no Android e `mobile/ios/App/App/LaxPlugin.swift` no iPhone, com os mesmos métodos.
Como gerar o .aab: veja `play/LEIA-ME.md`. O iPhone compila num Mac do GitHub (`.github/workflows/ios.yml`) e vai
para o TestFlight por lá: veja `apple/LEIA-ME.md` e `apple/PENDENCIAS.md`.
