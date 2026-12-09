/* Laxassessor: dicas do Lax, ligadas ao contexto de cada lançamento.
   Banco editorial revisado (284 registros). As dicas são textos próprios do Lax, sem atribuição a autores.
   Regras: no máximo uma dica por dia depois de um lançamento (dá pra desligar), nada de dica depois de
   despesa essencial, e as citações históricas ficam desligadas até a fonte ser conferida na edição original. */
(function () {
  /* citações históricas: desligadas (status "conferir fonte"). Não são exibidas. */
  const Q_CONFERIR = [
    { id: 5, text: "Tempo é dinheiro.", author: "Benjamin Franklin", source: "Advice to a Young Tradesman (1748)", tags: "trabalho freela" },
    { id: 10, text: "A diligência é a mãe da boa sorte.", author: "Benjamin Franklin", source: "The Way to Wealth (1758)", tags: "trabalho freela" },
    { id: 92, text: "Quem sabe que tem o suficiente é rico.", author: "Lao Tsé", source: "Tao Te Ching, cap. 33", tags: "geral" },
    { id: 95, text: "Trabalhamos para ter lazer.", author: "Aristóteles", source: "Ética a Nicômaco, livro X, cap. 7", tags: "lazer" },
    { id: 100, text: "Simplifique, simplifique.", author: "Henry David Thoreau", source: "Walden, Where I Lived, and What I Lived For (1854)", tags: "geral assinatura" },
    { id: 105, text: "A primeira riqueza é a saúde.", author: "Ralph Waldo Emerson", source: "The Conduct of Life, Wealth (1860)", tags: "saude" },
    { id: 276, text: "Conhecer os outros é inteligência; conhecer a si mesmo é sabedoria.", author: "Lao Tsé", source: "Tao Te Ching, cap. 33", tags: "geral" }
  ];

  /* dicas próprias do Lax, por etiqueta */
  const T = {
    geral: ["Pequenos gastos também fazem parte do planejamento.", "Pequenos valores podem se acumular com o tempo.", "Cada valor guardado conta.", "Organizar hoje pode facilitar o amanhã.", "Patrimônio não é sinônimo de aparência.", "Hábitos financeiros podem ser aprendidos.", "Organizar o dinheiro pode ampliar sua liberdade de escolha.", "Suas metas podem mudar conforme sua realidade.", "Uma reserva pode ser útil mesmo sem uma meta específica.", "Todo plano merece espaço para imprevistos.", "Cada pessoa tem uma história financeira diferente.", "Renda e patrimônio são medidas diferentes.", "Existem diferentes formas de obter renda.", "Observe o efeito de cada compromisso no seu fluxo de caixa.", "Inclua suas metas no orçamento, quando possível.", "Patrimônio depende de mais fatores do que o consumo.", "Receber mais não significa necessariamente acumular mais.", "Organização financeira não exige abrir mão de necessidades básicas.", "Planeje as despesas do mês antes dos vencimentos.", "Um orçamento ajuda a dar destino ao dinheiro.", "Metas realistas ajudam a acompanhar o progresso.", "Hábitos consistentes podem facilitar a organização.", "Reserve espaço para o que importa para você.", "Seu dinheiro representa recursos e escolhas.", "Comparar preços ajuda a entender suas opções.", "O trabalho é uma das fontes de renda.", "Guardar recursos, quando possível, ajuda a formar uma reserva.", "Aprender também envolve rever hábitos antigos.", "Mercados podem oscilar por períodos imprevisíveis.", "Confira o preço total, incluindo taxas.", "Transparência ajuda a organizar despesas compartilhadas.", "A inflação altera o poder de compra ao longo do tempo.", "Uma vida organizada não depende de grandes posses.", "Seu tempo também tem valor.", "Preparação pode ajudar a aproveitar oportunidades.", "Reconhecer o que já atende suas necessidades ajuda a planejar.", "Escolhas conscientes não dependem da quantidade de bens.", "Conforto e simplicidade podem coexistir.", "Comparar entradas e saídas ajuda a entender o mês.", "Você pode escolher o que faz sentido manter.", "Uma nova entrada merece um registro claro.", "Planejar com antecedência ajuda a organizar compromissos.", "Conhecer suas contas ajuda a tomar decisões.", "Dinheiro é um recurso, não uma medida de valor pessoal.", "Anotar é um passo para entender suas finanças.", "Registros completos ajudam a melhorar o resumo do mês.", "Você pode corrigir a categoria sempre que precisar.", "Conhecer suas despesas ajuda a planejar os próximos passos.", "Se o valor estiver errado, você pode editar o lançamento.", "Uma despesa compartilhada pode ser registrada pela sua parte.", "Confira se o saldo inclui todas as contas que você acompanha."],
    divida: ["Antes de assumir uma dívida, confira o custo total.", "Pedir ajuda para organizar uma dívida é um passo válido.", "Alimentação e outras necessidades básicas vêm primeiro.", "Anote os vencimentos para acompanhar seus compromissos.", "Um orçamento apertado merece atenção, não julgamento.", "Um plano pode ajudar a enfrentar dificuldades financeiras.", "Empréstimos merecem atenção às condições e aos custos.", "O custo de obter dinheiro também merece atenção.", "Conheça as condições de uma dívida antes de assumi-la.", "Organize as dívidas por valor, juros e vencimento.", "Compare o custo total antes de aceitar uma renegociação.", "Confira os juros do rotativo e as alternativas disponíveis.", "Parcela registrada! Confira o saldo restante da dívida."],
    compras: ["Uma compra planejada pode evitar surpresas no orçamento.", "Seu orçamento não precisa acompanhar o dos outros.", "Preço e utilidade são coisas diferentes.", "Você não precisa provar nada com suas compras.", "Uma compra pode ter custos que continuam depois do pagamento.", "Se algo não cabe no orçamento agora, você pode planejar para depois.", "A aparência não revela a situação financeira de ninguém.", "Considere o custo e a utilidade de uma compra.", "Suas prioridades não precisam ser iguais às de outras pessoas.", "Uma compra envolve mais do que seu preço.", "Preço e valor nem sempre são a mesma coisa.", "Roupas podem atender necessidades, conforto e estilo.", "Escolha o que combina com você e com seu orçamento.", "Para compras não urgentes, você pode reservar um tempo para decidir.", "Confira se a compra atende ao que você procura.", "Compra registrada! Você pode revisar os detalhes no extrato.", "Uma lista de desejos pode ajudar a organizar prioridades."],
    educacao: ["Aprender abre novas possibilidades.", "Aprender é uma forma de ampliar suas possibilidades.", "Novas habilidades podem abrir oportunidades de trabalho.", "Aprender aos poucos também é progresso.", "Livros e educação ampliam horizontes.", "Educação pode transformar possibilidades.", "Aprender pode ampliar a autonomia.", "Sempre há algo novo para aprender.", "Educação pode abrir oportunidades, sem garantir aumento de renda.", "Aprender novas habilidades pode ampliar suas possibilidades.", "Mesmo um curso incompleto pode trazer aprendizado."],
    lazer: ["O lazer também merece espaço no orçamento.", "O lazer faz parte da vida.", "Lazer também tem lugar no orçamento.", "Planejar o lazer pode trazer mais tranquilidade.", "Eventos gratuitos podem ser uma opção de passeio.", "Despesa registrada na categoria de lazer.", "Definir um orçamento para passeios pode ajudar.", "Momentos com amigos também fazem parte da vida."],
    investimento: ["Todo investimento envolve algum tipo de risco.", "Decisões financeiras merecem calma, mesmo quando o oscila.", "Planejar hoje pode ampliar suas opções no futuro.", "Entender os riscos ajuda a tomar decisões informadas.", "Compare qualidade, custo e risco antes de decidir.", "O prazo de um investimento faz parte do planejamento.", "Confiança se constrói com consistência.", "Se houver espaço no orçamento, reserve uma parte da renda.", "Renda recorrente pode ajudar no planejamento, mas não é garantida.", "Antes de assumir um compromisso grande, conheça os riscos.", "Resultados financeiros dependem de tempo, custos e riscos.", "Entender os incentivos ajuda a compreender decisões.", "Olhar um problema por outro ângulo pode ajudar.", "Oscilações de curto prazo não contam toda a história.", "Conhecer suas reações ajuda a decidir com calma.", "Uma decisão financeira precisa fazer sentido para sua realidade.", "Diversificação é um conceito de distribuição de riscos.", "Decisões por impulso podem dificultar o planejamento.", "Entenda as características do que possui.", "Uma ação representa uma participação em uma empresa.", "Investimento registrado. Resultados futuros não são garantidos.", "Prazo e risco são partes importantes de um investimento.", "A frequência dos aportes é uma informação útil no planejamento.", "Diversificar significa distribuir recursos entre diferentes aplicações.", "Juros compostos incidem sobre o capital e os juros acumulados.", "Antes de decidir, entenda custos, riscos e condições."],
    mercado: ["Decisões financeiras merecem calma, mesmo quando o oscila.", "Alimentação é parte essencial do orçamento.", "Uma lista pode ajudar a organizar as compras.", "Compare opções de acordo com suas necessidades.", "Comparar o preço por quilo ou litro ajuda a avaliar ofertas.", "Compare marcas considerando preço, qualidade e preferência.", "Planejar refeições pode reduzir desperdício.", "Os preços da feira podem variar ao longo do dia."],
    poupar: ["Se for possível, reserve uma parte do que recebe.", "Comece com um valor que caiba no seu orçamento.", "Conhecer suas despesas ajuda a planejar.", "Rendimentos variam conforme o tipo de investimento.", "Conheça os riscos antes de comprometer seu dinheiro.", "Planejar a renda futura ajuda a entender suas necessidades.", "Revise as despesas recorrentes quando sua renda mudar.", "Uma reserva pode começar com pequenos valores.", "Compare alternativas antes de assumir um compromisso.", "Avalie oportunidades considerando custos e riscos.", "Não existe percentual de poupança ideal para todo mundo.", "Uma reserva pode ajudar a lidar com imprevistos.", "Pequenos valores guardados podem se acumular.", "Preparar-se para despesas futuras pode facilitar o orçamento.", "Escolha um ritmo de poupança compatível com sua realidade.", "Uma reserva pode ajudar nas despesas inesperadas.", "Poupar é uma possibilidade, não uma obrigação a qualquer custo.", "Cinco reais por dia somam 150 reais em 30 dias.", "Uma meta com valor e prazo facilita o acompanhamento."],
    moradia: ["Moradia é uma necessidade; compare custos e alternativas.", "Calcule o custo de um projeto antes de começar.", "Moradia e serviços essenciais merecem prioridade.", "Contas fixas podem ser organizadas por vencimento.", "Confira as condições antes de negociar custos de moradia."],
    viagem: ["Viajar pode fazer parte das suas metas.", "Registrar despesas da viagem ajuda a acompanhar o orçamento.", "Compare preços e condições de viagem com antecedência.", "Uma meta de viagem ajuda a prever os custos."],
    pet: ["Cuidar de um animal envolve carinho e planejamento.", "Despesa do pet registrada!", "Compare o preço por quilo da ração adequada ao animal.", "Despesas veterinárias podem fazer parte do planejamento."],
    doacao: ["Generosidade também pode ser planejada.", "Presentes não precisam ter um preço alto para ter significado.", "A generosidade pode respeitar seus próprios limites.", "Se desejar doar, escolha um valor compatível com suas contas.", "Registre doações para acompanhar essa categoria."],
    salario: ["Salário registrado! Que tal conferir as contas previstas?", "Separe primeiro o que precisa para as despesas essenciais.", "Se sobrar espaço no orçamento, escolha um valor para guardar.", "Que tal distribuir a renda entre contas, necessidades e metas?", "Confira quanto da renda já está comprometido.", "Uma transferência programada pode ajudar, se houver saldo disponível.", "Vamos conferir os gastos fixos do mês?", "Comemorar também pode fazer parte do planejamento."],
    extra: ["Uma renda extra pode ajudar a avançar uma meta.", "Você pode distribuir esse valor entre prioridades e lazer.", "Renda extra nem sempre se repete; vale considerar isso nas fixas.", "Se houver dívidas, confira se esse valor ajuda no seu plano.", "Que tal escolher um destino para esse bônus?", "Uma parte pode reforçar a reserva, se fizer sentido."],
    contas: ["Renda extra nem sempre se repete; vale considerar isso nas fixas.", "Débito automático pode ajudar, desde que haja saldo disponível.", "Evitar desperdício de água e energia pode reduzir despesas.", "Compare planos de internet e celular de tempos em tempos.", "Confira se o lançamento é uma previsão ou um pagamento realizado."],
    receita: ["Entrada registrada! Confira o resumo do mês.", "Registrar entradas ajuda a entender sua renda.", "Conhecer suas entradas facilita o planejamento das saídas.", "Se for possível, reserve uma parte dessa entrada."],
    venda: ["Venda registrada! Confira o valor líquido recebido.", "Se houve custos na venda, registre-os também.", "Essa entrada pode ajudar em uma meta sua."],
    reembolso: ["Reembolso registrado! Confira se ele está ligado à despesa original.", "Um reembolso não precisa ser contado como renda nova."],
    rendimento: ["Rendimento registrado! O valor pode variar ao longo do tempo.", "Reinvestimento pode gerar juros compostos, dependendo das condições.", "Custos, impostos e riscos também influenciam os rendimentos."],
    restaurante: ["Comer fora também pode fazer parte do orçamento.", "Que tal acompanhar o total gasto em restaurantes?", "Se for conveniente, compare o custo das refeições em casa e fora."],
    delivery: ["Confira o preço final do delivery, incluindo taxas.", "Delivery registrado! Você pode acompanhar o total da categoria.", "Planejar refeições pode facilitar os dias corridos."],
    lanche: ["Lanches registrados ajudam a compor o resumo do mês.", "Escolha opções de lanche que atendam suas necessidades.", "Você pode conferir o total de lanches no extrato."],
    cafe: ["Cafezinho anotado! Mais um registro no seu mês.", "Compare opções de café se quiser ajustar essa categoria."],
    padaria: ["Padaria registrada! Já entrou no resumo."],
    saude: ["Cuidados de saúde são uma prioridade no planejamento.", "Inclua os cuidados de saúde previstos no orçamento.", "Consultas e planos de saúde podem ter uma categoria própria."],
    farmacia: ["Converse com o farmacêutico sobre alternativas adequadas e preços.", "Confira se há programas oficiais de acesso ao medicamento prescrito.", "Comparar preços pode ajudar sem alterar o tratamento indicado."],
    academia: ["Atividade física e bem-estar podem ter espaço no orçamento.", "Compare preço total e condições de cancelamento dos planos.", "Se quiser mudar seu plano, confira as condições do contrato."],
    suplemento: ["Registre suplementos separadamente para acompanhar o custo.", "Confira o que já foi gasto nessa categoria."],
    transporte: ["Acompanhar o transporte ajuda a entender o custo mensal.", "Combinar trajetos pode reduzir custos quando for seguro e viável.", "Compare alternativas de transporte considerando segurança e tempo."],
    combustivel: ["A manutenção adequada do veículo ajuda no controle dos custos.", "Compare preços de combustível quando for conveniente.", "Inclua combustível e manutenção no orçamento do veículo."],
    app_corrida: ["Quer conferir o total de corridas registrado no mês?", "O preço das corridas pode variar conforme horário e demanda."],
    carro: ["Planeje revisões e manutenção conforme as orientações do fabricante.", "IPVA, seguro e revisão também entram no custo do carro.", "Despesas anuais do carro podem ser previstas no orçamento."],
    energia: ["Alguns aparelhos consomem energia mesmo em espera.", "Lâmpadas LED geralmente consomem menos energia que incandescentes."],
    assinatura: ["Revise suas assinaturas e veja quais ainda fazem sentido.", "Você pode alternar serviços de streaming, se preferir.", "Antes de cancelar uma assinatura, confira as condições."],
    livro: ["Livro registrado! Você pode acompanhar seus gastos com leitura.", "Bibliotecas e sebos são alternativas para encontrar livros."],
    jogo: ["Compare preços de jogos e condições das promoções."],
    roupa: ["Peças versáteis podem facilitar as combinações.", "Considere conforto, utilidade e durabilidade ao escolher roupas."],
    eletronico: ["Compare preço total, garantia e procedência dos eletrônicos.", "Seguir os cuidados do fabricante pode prolongar a vida útil."],
    online: ["Antes de concluir uma compra online, confira os detalhes.", "Compare o total com frete antes de aproveitar uma oferta."],
    presente: ["Presentes também podem ter espaço no orçamento.", "O significado de um presente não depende do preço."],
    beleza: ["Cuidados pessoais também têm espaço no orçamento.", "Registrei essa despesa de cuidados pessoais."],
    cartao: ["O limite do cartão não é renda adicional.", "Pagar a fatura integral no prazo evita juros do rotativo.", "Registrar compras no cartão ajuda a acompanhar a fatura.", "Confira se a compra parcelada já foi registrada antes de lançar a fatura."],
    emprestimo: ["O custo efetivo total reúne juros e outros encargos do crédito.", "Confira o total a pagar, não apenas o valor da parcela."],
    pequeno: ["Gasto registrado! Pequenos valores também entram no resumo.", "O total da categoria ajuda a entender os gastos menores.", "Cada lançamento deixa seu extrato mais completo."],
    grande: ["Despesa registrada! Confira o impacto no resumo do mês.", "Planejar compras maiores ajuda a prever compromissos.", "Gasto registrado. Você pode conferir os detalhes quando quiser."],
    saldo_pos: ["Se houver saldo disponível, você pode avaliar suas prioridades.", "Pelos registros atuais, as entradas superam as saídas.", "Confira as contas pendentes antes de decidir o destino do saldo."],
    saldo_neg: ["O saldo registrado está negativo. Vamos conferir as contas?", "Você pode revisar as categorias com maior valor registrado.", "Confira se há despesas ajustáveis sem comprometer necessidades básicas.", "Um mês difícil pode pedir um planejamento diferente."],
    inicio: ["Comece pelo próximo lançamento, no seu ritmo.", "Com o tempo, seus registros ajudam a entender o mês.", "O começo de uma tarefa pode ser o passo mais importante."],
    transferencia: ["Transferências entre suas contas não são novas receitas."],
    empresario: ["O faturamento da empresa não é o mesmo que lucro.", "Separar despesas pessoais e empresariais facilita o acompanhamento."]
  };

  /* etiquetas de um lançamento, da mais específica para a mais geral */
  const SUBTAG = {
    "Mercado": "mercado", "Restaurante": "restaurante", "Delivery": "delivery", "Lanches & Doces": "lanche", "Padaria & Café": "cafe padaria",
    "Suplementos": "suplemento academia", "Farmácia": "farmacia saude", "Academia & Esporte": "academia", "Consultas & Exames": "saude",
    "Combustível": "combustivel transporte carro", "App de corrida": "app_corrida transporte", "Transporte público": "transporte",
    "Estacionamento & Pedágio": "carro transporte", "Manutenção do veículo": "carro",
    "Aluguel": "moradia", "Condomínio": "moradia contas", "Energia": "energia contas", "Água": "contas", "Gás": "contas",
    "Internet & TV": "contas assinatura", "Manutenção da casa": "moradia", "Casa & Imóvel": "moradia", "Celular": "contas", "Streaming": "assinatura lazer", "Outras assinaturas": "assinatura",
    "Bares & Festas": "lazer", "Cinema & Passeios": "lazer", "Viagens": "viagem lazer", "Jogos": "jogo lazer",
    "Roupas & Calçados": "roupa compras", "Eletrônicos": "eletronico compras", "Casa & Decoração": "compras", "Presentes": "presente", "Lojas online": "online compras",
    "Cabelo & Barba": "beleza", "Higiene & Cosméticos": "beleza", "Cursos": "educacao", "Livros & Material": "livro educacao", "Faculdade & Escola": "educacao",
    "Pet": "pet", "Cartão & Taxas": "cartao", "Empréstimos & Parcelas": "emprestimo divida", "Investimentos": "investimento poupar", "Doações": "doacao",
    "Salário": "salario receita", "Extras & Bônus": "extra receita", "Freelas & Serviços": "extra receita", "Vendas": "venda receita",
    "Pix & Transferências": "transferencia receita", "Pix & Saques": "transferencia", "Pensão & Mesada": "geral", "Babá & Empregada": "geral", "Impostos": "geral", "Documentos & Cartório": "geral", "Seguros": "geral", "Reembolsos": "reembolso receita", "Rendimentos": "rendimento receita", "Presentes & Mesada": "receita", "Outras receitas": "receita"
  };
  /* despesas essenciais: depois delas o Lax só confirma, sem dica */
  const ESSENCIAL = new Set(["Mercado", "Farmácia", "Consultas & Exames", "Aluguel", "Condomínio", "Energia", "Água", "Gás", "Internet & TV", "Celular",
    "Transporte público", "Combustível", "Faculdade & Escola", "Empréstimos & Parcelas", "Cartão & Taxas", "Manutenção da casa", "Manutenção do veículo", "Pet",
    "Pensão & Mesada", "Babá & Empregada", "Impostos", "Documentos & Cartório", "Seguros", "Pix & Saques"]);
  function tagsFor(it, biz) {
    if (biz) return ["empresario"];
    const t = (SUBTAG[it.sub] || "").split(" ").filter(Boolean);
    if (it.tipo === "gasto") { if (it.val >= 500) t.push("grande"); else if (it.val <= 30) t.push("pequeno") }
    t.push("geral"); return t;
  }

  const ls = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v) } catch (e) { return d } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} } };
  const recent = ls.get("lax.recentq", []);
  const remember = k => { recent.push(k); while (recent.length > 60) recent.shift(); ls.set("lax.recentq", recent) };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const hoje = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate() };
  const ligadas = () => ls.get("lax.dicas", true) !== false;

  /* devolve {text, author, source, lax:true} ou null */
  function tipForTags(tags) {
    if (!ligadas()) return null;
    for (const tag of tags) {
      const tips = (T[tag] || []).filter(x => !recent.includes(x));
      if (!tips.length) continue;
      const x = pick(tips); remember(x); return { text: x, author: "Dica do Lax", source: "", lax: true };
    }
    return null;
  }
  /* depois de um lançamento: no máximo uma dica por dia, nunca depois de despesa essencial */
  function tipForItem(it, biz) {
    if (!ligadas() || ls.get("lax.tipday", "") === hoje()) return null;
    if (it.tipo === "gasto" && ESSENCIAL.has(it.sub)) return null;
    const q = tipForTags(tagsFor(it, biz));
    if (q) ls.set("lax.tipday", hoje());
    return q;
  }
  window.LaxQuotes = {
    forItem: tipForItem,
    forTags: tipForTags,
    get on() { return ligadas() },
    set on(v) { ls.set("lax.dicas", !!v) },
    count: () => ({ citacoes_desligadas: Q_CONFERIR.length, dicas: Object.values(T).reduce((a, b) => a + b.length, 0) })
  };
})();
