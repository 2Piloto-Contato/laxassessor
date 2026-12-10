# Segurança dos dados (Google Play) e Privacidade do app (Apple)

Atualizado em 10/12/2026, depois das mudanças antes do lançamento: a IA vem **desligada** até a pessoa
permitir, a foto pede permissão, o servidor conta o uso da IA por aparelho e o código de acesso é
conferido no servidor. Esta é a minha leitura das regras de cada loja para o que o app faz hoje
(ver `privacidade.html`). **Quem envia o formulário é você**; confira antes de enviar.

## Google Play: Conteúdo do app › Segurança dos dados

- **O app coleta ou compartilha algum dos tipos de dados exigidos?** Sim
- **Todos os dados são criptografados em trânsito?** Sim (tudo vai por HTTPS)
- **Você oferece uma forma de pedir que os dados sejam excluídos?** Sim
  (Ajustes › Dados › Apagar tudo, que também apaga a cópia sincronizada no servidor; e o e-mail
  2piloto.suporte@gmail.com, que está na política)

Tipos de dados a marcar. Em todos: **Coletado: Sim · Compartilhado: Não** (a Anthropic e a Cloudflare
processam em nome do app, e o Google não conta isso como compartilhar) · **não** é processado só de passagem,
a não ser onde diz · **Opcional: Sim** (a pessoa liga ou não).

| Tipo no formulário | Processamento temporário? | Para quê (marcar) | O que é |
|---|---|---|---|
| Informações financeiras › Outras informações financeiras | Sim | Funcionalidade do app | Frase difícil enviada à IA (pode ter valores) e a descrição e o valor de um lançamento que a pessoa pede para reclassificar |
| Fotos e vídeos › Fotos | Sim | Funcionalidade do app | Foto de boleto, nota ou comprovante, lida pela IA e não guardada |
| Atividade no app › Outro conteúdo gerado pelo usuário | Não | Funcionalidade do app | "Ajudar o Lax a aprender": frase não entendida, com os números apagados, guardada até 120 dias |
| Informações e desempenho do app › Registros de falhas | Não | Análise | "Mandar erros automaticamente": mensagem do erro, versão e tipo de aparelho, guardada até 60 dias |
| Dispositivo ou outros IDs › Dispositivo ou outros IDs | Não | Prevenção de fraudes, segurança e conformidade | Número aleatório criado pelo app, enviado junto com o uso da IA e do código de acesso, para limitar o uso por aparelho |

Não marcar: localização, contatos, informações pessoais (nome, e-mail), áudio (o microfone vai para o
reconhecimento de voz do próprio Android, não para o app), saúde, mensagens, ID de publicidade.
A sincronização e as Contas a dois vão **criptografadas no aparelho** e o servidor não consegue ler, então
pela regra do Google não precisam ser marcadas (dados criptografados de ponta a ponta).

## Apple: App Store Connect › Privacidade do app

- **Você ou seus parceiros coletam dados deste app?** Sim. Em todos abaixo: **não** vinculado à identidade,
  **não** usado para rastreamento.

| Tipo | Finalidade |
|---|---|
| Conteúdo do usuário › Fotos ou vídeos | Funcionalidade do app |
| Conteúdo do usuário › Outro conteúdo do usuário | Funcionalidade do app (frases enviadas à IA e ao "Ajudar o Lax a aprender") |
| Informações financeiras › Outras informações financeiras | Funcionalidade do app (valores que podem estar nas frases) |
| Identificadores › ID do dispositivo | Funcionalidade do app (limite de uso da IA por aparelho) |
| Diagnóstico › Dados de falhas | Análise (só se a pessoa permitir "Mandar erros automaticamente") |

- **Rastreamento:** Não.
