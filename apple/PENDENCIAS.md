# O que falta para o LAX sair na App Store

Passo a passo detalhado e textos prontos: `apple/LEIA-ME.md`.

## Pronto (feito no código)
- [x] App iPhone (Capacitor) com a mesma base do Android, só iPhone, versão 1.4.4
- [x] Assinatura pela App Store (StoreKit 2): planos, comprar, **Restaurar compras**, renovação e cancelamento explicados na tela
- [x] Links de **Termos de uso** e **Política de privacidade** na tela de assinatura
- [x] Sem "Tenho um código" no iPhone (a Apple exige que o acesso pago passe pela compra dela)
- [x] Face ID (opcional, no lugar do PIN), textos de permissão de microfone, voz e Face ID
- [x] Ícone, ícone alternativo "moedas", tela de abertura, atalhos do ícone (toque longo)
- [x] Avisos de contas e resumo da semana como notificações do iPhone
- [x] Manifesto de privacidade (PrivacyInfo.xcprivacy), sem rastreamento
- [x] Compilação num Mac do GitHub a cada mudança (Actions › App iPhone) — **compilou sem erro**
- [x] Envio ao TestFlight pelo GitHub (falta só a chave, item 3 abaixo)
- [x] 8 capturas 1320×2868 (`apple/imagens/iphone-6.9/`) e a captura da tela de planos para a revisão

## Falta (com você, na conta Apple)
1. [ ] Conta de desenvolvedor ativada (aguardando a Apple)
2. [ ] **Contratos**: aceitar "Apps pagos" + conta bancária + impostos (W-8BEN)
3. [ ] **Chave da API** do App Store Connect e os 4 secrets no GitHub (LEIA-ME, seção 1)
4. [ ] Criar o app no App Store Connect com o ID `com.laxassessor.app` (seção 2)
5. [ ] Criar as 3 assinaturas, sem teste grátis da loja (seção 3)
6. [ ] Rodar **Actions › App iPhone › Run workflow › Enviar para o TestFlight**
7. [ ] TestFlight interno: você e sua esposa; testar voz, Face ID, avisos, assinatura (grátis no TestFlight) e Restaurar compras
8. [ ] Preencher página, privacidade e notas da revisão (seções 4, 5 e 6)
9. [ ] Enviar para revisão

## Não tem no iPhone (por enquanto)
- **Compartilhar texto com o Lax** (ex.: notificação do banco › Compartilhar › LAX): no iPhone isso precisa de uma "extensão de compartilhamento" à parte. Dá para fazer depois.
- O teste da Play (12 testadores por 14 dias) **não existe na Apple**: o TestFlight é grátis e não tem prazo mínimo.

## Atenção
- **O site precisa continuar no ar** pelo menos com `privacidade.html`: a Apple e o Google pedem esse link.
- Quem já assinou no Android não fica assinado no iPhone (as lojas não conversam e o app não tem conta).
