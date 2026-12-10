/* Laxassessor: o "cérebro" que entende frases de gastos e receitas em português. */
const CATS = {
 "Alimentação":{c:"#ff8a3d",s:{
  "Mercado":"mercad,supermercad,feira,hortifruti,sacolao,atacad,assai,carrefour,compras do mes,acougue,queijo,presunto,mortadela,verdura,legume,fruta,carne,frango,ovos,arroz,feijao,leite,cafe em po,detergente,sabao,biscoito,bolacha,macarrao,oleo de cozinha,oleo de soja,azeite,acucar,farinha,manteiga,margarina,iogurte,requeijao,frios,peixe,batata,tomate,cebola,alho,banana,maca,laranja,ovo,papel higienico,papel toalha,amaciante,agua sanitaria,desinfetante,esponja,produto de limpeza,fralda,lenco umedecido,leite em po,agua mineral,galao de agua,quitanda,mercearia,emporio,abacaxi,manga,mamao,melancia,melao,uva,morango,pera,limao,abacate,kiwi,goiaba,maracuja,tangerina,mexerica,bergamota,ponkan,ameixa,coco,caqui,pessego,acerola,caju,jaca,pitaya,framboesa,mirtilo,amora,carambola,figo,nectarina,lima,cereja,frutas,alface,rucula,agriao,couve,repolho,brocolis,couve flor,espinafre,cenoura,beterraba,abobora,abobrinha,berinjela,pepino,pimentao,chuchu,quiabo,jilo,mandioca,aipim,macaxeira,inhame,batata doce,batata inglesa,milho verde,espiga de milho,ervilha,vagem,cheiro verde,salsinha,cebolinha,coentro,manjericao,hortela,gengibre,cogumelo,champignon,palmito,rabanete,salada,verduras,legumes,picanha,alcatra,contra file,contrafile,maminha,fraldinha,patinho,acem,musculo,costela,cupim,lagarto,coxao mole,coxao duro,file mignon,carne moida,carne de panela,bife,linguica,salsicha,bacon,calabresa,peito de frango,file de frango,coxa de frango,sobrecoxa,asa de frango,coracao de frango,frango inteiro,figado,carne de porco,lombo,pernil,bisteca,costelinha,panceta,tilapia,salmao,sardinha,atum,camarao,bacalhau,merluza,pescada,carne seca,charque,frango congelado,hamburguer congelado,nuggets,empanado,almondega,mussarela,muçarela,mucarela,parmesao,ricota,provolone,queijo minas,queijo prato,queijo coalho,cream cheese,creme de leite,leite condensado,nata,coalhada,kefir,peito de peru,salame,blanquet,danone,danoninho,yakult,leite fermentado,leite de caixinha,leite integral,leite desnatado,sal,tempero,sazon,caldo knorr,extrato de tomate,molho de tomate,maionese,ketchup,mostarda,vinagre,aveia,granola,cereal,sucrilhos,farofa,fuba,polvilho,amido de milho,maisena,fermento,gelatina,achocolatado,nescau,toddy,cha mate,cha verde,cha de camomila,saquinho de cha,cafe pilao,cafe melitta,filtro de papel,lentilha,grao de bico,milho de pipoca,pipoca de microondas,miojo,macarrao instantaneo,lamen,sardinha em lata,atum em lata,milho em lata,ervilha em lata,enlatado,enlatados,congelado,congelados,lasanha congelada,pizza congelada,pao de alho,azeitona,mel,geleia,doce de leite,goiabada,creme de avela,nutella,amendoim,castanha,castanhas,nozes,uva passa,granulado,leite de coco,coco ralado,trigo,farinha de trigo,farinha de mandioca,tapioca em goma,goma de tapioca,arroz integral,feijao preto,feijao carioca,acucar mascavo,adocante,oleo,banha,garrafa de agua,agua com gas,suco de caixinha,suco em po,tang,refrigerante de 2 litros,energetico,isotonico,gatorade,agua de coco,sabao em po,sabao liquido,lava loucas,detergente de louca,alvejante,multiuso,saco de lixo,vassoura,rodo,pano de chao,pano de prato,flanela,lustra moveis,limpa vidro,cloro,palha de aco,bombril,inseticida,vela,fosforo,isqueiro,pilha,pilhas,papel aluminio,filme plastico,guardanapo,copo descartavel,prato descartavel,saco de pao,carvao,comprei agua,comprei uma agua,fardo de agua,ceia,ceia de natal,peru de natal,chester",
  "Restaurante":"restaurante,almoco,almocei,jantar,jantei,rodizio,churrascaria,self service,marmita,prato feito,sushi,temaki,comida japonesa,comida arabe,churrasco,buffet,bistro,lanchonete,cantina,a la carte,almoco executivo",
  "Delivery":"ifood,delivery,pedi comida,rappi",
  "Lanches & Doces":"lanche,hamburguer,burger,pizza,pastel,salgado,coxinha,cachorro quente,acai,sorvete,doce,chocolate,mcdonald,esfiha,bolo,brigadeiro,picole,cookie,donut,rosquinha,salgadinho,batata frita,hot dog,tapioca,crepe,churros,refrigerante,refri,suco,milkshake,bombom,trufa,pipoca,sanduiche,misto quente,cachorro-quente,kebab,doceria,confeitaria,lanchonete,empada,empadinha,quibe,kibe,risole,enroladinho de salsicha,bolinha de queijo,pao de batata,joelho,americano,x tudo,x salada,x burguer,x bacon,beirute,sanduba,wrap,misto,cuscuz,pamonha,bolinho de chuva,pudim,mousse,torta,bala,chiclete,pirulito,paçoca,pacoca,pe de moleque,cocada,cajuzinho,beijinho,quindim,sonho de valsa,kitkat,barra de chocolate,ovo de pascoa,panetone,chocotone,biscoito recheado,bolacha recheada,salgadinho de pacote,doritos,ruffles,cheetos,amendoim japones,frappe,vitamina de frutas,caldo de cana,acaí,cachorrao,espetinho,pastelaria",
  "Padaria & Café":"padaria,pao,cafe,cafeteria,starbucks,cappuccino,pao de queijo,croissant,expresso,cafezinho,bolo de pote,pao frances,paozinho,pao de forma,pao doce,pao integral,pao de leite,pao de hot dog,pao de hamburguer,pao sovado,pao caseiro,sonho,rosca,bisnaga,bisnaguinha,baguete,broa,torrada,biscoito de polvilho,cuca,misto quente,pingado,cafe com leite,pao na chapa,rosquinha de padaria,folhado,enroladinho,pao com manteiga,leite com cafe,padoca"}},
 "Saúde":{c:"#14a37f",s:{
  "Suplementos":"whey,wey,uei,proteina,barrinha,creatina,suplement,pre treino,bcaa,colageno",
  "Farmácia":"farmacia,remedio,drogaria,drogasil,droga raia,medicamento,vitamina,dipirona,paracetamol,ibuprofeno,dorflex,antibiotico,pomada,curativo,band aid,anticoncepcional,termometro,xarope,colirio,soro fisiologico,teste de gravidez,preservativo,camisinha,pague menos,panvel,pacheco",
  "Academia & Esporte":"academia,smart fit,smartfit,crossfit,personal,pilates,natacao,yoga,ioga,jiu jitsu,muay thai,luta,boxe,funcional,beach tennis,futevolei,volei,futebol,quadra,aluguel de quadra,corrida de rua,inscricao da corrida,bicicleta,bike,patins,skate,surf,danca,ballet,bale,zumba,personal trainer,wellhub,gympass,totalpass",
  "Consultas & Exames":"medico,consulta,dentista,exame,psicolog,terapia,hospital,plano de saude,fisioterap,nutricionista,nutrologo,oftalmo,otica,oculos de grau,lente de contato,raio x,ultrassom,ressonancia,tomografia,laboratorio,exame de sangue,vacina,cirurgia,ortodont,aparelho nos dentes,aparelho dentario,clareamento,obturacao,canal do dente,pediatra,ginecolog,dermatolog,cardiolog,ortoped,psiquiatr,fonoaudiolog,quiropraxia,acupuntura,pronto socorro,upa,coparticipacao,mamografia,clinica"}},
 "Transporte":{c:"#3d7bff",s:{
  "Combustível":"gasolina,combustivel,etanol,alcool,diesel,abasteci,posto,gnv,alcool no carro,completei o tanque,tanque cheio,shell,ipiranga,petrobras,br distribuidora",
  "App de corrida":"uber,taxi,corrida,99pop,indrive,mototaxi,moto taxi,cabify,99 taxi",
  "Transporte público":"onibus,metro,trem,passagem,bilhete unico,brt,vlt,barca,balsa,catraca,cartao de transporte,recarga do cartao do onibus,bilhete",
  "Estacionamento & Pedágio":"estacionamento,pedagio,zona azul,sem parar,valet,manobrista,parquimetro,conectcar,veloe,tag de pedagio",
  "Manutenção do veículo":"mecanico,oficina,pneu,troca de oleo,revisao,lava jato,lavagem do carro,ipva,seguro do carro,funilaria,alinhamento,balanceamento,bateria do carro,licenciamento,multa de transito,despachante,autoeletrica,auto eletrica,borracharia,calibragem,freio,embreagem,amortecedor,palheta,lavagem,polimento,seguro auto,seguro da moto,manutencao do carro,manutencao da moto,peca do carro,moto,detran"}},
 "Moradia":{c:"#8a5cf6",s:{
  "Aluguel":"aluguel","Condomínio":"condominio",
  "Energia":"luz,energia,enel,cemig,copel,conta de luz,coelba,celpe,cosern,equatorial,energisa,neoenergia,cpfl,edp,elektro,conta da light,light,conta de energia,eletropaulo,celesc,cemar,ceee,rge,amazonas energia","Água":"conta de agua,sabesp,agua e esgoto,copasa,sanepar,cedae,embasa,compesa,caesb,corsan,saae,paguei a agua,paguei agua,conta da agua,agua de casa,agua,saneamento,cagece,casan,dae,aguas de","Gás":"gas,botijao,comgas,naturgy,ultragaz,liquigas,supergasbras,gas de cozinha",
  "Internet & TV":"internet,wifi,fibra,tv a cabo,vivo fibra,claro net,net,sky,oi fibra,starlink,roteador",
  "Manutenção da casa":"reforma,encanador,eletricista,material de construcao,diarista,faxina,pintor,pedreiro,chaveiro,dedetizacao,jardineiro,piscineiro,tinta de parede,cimento,piso,azulejo,torneira,chuveiro,lampada,fechadura,conserto,marido de aluguel,vidraceiro,marceneiro,gesseiro,telhado,leroy merlin,telhanorte,c&c",
  "Casa & Imóvel":"apartamento,apto,casa propria,imovel,terreno,iptu,financiamento da casa,financiamento do apartamento,financiamento do apto,prestacao da casa,prestacao do apartamento,parcela da casa,parcela do apartamento,escritura,itbi"}},
 "Contas & Assinaturas":{c:"#5b6b8c",s:{
  "Celular":"plano do celular,recarga,conta do celular,conta de telefone,plano de celular,credito no celular,recarga de celular,chip,celular,telefone,telefonia,vivo,claro,tim,plano pos,pos pago,pre pago,conta da vivo,conta da claro,conta da tim",
  "Streaming":"netflix,spotify,disney,prime video,hbo,youtube premium,globoplay,deezer,apple music,paramount,apple tv,crunchyroll,twitch,star plus,telecine,premiere,dazn,tidal,audible",
  "Outras assinaturas":"assinatura,icloud,chatgpt,google one,mensalidade do app,clube de assinatura,kindle unlimited,xbox game pass,game pass,ps plus,microsoft 365,office 365,canva,adobe,dropbox,linkedin premium,duolingo,tinder"}},
 "Lazer":{c:"#e84fa0",s:{
  "Bares & Festas":"bar,cerveja,breja,chopp,balada,festa,show,drink,boteco,vinho,pagode,samba,happy hour,boate,narguile,tabacaria,cigarro,caipirinha,whisky,vodka,gin,destilado,adega,bebida,porcao,petisco de bar,ingresso do show,camarote,open bar,aniversario no bar,choperia,festa de aniversario,confraternizacao,churrasco com amigos",
  "Cinema & Passeios":"cinema,filme,ingresso,teatro,museu,parque,pipoca do cinema,cinemark,kinoplex,uci,zoologico,aquario,exposicao,boliche,parque de diversao,escape room,karaoke,passeio,trilha,clube,piscina,stand up,circo",
  "Viagens":"viagem,hotel,passagem aerea,aviao,airbnb,pousada,hospedagem,passagem de onibus,rodoviaria,mala,seguro viagem,aluguel de carro,locadora,localiza,movida,unidas,resort,hostel,booking,decolar,123milhas,latam,excursao,bagagem,cambio,dolar,euro,passagem da gol,passagem da azul,voo",
  "Jogos":"jogo,game,steam,playstation,xbox,nintendo,jogos,gamer,skin,v bucks,robux,free fire,fortnite,minecraft,roblox,nintendo switch,controle do videogame,cartas,baralho,jogo de tabuleiro,loteria,mega sena,lotofacil,raspadinha,aposta,bet"}},
 "Compras":{c:"#f2b705",s:{
  "Roupas & Calçados":"roupa,camisa,camiseta,calca,tenis,sapato,vestido,bermuda,blusa,jaqueta,meia,shein,renner,riachuelo,zara,sandalia,rasteirinha,chinelo,havaianas,sapatilha,salto alto,scarpin,tamanco,mule,bota,botina,coturno,mocassim,sapatenis,crocs,chuteira,saia,short,shorts,vestidinho,blusinha,cropped,regata,body,macacao,macaquinho,casaco,moletom,blazer,terno,gravata,colete,cardigan,sueter,tricot,trico,camisa polo,polo,jeans,legging,cueca,calcinha,sutia,lingerie,pijama,camisola,biquini,sunga,saida de praia,uniforme,bone,chapeu,gorro,cachecol,luva,cinto,bolsa,mochila,necessaire,oculos de sol,oculos,relogio,brinco,colar,pulseira,tornozeleira,anel,aneis,alianca,joia,bijuteria,semijoia,piercing,costureira,ajuste de roupa,lavanderia,hering,marisa,pernambucanas,c&a,cea,centauro,netshoes,dafiti,arezzo,schutz,melissa,vizzano,olympikus,nike,adidas,puma,mizuno,vans,converse,youcom,farm,animale,lupo,track field,decathlon,brecho",
  "Eletrônicos":"celular novo,tv,televisao,televisor,smart tv,iphone,smartphone,videogame,playstation,xbox,console,smartwatch,fone,notebook,computador,teclado,mouse,carregador,tablet,eletronico,airpods,fone de ouvido,caixa de som,jbl,alexa,echo dot,impressora,monitor,camera,pendrive,pen drive,cabo usb,capinha,capa do celular,pelicula,hd externo,ssd,cartao de memoria,kindle,ipad,macbook,apple watch,galaxy,xiaomi,motorola,samsung,lg,positivo,dell,lenovo,acer,headset,microfone,webcam,roteador,power bank,bateria externa,lampada inteligente,chromecast,fire tv,projetor,drone,gopro",
  "Casa & Decoração":"geladeira,fogao,microondas,maquina de lavar,lava e seca,ar condicionado,ventilador,eletrodomestic,guarda-roupa,armario,moveis,movel,sofa,colchao,panela,decoracao,utensilio,toalha,lencol,cortina,tapete,almofada,quadro,luminaria,abajur,vaso,planta,travesseiro,edredom,cobertor,manta,talheres,copos,jogo de pratos,cadeira,mesa de jantar,mesa de escritorio,estante,prateleira,rack,cama,beliche,liquidificador,airfryer,air fryer,fritadeira,cafeteira,batedeira,aspirador,robo aspirador,ferro de passar,purificador,filtro de agua,cooktop,forno eletrico,sanduicheira,espelho,organizador,cabide,varal,tok&stok,tokstok,etna,camicado,mobly,madeiramadeira,casas bahia,magazine luiza,magalu,ponto frio,havan",
  "Presentes":"presente,lembrancinha,amigo secreto,cesta de natal,cesta de cafe da manha,flores,buque,brinquedo,lego,boneca,carrinho de brinquedo,presentinho,natal,dia das maes,dia dos pais,dia dos namorados,dia das criancas,pascoa,ovo de pascoa",
  "Lojas online":"shopee,amazon,mercado livre,aliexpress,temu,shein online,magalu online,americanas,submarino,kabum,olx,enjoei,correios,frete,sedex,entrega,encomenda"}},
 "Cuidados pessoais":{c:"#ff6f91",s:{
  "Cabelo & Barba":"cabelo,cabeleireir,barbeiro,barbearia,corte,manicure,unha,salao,progressiva,escova progressiva,escova,luzes,mechas,coloracao,hidratacao,botox capilar,tranca,trancas,mega hair,penteado,sobrancelha,design de sobrancelha,depilacao,cilios,extensao de cilios,alongamento de unha,unhas,pedicure,podologo,estetica,esteticista,massagem,limpeza de pele,drenagem,spa,micropigmentacao,tatuagem,tattoo",
  "Higiene & Cosméticos":"shampoo,sabonete,perfume,maquiagem,creme,desodorante,pasta de dente,hidratante,cosmetic,batom,gloss,lip,rimel,mascara de cilios,delineador,lapis de olho,sombra,paleta de sombra,blush,po compacto,base liquida,base de maquiagem,corretivo,primer,iluminador,bronzer,pincel de maquiagem,esponja de maquiagem,demaquilante,agua micelar,serum,skincare,skin care,tonico facial,protetor solar,filtro solar,bronzeador,esmalte,acetona,condicionador,mascara de cabelo,creme de cabelo,leave in,tinta de cabelo,tintura,secador,chapinha,prancha de cabelo,babyliss,escova de dente,fio dental,enxaguante,absorvente,coletor menstrual,lamina de barbear,barbeador,gilete,aparelho de barbear,espuma de barbear,pos barba,colonia,body splash,hidratante corporal,oleo corporal,sabonete liquido,boticario,natura,avon,eudora,sephora,quem disse berenice,oceane,jequiti,mary kay,o boticario,granado,sallve,principia,creamy,vult,ruby rose,maybelline,loreal,nivea,dove,cosmeticos"}},
 "Educação":{c:"#00a3c4",s:{
  "Cursos":"curso,aula,udemy,alura,ingles,idioma,aula particular,reforco escolar,autoescola,auto escola,cnh,habilitacao,coursera,domestika,hotmart,mentoria,workshop,palestra,certificacao,concurso,inscricao do concurso,inscricao do enem,enem,vestibular,cursinho",
  "Livros & Material":"livro,apostila,caderno,material escolar,caneta,lapis,borracha,estojo,papelaria,mochila escolar,lancheira,uniforme escolar,xerox,impressao,ebook,e-book,revista,gibi,quadrinho",
  "Faculdade & Escola":"faculdade,escola,mensalidade da facul,matricula,mensalidade da escola,mensalidade da faculdade,creche,pos graduacao,mba,material didatico,rematricula,fies"}},
 "Pets":{c:"#a0703c",s:{"Pet":"racao,veterinario,pet shop,petshop,banho e tosa,cachorro,gato,areia de gato,areia do gato,petisco,coleira,antipulga,vermifugo,vacina do cachorro,vacina do gato,brinquedo do cachorro,caminha do cachorro,hotelzinho,creche de cachorro,dog walker,passeador,cobasi,petz,petlove"}},
 "Financeiro":{c:"#6b6b6b",s:{
  "Cartão & Taxas":"fatura,cartao,juros,tarifa,taxa,anuidade,multa,nubank,nu bank,itau,itaucard,bradesco,bradescard,santander,banco do brasil,ourocard,caixa economica,cartao caixa,banco inter,cartao inter,c6,c6 bank,picpay,mercado pago,neon,next,sicoob,sicredi,will bank,porto bank,cartao porto,credicard,hipercard,elo,mastercard,visa,amex,iof,cheque especial,limite da conta",
  "Empréstimos & Parcelas":"emprestimo,parcela,financiamento,consorcio",
  "Investimentos":"investi,aplicacao,tesouro,poupanca,cdb,acoes,guardei,previdencia,cofrinho,caixinha,reserva de emergencia,reserva,fundo de investimento,renda fixa,cripto,bitcoin,porquinho"}},
 "Doações":{c:"#9bbf2a",s:{"Doações":"doacao,dizimo,oferta,vaquinha,ajudei,contribuicao,ong,campanha,igreja,primicia"}},
 "Família":{c:"#ff7a59",s:{
  "Pensão & Mesada":"pensao,pensao alimenticia,mesada,ajuda pra minha mae,ajuda para minha mae,ajuda pro meu pai,ajuda para meu pai,pix pra minha mae,pix para minha mae,pix pro meu pai,pix para meu pai,dei pra minha mae,mandei pra minha mae,ajuda em casa,ajuda pra familia,sogra,sogro",
  "Babá & Empregada":"baba,empregada,empregada domestica,salario da empregada,cuidadora,cuidador,acompanhante,jardineiro,piscineiro,folguista,esocial,fgts da empregada"}},
 "Impostos & Documentos":{c:"#7a8699",s:{
  "Impostos":"imposto,imposto de renda,irpf,darf,mei,das mei,guia do das,boleto do das,das do mei,contador,contabilidade,honorarios do contador,inss,gps,iss,carne leao,receita federal,restituicao,itbi,itcmd",
  "Documentos & Cartório":"cartorio,documento,passaporte,rg,cpf,segunda via,certidao,reconhecer firma,autenticacao,despachante,taxa do detran,cnh renovacao,renovar cnh,poupatempo"}},
 "Seguros":{c:"#4a7bd0",s:{
  "Seguros":"seguro,seguro de vida,seguro residencial,seguro do celular,seguro da casa,seguro viagem,porto seguro,azul seguros,allianz,mapfre,tokio marine,sulamerica seguros,bradesco seguros,assistencia funeral,plano funeral"}},
 "Transferências":{c:"#8c8c8c",s:{
  "Pix & Saques":"transferencia,transferi,saque,saquei,ted,doc,pix pra,pix para,mandei pix,fiz um pix,enviei pix"}},
 "Outros":{c:"#a99fbd",s:{"A classificar":""}}
};
const INC = {"Receitas":{c:"#0f7a3c",s:{
 "Salário":"salario,holerite,contracheque,pagamento do mes,vale,adiantamento",
 "Extras & Bônus":"extra,extras,bonus,bonificacao,13o,decimo terceiro,plr,participacao nos lucros,comissao,gorjeta,premio,hora extra,ferias",
 "Freelas & Serviços":"freela,freelance,job,bico,servico,cliente,trampo",
 "Vendas":"vendi,venda,vendas",
 "Pix & Transferências":"pix,transferencia,ted",
 "Reembolsos":"reembolso,restituicao,cashback,estorno,devolveram,devolucao",
 "Rendimentos":"rendimento,rendeu,renderam,dividendo,dividendos,juros",
 "Presentes & Mesada":"presente,mesada,me deu,me deram",
 "Outras receitas":""}}};

/* ---------- lado empresa: custos e faturamento do negócio ---------- */
const BIZ = {
 "Operação":{c:"#1c8a4b",s:{
  "Fornecedores & Estoque":"fornecedor,fornecedores,estoque,mercadoria,mercadorias,materia prima,insumo,insumos,revenda,atacado,embalagem,embalagens",
  "Frete & Logística":"frete,entrega,entregas,correios,transportadora,motoboy,envio",
  "Equipamentos":"equipamento,equipamentos,maquina,maquinas,ferramenta,ferramentas,movel,moveis,impressora,computador,notebook"}},
 "Equipe":{c:"#2f6fe0",s:{
  "Funcionários":"funcionario,funcionaria,funcionarios,folha,folha de pagamento,salario do funcionario,salario da funcionaria,vale transporte,vale refeicao",
  "Pró-labore":"pro labore,prolabore,meu salario da empresa,retirada",
  "Terceiros & Freelas":"freelancer,freela,terceirizado,prestador,diarista,faxina",
  "Encargos":"fgts,inss,encargo,encargos,decimo terceiro do funcionario,ferias do funcionario"}},
 "Impostos":{c:"#b3261e",s:{
  "DAS / Simples":"das,simples nacional,simples,mei,guia do mei",
  "Outros impostos & Taxas":"imposto,impostos,iss,icms,irpj,csll,darf,alvara,taxa da prefeitura"}},
 "Estrutura":{c:"#7c4ddb",s:{
  "Aluguel & Condomínio":"aluguel,sala,escritorio,loja,ponto,condominio,coworking,iptu",
  "Contas (luz, água, internet)":"luz,energia,agua,internet,telefone,celular da empresa"}},
 "Marketing":{c:"#e0508f",s:{
  "Anúncios online":"anuncio,anuncios,trafego,ads,instagram,facebook,google,impulsionar,impulsionamento,patrocinado",
  "Materiais & Brindes":"panfleto,panfletos,cartao de visita,brinde,brindes,banner,adesivo,propaganda,influenciador"}},
 "Tecnologia":{c:"#0f8a9e",s:{
  "Software & Assinaturas":"software,sistema,assinatura,licenca,app,aplicativo,erp,crm,canva,notion",
  "Site & Domínio":"site,dominio,hospedagem,loja virtual,servidor"}},
 "Serviços":{c:"#d9822b",s:{
  "Contabilidade":"contador,contadora,contabilidade,escritorio contabil",
  "Jurídico & Consultoria":"advogado,advogada,juridico,consultoria,consultor,mentoria"}},
 "Financeiro":{c:"#6b5a4a",s:{
  "Tarifas & Maquininha":"tarifa,tarifas,maquininha,taxa do cartao,taxa da maquina,boleto,banco,conta pj",
  "Juros & Empréstimos":"juros,emprestimo,financiamento,parcela do emprestimo"}},
 "Outros":{c:"#a99fbd",s:{"A classificar":""}}};
const BIZ_INC = {"Faturamento":{c:"#0f7a3c",s:{
 "Vendas":"vendi,venda,vendas,pedido,pedidos,faturei,faturamento",
 "Serviços prestados":"servico,servicos,cliente,clientes,projeto,consultoria,nota fiscal,orcamento",
 "Aportes & Empréstimos":"aporte,emprestimo,investimento do socio,socio",
 "Outras receitas":""}}};

/* ---------- marcas e empresas conhecidas: já caem na categoria certa ----------
   Nomes que também são palavras comuns (oi, claro, vivo, extra, oba, azul, dia) só valem com contexto ("da oi", "no extra"). */
const BRANDS={
 "Alimentação|Mercado":"carrefour,atacadao,assai,pao de acucar,bretas,no extra,do extra,na extra,mercado extra,supermercado extra,extra hiper,hiper extra,extra mercado,no oba,do oba,na oba,oba hortifruti,supermercado dia,mercado dia,no dia supermercado,guanabara,prezunic,supermercado mundial,zona sul,st marche,hirota,sonda,condor,angeloni,giassi,zaffari,bistek,festval,muffato,savegnago,tenda atacado,sams club,makro,fort atacadista,comper,supermercados bh,epa supermercado,mart minas,supernosso,super nosso,verdemar,mateus,nordestao,gbarbosa,hiperideal,atakarejo,nagumo,coop,big bompreco,bompreco,hiper big,sao vicente,shibata,semar,covabra,cooper,boa supermercado,super muffato,spani,roldao,max atacadista,cencosud,perini,daki,oxxo,minuto pao de acucar,carrefour express",
 "Alimentação|Delivery":"ifood,i food,rappi,ze delivery,james delivery,aiqfome,99food,99 food,uber eats",
 "Alimentação|Lanches & Doces":"mcdonalds,mc donalds,mcdonald,mequi,burger king,bk,subway,habibs,giraffas,bobs,kfc,popeyes,spoleto,china in box,dominos,pizza hut,jeronimo,ragazzo,cacau show,kopenhagen,brasil cacau,chiquinho sorvetes,bacio di latte,amor aos pedacos",
 "Alimentação|Restaurante":"outback,madero,coco bambu,fogo de chao,paris 6,applebees,abbraccio,olive garden",
 "Alimentação|Padaria & Café":"starbucks,cafe cultura,the coffee,havanna,fran s cafe,casa bauducco",
 "Transporte|Combustível":"shell,ipiranga,petrobras,posto br,ale combustiveis,posto ale,raizen,texaco",
 "Transporte|App de corrida":"uber,99 pop,99pop,99 taxi,corrida da 99,corrida de 99,na 99,uma 99,cabify,indriver,in driver,indrive",
 "Transporte|Transporte público":"bilhete unico,sptrans,cptm,metro rio,supervia,brt,riocard,bom pra todos,cartao bom,vlt",
 "Transporte|Estacionamento & Pedágio":"sem parar,conectcar,veloe,taggy,estapar,indigo estacionamento,multipark",
 "Moradia|Energia":"enel,cemig,copel,celesc,coelba,celpe,cosern,equatorial,energisa,cpfl,eletropaulo,neoenergia,conta da light,light energia,da light,edp,ceee,amazonas energia,roraima energia,elektro,coelce,celg,energia eletrica",
 "Moradia|Água":"sabesp,cedae,copasa,sanepar,embasa,compesa,caesb,corsan,aguas do rio,casan,saneago,cagece,cosanpa,deso,caern,cagepa,saae,dmae,conta da agua,conta de agua",
 "Moradia|Gás":"comgas,naturgy,ultragaz,liquigas,supergasbras,copagaz,nacional gas,gas encanado,botijao de gas",
 "Moradia|Internet & TV":"net,net claro,claro net,claro tv,claro internet,claro fibra,vivo fibra,vivo internet,vivo tv,oi fibra,oi internet,oi tv,sky,tim live,tim ultrafibra,brisanet,desktop fibra,algar,unifique,giga mais,ligga,starlink,vero internet",
 "Contas & Assinaturas|Celular":"tim,da vivo,a vivo,na vivo,pra vivo,conta da vivo,vivo controle,vivo pos,plano vivo,vivo celular,da claro,a claro,na claro,pra claro,conta da claro,claro controle,claro pos,plano claro,claro celular,da oi,a oi,na oi,pra oi,conta da oi,oi celular,oi pos,plano oi,nextel,correios celular,surf telecom,algar celular",
 "Contas & Assinaturas|Streaming":"netflix,spotify,disney,disney plus,hbo,hbo max,max,prime video,amazon prime,youtube premium,globoplay,deezer,apple music,apple tv,paramount,star plus,crunchyroll,telecine,premiere,dazn,mubi",
 "Contas & Assinaturas|Outras assinaturas":"icloud,google one,chatgpt,microsoft 365,office 365,canva,dropbox,xbox game pass,game pass,psn plus,playstation plus,kindle unlimited,duolingo plus,tinder,bumble,linkedin premium",
 "Saúde|Farmácia":"drogasil,droga raia,raia,pague menos,drogaria sao paulo,panvel,pacheco,ultrafarma,drogal,nissei,araujo,venancio,extrafarma,drogaria araujo,onofre,farmacia popular,poupafarma,drogao",
 "Saúde|Consultas & Exames":"convenio medico,convenio,unimed,amil,bradesco saude,sulamerica,sul america,hapvida,notredame,notre dame,porto saude,prevent senior,golden cross,fleury,dasa,lavoisier,a+ medicina,sabin,hermes pardini,delboni,doctoralia,dr consulta",
 "Saúde|Academia & Esporte":"smart fit,smartfit,bluefit,bodytech,selfit,panobianco,gympass,wellhub,totalpass,bio ritmo,companhia athletica,just fit,skyfit",
 "Compras|Roupas & Calçados":"renner,riachuelo,cea,c&a,c e a,zara,shein,marisa,hering,centauro,netshoes,decathlon,nike,adidas,puma,arezzo,schutz,havaianas,youcom,pernambucanas,lojas avenida,torra,dafiti,farm,osklen,lupo,track field",
 "Compras|Eletrônicos":"magazine luiza,magalu,casas bahia,ponto frio,pontofrio,fast shop,fastshop,kabum,samsung,apple store,xiaomi,motorola,dell,lenovo,multilaser,positivo,terabyte",
 "Compras|Casa & Decoração":"leroy merlin,tok stok,tokstok,etna,camicado,mobly,madeiramadeira,madeira madeira,havan,telhanorte,c&c,cec,westwing,casa ideias,le biscuit,lojas cem,ikea",
 "Compras|Lojas online":"shopee,amazon,mercado livre,aliexpress,temu,americanas,submarino,shoptime,olx,enjoei,wish",
 "Cuidados pessoais|Higiene & Cosméticos":"boticario,o boticario,natura,avon,sephora,eudora,quem disse berenice,mac cosmeticos,jequiti,beleza na web,epoca cosmeticos,granado,oceane,sallve,principia",
 "Pets|Pet":"petz,cobasi,petlove,pet love,dog hero,doghero",
 "Lazer|Cinema & Passeios":"cinemark,kinoplex,uci,cinepolis,ingresso.com,ingresso com,sympla,eventim,ticketmaster,playland,beto carrero,hopi hari",
 "Lazer|Viagens":"booking,decolar,123milhas,123 milhas,latam,gol linhas,voo gol,passagem gol,azul linhas,voo azul,passagem azul,smiles,hurb,cvc,trivago,expedia,buser,clickbus,click bus,localiza,movida,unidas",
 "Lazer|Jogos":"steam,epic games,nuuvem,riot,valorant,free fire,roblox,fortnite,nintendo eshop",
 "Educação|Cursos":"alura,udemy,coursera,duolingo,kumon,wizard,ccaa,fisk,cna,open english,cultura inglesa,descomplica,estrategia concursos,gran cursos,hotmart,domestika,rocketseat",
 "Financeiro|Cartão & Taxas":"fatura do nubank,fatura nubank,fatura do inter,fatura do itau,fatura do bradesco,fatura do santander,fatura do c6,fatura do cartao,anuidade",
 "Financeiro|Investimentos":"xp investimentos,rico investimentos,clear,btg,nuinvest,tesouro direto,binance,bitcoin"};
const BIZ_BRANDS={
 "Operação|Fornecedores & Estoque":"atacadao,assai,makro,fort atacadista,tenda atacado,max atacadista,roldao,sams club,mercado livre,alibaba,aliexpress,shopee",
 "Operação|Frete & Logística":"correios,sedex,jadlog,loggi,total express,lalamove,mandae,melhor envio,kangu,azul cargo,j&t,j e t",
 "Estrutura|Contas (luz, água, internet)":"enel,cemig,copel,celesc,coelba,celpe,cpfl,energisa,equatorial,neoenergia,light,sabesp,cedae,copasa,sanepar,embasa,compesa,comgas,tim,da vivo,a vivo,vivo empresas,da claro,a claro,claro empresas,da oi,a oi,oi empresas,net,vivo fibra,claro fibra,oi fibra,brisanet,algar,starlink",
 "Marketing|Anúncios online":"meta ads,google ads,facebook ads,instagram ads,tiktok ads,linkedin ads,rd station,mailchimp,hotmart,kiwify",
 "Tecnologia|Software & Assinaturas":"google workspace,microsoft 365,office 365,adobe,slack,zoom,trello,asana,hubspot,pipedrive,bling,tiny erp,omie,conta azul,contaazul,nuvemshop,shopify,tray,vtex,chatgpt,figma,clickup,monday,rd station",
 "Tecnologia|Site & Domínio":"hostinger,godaddy,locaweb,hostgator,registro.br,registro br,kinghost,umbler,wix,wordpress",
 "Financeiro|Tarifas & Maquininha":"stone,cielo,pagseguro,pag seguro,mercado pago,getnet,sumup,infinitepay,infinite pay,ton,rede,safrapay,pagbank,asaas"};
for(const [B,T] of [[BRANDS,CATS],[BIZ_BRANDS,BIZ]])for(const k in B){const [c,sub]=k.split("|");T[c].s[sub]=(T[c].s[sub]?T[c].s[sub]+",":"")+B[k].split(",").filter(w=>w&&!w.includes("%")).join(",")}
/* nome bonito da marca para a descrição */
const BRAND_KW=new Set(Object.values(BRANDS).concat(Object.values(BIZ_BRANDS)).join(",").split(","));
const BRAND_FIX={tim:"TIM",ifood:"iFood","i food":"iFood",bk:"BK","c&a":"C&A",cea:"C&A","c e a":"C&A",kfc:"KFC",cpfl:"CPFL",uci:"UCI",net:"NET",edp:"EDP",brt:"BRT",vlt:"VLT",cvc:"CVC",btg:"BTG",mcdonalds:"McDonald's","mc donalds":"McDonald's",mcdonald:"McDonald's",mequi:"McDonald's","pao de acucar":"Pão de Açúcar",assai:"Assaí",atacadao:"Atacadão",boticario:"O Boticário","o boticario":"O Boticário",raia:"Droga Raia","droga raia":"Droga Raia","99 pop":"99Pop","99pop":"99Pop","99 taxi":"99 Táxi","99food":"99Food","99 food":"99Food",comgas:"Comgás",liquigas:"Liquigás",habibs:"Habib's",bobs:"Bob's",dominos:"Domino's",applebees:"Applebee's","sao vicente":"São Vicente",nordestao:"Nordestão","magazine luiza":"Magazine Luiza",uber:"Uber","uber eats":"Uber Eats","ze delivery":"Zé Delivery",hbo:"HBO","hbo max":"HBO Max",smartfit:"Smart Fit",sulamerica:"SulAmérica","sul america":"SulAmérica",ccaa:"CCAA",cna:"CNA",sky:"Sky",gbarbosa:"GBarbosa",supernosso:"Super Nosso",kabum:"KaBuM!",tokstok:"Tok&Stok","tok stok":"Tok&Stok",madeiramadeira:"MadeiraMadeira","madeira madeira":"MadeiraMadeira",icloud:"iCloud",chatgpt:"ChatGPT",youcom:"Youcom",petlove:"Petlove","pet love":"Petlove",doghero:"DogHero","dog hero":"DogHero",cobasi:"Cobasi",gympass:"Gympass",totalpass:"TotalPass","ingresso.com":"Ingresso.com","ingresso com":"Ingresso.com","123milhas":"123milhas","123 milhas":"123milhas",clickbus:"ClickBus","click bus":"ClickBus",indriver:"inDrive","in driver":"inDrive",indrive:"inDrive",pagseguro:"PagSeguro","pag seguro":"PagSeguro",infinitepay:"InfinitePay","infinite pay":"InfinitePay",pagbank:"PagBank",sumup:"SumUp",xp:"XP"};
function brandName(kw){let k=kw.replace(/^(no|na|do|da|a|o|pra|pro|num|numa|conta da|conta do|plano|corrida da|corrida de|uma|posto|passagem|voo|mercado|supermercado|hiper|minuto)\s+/,"").replace(/\s+(celular|controle|pos|empresas|internet|fibra|tv|linhas|supermercado|hortifruti|hiper|mercado|express)$/,"");
 if(BRAND_FIX[kw])return BRAND_FIX[kw];if(BRAND_FIX[k])return BRAND_FIX[k];
 return k.split(" ").map((w,i)=>i&&/^(de|da|do|das|dos|e)$/.test(w)?w:w[0].toUpperCase()+w.slice(1)).join(" ")}
/* frases que indicam de que lado é o lançamento */
const BIZ_MARK=/(^|\s)(da empresa|pra empresa|para a empresa|para empresa|na empresa|do negocio|pro negocio|da loja|pra loja|do escritorio|pro escritorio|cnpj|pj|conta pj|do mei|da firma|pra firma|empresarial)(\s|$)/;
const PES_MARK=/(^|\s)(pessoal|particular|pra mim|pra casa|da casa|meu proprio|minha propria)(\s|$)/;
const contaDe=(t,def)=>BIZ_MARK.test(t)?"empresa":PES_MARK.test(t)?"pessoal":def||"pessoal";
const treeOf=(tipo,conta)=>conta=="empresa"?(tipo=="receita"?BIZ_INC:BIZ):(tipo=="receita"?INC:CATS);

const NUM={zero:0,um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,catorze:14,quatorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90,cem:100,cento:100,duzentos:200,duzentas:200,trezentos:300,quatrocentos:400,quinhentos:500,seiscentos:600,setecentos:700,oitocentos:800,novecentos:900};
const CUR="reais|real|rs|conto|contos|pila|pilas|pratas|mangos|reau";
const CURSET=new Set(CUR.split("|"));
/* dinheiro entrando: verbos fortes ganham de tudo; palavras como "extra" ou "salário" só valem se não houver verbo de gasto */
const IN_STRONG=/(^|\s)(recebi|receber|recebendo|recebido|recebida|ganhei|ganhar|ganhando|caiu|cairam|entrou|entraram|me pagaram|me pagou|me transferiu|me transferiram|me mandou|me mandaram|me deu|me deram|me devolveram|me devolveu|devolveu|devolveram|me reembolsou|me reembolsaram|reembolsaram|vendi|rendeu|renderam|lucrei|faturei|embolsei)(\s|$)/;
const OUT_VERB=/(^|\s)(gastei|gastar|gastando|paguei|pagar|pagando|comprei|comprar|transferi|mandei|doei|investi|apliquei|torrei)(\s|$)/;
const IN_WEAK=/(^|\s)(salario|extra|bonus|bonificacao|13o|decimo terceiro|plr|comissao|gorjeta|reembolso|restituicao|cashback|estorno|mesada|freela|dividendos?|rendimento)(\s|$)/;
const AT_STORE=/(^|\s)(no|na|do|da|pro|pra|num|numa) (extra|oba|dia)(\s|$)/;
const tipoDe=t=>IN_STRONG.test(t)?"receita":OUT_VERB.test(t)?"gasto":AT_STORE.test(t)?"gasto":IN_WEAK.test(t)?"receita":"gasto";
const STOP=new Set("vence vencimento vencendo uns umas cerca quase pouco oi ola opa lax ei entao tipo ai aí me pago pagamos pagaram pagou vendi por acabei acabou acabo receber recebendo recebido recebida ganhar ganhando chegou veio entrou eu gastei gastou gasto paguei pagou comprei comprou recebi ganhei abasteci almocei jantei pedi caiu deu custou saiu fui foi tive hoje ontem anteontem o a os as um uma e de do da no na em com pra pro para ao meu minha meus minhas mais uns umas que só so lá la aqui".split(" "));

const norm=s=>s.replace(/(\d)(?:\s*[º°]|o\b)/g,"$1o").replace(/[ºª]/g,"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const brl=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const today=(d=0)=>{const t=new Date();t.setDate(t.getDate()-d);return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0")};

const numPlace=v=>v>=100?100:v>=20?10:0;
function wordsToDigits(t){
 const k=t.split(/\s+/).filter(Boolean),out=[];let i=0;
 const isNum=(w,j,started)=>w in NUM&&(started||!(w=="um"||w=="uma")||CURSET.has(k[j+1])||k[j+1]=="mil"||(k[j+1]=="e"&&NUM[k[j+2]]>=10&&NUM[k[j+2]]<100));
 while(i<k.length){
  if(!(isNum(k[i],i,false)||k[i]=="mil")||(k[i]=="mil"&&/^\d/.test(out[out.length-1]||""))){out.push(k[i++]);continue}
  let tot=0,cur=0,st=false,pl=Infinity;
  while(i<k.length){const w=k[i];
   if(w=="mil"){if(pl==1000)break;tot+=(cur||1)*1000;cur=0;st=true;pl=1000;i++;continue}
   if(isNum(w,i,st)&&NUM[w]<pl){cur+=NUM[w];st=true;pl=numPlace(NUM[w]);i++;continue}
   if(w=="e"&&st&&k[i+1] in NUM&&NUM[k[i+1]]<pl){i++;continue}
   break}
  out.push(String(tot+cur))}
 return out.join(" ")}

const pn=s=>/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)?+s.replace(/\./g,"").replace(",","."):+s.replace(",",".");

/* palavra "de conteúdo": não é número, moeda, preposição nem palavra vazia */
const isContent=w=>!!w&&/^[a-z]/.test(w)&&!STOP.has(w)&&!CURSET.has(w)&&!(w in NUM)&&!/^(de|do|da|dos|das|no|na|nos|nas|em|num|numa|com|pra|pro|para|ao|a|o|e|mil|centavos?|r\$|k)$/.test(w);
function amountInfo(t){
 t=" "+t.replace(/(^|\s)(?:(?:que\s+)?(?:vence|vencimento|vencendo|todo|no|ate)\s+)?dia\s+\d{1,2}(?=\s|$)/g," ")+" ";
 const re=/\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?/g;const c=[];let m;
 while(m=re.exec(t)){
  const before=t.slice(0,m.index);if(/[\w/]$/.test(before)){continue}
  let v=pn(m[0]),after=t.slice(re.lastIndex),tag=/r\$\s*$/.test(before),cents=false;
  if(/^[\w%/]/.test(after)&&!/^k\b/.test(after))continue;                       // 10x, 20h, 15%, 3/11
  if(/^\s*(x|vezes|vez|parcelas?|%|por ?cento|dias|meses|anos?|horas?|minutos?|km|litros?|kg|quilos?|gramas?)\b/.test(after))continue;
  if(/(^|\s)(ha|faz)\s*$/.test(before)&&/^\s*dias?\b/.test(after))continue;
  const k=after.match(/^k\b/);if(k){v*=1000;tag=true;after=after.slice(1)}
  const mil=after.match(/^\s*mil\b/);if(mil){v*=1000;after=after.slice(mil[0].length);const r=after.match(/^\s*e\s+(\d{1,3})(?![\d.,])/);if(r){v+=+r[1];after=after.slice(r[0].length)}}
  const cu=after.match(new RegExp("^\\s*("+CUR+")\\b(\\s*e\\s*(\\d{1,2})(?![\\d.,])(?:\\s*centavos?)?)?"));
  if(cu){tag=true;if(cu[3])v+=+cu[3]/100;after=after.slice(cu[0].length)}
  else if(Number.isInteger(v)&&v<100&&/^\s*centavos?\b/.test(after)){v/=100;tag=true;after=after.replace(/^\s*centavos?/,"")}   // "50 centavos de bala"
  else if(Number.isInteger(v)&&v<=20){const ce=after.match(/^\s*e\s+(\d{2})(?![\d.,])(?!\s*(mil|reais|real|x|vezes)\b)/);   // "dois e cinquenta" = 2,50
   if(ce){v+=+ce[1]/100;cents=true;after=after.slice(ce[0].length);re.lastIndex+=ce[0].length}}
  const pw=before.trim().split(/\s+/).pop()||"",nw=(after.trim().split(/\s+/)[0]||"");
  const qty=!tag&&!cents&&Number.isInteger(v)&&v<=12&&isContent(nw)&&!isContent(pw);   // "2 pães", "1 leite"
  c.push({v,tag,qty,cents})}
 const money=c.filter(x=>!x.qty);
 if(!money.length)return{v:null,n:0,qty:c.length>0,cents:false};
 const t1=money.filter(x=>x.tag),pool=t1.length?t1:money,best=pool.reduce((a,b)=>b.v>a.v?b:a);
 return{v:best.v,n:pool.length,qty:c.length>money.length,cents:best.cents,tag:best.tag}}
function findAmount(t){return amountInfo(t).v}

/* ---------- datas faladas: ontem, sexta passada, dia 3, há 2 dias, 3/11 ---------- */
const WD={domingo:0,segunda:1,terca:2,quarta:3,quinta:4,sexta:5,sabado:6};
const MESN={janeiro:1,fevereiro:2,marco:3,abril:4,maio:5,junho:6,julho:7,agosto:8,setembro:9,outubro:10,novembro:11,dezembro:12};
/* dia que não existe no mês ("31" em novembro, "29 de fevereiro") fica no último dia daquele mês, sem pular pro mês seguinte */
const dmy=(y,m,dd)=>new Date(y,m,Math.min(dd,new Date(y,m+1,0).getDate()),12);
const isoD=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const DATE_RE=new RegExp("(?:^|\\s)(anteontem|ontem|hoje|semana passada|(?:ha|faz) \\d{1,2} dias?|\\d{1,2} dias? atras|(?:(?:n[ao]|nest[ae]|ness[ae]|ultim[ao]|d[ao]) (?:segunda|terca|quarta|quinta|sexta|sabado|domingo)(?:[- ]feira)?(?: passad[ao])?|(?:segunda|terca|quarta|quinta|sexta|sabado|domingo)(?:[- ]feira)? passad[ao])|(?<!(?:vence|vencimento|vencendo|todo|ate|todo mes no|todo mes|mes no) )(?:no )?dia \\d{1,2}(?: de (?:"+Object.keys(MESN).join("|")+"))?|\\d{1,2}\\/\\d{1,2}(?:\\/\\d{2,4})?)(?=\\s|$)");
function whenOf(t){
 const m=(" "+t+" ").match(DATE_RE);if(!m)return null;const w=m[1],now=new Date();now.setHours(12,0,0,0);let d=new Date(now);
 if(w=="hoje");else if(w=="ontem")d.setDate(d.getDate()-1);else if(w=="anteontem")d.setDate(d.getDate()-2);
 else if(w=="semana passada")d.setDate(d.getDate()-7);
 else if(/dias?/.test(w)&&!/^(no )?dia /.test(w))d.setDate(d.getDate()-(+w.match(/\d+/)[0]));
 else if(/\//.test(w)){const [dd,mm,yy]=w.split("/").map(Number);const Y=yy?(yy<100?2000+yy:yy):now.getFullYear();d=dmy(Y,mm-1,dd);if(!yy&&d>now)d=dmy(Y-1,mm-1,dd)}
 else if(/dia \d/.test(w)){const dd=+w.match(/\d+/)[0],mn=w.match(/ de (\w+)$/);
  if(mn){d=dmy(now.getFullYear(),MESN[mn[1]]-1,dd);if(d>now)d=dmy(now.getFullYear()-1,MESN[mn[1]]-1,dd)}
  else{d=dmy(now.getFullYear(),now.getMonth(),dd);if(dd>now.getDate())d=dmy(now.getFullYear(),now.getMonth()-1,dd)}}
 else{const k=Object.keys(WD).find(x=>w.includes(x));let back=(now.getDay()-WD[k]+7)%7;if(!back&&/passad/.test(w))back=7;d.setDate(d.getDate()-back)}
 if(isNaN(d)||d>now)return null;
 return{data:isoD(d),phrase:w}}
/* tira a data do texto original (com acentos) para não entrar na descrição */
const ORIG_DATE=/(^|\s)((h[áa]|faz) \d{1,2} dias?|\d{1,2} dias? atr[áa]s|semana passada|((n[ao]|nest[ae]|ness[ae]|[úu]ltim[ao]|d[ao]) )?(segunda|ter[çc]a|quarta|quinta|sexta|s[áa]bado|domingo)(-feira| feira)?( passad[ao])?|(no )?dia \d{1,2}( de [a-zç]+)?|\d{1,2}\/\d{1,2}(\/\d{2,4})?)(?=\s|[.,!?]|$)/gi;
/* o que o microfone costuma ouvir errado */
const MISHEAR=[[/(^|\s)(da|na|conta da|chip da|plano da|recarga da) time(?=\s|$)/g,"$1$2 tim"],[/(^|\s)(no|do|na|da) o ba(?=\s|$)/g,"$1$2 oba"],
 [/(^|\s)(ai|i|hi) ?(food|fud|fude)(?=\s|$)/g,"$1ifood"],[/(^|\s)aifood(?=\s|$)/g,"$1ifood"],[/(^|\s)net flix(?=\s|$)/g,"$1netflix"],[/(^|\s)netflics(?=\s|$)/g,"$1netflix"],
 [/(^|\s)spot ?(fai|fy|faio|ifai)(?=\s|$)/g,"$1spotify"],[/(^|\s)(xopi|chopi|shoppe|xope|chopee|xopee)(?=\s|$)/g,"$1shopee"],[/(^|\s)amazom(?=\s|$)/g,"$1amazon"],
 [/(^|\s)(carrefur|carefour|carrefor|carefur|carrefoure)(?=\s|$)/g,"$1carrefour"],[/(^|\s)rapi(?=\s|$)/g,"$1rappi"],[/(^|\s)esmart ?fit(?=\s|$)/g,"$1smart fit"],
 [/(^|\s)uber its(?=\s|$)/g,"$1uber eats"],[/(^|\s)(piques|pics|pikes)(?=\s|$)/g,"$1pix"],[/(^|\s)sabespi(?=\s|$)/g,"$1sabesp"],[/(^|\s)semig(?=\s|$)/g,"$1cemig"],
 [/(^|\s)(eneu|enéu)(?=\s|$)/g,"$1enel"],[/(^|\s)(drogasiu|droga siu|droga sil)(?=\s|$)/g,"$1drogasil"],[/(^|\s)(asai|a sai|assai)(?=\s|$)/g,"$1assai"],[/(^|\s)(uber)(?=\s|$)/g,"$1uber"]];
const hearFix=t=>{for(const [r,w] of MISHEAR)t=t.replace(r,w);return t};

function learned(){try{const v=JSON.parse(localStorage.getItem("lax.learn")||"{}");return v&&typeof v=="object"&&!Array.isArray(v)?v:{}}catch(e){return{}}}

/* "pães" -> "pao", "pãezinhos" -> "pao", "limões" -> "limao", "pastéis" -> "pastel", "coxinhas" -> "coxinha" */
function singular(w){
 if(w.length<4)return w;
 let x=w.replace(/(ae|ao)(zinh|zinhos|zinhas|zinho|zinha)$/,"ao").replace(/(zinhos|zinhas|zinho|zinha)$/,"");
 if(x!=w)return x.length>=3?x:w;
 if(/aes$/.test(w))return w.slice(0,-3)+"ao";
 if(/oes$/.test(w))return w.slice(0,-3)+"ao";
 if(/ais$/.test(w))return w.slice(0,-3)+"al";
 if(/eis$/.test(w))return w.slice(0,-3)+"el";
 if(/ns$/.test(w))return w.slice(0,-2)+"m";
 if(/(r|z)es$/.test(w))return w.slice(0,-2);
 if(/[aeiou]s$/.test(w)&&!/(us|is)$/.test(w))return w.slice(0,-1);
 return w}
/* palavras genéricas: só valem se nada mais específico aparecer ("fiz um pix pro mercado" é mercado) */
const LOW_KW=new Set("transferencia,transferi,saque,saquei,ted,doc,pix pra,pix para,mandei pix,fiz um pix,enviei pix,seguro,celular,telefone,claro,vivo,tim,natal,reserva,fundo,imposto,documento,sogra,sogro,moto,frete,entrega,correios,agua,light,das,mei,elo,visa,next,neon,caixinha,cofrinho,contador".split(","));
function classify(t,tipo,conta,preferBrand){
 conta=conta||"pessoal";
 {const sg=t.split(" ").map(singular).join(" ");if(sg!=t)t=t+" , "+sg}
 const L=learned();let best=null;
 for(const k in L){if(t.includes(k)&&(!best||k.length+100>best.sc)){const[c,s,tp,ct]=L[k].split("|");if(tp==tipo&&(ct||"pessoal")==conta)best={c,s,sc:k.length+100,kw:k}}}
 if(best)return best;
 const tree=treeOf(tipo,conta);
 for(const c in tree)for(const s in tree[c].s){
  const kws=tree[c].s[s];if(!kws)continue;
  for(const kw of kws.split(",")){
   const ek=kw.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
   if(new RegExp("(^|[^a-z0-9])"+ek+(kw.length<=4?"(s|es)?($|[^a-z0-9])":"")).test(t)){const isB=BRAND_KW.has(kw),bB=best&&BRAND_KW.has(best.kw),kl=LOW_KW.has(kw)?1:kw.length;if(!best||(preferBrand&&isB&&!bB)||(!(preferBrand&&!isB&&bB)&&(kl>best.sc||(kl==best.sc&&isB))))best={c,s,sc:kl,kw}}}}
 return best||(tipo=="receita"?(conta=="empresa"?{c:"Faturamento",s:"Outras receitas"}:{c:"Receitas",s:"Outras receitas"}):{c:"Outros",s:"A classificar"})}

function describe(orig,fallback){
 let s=" "+orig.toLowerCase().replace(/[!?;:]/g," ").replace(/,(?!\d)|\.(?!\d)/g," ")+" ";
 s=s.replace(/(^|\s)13\s*(º|°|o)(?=\s|$)/g," décimo terceiro ").replace(/r\$\s*/g," ").replace(/\b\d+([.,]\d+)?k\b/g," ").replace(/(^|\s)(mais ou menos|cerca de|por volta de|e pouco|e poucos|uns|umas|quase)(?=\s)/g," ").replace(/\d[\d.,]*\s*[ºª°]?/g," ").replace(new RegExp("\\s("+CUR+"|centavos?|mil|três|"+Object.keys(NUM).join("|")+")(?=\\s)","g")," ");
 s=s.replace(/\s+/g," ");
 s=s.replace(/(^|\s)(meia\s+)?(litros?|l|ml|kg|kgs|quilos?|kilos?|gramas?|g|gr|d[uú]zias?|pacotes?|pacotinhos?|caixas?|caixinhas?|latas?|latinhas?|garrafas?|garrafinhas?|unidades?|un|bandejas?|potes?|potinhos?|sacos?|saquinhos?|fardos?|pe[cç]as?|fatias?|ma[cç]os?|cachos?|p[eé]s?|tabletes?|vidros?|sach[eê]s?)\s+(de|do|da)\s+/g," ");
 const trim=x=>{const w=x.split(" ").filter(Boolean);while(w.length&&STOP.has(norm(w[0])))w.shift();while(w.length&&STOP.has(norm(w[w.length-1])))w.pop();return w.join(" ")};
 const first=s.trim().split(" ")[0]||"";
 const PREP=/\s(?:em|no|na|nos|nas|num|numa|com|ao|à|pro|pra|para|de|do|da)\s/;
 const pre=trim(s.split(PREP)[0]);
 const m=STOP.has(norm(first))&&!pre?s.match(/\s(?:em|no|na|nos|nas|num|numa|com|ao|à|pro|pra|para|de|do|da)\s+(\S.*)/):null;
 let d=trim((m?m[1]:pre&&STOP.has(norm(first))?pre:s).split(/\s(?:e|que|hoje|ontem|anteontem|pra|porque)\s|,/)[0]);
 if(!d)d=trim(s.split(/,/)[0]);if(!d)d=s.split(" ").filter(w=>w&&!STOP.has(norm(w))).join(" ");
 d=d.slice(0,40);return d?d[0].toUpperCase()+d.slice(1):fallback}


/* ---------- onde / com quem: "sandália de 150 da Débora" -> onde = Débora ----------
   Pega o nome próprio depois de da/do/na/no/com/pra (com letra maiúscula, como o reconhecimento de voz escreve),
   uma marca conhecida, ou um lugar que a pessoa já usou antes (guardado em lax.places), mesmo em minúsculas. */
const ONDE_NAO=new Set(["pix","cartao","credito","debito","dinheiro","boleto","nubank","inter","itau","bradesco","santander","caixa","c6","picpay","mercado pago","banco do brasil","bb","next","neon","original","sicoob","sicredi","pagbank","janeiro","fevereiro","marco","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro","segunda","terca","quarta","quinta","sexta","sabado","domingo","hoje","ontem","semana","mes","ano","empresa","firma","loja","escritorio","negocio","pessoal","particular","real","reais","lax","deus"]);
function placesKnown(){try{return JSON.parse(localStorage.getItem("lax.places")||"[]")}catch(e){return[]}}
function ondeOf(orig,cl){
 const o=" "+String(orig||"").replace(/[!?;:,.]/g," ").replace(/\s+/g," ")+" ";
 const n=" "+norm(o)+" ";
 for(const pl of placesKnown()){const k=norm(pl).trim();if(k.length>=3&&new RegExp("\\s(?:da|do|na|no|nas|nos|de|com|com a|com o|pra|pro|para|para a|para o|em|lá na|lá no|la na|la no)\\s+"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\s").test(n))return pl}
 const m2a=o.match(/\s(?:na|no|da|do|nas|nos)\s+(\p{Ll}[\p{Ll}]{2,})\s+(do|da|de|dos|das)\s+(\p{Lu}[\p{L}'\-]*(?:\s+\p{Lu}[\p{L}'\-]*){0,2})(?=\s)/u);
 if(m2a&&!ONDE_NAO.has(norm(m2a[3]))&&!ONDE_NAO.has(norm(m2a[1])))return m2a[1][0].toUpperCase()+m2a[1].slice(1)+" "+m2a[2]+" "+m2a[3];
 const re=/\s(?:da|do|na|no|nas|nos|com a|com o|com|pra|pro|para a|para o|para|lá na|lá no|em)\s+((?:\p{Lu}[\p{L}'&\-]*|\p{Lu}\.?)(?:\s+(?:de|da|do|dos|das|e|&)?\s*\p{Lu}[\p{L}'&\-]*){0,3})(?=\s)/gu;
 for(const m of o.matchAll(re)){const w=m[1].trim();if(!w||ONDE_NAO.has(norm(w)))continue;if(/^\p{Lu}\p{Ll}*$/u.test(w)&&w.length<3)continue;return w}
 /* "na padaria do Zé", "no bar da Tia Cida", "na loja da Ana" */
 const m2=o.match(/\s(?:na|no|da|do|nas|nos)\s+(\p{Ll}[\p{Ll}]{2,})\s+(do|da|de|dos|das)\s+(\p{Lu}[\p{L}'\-]*(?:\s+\p{Lu}[\p{L}'\-]*){0,2})(?=\s)/u);
 if(m2&&!ONDE_NAO.has(norm(m2[3])))return m2[1][0].toUpperCase()+m2[1].slice(1)+" "+m2[2]+" "+m2[3];
 if(cl&&cl.kw&&BRAND_KW.has(cl.kw)&&!(cl.sc>=100))return brandName(cl.kw);
 return ""}
/* ---------- como pagou: "no crédito", "no cartão do Nubank", "no débito" ----------
   Devolve {pay:"cred"|"deb"|null, bank, clean}: clean é a frase sem esse pedaço (pra descrição não virar "Almoço no crédito").
   Banco sozinho ("no nubank") não é tirado aqui: o app decide se é um cartão cadastrado. */
const BANKS="nubank|nu|inter|itau|bradesco|santander|caixa|c6|c6 bank|picpay|mercado pago|banco do brasil|bb|ourocard|next|neon|original|sicoob|sicredi|pagbank|btg|xp|will|porto|porto seguro|carrefour|atacadao|renner|riachuelo|magalu|amazon|digio|pan|bmg|credicard|elo|visa|master|mastercard|hipercard|banrisul|brb|safra|ame|iti|mercadopago";
const PAY_CRED0="(^|\\s)(?:(?:pago|paguei|passei|comprei|foi)\\s+)?(?:no|na|pelo|pela|com o|com a|com|em|via)\\s+(?:(?:meu|minha|o|a)\\s+)?(?:cartao(?:\\s+de\\s+credito)?|credito|cc)";
const PAY_CRED=new RegExp(PAY_CRED0+"(?:\\s+(?:(?:do|da|de|no)\\s+((?:"+BANKS+")(?=\\s|$)|\\S+)|("+BANKS+")(?=\\s|$)))?(?=\\s|$)","i"),PAY_CRED_NB=new RegExp(PAY_CRED0+"(?=\\s|$)","i");
const PAY_DEB=/(^|\s)(?:(?:pago|paguei|passei|foi)\s+)?(?:no|na|pelo|com o|com|em|via)\s+(?:(?:meu|o)\s+)?(?:cartao\s+de\s+)?debito(?=\s|$)/i;
const BANK_ALONE=new RegExp("(?:^|\\s)(?:no|na|pelo|pela|com o|com a|com)\\s+(?:meu\\s+|minha\\s+)?("+BANKS+")(?=\\s|$)","i");
function payOf(orig){
 const o=String(orig||""),n=norm(o);let pay=null,bank=null,cut=null;
 const strip=(m)=>{if(!m)return o;const st=m.index+m[1].length,len=m[0].length-m[1].length;
  /* o mesmo trecho na frase original (norm não muda o tamanho, exceto º/ª, raros aqui) */
  return n.length==o.length?(o.slice(0,st)+" "+o.slice(st+len)).replace(/\s+/g," ").trim():o};
 let m=n.match(PAY_CRED);
 if(m){pay="cred";bank=m[2]||m[3]||null;
  if(bank&&!new RegExp("^(?:"+BANKS+")$").test(bank)){/* "no cartão da minha mãe": tira só "no cartão" */
   bank=null;cut=strip(n.match(PAY_CRED_NB)||m)}
  else cut=strip(m)}
 else if((m=n.match(PAY_DEB))){pay="deb";cut=strip(m)}
 else{const b=n.match(BANK_ALONE);if(b)bank=b[1]}
 return{pay,bank,clean:cut==null?o:cut}}
function parse(orig,contaPadrao){
 const PY=payOf(orig);if(PY.pay)orig=PY.clean;
 const n=hearFix(norm(orig).replace(/[!?;:]/g," ").replace(/,(?!\d)|\.(?!\d)/g," ").replace(/\s+/g," "));
 const t=wordsToDigits(n);
 const wh=whenOf(t),tv=wh?(" "+t+" ").replace(DATE_RE," ").trim():t;
 const tipo=tipoDe(" "+t+" ");
 const conta=contaPadrao===false?"pessoal":contaDe(" "+t+" ",contaPadrao);
 const t9=(tv.match(/\d+(?:[.,]\d+)?/g)||[]).length>1?tv.replace(/(^|\s)99\s?(pop|taxi|food|moto)\b/g," noventaenove$2").replace(/(^|\s)(da|de|na|uma|um) 99(?=\s|$)/g," $2 noventaenove").replace(/\b123 ?milhas\b/g,"centoevintetresmilhas"):tv;
 const ai=amountInfo(t9),val=ai.v;const cl=classify(tv.replace(BIZ_MARK," ").replace(PES_MARK," "),tipo,conta);
 const data=wh?wh.data:today();
 const unsure=[];if(ai.cents)unsure.push("cents");if(ai.qty&&val!=null&&!ai.tag)unsure.push("qty");if(ai.n>1)unsure.push("multi");if(cl.c=="Outros")unsure.push("cat");
 return{orig,tipo,val,cat:cl.c,sub:cl.s,kw:cl.kw||"",onde:ondeOf(orig,cl),unsure,when:wh?wh.phrase:"",desc:describe(orig.replace(ORIG_DATE," ").replace(/\b(da|pra|para a|para|na|do|pro) (empresa|firma|loja|escritório|negócio)\b/gi," ").replace(/\b(pessoal|particular)\b/gi," "),cl.s),data,conta,...(cl.kw&&BRAND_KW.has(cl.kw)&&!(cl.sc>=100)?{desc:brandName(cl.kw)}:{}),...(PY.pay||PY.bank?{pay:PY.pay,bank:PY.bank}:{})}}


/* ---------- vários lançamentos numa frase só: "30 no almoço, 20 de uber e 15 no café" ---------- */
const DIA_RE=/\b(?:todo\s+|no\s+)?dia\s+(\d{1,2}|um|dois|tres|três|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|catorze|quatorze|quinze|dezesseis|dezessete|dezoito|dezenove|vinte(?:\s+e\s+\w+)?|trinta(?:\s+e\s+um)?)\b/i;
const hasAmount=s=>findAmount(wordsToDigits(norm(s.replace(new RegExp(DIA_RE.source,"gi")," ")).replace(/[!?;:]/g," ").replace(/,(?!\d)|\.(?!\d)/g," ")))!=null;
/* frase falada sem vírgula nem "e": "gastei 30 no almoço 20 no uber" / "almoço 30 uber 20".
   acha cada valor e corta a frase entre eles, levando a descrição pro lado certo */
const PREPS=new Set("de do da dos das no na nos nas em num numa com pra pro para ao a o".split(" "));
const NOT_MONEY_AFTER=/^(x|vezes|vez|parcelas?|%|por ?cento|dias|meses|mes|anos?|horas?|h|minutos?|km|litros?|kg|quilos?|gramas?|unidades?|pessoas?)$/;
function moneySpans(w){
 const S=[],isN=t=>/^(r\$)?\d[\d.,]*$/.test(t);
 for(let i=0;i<w.length;){
  const t=w[i];let j=i,ok=false;
  if(isN(t)){j=i+1;if(w[j]=="mil")j++;else if(/^\d+$/.test(t)&&+t<=20&&w[j]=="e"&&/^\d{2}$/.test(w[j+1]||"")&&!CURSET.has(w[j+2]||""))j+=2;ok=true}
  else if(t in NUM&&(!(t=="um"||t=="uma")||CURSET.has(w[i+1])||w[i+1]=="mil")||t=="mil"){
   let pl=Infinity;j=i;
   while(j<w.length){const x=w[j];
    if(x=="mil"&&pl!=1000){pl=1000;j++;continue}
    if(x in NUM&&NUM[x]<pl&&(j==i||!(x=="um"||x=="uma")||pl<Infinity)){pl=numPlace(NUM[x]);j++;continue}
    if(x=="e"&&j>i&&w[j+1] in NUM&&NUM[w[j+1]]<pl){j++;continue}
    break}
   ok=j>i}
  if(!ok){i++;continue}
  let k=j;if(CURSET.has(w[k]))k++;
  if(w[k]=="e"&&w[k+2]&&/^centavos?$/.test(w[k+2]))k+=3;else if(/^centavos?$/.test(w[k]||""))k++;
  const st=i>0&&w[i-1]=="r$"?i-1:i,prev=w[st-1]||"",next=w[j]||"";
  const qty=/^\d+$/.test(t)&&+t<=12&&k==j&&isContent(next)&&!isContent(prev)&&prev!="r$";
  const notMoney=(qty||prev=="dia"||NOT_MONEY_AFTER.test(next)||/^(99|123)$/.test(t)&&(/^(pop|taxi|food|moto|milhas)$/.test(next)||/^(da|de|na|no|uma|um)$/.test(prev)&&!CURSET.has(next)));
  if(!notMoney)S.push({a:st,b:k});
  i=Math.max(k,i+1)}
 return S}
function splitBare(piece){
 const W=piece.split(/\s+/).filter(Boolean),w=W.map(x=>{const n=norm(x);return /^r\$/.test(n)&&!/\d/.test(n)?"r$":n.replace(/^[^\w$]+|[^\w%]+$/g,"")});
 const S=moneySpans(w);if(S.length<2)return [piece];
 const content=i=>w[i]&&!STOP.has(w[i])&&!PREPS.has(w[i])&&!CURSET.has(w[i])&&!/^(r\$)?\d/.test(w[i])&&!(w[i] in NUM)&&!/^(mil|centavos?|reais|real)$/.test(w[i]);
 const anyContent=(a,b)=>{for(let i=a;i<b;i++)if(content(i))return true;return false};
 const descFirst=anyContent(0,S[0].a);
 const cuts=[];
 for(let k=0;k<S.length-1;k++){
  if(descFirst){let c=S[k].b;   // "almoço 30 | uber 20": corta depois do valor (e leva junto "dia 5", "todo mês")
   for(;;){const r=w.slice(c,c+4).join(" ");const m=r.match(/^((que )?(vence|vencendo|vencimento) )?((todo|no|ate) )?dia \d{1,2}\b|^(todo|por) mes\b|^mensal(mente)?\b/);
    if(!m)break;c+=m[0].split(" ").length}
   cuts.push(Math.min(c,S[k+1].a))}
  else{const nb=k+2<S.length?S[k+2].a:w.length;
   if(anyContent(S[k+1].b,nb))cuts.push(S[k+1].a);   // "30 no almoço | 20 no uber"
   else{let c=S[k+1].a;const C=[];for(let i=S[k].b;i<S[k+1].a;i++)if(content(i))C.push(i);
    if(C.length>=2&&C[C.length-1]-1==C[C.length-2])c=C[C.length-1];  // "30 no almoço | uber 20"
    cuts.push(c)}}}
 const seg=[];let a=0;for(const c of cuts.concat([W.length])){if(c>a)seg.push([a,c]);a=c}
 const out=[];
 for(const [x,y] of seg){if(out.length&&!anyContent(x,y)||out.length&&!moneySpans(w.slice(x,y)).length)out[out.length-1][1]=y;else out.push([x,y])}
 if(out.length>1&&!anyContent(out[0][0],out[0][1])){out[1][0]=out[0][0];out.shift()}
 return out.map(([x,y])=>W.slice(x,y).join(" "))}
function splitMany(orig,{carry=true}={}){
 const NUMW=Object.keys(NUM).concat(["três","mil"]).join("|");
 const SEP=new RegExp("(\\s*;\\s*|,\\s+|[.!?]\\s+|\\s+(?:e também|e tambem|e mais|e depois|e aí|e ai|e|também|tambem|aí)\\s+|\\s+(?:mais|depois)\\s+(?=r\\$|\\d|(?:"+NUMW+")(?:\\s|$)))","i");
 const raw=orig.trim().split(SEP),NW=w=>w in NUM||w=="mil";
 // junta de volta o "e" que faz parte do número: "trinta e cinco", "50 reais e 30 centavos"
 const bits=[raw[0]];
 for(let i=1;i<raw.length;i+=2){
  const sep=raw[i],right=raw[i+1]||"",left=bits[bits.length-1];
  const lw=norm(left).split(/\s+/).pop(),rw=norm(right).split(/\s+/);
  const glue=/^\s*e\s*$/i.test(sep)&&((NW(lw)&&NW(rw[0]))||(/^(\d+|\w+)$/.test(rw[0])&&/^centavos?$/.test(rw[1]||""))||(/^(mil|reais|real)$/.test(lw)&&/^\d+$/.test(rw[0])&&!/[a-z]/.test(rw[1]||""))||(lw=="mil"&&(/^\d{1,3}$/.test(rw[0])||NW(rw[0]))&&!/^mil$/.test(rw[1]||""))||(/^(reais|real)$/.test(lw)&&(/^\d{1,2}$/.test(rw[0])||NW(rw[0])&&rw[0]!="mil")&&!/^(mil|reais?|real|centavos?)$/.test(rw[1]||"")&&!/^(e|mais)$/.test(rw[1]||""))||(/^\d+$/.test(lw)&&+lw<=20&&/^\d{2}$/.test(rw[0])&&!CURSET.has(rw[1]||"")&&!/^(x|vezes|mil)$/.test(rw[1]||"")))
  if(glue||!right.trim())bits[bits.length-1]=left+sep+right;else bits.push(sep,right)}
 // pedaços sem valor grudam no próximo (ou no anterior, se for o último)
 const g=[];let pend="";
 for(let i=0;i<bits.length;i+=2){const txt=pend+bits[i];
  if(hasAmount(bits[i])){g.push(txt);pend=""}else pend=txt+(bits[i+1]||" ")}
 if(pend.trim()){if(g.length)g[g.length-1]+=" "+bits[bits.length-2]?.trim()+" "+pend.replace(/\s+$/,"").replace(/^\s+/,"");else g.push(pend.trim())}
 const out=g.map(x=>x.replace(/\s+/g," ").trim()).filter(Boolean).flatMap(splitBare);
 if(out.length<2||!carry)return out;
 // o que vale pra frase inteira passa adiante: verbo ("gastei"), data ("ontem") e conta ("da empresa")
 let verb="",when="",mark="";
 return out.map(x=>{const n=" "+norm(x)+" ";
  const vm=IN_STRONG.test(n)||OUT_VERB.test(n);
  if(vm){const m=n.match(IN_STRONG)||n.match(OUT_VERB);verb=m[2]}
  else if(verb&&!AT_STORE.test(n))x=verb+" "+x;
  const wh=whenOf(wordsToDigits(n.trim()));if(wh)when=wh.phrase;else if(when&&when!="hoje")x+=" "+when;
  const bm=n.match(BIZ_MARK)||n.match(PES_MARK);if(bm)mark=bm[2];else if(mark)x+=" "+mark;
  return x})}


/* para onde vai um limite falado: nome de categoria ("compras") ou subcategoria ("delivery", "mercado") */
function limTarget(what){
 if(!what)return{name:null};const w=norm(what).replace(/s$/,"");
 for(const c in CATS){if(norm(c).replace(/s$/,"")==w)return{name:c,cat:c};
  for(const sb in CATS[c].s)if(norm(sb).replace(/s$/,"")==w)return{name:sb,cat:c}}
 const cl=classify(" "+wordsToDigits(norm(what))+" ","gasto");
 return cl.c=="Outros"?{name:null}:{name:cl.s,cat:cl.c}}

/* ---------- conversa: perguntas e papo que não são lançamentos ---------- */
function intent(orig){
 const t=" "+norm(orig).replace(/[!?.,;:]/g," ").replace(/\s+/g," ").trim()+" ";
 const words=t.trim().split(" ").length;
 const period=/ hoje /.test(t)?"hoje":/ ontem /.test(t)?"ontem":/ semana /.test(t)?"semana":/ ano /.test(t)?"ano":"mes";
 const catIn=()=>{for(const k in CATS){const w=norm(k).replace(/s$/,"");if(t.includes(" "+w+" ")||t.includes(" "+w+"s "))return{c:k,s:k,kw:w}}
  const c=classify(wordsToDigits(t.replace(/quanto|gastei|gasto|eu|ja|esse|este|mes|semana|hoje|ontem|ano|com|no|na|em/g," ")),"gasto");return c.c=="Outros"?null:c};
 // limite pela voz: "limite de 300 para delivery", "coloca um limite de 500 no mercado"
 {const t2=" "+norm(orig).replace(/[!?;:]/g," ").replace(/[.,](\s|$)/g," ").replace(/\s+/g," ").trim()+" ",lm=t2.match(/ (?:coloca(?:r)?|bota(?:r)?|define|definir|quero|cria(?:r)?|muda(?:r)?|mude|troca(?:r)?|um|o|meu)?\s*(?:um |o |meu )?limite (?:de |em |pra |para )?(?:(?:gasto )?(?:com |de |do |da |no |na |pra |para |em )?(.+?) (?:de |em |pra |para )?)?(?:r\$ ?)?(\d[\d.,]*)(?: mil)?(?: reais| real| conto)?(?: (?:pra|para|em|no|na|com|de|do|da) (.+?))?(?: por mes| no mes| ao mes)? $/);
  if(lm){const raw=lm[2].replace(/\.(?=\d{3}\b)/g,"").replace(",","."),val=parseFloat(raw)*(/ mil( |$)/.test(t2.slice(t2.indexOf(lm[2])))?1000:1);
   const what=(lm[3]||lm[1]||"").replace(/^(a |o |as |os )/,"").trim();
   if(val>0)return{kind:"setLimit",val,...limTarget(what),what}}}
 if(/ (resumo|como (foi|ta|esta|anda) (a |o |minha |meu )?(semana|mes))/.test(t))return{kind:"summary",period:/ mes /.test(t)?"mes":"semana"};
 if(/ assinatura/.test(t)&&!/\d/.test(t))return{kind:"subs"};
 if(/ (quanto (eu )?(ainda )?(posso|da pra|da para|consigo|devo) gastar( hoje| por dia| ate o fim do mes| esse mes| este mes| no mes)?|posso gastar quanto|quanto (tenho|sobra|resta) (pra|para) gastar|quanto (por|pro) dia|gastar por dia|limite (de hoje|do dia|diario|por dia)) *$/.test(t)&&!catIn())return{kind:"spendToday"};
 if(/ (meus limites|os limites|como (estao|tao|anda|andam) (os )?(meus )?limites|quanto (ainda )?(posso|da pra) gastar|quanto (falta|resta) (pro|para o|do) limite)/.test(t))return{kind:"limits",cat:catIn()};
 if(/ quanto (eu )?(ja )?(gastei|gasto|tenho gastado|torrei|paguei) /.test(t))return{kind:"spent",period,cat:catIn(),t};
 if(/ quanto (eu )?(ja )?(recebi|ganhei|entrou|caiu) /.test(t))return{kind:"earned",period};
 // "meu saldo no banco é 1.200", "tenho 500 na conta", "minha conta tá com 80 reais": quanto tem de verdade agora
 {const t3=" "+wordsToDigits(norm(orig).replace(/[!?;:]/g," ").replace(/r\$/g," ").replace(/(\d)\.(\d{3})\b/g,"$1$2").replace(/(\d),(\d{1,2})\b/g,"$1.$2").replace(/[,](\s|$)/g," ").replace(/\s+/g," ").trim())+" ";
  const N="(\\d+(?:\\.\\d{1,2})?)( mil)?(?: reais| real| conto| pila)?";
  const m=t3.match(new RegExp(" (?:meu |o )?saldo (?:(?:no|do|na|da) (?:banco|conta|nubank|itau|bradesco|caixa|inter|santander|c6|picpay|mercado pago) )?(?:atual |agora |hoje )?(?:e|ta|esta|ficou|agora e|e de|ta em|esta em|ficou em|de) (?:de |em |com )?"+N+" "))
   ||t3.match(new RegExp(" (?:eu )?(?:tenho|to com|tou com|estou com|fiquei com|sobrou|sobraram|restou|restaram|ainda tenho) (?:so |apenas |ainda )?"+N+" (?:na|no) (?:minha |meu )?(?:conta|banco|nubank|itau|bradesco|caixa|inter|santander|c6|picpay|mercado pago)( |$)"))
   ||t3.match(new RegExp(" (?:minha )?conta (?:do banco )?(?:tem|ta com|esta com|ficou com) (?:so |apenas )?"+N+" "));
  if(m){const v=parseFloat(m[1])*(m[2]?1000:1);if(isFinite(v)&&v>=0)return{kind:"setBalance",val:Math.round(v*100)/100}}}
 // "zerei minha conta", "não tenho mais saldo", "gastei tudo que tinha", "tô liso": o saldo real chegou a zero
 if(!/\d/.test(t)&&/ (zerei|zerou|zerad[oa]|no zero)\b(?! (a |o )?(fatura|cartao|divida|parcela|limite|meta))| (nao tenho|nao tem|to sem|tou sem|estou sem|fiquei sem|ficamos sem|sem) (mais )?(nenhum )?(saldo|dinheiro|grana|um (real|centavo|tostao))| (gastei|gastamos|torrei|torramos|foi) tudo( (o )?que (eu |a gente )?(tinha|tinhamos|sobrou|recebi|ganhei))?( |$)| (acabou|acabaram|sumiu|foi embora) (o |meu |todo o |todo meu |minha )?(saldo|dinheiro|grana|salario)| (nao sobrou|nao restou|nao ficou) (nada|nenhum|um centavo)| (to|tou|estou|fiquei|ficamos|tamo|estamos) (lis[oa]s?|dur[oa]s?|quebrad[oa]s?|zerad[oa]s?|a zero|no zero|sem nada)( |$)/.test(t)
  &&!/ (de luz|de agua|da luz|da agua|de gas|do cartao|da fatura|de internet|de telefone)/.test(t))return{kind:"zeroed",period:"mes"};
 if(/ (meu saldo|qual (e |o )?(o )?saldo|quanto (me )?sobrou|quanto (eu )?(ainda )?tenho( de saldo| na conta| no banco)?|como (estao|tao|anda|andam) (as )?(minhas )?(contas|financas)) /.test(t))return{kind:"balance",period};
 if(/ (maior gasto|onde (eu )?mais gastei|com (o )?que (eu )?mais gastei|no que (eu )?mais gastei) /.test(t))return{kind:"biggest",period};
 if(/\d/.test(t))return null;
 if(/ (o que (voce|vc) faz|como (voce |vc )?funciona|me ajuda|ajuda) /.test(t))return{kind:"help"};
 if(/ (obrigad|valeu|brigad|agradeco)/.test(t))return{kind:"thanks"};
 if(/ (te amo|voce e (fofo|lindo|demais|incrivel)|gosto de voce|lindinho|fofinho) /.test(t))return{kind:"love"};
 if(/ (tchau|ate mais|ate logo|ate amanha|fui) /.test(t)&&words<=4)return{kind:"bye"};
 if(/ (tudo bem|tudo bom|como (voce |vc )?(esta|ta|vai)|beleza) /.test(t)&&words<=6)return{kind:"howareyou"};
 if(/^ (oi|ola|opa|e ai|eai|bom dia|boa tarde|boa noite|hey|salve|oie|oii)/.test(t)&&words<=4)return{kind:"hello"};
 return null}

/* ---------- entender uma fala inteira: divide, tira "todo mês dia N" e lê cada pedaço ----------
   É o mesmo caminho usado pelo app e pelo banco de testes (tests/run.js). */
const RW_RE=/\b(todo m[eê]s|todos os m[eê]ses|mensalmente|por m[eê]s|mensalidade|mensal)\b(\s+(no\s+)?dia\s+(\d{1,2}))?|\btodo dia (\d{1,2})\b/i;
function understand(v,contaPadrao){
 return splitMany(v).map(x=>{let recDay=null;const rm=x.match(RW_RE);
  if(rm){recDay=+(rm[4]||rm[5])||0;x=x.replace(RW_RE," ").replace(/\s+/g," ").trim()}
  const p=parse(x,contaPadrao);if(recDay!=null)p.recDay=recDay;return p})}

/* ---------- avisos do banco compartilhados com o Lax ----------
   "Você fez um Pix de R$ 50,00 para Maria", "Compra aprovada de R$ 32,90 em IFOOD *RESTAURANTE",
   "Você recebeu uma transferência de R$ 100,00 de João". Cada aviso vira um lançamento. */
const BANK_PREFIX=/^(compra (no |com )?(cartao )?(de )?(debito|credito)( via nupay)?|compra (no |com o |com )?cartao|compra|pix transf(erencia)?( enviad[ao]| recebid[ao])?|transf(erencia)? pix|ted (enviada|recebida)|doc (enviado|recebido)|compra (aprovada|realizada)|pagamento (de boleto|de conta|de titulo)( efetuado| realizado| aprovado)?|pagamento (efetuado|realizado|aprovado)|transferencia (enviada|recebida)( pelo pix)?|pix (enviado|recebido)|debito automatico|deb\.? ?aut\.?|pagto|pag\*|pg \*|ec \*)\s*[-:*]?\s*/;
function cleanMerchant(m){
 return m.replace(BANK_PREFIX,"").replace(/[•*]+/g," ").replace(/\d{1,2}\/\d{2}(\/\d{2,4})?/g," ").replace(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g," ").replace(/\s-\s.*$/,"").replace(/\b(ltda|me|eireli|s\.?a\.?|sa|epp|comercio|servicos)\b\.?/g," ").replace(/\s+/g," ").trim()}
function titleCase(s){return s.split(" ").filter(Boolean).map((w,i)=>i&&/^(de|da|do|das|dos|e)$/.test(w)?w:w[0].toUpperCase()+w.slice(1)).join(" ")}
/* descrição + categoria a partir do nome que o banco mostra */
function fromBankText(raw,tipo,conta,origText){
 const n=hearFix(norm(raw).replace(/\s+/g," ").trim()),m=cleanMerchant(n),pix=/(^|\s)pix(\s|$)/.test(n)||/transferencia/.test(n);
 let cl=classify(" "+(m||n)+" ",tipo,conta,true);
 if(!cl.kw&&/^(vivo|claro|oi)\b/.test(m))cl=classify(" conta da "+m+" ",tipo,conta,true);   // no extrato "VIVO" é a operadora
 const brand=cl.kw&&BRAND_KW.has(cl.kw)&&!(cl.sc>=100);
 const accents={};for(const w of String(origText||raw).toLowerCase().split(/[^\p{L}\p{N}]+/u))if(w)accents[norm(w)]=w;   // devolve os acentos: joao -> joão
 let desc=brand?brandName(cl.kw):titleCase((m||n).replace(/[^a-z0-9 ]/gi," ").replace(/\s+/g," ").trim().slice(0,36).split(" ").map(w=>accents[w]||w).join(" "))||(tipo=="receita"?"Entrada":"Gasto");
 if(pix&&!brand)desc="Pix · "+desc;
 return{desc,cat:cl.c,sub:cl.s,kw:cl.kw||""}}
function fromNotice(text,contaPadrao){
 const out=[];
 for(const line of String(text).split(/\n+|(?<=[.!])\s+(?=[A-ZÁÉÍÓÚ][a-zá-ú]+ (?:fez|recebeu|enviou|compra|pagou))/)){
  const n=norm(line).replace(/\s+/g," ").trim();const vm=n.match(/r\$\s*(-?\d{1,3}(?:\.\d{3})*(?:,\d{2})?|\d+(?:[.,]\d{2})?)/);if(!vm)continue;
  const val=Math.abs(pn(vm[1]));if(!(val>0))continue;
  const inc=/(voce recebeu|recebeu|recebido|recebimento|credito em conta|entrou|transferencia recebida|pix recebido|deposito|estorno|reembolso|cashback)/.test(n)&&!/(voce (fez|enviou|pagou)|compra|enviado|enviada|debito)/.test(n);
  const tipo=inc?"receita":"gasto";
  // quem/onde: depois de "em", "no", "na", "para", "pra" ou (entrada) "de"
  const after=n.slice(n.indexOf(vm[0])+vm[0].length)+" ";
  const mm=after.match(inc?/\s(?:de|do|da|por)\s+(.+?)(?=\s(?:no dia|em \d|as \d|às \d|foi|via|na conta|com o cartao|cartao final|\(|$)|[.,;!])/:/\s(?:em|no|na|para|pra|com)\s+(.+?)(?=\s(?:no dia|em \d|as \d|às \d|foi|via|com o cartao|cartao final|\(|$)|[.,;!])/)
   ||n.match(/(?:em|no|para|pra)\s+(.+?)\s+(?:no valor de|de)\s+r\$/);
  const who=mm?mm[1].trim():"";
  const b=fromBankText(who||n,tipo,contaPadrao||"pessoal",line);
  if(/(^|\s)pix(\s|$)/.test(n)&&!/^pix/i.test(b.desc)&&b.cat=="Outros")b.desc="Pix · "+b.desc.replace(/^Pix · /,"");
  const wh=whenOf(n.replace(/\d{1,2}:\d{2}/g," "));
  out.push({orig:line.trim(),tipo,val,cat:b.cat,sub:b.sub,kw:b.kw,desc:b.desc,data:wh?wh.data:today(),conta:contaPadrao||"pessoal",unsure:b.cat=="Outros"?["cat"]:[]})}
 return out}
if(typeof module!="undefined")module.exports={payOf,ondeOf,parse,understand,splitMany,intent,fromNotice,fromBankText,classify,norm,pn,whenOf,today};
