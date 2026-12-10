# Teste fechado do LAX: guia para os testadores

O Google exige 12 pessoas testando o app por 14 dias seguidos antes de liberar a produção.
Este é o roteiro para mandar ao serviço de testadores (ou para quem for testar).

**O código de testador não fica aqui** (o repositório é público). Ele foi passado ao Thiago no chat.
Vale até 31/03/2027 e libera o app sem assinatura no aparelho de quem digitar.
Quem não tiver o código pede um novo ao Claude.

Desde 10/12/2026 existe um **código de testador novo** (formato LAX-XXXX-XXXX-XXXX-XXXX). O código é conferido no servidor, então o testador precisa estar com internet ao digitar, e cada código vale para um número limitado de aparelhos (40 para o de testador). O código antigo continua valendo dentro desse limite.

## Mensagem pronta para mandar aos testadores

> Obrigado por testar o **LAX – Assistente Financeiro**!
>
> 1. Entre no teste por este link, com a mesma conta Google do celular:
>    https://play.google.com/apps/testing/com.laxassessor.app
> 2. Toque em "Tornar-se testador" e depois em "Baixar no Google Play". Instale o LAX.
> 3. Abra o app. Quando aparecer a tela de planos, toque em **"Tenho um código"** e digite: **[CÓDIGO]**
>    (ou depois, em Mais → Sobre e privacidade → Código de acesso).
> 4. **Fique com o app instalado por 14 dias** e abra pelo menos uma vez por dia. Se desinstalar, o teste não conta.
> 5. Achou um problema ou tem uma ideia? Mande pelo próprio app: **Mais → Fale com a gente**.
>    Deixe ligado "Incluir dados técnicos" quando for um problema: ajuda muito a achar o erro.
>
> Passo a passo completo: https://2piloto-contato.github.io/laxassessor/testar.html

## Roteiro de 14 dias (uma tarefa curta por dia)

| Dia | O que fazer |
|---|---|
| 1 | Instalar, digitar o código, falar o primeiro gasto ("gastei 30 no almoço"). |
| 2 | Anotar uma entrada ("recebi 2000 de salário") e ver o Extrato. |
| 3 | Cadastrar uma conta fixa (luz, internet) com o dia do vencimento. |
| 4 | Criar uma meta e guardar um valor nela. |
| 5 | Criar um limite ("limite de 300 para delivery"). |
| 6 | Perguntar ao Lax: "quanto gastei este mês?" e "quanto vai sobrar no fim do mês?". |
| 7 | Ligar os avisos de contas e o resumo da semana (Ajustes → Lembrete). |
| 8 | Falar vários gastos de uma vez ("uber 20, padaria 15 e farmácia 40"). |
| 9 | Testar Contas a dois (Mais → Contas a dois), sozinho ou com alguém. |
| 10 | Ligar o PIN (Ajustes → Dados) e abrir o app de novo. |
| 11 | Salvar um backup e abrir a planilha ou o PDF. |
| 12 | Trocar o cenário e a cor do Lax (Ajustes → Aparência). |
| 13 | Usar o app no modo escuro e com letra maior. |
| 14 | Mandar uma opinião final pelo "Fale com a gente". |

## Onde chegam as mensagens
- E-mail de suporte: o que estiver em `SUPPORT` no `index.html` (hoje 2piloto.suporte@gmail.com).
- O app nunca manda nada sozinho: só vai o que a pessoa enviar pelo e-mail ou pelo compartilhar.

## Regras do Google que valem para o teste
- Testadores precisam ser pessoas reais, com conta Google e o app instalado. Robôs ou contas falsas violam a política e podem bloquear a conta de desenvolvedor.
- Contam os 14 dias **seguidos** com pelo menos 12 pessoas inscritas.
