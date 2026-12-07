# Play Store: o que falta (anotado em 07/12/2026)

Quando perguntarem "o que falta para terminar a Play Store?", responder com esta lista.

## Situação em 07/12/2026 (fim do dia)

Já feito pela outra IA:
- Questionário de classificação respondido e salvo. Resultado: Brasil 14 anos (o ClassInd subiu a idade por causa das compras no app), EUA Livre, Europa PEGI 3, Alemanha USK todas as idades, resto do mundo 3 anos.
- Categoria do app: Finanças.
- Nome, descrição curta e descrição completa preenchidos.
- Nada foi enviado para revisão.

Falta para tudo ficar verde:
1. **E-mail de contato da loja** (Configurações da loja). Aparece publicamente no Google Play. O Thiago decide qual e-mail usar.
2. **Imagens.** Do painel do Chrome, a IA só consegue enviar arquivos anexados no chat. Imagens novas prontas em `play/imagens/` (07/12/2026, visual atual, com texto de venda): `icone-512.png`, `destaque-1024x500.png`, 8 capturas de celular em `celular/`, 8 de tablet 7" em `tablet-7/` e 8 de tablet 10" em `tablet-10/`. Anexar no chat da outra IA, ou enviar direto no Play Console (Presença na loja → Página principal). Se já tiver enviado as 4 capturas antigas, apagar e trocar pelas novas, na ordem 1 a 8.
3. **Nome do app.** Ficou "LAX – Assistente Financeiro". **Está certo**: é o nome escolhido. "Laxassessor – finanças por voz" era o nome antigo do roteiro. Não trocar.
4. **Detalhes do login (antigo "Acesso ao app").**
   - O app trava novos lançamentos sem assinatura, e o Google conta assinatura como restrição.
   - Se a resposta for "Não", o revisor pode rejeitar o app ao bater no paywall.
   - Se for "Sim", é preciso explicar como o revisor testa, e o Google não usa o período grátis para isso.
   - Público-alvo (18+) e o envio da Segurança dos dados só abrem depois desta parte.

## Recomendação para o item 4 (o código já existe)

- Responder **"Sim"**.
- O **código de acesso para revisão já está no app** (desde 07/12/2026): em Ajustes → Sobre → "Código de acesso", ele libera o app sem assinatura naquele aparelho e vale até 31/12/2027.
- O código em si **não fica no repositório** (o repositório é público). Ele foi enviado ao Thiago no chat; quem não tiver o código pede um novo ao Claude.
- No Play Console, colocar a instrução: "Abra o app, toque em Mais → Sobre e privacidade → Código de acesso, digite o código e toque em Liberar. Não é preciso login."
- Depois responder Público-alvo (18+) e Segurança dos dados.

## Versão do app para enviar
- Envie o **LAX-1.4.0.aab** (versão 1.4.0, código 6). **Não envie mais a 1.3.0.**
- A 1.4.0 é o LAX como app de verdade (Capacitor): tudo vai dentro do app, abre sem internet e não depende do site. Mesmo pacote (`com.laxassessor.app`) e mesma chave, então substitui a 1.3.0 normalmente.
- Traz tudo de dezembro: metas e voz do casal, resumo da semana, Fale com a gente, 5 lançamentos grátis, código de testador.
- **Quem já usava o app antigo** (Thiago e esposa): os dados do app antigo ficavam no Chrome e **não passam sozinhos** para o app novo. Antes de atualizar: Ajustes → Dados → **Salvar backup**. Depois, no app novo: Ajustes → Dados → Abrir backup.
- **Segurança dos dados:** continua igual. O app pede o microfone, mas o áudio vai para o reconhecimento de voz do próprio Android, não para o app nem para nós.
- **Notas da versão (pt-BR):** "Novo LAX: agora funciona sem internet, mais rápido. Metas do casal, resumo da semana e o botão Fale com a gente."

## Teste fechado (12 testadores por 14 dias)
- Guia e mensagem pronta para os testadores: `play/TESTADORES.md`. Página pública com o passo a passo: https://2piloto-contato.github.io/laxassessor/testar.html
- O app já aceita o **código de testador** (vale até 31/03/2027). Ele não fica no repositório; foi passado ao Thiago no chat.
- Os testadores mandam problemas pelo próprio app (Mais → Fale com a gente), que chega no e-mail de suporte.
- Os testadores devem receber a **1.4.0** (app de verdade). Mandar a 1.4.0 para o teste fechado **antes** de pagar os testadores.
