# Play Store: o que falta (anotado em 07/12/2026)

Quando perguntarem "o que falta para terminar a Play Store?", responder com esta lista.

## Depende do Thiago (no Play Console)

1. **Classificação do conteúdo.** O questionário pede para aceitar os termos da IARC, e esse clique foi bloqueado para a IA. Abrir o questionário e marcar o aceite. Depois a IA responde o resto (compras digitais = Sim).
2. **Imagens.** Do painel do Chrome, a IA só consegue enviar arquivos anexados no chat. Anexar os 6 arquivos de `play/imagens/`: ícone, destaque e 4 capturas.
3. **Nome do app.** Ficou "LAX – Assistente Financeiro". **Está certo**: é o nome escolhido. "Laxassessor – finanças por voz" era o nome antigo do roteiro. Não trocar.
4. **Detalhes do login (antigo "Acesso ao app").**
   - O app trava novos lançamentos sem assinatura, e o Google conta assinatura como restrição.
   - Se a resposta for "Não", o revisor pode rejeitar o app ao bater no paywall.
   - Se for "Sim", é preciso explicar como o revisor testa, e o Google não usa o período grátis para isso.
   - Público-alvo (18+) e o envio da Segurança dos dados só abrem depois desta parte.

## Recomendação para o item 4

- Responder **"Sim"**.
- Pedir ao Claude (sessão do repositório) para criar um **código de acesso para revisão**: em Ajustes → Sobre, um campo "Código de acesso" libera o app sem assinatura naquele aparelho.
- No Play Console, colocar a instrução: "Abra Ajustes → Sobre → Código de acesso e digite XXXX. Não é preciso login."
- Depois responder Público-alvo (18+) e Segurança dos dados.

## Versão do app para enviar
- Envie o **LAX-1.2.0.aab** (versão 1.2.0, código 4). Ele já tem o ícone novo, a abertura escura e a troca para o ícone "Chuva de moedas". Se já tiver enviado uma versão antiga, essa substitui sem problema.
