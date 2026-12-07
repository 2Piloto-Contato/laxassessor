# LAX – Assistente Financeiro na Play Store: roteiro

Desde a versão 1.4.0 o LAX é um **app de verdade** (Capacitor): os arquivos do app vão dentro dele,
ele abre e funciona sem internet e não depende do site. Por isso **toda mudança no app precisa de
uma versão nova na loja** (o site não atualiza mais o app sozinho).
Até a 1.3.0 o app era o site aberto em tela cheia (Trusted Web Activity), na pasta antiga `android/`.

- Identificador do app: `com.laxassessor.app` (não muda nunca depois de publicado)
- Projeto do app: pasta `mobile/` (Android em `mobile/android/`). A pasta `android/` é o app antigo (TWA), só para consulta.
- Imagens da loja: pasta `play/imagens/`
- Arquivos do site raiz (`2piloto-contato.github.io`): pasta `play/site-raiz/`

> A chave de envio (`laxassessor-upload.jks`) e a senha **não** ficam no GitHub.
> Guarde as duas num lugar seguro (por exemplo, um gerenciador de senhas e o Google Drive).
> Sem elas não dá para mandar atualizações; se perder, o Google consegue trocar a chave, mas demora alguns dias.

---

## 1. Criar o app no Play Console

1. Abra o Play Console e clique em **Criar app**.
2. Preencha:
   - **Nome do app:** LAX – Assistente Financeiro
   - **Idioma padrão:** Português (Brasil)
   - **App ou jogo:** App
   - **Gratuito ou pago:** Gratuito
3. Marque as declarações e clique em **Criar app**.

## 2. Mandar o app para o teste fechado

1. Menu da esquerda: **Testar e lançar → Testes → Teste fechado**. Use a faixa "Alpha" que já vem criada, ou crie uma.
2. Clique em **Criar nova versão**.
3. Se pedir, aceite a **Assinatura de apps do Google Play** (é o recomendado).
4. Envie o arquivo **`app-release.aab`**.
5. **Nome da versão:** 1.1.1 (arquivo `laxassessor-1.1.1.aab`; se já enviou uma versão anterior, mande a 1.1.1 por cima)
6. **Notas da versão:**
   ```
   <pt-BR>
   Primeira versão de teste do LAX – Assistente Financeiro. Você fala. O LAX organiza.
   </pt-BR>
   ```
7. Em **Testadores**, crie uma lista de e-mails, coloque os e-mails das pessoas (contas Google) e salve.
8. Revise e clique em **Iniciar lançamento para teste fechado**.
9. Copie o **link de participação** e mande para os testadores. Cada um abre o link, aceita e instala pela Play Store.

> **Conta pessoal criada depois de novembro de 2023:** para liberar o app para todo mundo, o Google exige
> pelo menos **12 testadores** com o teste fechado instalado por **14 dias seguidos**. Conte isso ao convidar as pessoas.

## 3. Mandar para mim a impressão digital da chave do Google  ⚠️ importante

Depois do primeiro envio, vá em **Testar e lançar → Configuração → Integridade do app → Assinatura do app**.
Copie o **Certificado SHA-256** da *Chave de assinatura do app* e me mande.
Eu coloco no arquivo `.well-known/assetlinks.json`. Sem isso, o app instalado pela loja abre com uma
barrinha de endereço em cima (funciona, mas fica com cara de navegador).

## 3b. Assinaturas (3 planos)

Os 7 dias grátis são dados **pelo próprio app**, sem cartão, contando do primeiro uso. Por isso as assinaturas **não** têm oferta de teste grátis.

Antes de tudo, o Google exige o **perfil de pagamentos (conta de comerciante)**: é o aviso azul
"Declare seu status de comerciante" no topo do Play Console. Clique nele e preencha (nome, endereço,
dados bancários para receber). Sem isso, a opção de criar assinaturas não aparece.

Depois de enviar o `.aab` **versão 1.1.1** (ela já tem a permissão de pagamento), crie **três assinaturas**
em **Monetizar com o Google Play → Produtos → Assinaturas → Criar assinatura**. Os IDs têm que ser
exatamente estes, porque é o que o app procura:

| ID do produto | Nome | Plano básico (ID) | Cobrança | Preço |
|---|---|---|---|---|
| `lax_mensal` | LAX Mensal | `mensal` | Renovação automática, 1 mês | R$ 19,90 |
| `lax_trimestral` | LAX Trimestral | `trimestral` | Renovação automática, 3 meses | R$ 49,90 |
| `lax_anual` | LAX Anual | `anual` | Renovação automática, 1 ano | R$ 149,90 |

Em cada uma: crie o plano básico da tabela, ponha o preço e **ative**. **Não** crie oferta de teste grátis.
Se você já tinha criado a oferta `teste-7-dias`, pode **desativá-la** (o app, desde a 1.4.3, compra sempre o plano básico).

O app lê o preço direto do Google Play. Se um dia você mudar o preço no Console, a tela do app muda sozinha.

Para testar sem pagar de verdade: **Configuração → Teste de licença**, adicione os e-mails dos
testadores. Para eles, o Google simula a cobrança (e o período passa em minutos).

Como funciona no app:
- Só o app da Play Store cobra. O site no navegador continua grátis.
- A tela mostra os 3 planos, com o anual já marcado ("R$ 12,49 por mês").
- Sem assinatura, a pessoa vê tudo e pode salvar o backup, mas não anota coisas novas.
- O próprio app confirma cada assinatura nova junto ao Google Play (se não confirmar em 3 dias, o
  Google devolve o dinheiro). Isso acontece sozinho, ao abrir o app.
- Se o aparelho não tiver Google Play, ninguém fica trancado do lado de fora: o app libera.
- Trocar de plano: a pessoa cancela o atual na Play Store e assina o outro.

## 4. Página da loja (Crescer → Presença na loja → Página principal da loja)

**Nome do app** (até 30 caracteres)
```
LAX – Assistente Financeiro
```

**Descrição curta** (até 80 caracteres)
```
Você fala. O LAX organiza. Controle seus gastos sem planilha. 7 dias grátis.
```

**Descrição completa**
```
LAX – seu assistente financeiro inteligente.

Você fala. O LAX organiza.
Controle seus gastos, organize suas contas e acompanhe suas metas financeiras sem precisar preencher planilhas.

Conte pro Lax o que você gastou, do seu jeito, e ele organiza tudo numa planilha bonita.

"Gastei 45 no almoço e 12 no café." Pronto: dois lançamentos, com categoria, data e valor certinhos. Pode falar ou escrever.

O QUE O LAX FAZ
• Entende o que você fala: "paguei 120 de luz", "recebi 3 mil de salário", "dividi o jantar em 3x de 80"
• Separa em categorias sozinho: mercado, restaurante, transporte, moradia, assinaturas e muito mais
• Extrato do mês com saldo, quanto entrou, quanto saiu e quanto dá para gastar por dia
• Contas fixas e parcelas: o Lax lembra o que vence e anota sozinho todo mês
• Limites por categoria, com aviso antes de estourar
• Metas com um potinho que enche a cada valor guardado
• Desafios curtos e conquistas para criar o hábito de anotar
• Modo Empresário: separa as contas da empresa das pessoais, com relatório em PDF e acompanhamento do limite do MEI
• Importa o extrato do banco (OFX ou CSV) e entende notificações do banco compartilhadas com ele

O LAX
O Lax é um mascote de gelatina que reage a tudo: fica feliz quando o mês vai bem, preocupado quando aperta. As moedinhas dentro dele mostram quanto da sua renda do mês ainda sobra. Dá para mudar a cor dele e o cenário.

PRIVACIDADE DE VERDADE
• Sem cadastro, sem e-mail, sem anúncio, sem rastreamento
• Seus dados ficam no seu celular
• Bloqueio com PIN, backup em arquivo e sincronização entre aparelhos com criptografia (opcional)

Funciona mesmo sem internet para anotar.

7 DIAS GRÁTIS, SEM CARTÃO
Use tudo à vontade nos primeiros 7 dias, sem cadastrar cartão. Depois, para continuar anotando, escolha o plano: mensal (R$ 19,90), trimestral (R$ 49,90) ou anual (R$ 149,90, a partir de R$ 12,49 por mês). Todos os planos têm os mesmos recursos. A assinatura é cobrada pelo Google Play ao confirmar e renova sozinha até você cancelar em Play Store → Pagamentos e assinaturas. Sem assinatura, você continua vendo seus lançamentos e pode salvar o backup dos seus dados.
```

**Imagens** (pasta `play/imagens/`):
- Ícone do app: `icone-512.png`
- Recurso gráfico: `destaque-1024x500.png`
- Capturas de tela do telefone: pasta `celular/` (8 imagens, 1080×1920, já com texto de venda, na ordem 1 a 8)
- Capturas de tablet de 7 polegadas: pasta `tablet-7/` (8 imagens, 1080×1920)
- Capturas de tablet de 10 polegadas: pasta `tablet-10/` (8 imagens, 1440×2560)

**Categoria:** Finanças · **E-mail de contato:** o seu e-mail de desenvolvedor

## 5. Conteúdo do app (Política → Conteúdo do app)

| Item | Resposta |
|---|---|
| Política de privacidade | `https://2piloto-contato.github.io/laxassessor/privacidade.html` |
| Acesso ao app | Todas as funcionalidades estão disponíveis sem restrições (não tem login) |
| Anúncios | Não, o app não contém anúncios |
| Classificação do conteúdo | Categoria **Utilitário/Produtividade**; responder **Não** a tudo (violência, sexo, linguagem, drogas, apostas, interação entre usuários, compartilhamento de localização). **Compras digitais: Sim** (assinatura). |
| Público-alvo | **18 anos ou mais** |
| App de notícias | Não |
| Apps de saúde | Nenhum |
| Recursos financeiros | Marque só o que se aplica a gestão de finanças pessoais (orçamento, controle de gastos). O app **não** oferece empréstimo, pagamento, investimento, cripto nem banco. |
| Governo | Não |
| ID de publicidade | Não usa |

### Segurança dos dados

Esta é a minha leitura da política do Google para o que o app faz hoje. Ajuste se você ligar algo novo.

- **O app coleta ou compartilha algum dos tipos de dados exigidos?** Sim
- **Todos os dados são criptografados em trânsito?** Sim (tudo vai por HTTPS)
- **Os usuários podem pedir que os dados sejam excluídos?** Sim (Ajustes → apagar tudo; e desligar a sincronização apaga a cópia do servidor)

Tipos de dados a marcar:

| Tipo | Coletado | Compartilhado | Opcional? | Para quê |
|---|---|---|---|---|
| Informações financeiras → Outras informações financeiras | Sim | Não | Opcional | Funcionalidade do app (só quando a IA lê uma frase difícil e na sincronização criptografada) |
| Mensagens no app → Outras mensagens no app | Sim, processamento temporário | Não | Opcional | Funcionalidade do app (texto que o Lax fala, quando a voz ElevenLabs está ligada) |

Não marcar: localização, contatos, fotos, identificadores do dispositivo, informações pessoais (nome, e-mail),
atividade no app, dados de saúde. O áudio do microfone vai para o reconhecimento de voz do próprio
Android, e não para o app.

---

## Gerar uma versão nova do app

Toda mudança no app (index.html, os .js, imagens) só chega a quem usa o app numa versão nova da loja.

1. Aumente `versionCode` (e `versionName`) em `mobile/android/app/build.gradle`.
2. Crie `mobile/android/keystore.properties` (nunca vai para o git) com:
   ```
   storeFile=/caminho/para/laxassessor-upload.jks
   storePassword=SENHA
   keyAlias=upload
   keyPassword=SENHA
   ```
3. Precisa de Node 24, Java 21 e o Android SDK. Dentro de `mobile/`:
   ```
   npm install
   node build-web.js          # copia o app para mobile/www, com fontes e bibliotecas dentro
   npx cap sync android
   cd android && ./gradlew bundleRelease
   ```
   O arquivo sai em `mobile/android/app/build/outputs/bundle/release/app-release.aab`.
4. Antes de mandar, rode os testes: `node tests/e2e/app-nativo.js` (e os outros do README).
