/* Laxassessor: citações reais e dicas do Lax, ligadas ao contexto de cada lançamento.
   Regra: só entram citações reais. Quando a autoria é popular mas não comprovada, o autor vem como "atribuída a ...".
   As dicas do Lax são textos próprios do app, assinados por ele. */
(function () {
  // [texto, autor, obra (ou ""), etiquetas]
  const Q = [
    /* ---------- Benjamin Franklin ---------- */
    ["Cuidado com as pequenas despesas: um pequeno vazamento afunda um grande navio.", "Benjamin Franklin", "O Caminho para a Riqueza", "pequeno assinatura lanche cafe delivery poupar"],
    ["Se você quer saber o valor do dinheiro, tente pedir emprestado.", "Benjamin Franklin", "Almanaque do Pobre Ricardo", "divida emprestimo"],
    ["Quem vai pedir emprestado vai à tristeza.", "Benjamin Franklin", "O Caminho para a Riqueza", "divida emprestimo cartao"],
    ["Compre o que você não precisa e logo venderá o que precisa.", "Benjamin Franklin", "O Caminho para a Riqueza", "compras roupa eletronico grande online"],
    ["Tempo é dinheiro.", "Benjamin Franklin", "Conselhos a um Jovem Comerciante", "salario freela trabalho transporte"],
    ["Investir em conhecimento rende sempre os melhores juros.", "atribuída a Benjamin Franklin", "", "educacao livro curso"],
    ["O orgulho que janta vaidade ceia desprezo.", "Benjamin Franklin", "O Caminho para a Riqueza", "compras roupa beleza"],
    ["Prefira ir para a cama sem jantar a acordar com dívidas.", "Benjamin Franklin", "O Caminho para a Riqueza", "divida cartao saldo_neg"],
    ["Os credores têm melhor memória do que os devedores.", "Benjamin Franklin", "Almanaque do Pobre Ricardo", "divida cartao emprestimo"],
    ["A diligência é a mãe da boa sorte.", "Benjamin Franklin", "O Caminho para a Riqueza", "extra freela salario venda"],
    ["O que sustenta um vício criaria dois filhos.", "Benjamin Franklin", "O Caminho para a Riqueza", "bar lazer pequeno"],
    ["Muitos poucos fazem um muito.", "Benjamin Franklin", "O Caminho para a Riqueza", "pequeno poupar investimento"],
    ["Um centavo poupado é um centavo ganho.", "atribuída a Benjamin Franklin", "", "pequeno poupar mercado"],
    ["Tem algo para fazer amanhã? Faça hoje.", "Benjamin Franklin", "O Caminho para a Riqueza", "inicio contas"],

    /* ---------- Warren Buffett ---------- */
    ["Preço é o que você paga. Valor é o que você leva.", "Warren Buffett", "Carta aos acionistas, 2008", "grande compras eletronico viagem geral"],
    ["Regra número 1: nunca perca dinheiro. Regra número 2: nunca esqueça a regra número 1.", "Warren Buffett", "", "investimento"],
    ["Seja temeroso quando os outros são gananciosos, e ganancioso quando os outros são temerosos.", "Warren Buffett", "Carta aos acionistas, 1986", "investimento"],
    ["Alguém está sentado à sombra hoje porque alguém plantou uma árvore há muito tempo.", "Warren Buffett", "", "investimento poupar saldo_pos"],
    ["O risco vem de não saber o que você está fazendo.", "Warren Buffett", "", "investimento"],
    ["Só quando a maré baixa você descobre quem estava nadando pelado.", "Warren Buffett", "Carta aos acionistas, 2001", "saldo_neg divida"],
    ["É muito melhor comprar uma empresa maravilhosa a um preço justo do que uma empresa razoável a um preço maravilhoso.", "Warren Buffett", "Carta aos acionistas, 1989", "investimento"],
    ["Nosso período de investimento favorito é para sempre.", "Warren Buffett", "Carta aos acionistas, 1988", "investimento"],
    ["Leva 20 anos para construir uma reputação e cinco minutos para arruiná-la.", "Warren Buffett", "", "trabalho freela venda"],
    ["Não guarde o que sobra depois de gastar; gaste o que sobra depois de guardar.", "atribuída a Warren Buffett", "", "salario receita extra poupar"],
    ["O melhor investimento que você pode fazer é em si mesmo.", "Warren Buffett", "", "educacao curso saude academia"],
    ["Se você não encontrar um jeito de ganhar dinheiro enquanto dorme, vai trabalhar até morrer.", "atribuída a Warren Buffett", "", "rendimento investimento"],
    ["Nunca teste a profundidade de um rio com os dois pés.", "atribuída a Warren Buffett", "", "investimento grande"],

    /* ---------- Charlie Munger ---------- */
    ["O grande dinheiro não está em comprar ou vender, mas em esperar.", "Charlie Munger", "", "investimento rendimento"],
    ["Mostre-me o incentivo e eu lhe mostrarei o resultado.", "Charlie Munger", "", "salario trabalho"],
    ["Inverta, sempre inverta.", "Charlie Munger", "", "geral"],

    /* ---------- Benjamin Graham ---------- */
    ["No curto prazo, o mercado é uma máquina de votar; no longo prazo, é uma máquina de pesar.", "Benjamin Graham", "citado por Warren Buffett", "investimento"],
    ["O maior problema do investidor, e até seu pior inimigo, provavelmente é ele mesmo.", "Benjamin Graham", "O Investidor Inteligente", "investimento"],
    ["O investidor inteligente é um realista que vende para otimistas e compra de pessimistas.", "atribuída a Benjamin Graham", "", "investimento venda"],

    /* ---------- Morgan Housel ---------- */
    ["Riqueza é o que você não vê.", "Morgan Housel", "A Psicologia Financeira", "investimento poupar extra saldo_pos"],
    ["Gastar dinheiro para mostrar às pessoas quanto dinheiro você tem é o caminho mais rápido para ter menos dinheiro.", "Morgan Housel", "A Psicologia Financeira", "compras roupa eletronico carro grande"],
    ["Ir bem com dinheiro tem pouco a ver com o quanto você é inteligente e muito a ver com como você se comporta.", "Morgan Housel", "A Psicologia Financeira", "geral inicio"],
    ["A capacidade de fazer o que você quer, quando quer, com quem quer, pelo tempo que quiser, é o maior dividendo que o dinheiro paga.", "Morgan Housel", "A Psicologia Financeira", "rendimento poupar viagem saldo_pos"],
    ["A habilidade financeira mais difícil é fazer a linha de chegada parar de se mover.", "Morgan Housel", "A Psicologia Financeira", "salario extra compras"],
    ["Você não precisa de um motivo específico para poupar.", "Morgan Housel", "A Psicologia Financeira", "poupar investimento extra"],
    ["A parte mais importante de todo plano é planejar para quando o plano não sair como planejado.", "Morgan Housel", "A Psicologia Financeira", "saldo_neg saude carro"],
    ["Ninguém é louco: cada um decide sobre dinheiro com base nas próprias experiências.", "Morgan Housel", "A Psicologia Financeira", "geral"],

    /* ---------- George S. Clason ---------- */
    ["Uma parte de tudo o que você ganha pertence a você para guardar.", "George S. Clason", "O Homem Mais Rico da Babilônia", "salario receita extra freela poupar"],
    ["Comece a engordar a sua bolsa.", "George S. Clason", "O Homem Mais Rico da Babilônia", "salario poupar inicio"],
    ["Controle os seus gastos.", "George S. Clason", "O Homem Mais Rico da Babilônia", "mercado compras saldo_neg"],
    ["Faça o seu ouro se multiplicar.", "George S. Clason", "O Homem Mais Rico da Babilônia", "investimento rendimento"],
    ["Proteja o seu tesouro contra perdas.", "George S. Clason", "O Homem Mais Rico da Babilônia", "investimento grande"],
    ["Faça da sua casa um investimento lucrativo.", "George S. Clason", "O Homem Mais Rico da Babilônia", "moradia aluguel"],
    ["Garanta uma renda para o futuro.", "George S. Clason", "O Homem Mais Rico da Babilônia", "investimento rendimento salario"],
    ["Aumente a sua capacidade de ganhar.", "George S. Clason", "O Homem Mais Rico da Babilônia", "educacao curso freela"],
    ["O que cada um de nós chama de despesas necessárias sempre cresce até igualar a renda, a não ser que protestemos.", "George S. Clason", "O Homem Mais Rico da Babilônia", "contas moradia assinatura saldo_neg"],
    ["A riqueza, como uma árvore, cresce a partir de uma pequena semente.", "George S. Clason", "O Homem Mais Rico da Babilônia", "poupar investimento pequeno inicio"],
    ["Onde existe determinação, um caminho pode ser encontrado.", "George S. Clason", "O Homem Mais Rico da Babilônia", "saldo_neg divida"],
    ["Melhor um pouco de cautela do que um grande arrependimento.", "George S. Clason", "O Homem Mais Rico da Babilônia", "grande investimento emprestimo"],
    ["A boa sorte espera por aquele que aceita a oportunidade.", "George S. Clason", "O Homem Mais Rico da Babilônia", "extra venda freela"],
    ["O ouro vem com prazer, e em quantidade crescente, para quem separa não menos que um décimo dos seus ganhos.", "George S. Clason", "O Homem Mais Rico da Babilônia", "salario receita extra"],

    /* ---------- Robert Kiyosaki ---------- */
    ["Não é quanto dinheiro você ganha, mas quanto dinheiro você mantém.", "Robert Kiyosaki", "Pai Rico, Pai Pobre", "salario receita extra geral"],
    ["Os ricos compram ativos. Os pobres e a classe média compram passivos que pensam ser ativos.", "Robert Kiyosaki", "Pai Rico, Pai Pobre", "carro grande compras investimento"],
    ["Os ricos não trabalham pelo dinheiro.", "Robert Kiyosaki", "Pai Rico, Pai Pobre", "rendimento investimento"],
    ["Um ativo põe dinheiro no seu bolso. Um passivo tira dinheiro do seu bolso.", "Robert Kiyosaki", "Pai Rico, Pai Pobre", "carro grande investimento rendimento"],
    ["Pague-se primeiro.", "Robert Kiyosaki", "Pai Rico, Pai Pobre", "salario receita poupar"],
    ["Em vez de dizer \"não posso pagar isso\", pergunte \"como posso pagar isso?\"", "Robert Kiyosaki", "Pai Rico, Pai Pobre", "grande viagem educacao"],

    /* ---------- Thomas J. Stanley ---------- */
    ["Riqueza é o que você acumula, não o que você gasta.", "Thomas J. Stanley", "O Milionário Mora ao Lado", "poupar compras saldo_pos"],
    ["Chapéu grande, nenhum gado.", "Thomas J. Stanley", "O Milionário Mora ao Lado", "carro roupa eletronico grande"],
    ["Renda não é a mesma coisa que riqueza.", "Thomas J. Stanley", "O Milionário Mora ao Lado", "salario receita"],

    /* ---------- Dave Ramsey / John Maxwell ---------- */
    ["Viva hoje como ninguém vive, para depois viver como ninguém vive.", "Dave Ramsey", "A Transformação Total do seu Dinheiro", "divida poupar saldo_neg"],
    ["Dê um nome a cada real antes de o mês começar.", "Dave Ramsey", "A Transformação Total do seu Dinheiro", "salario inicio contas"],
    ["Um orçamento é dizer ao seu dinheiro para onde ir, em vez de se perguntar para onde ele foi.", "atribuída a John C. Maxwell", "", "salario inicio contas saldo_neg"],

    /* ---------- John Bogle / Peter Lynch / Napoleon Hill / Jim Rohn / Ramit Sethi / Vicki Robin ---------- */
    ["Não procure a agulha no palheiro. Apenas compre o palheiro.", "John C. Bogle", "O Pequeno Livro dos Investimentos de Bom Senso", "investimento"],
    ["O tempo é seu amigo; o impulso é seu inimigo.", "John C. Bogle", "", "investimento compras online"],
    ["Saiba o que você possui e saiba por que você possui.", "Peter Lynch", "", "investimento"],
    ["Por trás de toda ação existe uma empresa.", "Peter Lynch", "", "investimento"],
    ["Tudo o que a mente humana pode conceber e acreditar, ela pode alcançar.", "Napoleon Hill", "Pense e Enriqueça", "inicio saldo_pos extra"],
    ["Disciplina é a ponte entre metas e realizações.", "atribuída a Jim Rohn", "", "poupar academia saldo_pos"],
    ["Não deseje que fosse mais fácil; deseje ser melhor.", "Jim Rohn", "", "educacao curso saldo_neg"],
    ["Gaste sem culpa nas coisas que você ama e corte sem dó nas que não ama.", "Ramit Sethi", "Eu Vou Te Ensinar a Ser Rico", "lazer bar restaurante viagem assinatura"],
    ["Dinheiro é algo pelo qual trocamos a nossa energia vital.", "Vicki Robin e Joe Dominguez", "Dinheiro e Vida", "salario freela compras"],

    /* ---------- Economistas clássicos ---------- */
    ["Não é da benevolência do açougueiro, do cervejeiro ou do padeiro que esperamos o nosso jantar, mas da atenção deles ao próprio interesse.", "Adam Smith", "A Riqueza das Nações", "mercado padaria restaurante"],
    ["O trabalho foi o primeiro preço, o dinheiro original pago por todas as coisas.", "Adam Smith", "A Riqueza das Nações", "salario freela"],
    ["O preço real de qualquer coisa é o trabalho e o esforço de adquiri-la.", "Adam Smith", "A Riqueza das Nações", "salario grande compras"],
    ["Os capitais aumentam pela parcimônia e diminuem pela prodigalidade.", "Adam Smith", "A Riqueza das Nações", "poupar investimento saldo_pos saldo_neg"],
    ["No longo prazo, estaremos todos mortos.", "John Maynard Keynes", "A Tract on Monetary Reform", "lazer viagem"],
    ["A dificuldade não está nas novas ideias, mas em escapar das antigas.", "John Maynard Keynes", "Teoria Geral do Emprego, do Juro e da Moeda", "inicio educacao"],
    ["O mercado pode permanecer irracional por mais tempo do que você consegue permanecer solvente.", "atribuída a John Maynard Keynes", "", "investimento"],
    ["Não existe almoço grátis.", "Milton Friedman", "", "restaurante delivery geral"],
    ["Ninguém gasta o dinheiro dos outros com tanto cuidado quanto gasta o próprio.", "Milton Friedman", "Livre para Escolher", "contas geral"],
    ["A inflação é tributação sem legislação.", "Milton Friedman", "", "mercado combustivel"],

    /* ---------- Filosofia ---------- */
    ["Não é pobre quem tem pouco, mas quem deseja mais.", "Sêneca", "Cartas a Lucílio", "compras roupa eletronico online"],
    ["A pobreza ajustada à lei da natureza é grande riqueza.", "Sêneca", "Cartas a Lucílio", "poupar mercado"],
    ["Não é que tenhamos pouco tempo, mas desperdiçamos muito.", "Sêneca", "Sobre a Brevidade da Vida", "transporte lazer"],
    ["A sorte é o que acontece quando a preparação encontra a oportunidade.", "atribuída a Sêneca", "", "extra venda investimento"],
    ["Nada basta para quem considera pouco o suficiente.", "Epicuro", "", "compras salario"],
    ["Quem sabe que tem o bastante é rico.", "Lao Tsé", "Tao Te Ching", "poupar saldo_pos"],
    ["A riqueza não consiste em ter grandes posses, mas em ter poucos desejos.", "atribuída a Epicteto", "", "compras online roupa"],
    ["Contentamento é riqueza natural; luxo é pobreza artificial.", "atribuída a Sócrates", "", "compras beleza eletronico"],
    ["Trabalhamos para ter lazer.", "Aristóteles", "Ética a Nicômaco", "lazer viagem bar"],

    /* ---------- Literatura ---------- */
    ["Renda anual, vinte libras; despesa anual, dezenove e dezenove e seis: resultado, felicidade. Renda anual, vinte libras; despesa anual, vinte libras e seis: resultado, miséria.", "Charles Dickens", "David Copperfield", "saldo_pos saldo_neg salario"],
    ["Nem tome emprestado nem empreste.", "William Shakespeare", "Hamlet", "divida emprestimo"],
    ["O custo de uma coisa é a quantidade de vida que é preciso trocar por ela.", "Henry David Thoreau", "Walden", "compras grande eletronico carro"],
    ["Um homem é rico na proporção das coisas de que pode abrir mão.", "Henry David Thoreau", "Walden", "poupar compras"],
    ["Simplifique, simplifique.", "Henry David Thoreau", "Walden", "assinatura contas"],
    ["Hoje em dia as pessoas sabem o preço de tudo e o valor de nada.", "Oscar Wilde", "O Retrato de Dorian Gray", "compras online"],
    ["Ao vencedor, as batatas!", "Machado de Assis", "Quincas Borba", "extra venda saldo_pos receita"],
    ["Não se pode pensar bem, amar bem, dormir bem, se não se jantou bem.", "Virginia Woolf", "Um Teto Todo Seu", "restaurante mercado delivery"],
    ["Um país se faz com homens e livros.", "Monteiro Lobato", "", "livro educacao"],
    ["A primeira riqueza é a saúde.", "Ralph Waldo Emerson", "A Conduta da Vida", "saude farmacia academia consulta"],
    ["O dinheiro muitas vezes custa caro demais.", "Ralph Waldo Emerson", "A Conduta da Vida", "divida emprestimo grande"],
    ["As roupas fazem o homem. Pessoas nuas têm pouca ou nenhuma influência na sociedade.", "Mark Twain", "", "roupa"],
    ["A moda passa, o estilo permanece.", "atribuída a Coco Chanel", "", "roupa beleza"],
    ["O mundo é um livro, e quem não viaja lê apenas uma página.", "atribuída a Santo Agostinho", "", "viagem"],
    ["A educação é a arma mais poderosa que você pode usar para mudar o mundo.", "Nelson Mandela", "", "educacao curso faculdade"],
    ["Educação não transforma o mundo. Educação muda as pessoas. Pessoas transformam o mundo.", "atribuída a Paulo Freire", "", "educacao curso faculdade"],
    ["Quem para de aprender é velho, seja aos vinte ou aos oitenta.", "atribuída a Henry Ford", "", "educacao curso livro"],
    ["Até que alguém tenha amado um animal, uma parte da sua alma permanece adormecida.", "atribuída a Anatole France", "", "pet"],
    ["Ganhamos a vida com o que recebemos, mas fazemos a vida com o que damos.", "atribuída a Winston Churchill", "", "doacao presente"],
    ["Ninguém jamais ficou pobre por dar.", "atribuída a Anne Frank", "", "doacao presente"],

    /* ---------- Bíblia ---------- */
    ["O rico domina sobre o pobre, e quem toma emprestado é servo de quem empresta.", "Provérbios 22:7", "Bíblia", "divida emprestimo cartao"],
    ["Na casa do sábio há tesouros desejáveis e azeite, mas o insensato os devora.", "Provérbios 21:20", "Bíblia", "poupar mercado"],
    ["Os planos do diligente conduzem à fartura.", "Provérbios 21:5", "Bíblia", "salario inicio poupar"],
    ["O dinheiro ganho com desonestidade diminuirá, mas quem o ajunta aos poucos terá cada vez mais.", "Provérbios 13:11", "Bíblia", "pequeno poupar"],
    ["Vai ter com a formiga: no verão ela prepara o seu pão.", "Provérbios 6:6-8", "Bíblia", "poupar mercado salario"],
    ["Procura conhecer o estado das tuas ovelhas.", "Provérbios 27:23", "Bíblia", "inicio contas geral"],
    ["Qual de vocês, querendo construir uma torre, não se senta primeiro para calcular o custo?", "Lucas 14:28", "Bíblia", "moradia reforma grande carro"],
    ["Quem ama o dinheiro jamais terá o suficiente.", "Eclesiastes 5:10", "Bíblia", "compras salario"],
    ["O generoso prosperará.", "Provérbios 11:25", "Bíblia", "doacao presente"]
  ];

  /* dicas próprias do Lax, por contexto */
  const T = {
    salario: ["Dia de pagamento. Se der, separa uma parte antes das contas chegarem.", "Salário caiu: primeiro você, depois os boletos.", "Se der, guarde 10% hoje mesmo. Daqui a um ano você me agradece.", "Antes de gastar, dá um nome pra cada real: contas, mercado, sonhos.", "Vale olhar agora quanto já está comprometido com contas fixas.", "Dica de amigo: agende a transferência pra poupança no dia do pagamento.", "Que tal olhar os gastos fixos do mês agora, com calma?", "Pode comemorar. Só não deixa a comemoração comer o mês inteiro."],
    extra: ["Extra é uma boa hora pra adiantar aquela meta que tá parada.", "Que tal dividir: um pedaço pra curtir, um pedaço pra guardar?", "Extra não é salário: não deixa ele virar gasto fixo.", "Se tiver alguma dívida, um extra pode ajudar muito a quitar.", "Bônus bom é bônus que ainda existe mês que vem.", "Uma parte disso pode ir pra reserva de emergência."],
    receita: ["Anotei a entrada. Agora dá pra planejar o resto do mês.", "Anotar as entradas também é cuidar do dinheiro.", "Quanto mais você sabe o que entra, melhor planeja o que sai.", "Se der, guarda um pouco disso agora, antes que vire gasto."],
    venda: ["Vendeu o que tava parado. Melhor que deixar pegando poeira.", "Desapegou e ainda ganhou com isso.", "Que tal guardar o valor dessa venda pra algo que você quer de verdade?"],
    reembolso: ["Dinheiro de volta. Vale não deixar ele sumir de novo.", "Reembolso é aquele dinheiro que você já tinha esquecido. Dá pra guardar."],
    rendimento: ["Esse dinheiro veio sem você fazer nada. É assim que juros funcionam a seu favor.", "Rendimento pequeno, se reinvestido, cresce mais rápido do que parece.", "Reinvestir os rendimentos acelera tudo."],
    investimento: ["Esse dinheiro ainda vai render por anos.", "Investir com constância vale mais do que acertar o momento.", "Investir pouco todo mês costuma dar mais resultado que investir muito de vez em quando.", "Diversificar é não colocar todos os ovos na mesma cesta.", "Juros compostos precisam de tempo. Mexer toda hora atrapalha.", "Antes de investir em algo, entenda como ele ganha dinheiro."],
    poupar: ["Guardar um pouco sempre bate guardar muito de vez em quando.", "Reserva de emergência primeiro: ela é o seu colchão.", "Poupar não é se privar, é escolher.", "Cinco reais por dia dão uns 150 no mês.", "Uma meta com nome e data fica bem mais fácil de cumprir."],
    mercado: ["Lista de compras na mão economiza mais do que qualquer cupom.", "Ir ao mercado com fome é convite pra gastar a mais.", "Comparar o preço por quilo ajuda a achar a melhor oferta.", "Marcas próprias costumam ser bem mais baratas e igualmente boas.", "Planejar as refeições da semana reduz desperdício.", "Feira no fim do dia costuma ter preço melhor."],
    restaurante: ["Comer fora é bom. O que pesa é a frequência.", "Que tal definir um valor por mês para restaurantes?", "Levar marmita dois dias por semana já muda o mês."],
    delivery: ["Delivery tem taxa, gorjeta e preço maior: às vezes buscar no local sai mais em conta.", "Pedir comida é prático. Que tal um limite semanal?", "Cozinhar em maior quantidade no domingo salva os dias corridos."],
    lanche: ["Lanchinho aqui, lanchinho ali. Somando no mês, costuma assustar.", "Levar lanche de casa economiza sem ninguém perceber.", "Pode aproveitar. Só vale saber quanto isso soma no mês."],
    cafe: ["Cafezinho é sagrado. Só vale saber quanto ele custa no mês.", "Café de casa na garrafa térmica sai bem mais barato que o da rua."],
    padaria: ["Pão de padaria, anotado."],
    saude: ["Gasto com saúde raramente é o que dá pra cortar.", "Prevenir costuma sair bem mais barato que remediar.", "Plano de saúde e consultas merecem um espaço fixo no orçamento."],
    farmacia: ["Vale pedir o genérico: mesmo princípio ativo, preço menor.", "Farmácia Popular e programas de desconto do laboratório ajudam bastante.", "Comparar preço entre farmácias pelo app faz diferença."],
    academia: ["Academia é um gasto que costuma valer, se você estiver indo.", "Plano anual costuma sair mais barato, se você for usar de verdade.", "Se você não tá indo, vale pausar o plano."],
    suplemento: ["Suplemento em embalagem maior costuma sair mais barato por dose.", "Whey bom é whey usado, não esquecido no armário."],
    transporte: ["Transporte é gasto de todo dia. Somado no mês, aparece.", "Juntar caronas ou combinar trajetos economiza bastante.", "Às vezes o transporte público sai muito mais barato no mês."],
    combustivel: ["Calibrar os pneus ajuda a gastar menos combustível.", "Comparar preço entre postos pelo app vale a pena.", "Acelerar e frear menos gasta menos combustível."],
    app_corrida: ["Corrida de app soma rápido. Que tal ver o total do mês?", "Horário de pico deixa a corrida mais cara: dá pra fugir dele?"],
    carro: ["Manutenção em dia evita conserto caro depois.", "Carro tem custo escondido: IPVA, seguro, revisão. Bom prever no ano.", "Guardar um pouco todo mês pro carro evita sustos."],
    moradia: ["Contas da casa são as primeiras que valem prever no mês.", "Contas fixas merecem um lugar fixo no orçamento.", "Renegociar aluguel ou condomínio pode render uma boa economia."],
    contas: ["Débito automático evita juros por esquecimento.", "Banho mais curto e luz apagada também são economia.", "Comparar planos de internet e celular de vez em quando vale a pena."],
    energia: ["Aparelho em stand-by também gasta. Tirar da tomada ajuda um pouco.", "Lâmpadas LED gastam bem menos."],
    assinatura: ["Assinaturas são silenciosas: revise uma vez por mês o que você realmente usa.", "Que tal revezar os streamings em vez de assinar todos ao mesmo tempo?", "Tem alguma assinatura que você não usa há um mês? Vale cancelar."],
    educacao: ["Gasto com estudo costuma voltar em salário depois.", "Investir em aprender aumenta sua capacidade de ganhar.", "Curso só vale se você terminar."],
    livro: ["Livro é um dos gastos que eu menos questionaria.", "Bibliotecas e sebos também são ótimos aliados."],
    lazer: ["Lazer também precisa caber no orçamento. E pode.", "Lazer planejado é lazer sem culpa.", "A cidade costuma ter programa de graça no fim de semana. Vale procurar."],
    bar: ["Saideira anotada. O que pesa é o total da noite.", "Definir quanto gastar antes de sair ajuda muito.", "Sair com os amigos vale. Só a conta que às vezes assusta."],
    viagem: ["Boa viagem. Anotar os gastos durante ela ajuda a não voltar no susto.", "Planejar com antecedência deixa passagens e hotéis mais baratos.", "Guardar um pouco por mês pra viagem deixa ela sem dívida."],
    jogo: ["Jogo costuma cair muito de preço nas promoções de temporada."],
    compras: ["Antes de comprar, a regra das 24 horas ajuda: se ainda quiser amanhã, é desejo de verdade.", "Comprar com propósito é bem diferente de comprar por impulso.", "Se valeu a pena, ótimo. Se não, pelo menos fica anotado.", "Uma lista de desejos ajuda a separar vontade de necessidade."],
    roupa: ["Peças versáteis rendem muito mais looks.", "Roupa boa é a que você usa bastante."],
    eletronico: ["Pesquisar preço em vários sites pode economizar bastante.", "Cuidar bem dos aparelhos faz eles durarem anos."],
    online: ["Comprar online é rápido demais. Deixar o carrinho um dia esperando ajuda.", "Frete grátis às vezes faz a gente comprar o que não precisava."],
    presente: ["Presente é dinheiro bem gasto, se coube no mês.", "Presente com carinho vale mais que presente caro."],
    doacao: ["Doar também pode ter um valor fixo no mês, como qualquer conta.", "Doar também pode caber no orçamento, com planejamento."],
    pet: ["Gasto com pet, anotado.", "Ração em embalagem maior costuma sair mais em conta.", "Uma reserva pro pet ajuda nas emergências de veterinário."],
    beleza: ["Se cuidar faz bem. O que pesa é a frequência.", "Anotado. Cuidar de si também entra no orçamento."],
    divida: ["Dívida se resolve com plano: comece pela de juros mais altos.", "Renegociar sempre vale a pena: pergunte por desconto à vista.", "Evitar o rotativo do cartão é uma das melhores economias que existem.", "Uma parcela a menos. Falta menos."],
    cartao: ["Cartão é ferramenta, não renda extra.", "Pagar a fatura inteira evita os juros mais caros do país.", "Anotar o que vai no cartão evita sustos na fatura."],
    emprestimo: ["Antes de um empréstimo, compare o custo efetivo total.", "Parcelas cabem no mês, mas somadas pesam no ano."],
    pequeno: ["Gasto pequeno também conta. Bom que você anotou.", "Os pequenos gastos são os mais traiçoeiros: somados, viram grandes.", "É anotando até o cafezinho que a conta do mês fecha."],
    grande: ["Gasto grande merece um respiro antes. Mas o importante é saber pra onde ele foi.", "Compras grandes ficam mais leves quando são planejadas.", "Gasto grande anotado. Se foi planejado, tá tudo certo."],
    geral: ["Anotar é o primeiro passo pra entender seu dinheiro.", "Quanto mais você anota, mais certo fica o resumo do mês.", "Quando você corrige uma categoria, eu aprendo e erro menos.", "Saber pra onde o dinheiro foi já é metade do trabalho."],
    saldo_pos: ["Mês no azul. Uma parte do que sobrou pode ir pra reserva.", "Este mês entrou mais do que saiu. Dá pra repetir no próximo.", "Sobrou? Investir o que sobra é fazer o dinheiro trabalhar por você."],
    saldo_neg: ["Mês no vermelho acontece. Perceber cedo já ajuda.", "Vale olhar na planilha a categoria que mais pesou.", "Cortar um pouco em duas categorias já ajuda.", "Um mês difícil não é o fim do mundo. O próximo pode ser diferente."],
    inicio: ["Começa anotando o próximo gasto. Só isso.", "Anota tudo por um mês. No fim, você vai ver onde o dinheiro escapa."]
  };

  /* etiquetas de um lançamento, da mais específica para a mais geral */
  const SUBTAG = {
    "Mercado": "mercado", "Restaurante": "restaurante", "Delivery": "delivery", "Lanches & Doces": "lanche", "Padaria & Café": "cafe padaria",
    "Suplementos": "suplemento academia saude", "Farmácia": "farmacia saude", "Academia & Esporte": "academia saude", "Consultas & Exames": "saude consulta",
    "Combustível": "combustivel transporte carro", "App de corrida": "app_corrida transporte", "Transporte público": "transporte",
    "Estacionamento & Pedágio": "carro transporte", "Manutenção do veículo": "carro",
    "Aluguel": "aluguel moradia", "Condomínio": "moradia contas", "Energia": "energia contas moradia", "Água": "contas moradia", "Gás": "contas moradia",
    "Internet & TV": "contas assinatura", "Manutenção da casa": "moradia reforma", "Casa & Imóvel": "moradia", "Celular": "contas", "Streaming": "assinatura lazer", "Outras assinaturas": "assinatura",
    "Bares & Festas": "bar lazer", "Cinema & Passeios": "lazer", "Viagens": "viagem lazer", "Jogos": "jogo lazer",
    "Roupas & Calçados": "roupa compras", "Eletrônicos": "eletronico compras", "Casa & Decoração": "compras moradia", "Presentes": "presente", "Lojas online": "online compras",
    "Cabelo & Barba": "beleza", "Higiene & Cosméticos": "beleza", "Cursos": "curso educacao", "Livros & Material": "livro educacao", "Faculdade & Escola": "faculdade educacao",
    "Pet": "pet", "Cartão & Taxas": "cartao divida", "Empréstimos & Parcelas": "emprestimo divida", "Investimentos": "investimento poupar", "Doações": "doacao",
    "Salário": "salario receita", "Extras & Bônus": "extra receita", "Freelas & Serviços": "freela receita", "Vendas": "venda receita",
    "Pix & Transferências": "receita", "Reembolsos": "reembolso receita", "Rendimentos": "rendimento investimento receita", "Presentes & Mesada": "presente receita", "Outras receitas": "receita"
  };
  function tagsFor(it) {
    const t = (SUBTAG[it.sub] || "").split(" ").filter(Boolean);
    if (it.tipo === "gasto") { if (it.val >= 500) t.push("grande"); else if (it.val <= 30) t.push("pequeno") }
    t.push("geral"); return t;
  }

  const recent = (() => { try { return JSON.parse(localStorage.getItem("lax.recentq") || "[]") } catch (e) { return [] } })();
  const remember = k => { recent.push(k); while (recent.length > 40) recent.shift(); try { localStorage.setItem("lax.recentq", JSON.stringify(recent)) } catch (e) {} };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* devolve {text, author, source, lax:boolean} para um conjunto de etiquetas */
  function quoteForTags(tags) {
    for (const tag of tags) {
      const real = Q.filter(q => q[3].split(" ").includes(tag) && !recent.includes(q[0]));
      const tips = (T[tag] || []).filter(x => !recent.includes(x));
      if (!real.length && !tips.length) continue;
      const useReal = real.length && (!tips.length || Math.random() < 0.65);
      if (useReal) { const q = pick(real); remember(q[0]); return { text: q[0], author: q[1], source: q[2], lax: false } }
      const x = pick(tips); remember(x); return { text: x, author: "Dica do Lax", source: "", lax: true };
    }
    const q = pick(Q); return { text: q[0], author: q[1], source: q[2], lax: false };
  }
  window.LaxQuotes = {
    forItem: it => quoteForTags(tagsFor(it)),
    forTags: quoteForTags,
    count: () => ({ citacoes: Q.length, dicas: Object.values(T).reduce((a, b) => a + b.length, 0) })
  };
})();
