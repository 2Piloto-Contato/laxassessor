# LAX na App Store (iPhone)

O app do iPhone é o mesmo app do Android (pasta `mobile/`, Capacitor), com a parte nativa do iPhone em
`mobile/ios/App/App/LaxPlugin.swift`. **Não precisa de Mac**: o GitHub compila num Mac da nuvem
(`.github/workflows/ios.yml`).

- A cada mudança no app, o GitHub compila para o simulador e mostra se continua compilando (aba **Actions › App iPhone**).
- Para mandar ao **TestFlight**: Actions › App iPhone › **Run workflow** › marcar **Enviar para o TestFlight** › Run.
  Em uns 15 minutos a versão aparece no App Store Connect e, depois do processamento, no app TestFlight.

Só iPhone (sem iPad). Versão 1.6.2. Identificador (bundle ID): `com.laxassessor.app`.
O widget (tela inicial e tela de bloqueio) vai dentro do app, com o ID `com.laxassessor.app.widget`: o envio ao TestFlight registra esse ID sozinho. Ele recebe os dados do app pelo chaveiro do iPhone (grupo `TEAMID.com.laxassessor.shared`), então não é preciso criar App Group.

---

## 1. Uma vez só: ligar o GitHub à sua conta Apple

1. **App Store Connect › Usuários e acesso › Integrações › API do App Store Connect › Chaves da equipe**.
   (Se pedir, solicite acesso à API primeiro; é aprovado na hora.)
2. **Gerar chave**: nome `GitHub LAX`, acesso **Admin** (precisa para criar os certificados sozinho).
   Baixe o arquivo `AuthKey_XXXXXXXX.p8`. Ele **só pode ser baixado uma vez**: guarde num lugar seguro.
3. Anote o **Key ID** (ao lado da chave) e o **Issuer ID** (no topo da página).
4. O **Team ID** está em developer.apple.com › Account › **Membership details**.
5. No GitHub: repositório › **Settings › Secrets and variables › Actions › New repository secret**, crie 4:

| Nome | Valor |
|---|---|
| `APPSTORE_KEY_ID` | o Key ID |
| `APPSTORE_ISSUER_ID` | o Issuer ID |
| `APPSTORE_KEY_P8` | o texto inteiro do arquivo .p8 (abra no Bloco de Notas e copie tudo, com as linhas BEGIN e END) |
| `APPLE_TEAM_ID` | o Team ID |

> A chave fica só nos secrets do GitHub (ninguém vê depois de salvar, nem quem abre o repositório).
> Nunca cole a chave em conversa, e-mail ou arquivo do repositório.

## 2. Criar o app no App Store Connect

**Apps › + › Novo app**
- Plataforma: **iOS** · Nome: **LAX – Assistente Financeiro** · Idioma principal: **Português (Brasil)**
- ID do pacote: **com.laxassessor.app** (se não aparecer na lista, crie em developer.apple.com › Identifiers › + › App IDs, com esse ID; a capacidade **In-App Purchase** já vem ligada)
- SKU: `lax-ios` · Acesso: completo

## 3. Assinatura (Monetização › Assinaturas)

Antes: **Contratos** › aceitar o contrato de **Apps pagos** e preencher **conta bancária** e **impostos** (o formulário W-8BEN, para quem é do Brasil).
Sem isso as assinaturas não funcionam, nem no teste.

1. **Grupo de assinaturas**: `LAX` (nome que aparece para a pessoa: **LAX**)
2. Três assinaturas no mesmo grupo, **com estes IDs exatos** (o app procura por eles):

| ID do produto | Nome de referência | Duração | Preço (Brasil) | Nível |
|---|---|---|---|---|
| `lax_anual` | LAX Anual | 1 ano | R$ 149,90 | 1 |
| `lax_trimestral` | LAX Trimestral | 3 meses | R$ 49,90 | 1 |
| `lax_mensal` | LAX Mensal | 1 mês | R$ 19,90 | 1 |

   Os três no **mesmo nível** (mesmos recursos; a pessoa pode trocar de plano).
3. **Não** crie oferta introdutória (teste gratuito): os 7 dias grátis são dados pelo próprio app, sem cartão, contando do primeiro uso.
4. Localização (Português): nome de exibição `LAX Anual` / `LAX Trimestral` / `LAX Mensal`, descrição `Acesso completo ao LAX`.
5. **Captura de tela para revisão**: use `apple/imagens/revisao-assinatura.png` (a tela de planos).

## 4. Página do app (Distribuição › versão 1.6.2)

**Nome** (até 30): `LAX – Assistente Financeiro`

**Subtítulo** (até 30): `Controle de gastos por voz`

**Texto promocional** (até 170):
```
Fale "gastei 45 no almoço" e pronto: o Lax anota, separa por categoria e mostra quanto sobra no fim do mês. 7 dias grátis, sem cartão.
```

**Palavras-chave** (até 100, separadas por vírgula, sem espaço):
```
gastos,finanças,orçamento,planilha,controle,dinheiro,contas,economia,MEI,metas,casal,voz,extrato
```

**Descrição**:
```
LAX – seu assistente financeiro inteligente.

Você fala. O LAX organiza.
Controle seus gastos, organize suas contas e acompanhe suas metas financeiras sem precisar preencher planilhas.

"Gastei 45 no almoço e 12 no café." Pronto: dois lançamentos, com categoria, data e valor certinhos. Pode falar ou escrever.

O QUE O LAX FAZ
• Entende o que você fala: "paguei 120 de luz", "recebi 3 mil de salário", "dividi o jantar em 3x de 80"
• Separa em categorias sozinho: mercado, restaurante, transporte, moradia, assinaturas e muito mais
• Extrato do mês com saldo, quanto entrou, quanto saiu e previsão do fim do mês
• Contas fixas e parcelas: avisa antes de vencer, com o botão "Já paguei" na notificação
• Limites por categoria, com aviso antes de estourar
• Metas com um potinho que enche a cada valor guardado
• Contas a dois: um espaço do casal com caixa, contas da casa e metas juntos, sem misturar o resto
• Modo Empresário: separa as contas da empresa das pessoais, com relatório em PDF e acompanhamento do limite do MEI
• Resumo da semana e importação do extrato do banco (OFX ou CSV)

O LAX
O Lax é um mascote de gelatina que reage a tudo: fica feliz quando o mês vai bem, preocupado quando aperta. As moedinhas dentro dele mostram quanto da sua renda do mês ainda sobra.

PRIVACIDADE DE VERDADE
• Sem cadastro, sem e-mail, sem anúncio, sem rastreamento
• Seus dados ficam no seu iPhone
• Bloqueio com PIN ou Face ID, backup em arquivo e sincronização com criptografia (opcional)

ASSINATURA
Use tudo à vontade nos primeiros 7 dias, sem cartão. Depois, para continuar anotando, escolha o plano: mensal (R$ 19,90), trimestral (R$ 49,90) ou anual (R$ 149,90). Todos os planos têm os mesmos recursos. O pagamento é cobrado na sua conta Apple ao confirmar a compra. A assinatura renova automaticamente, a menos que seja cancelada pelo menos 24 horas antes do fim do período atual. Gerencie ou cancele em Ajustes › seu nome › Assinaturas. Sem assinatura, você continua vendo seus lançamentos e pode salvar o backup.

Termos de uso: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
Política de privacidade: https://2piloto-contato.github.io/laxassessor/privacidade.html
```

**URL de suporte**: `https://2piloto-contato.github.io/laxassessor/privacidade.html#contato`
**URL de marketing**: (deixe em branco)
**Direitos autorais**: `2026 [seu nome]`

**Capturas de tela** — iPhone 6,9": pasta `apple/imagens/iphone-6.9/` (8 imagens, 1320×2868, na ordem 1 a 8).
A Apple usa essas mesmas para os tamanhos menores; iPad não é preciso (o app é só iPhone).

**Informações gerais do app**
- Categoria: **Finanças** (secundária: Produtividade)
- Classificação etária: responder **Nenhum/Não** a tudo → fica **4+**. (Compras no app: Sim.)
- **Política de privacidade (URL)**: `https://2piloto-contato.github.io/laxassessor/privacidade.html`

## 5. Privacidade do app (questionário "Rótulos de privacidade")

Leitura das regras da Apple para o que o app faz hoje (ver `privacidade.html`):

- **Você ou seus parceiros coletam dados deste app?** → **Sim**, apenas:
  - **Conteúdo do usuário › Outro conteúdo do usuário** — finalidade: **Funcionalidade do app**;
    **não** vinculado à identidade; **não** usado para rastreamento.
    (É o texto das frases enviadas à IA e à voz ElevenLabs, quando a pessoa liga essas funções, e o cache das frases faladas no servidor.)
- Não marcar: contato, localização, identificadores, dados de uso, diagnóstico, financeiros.
  Os lançamentos ficam no aparelho; a sincronização e as Contas a dois vão **criptografados no aparelho**, e o servidor não consegue ler.
- **Rastreamento**: Não.

> Se o servidor do Lax (IA/voz) continuar desligado no lançamento, nada sai do aparelho e dá para responder **"Não, não coletamos dados"**.

## 6. Informações para a revisão (App Review)

- **Login**: não precisa (o app não tem conta). Desmarque "Login obrigatório".
- **Notas**:
```
O LAX não tem conta nem login. Para testar: toque no microfone e diga, por exemplo, "gastei 30 no almoço", ou digite isso na caixa de texto e toque em Contar.
Os 7 primeiros dias de uso são livres, sem cartão. Depois, anotar abre a tela de assinatura (lax_anual, lax_trimestral, lax_mensal), que pode ser testada com uma conta Sandbox. Para ver a tela antes, vá em Ajustes › "Ver os planos". "Restaurar compras" fica na mesma tela.
Microfone e reconhecimento de voz: só para transformar a fala em lançamento; o áudio não é gravado.
Face ID: opcional, para abrir o app sem digitar o PIN (Ajustes › Dados › PIN).
Todos os dados ficam no aparelho.
```
- **Contato**: seu nome, telefone e e-mail (só a Apple vê).

## 7. Testar antes (TestFlight)

1. Depois do primeiro envio pelo GitHub, a versão aparece em **TestFlight** no App Store Connect.
2. **Teste interno**: adicione você e sua esposa (precisam ser usuários da sua equipe no App Store Connect, função "Developer" ou "Marketing"). Não precisa de revisão da Apple.
3. No iPhone dela: instalar o app **TestFlight**, aceitar o convite e instalar o LAX.
4. Compras no TestFlight são **de teste (grátis)**: dá para testar a assinatura inteira sem pagar nada.

## 8. Enviar para revisão

Com a página preenchida, a versão do TestFlight escolhida em **Build** e as 3 assinaturas anexadas à versão
(seção "Compras no app e assinaturas"), toque em **Adicionar para revisão** › **Enviar**. Costuma levar de 1 a 3 dias.
