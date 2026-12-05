/* Laxassessor: o "cérebro" que entende frases de gastos e receitas em português. */
const CATS = {
 "Alimentação":{c:"#ff8a3d",s:{
  "Mercado":"mercad,supermercad,feira,hortifruti,sacolao,atacad,assai,carrefour,compras do mes,acougue",
  "Restaurante":"restaurante,almoco,almocei,jantar,jantei,rodizio,churrascaria,self service,marmita,prato feito",
  "Delivery":"ifood,delivery,pedi comida,rappi",
  "Lanches & Doces":"lanche,hamburguer,burger,pizza,pastel,salgado,coxinha,cachorro quente,acai,sorvete,doce,chocolate,mcdonald,esfiha",
  "Padaria & Café":"padaria,pao,cafe,cafeteria,starbucks,cappuccino"}},
 "Saúde":{c:"#14a37f",s:{
  "Suplementos":"whey,wey,uei,proteina,barrinha,creatina,suplement,pre treino,bcaa,colageno",
  "Farmácia":"farmacia,remedio,drogaria,drogasil,droga raia,medicamento,vitamina",
  "Academia & Esporte":"academia,smart fit,smartfit,crossfit,personal,pilates,natacao",
  "Consultas & Exames":"medico,consulta,dentista,exame,psicolog,terapia,hospital,plano de saude,fisioterap"}},
 "Transporte":{c:"#3d7bff",s:{
  "Combustível":"gasolina,combustivel,etanol,alcool,diesel,abasteci,posto",
  "App de corrida":"uber,taxi,corrida,99pop",
  "Transporte público":"onibus,metro,trem,passagem,bilhete unico",
  "Estacionamento & Pedágio":"estacionamento,pedagio,zona azul,sem parar",
  "Manutenção do veículo":"mecanico,oficina,pneu,troca de oleo,revisao,lava jato,lavagem do carro,ipva,seguro do carro"}},
 "Moradia":{c:"#8a5cf6",s:{
  "Aluguel":"aluguel","Condomínio":"condominio",
  "Energia":"luz,energia,enel,cemig,copel","Água":"conta de agua,sabesp,agua e esgoto","Gás":"gas,botijao",
  "Internet & TV":"internet,wifi,fibra,tv a cabo",
  "Manutenção da casa":"reforma,encanador,eletricista,material de construcao,diarista,faxina"}},
 "Contas & Assinaturas":{c:"#5b6b8c",s:{
  "Celular":"plano do celular,recarga,conta do celular,conta de telefone",
  "Streaming":"netflix,spotify,disney,prime video,hbo,youtube premium,globoplay,deezer,apple music",
  "Outras assinaturas":"assinatura,icloud,chatgpt,google one"}},
 "Lazer":{c:"#e84fa0",s:{
  "Bares & Festas":"bar,cerveja,breja,chopp,balada,festa,show,drink,boteco,vinho",
  "Cinema & Passeios":"cinema,filme,ingresso,teatro,museu,parque",
  "Viagens":"viagem,hotel,passagem aerea,aviao,airbnb,pousada,hospedagem",
  "Jogos":"jogo,game,steam,playstation,xbox,nintendo"}},
 "Compras":{c:"#f2b705",s:{
  "Roupas & Calçados":"roupa,camisa,camiseta,calca,tenis,sapato,vestido,bermuda,blusa,jaqueta,meia,shein,renner,riachuelo,zara",
  "Eletrônicos":"celular novo,tv,televisao,televisor,smart tv,iphone,smartphone,videogame,playstation,xbox,console,smartwatch,fone,notebook,computador,teclado,mouse,carregador,tablet,eletronico",
  "Casa & Decoração":"geladeira,fogao,microondas,maquina de lavar,lava e seca,ar condicionado,ventilador,eletrodomestic,guarda-roupa,armario,moveis,movel,sofa,colchao,panela,decoracao,utensilio,toalha,lencol",
  "Presentes":"presente,lembrancinha",
  "Lojas online":"shopee,amazon,mercado livre,aliexpress"}},
 "Cuidados pessoais":{c:"#ff6f91",s:{
  "Cabelo & Barba":"cabelo,cabeleireir,barbeiro,barbearia,corte,manicure,unha,salao",
  "Higiene & Cosméticos":"shampoo,sabonete,perfume,maquiagem,creme,desodorante,pasta de dente,hidratante,cosmetic"}},
 "Educação":{c:"#00a3c4",s:{
  "Cursos":"curso,aula,udemy,alura,ingles,idioma",
  "Livros & Material":"livro,apostila,caderno,material escolar,caneta",
  "Faculdade & Escola":"faculdade,escola,mensalidade da facul,matricula"}},
 "Pets":{c:"#a0703c",s:{"Pet":"racao,veterinario,pet shop,petshop,banho e tosa,cachorro,gato"}},
 "Financeiro":{c:"#6b6b6b",s:{
  "Cartão & Taxas":"fatura,cartao,juros,tarifa,taxa,anuidade,multa",
  "Empréstimos & Parcelas":"emprestimo,parcela,financiamento,consorcio",
  "Investimentos":"investi,aplicacao,tesouro,poupanca,cdb,acoes,guardei"}},
 "Doações":{c:"#9bbf2a",s:{"Doações":"doacao,dizimo,oferta,vaquinha"}},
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
/* frases que indicam de que lado é o lançamento */
const BIZ_MARK=/(^|\s)(da empresa|pra empresa|para a empresa|para empresa|na empresa|do negocio|pro negocio|da loja|pra loja|do escritorio|pro escritorio|cnpj|pj|conta pj|do mei|da firma|pra firma|empresarial)(\s|$)/;
const PES_MARK=/(^|\s)(pessoal|particular|pra mim|pra casa|da casa|meu proprio|minha propria)(\s|$)/;
const contaDe=(t,def)=>BIZ_MARK.test(t)?"empresa":PES_MARK.test(t)?"pessoal":def||"pessoal";
const treeOf=(tipo,conta)=>conta=="empresa"?(tipo=="receita"?BIZ_INC:BIZ):(tipo=="receita"?INC:CATS);

const NUM={zero:0,um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,catorze:14,quatorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90,cem:100,cento:100,duzentos:200,duzentas:200,trezentos:300,quatrocentos:400,quinhentos:500,seiscentos:600,setecentos:700,oitocentos:800,novecentos:900};
const CUR="reais|real|rs|conto|contos|pila|pilas|pratas|mangos|reau";
const CURSET=new Set(CUR.split("|"));
/* dinheiro entrando: verbos fortes ganham de tudo; palavras como "extra" ou "salário" só valem se não houver verbo de gasto */
const IN_STRONG=/(^|\s)(recebi|receber|recebendo|recebido|recebida|ganhei|ganhar|ganhando|caiu|cairam|entrou|entraram|me pagaram|me pagou|me transferiu|me transferiram|me mandou|me mandaram|me deu|me deram|me devolveram|vendi|rendeu|renderam|lucrei|faturei|embolsei)(\s|$)/;
const OUT_VERB=/(^|\s)(gastei|gastar|gastando|paguei|pagar|pagando|comprei|comprar|transferi|mandei|doei|investi|apliquei|torrei)(\s|$)/;
const IN_WEAK=/(^|\s)(salario|extra|bonus|bonificacao|13o|decimo terceiro|plr|comissao|gorjeta|reembolso|restituicao|cashback|estorno|mesada|freela|dividendos?|rendimento)(\s|$)/;
const tipoDe=t=>IN_STRONG.test(t)?"receita":OUT_VERB.test(t)?"gasto":IN_WEAK.test(t)?"receita":"gasto";
const STOP=new Set("me pago pagamos pagaram pagou vendi por acabei acabou acabo receber recebendo recebido recebida ganhar ganhando chegou veio entrou eu gastei gastou gasto paguei pagou comprei comprou recebi ganhei abasteci almocei jantei pedi caiu deu custou saiu fui foi tive hoje ontem anteontem o a os as um uma e de do da no na em com pra pro para ao meu minha meus minhas mais uns umas que só so lá la aqui".split(" "));

const norm=s=>s.replace(/(\d)\s*[ºo°]/g,"$1o").replace(/[ºª]/g,"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const brl=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const today=(d=0)=>{const t=new Date();t.setDate(t.getDate()-d);return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0")};

function wordsToDigits(t){
 const k=t.split(/\s+/).filter(Boolean),out=[];let i=0;
 const isNum=(w,j,started)=>w in NUM&&(started||!(w=="um"||w=="uma")||CURSET.has(k[j+1])||k[j+1]=="mil");
 while(i<k.length){
  if(!(isNum(k[i],i,false)||k[i]=="mil")||(k[i]=="mil"&&/^\d/.test(out[out.length-1]||""))){out.push(k[i++]);continue}
  let tot=0,cur=0,st=false;
  while(i<k.length){const w=k[i];
   if(w=="mil"){tot+=(cur||1)*1000;cur=0;st=true;i++;continue}
   if(isNum(w,i,st)){cur+=NUM[w];st=true;i++;continue}
   if(w=="e"&&st&&k[i+1] in NUM){i++;continue}
   break}
  out.push(String(tot+cur))}
 return out.join(" ")}

const pn=s=>/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)?+s.replace(/\./g,"").replace(",","."):+s.replace(",",".");

function findAmount(t){
 const re=/\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?/g;const c=[];let m;
 while(m=re.exec(t)){
  let v=pn(m[0]),after=t.slice(re.lastIndex),tag=/r\$\s*$/.test(t.slice(0,m.index));
  const mil=after.match(/^\s*mil\b/);if(mil){v*=1000;after=after.slice(mil[0].length);const r=after.match(/^\s*e\s+(\d{1,3})(?![\d.,])/);if(r){v+=+r[1];after=after.slice(r[0].length)}}
  const cu=after.match(new RegExp("^\\s*("+CUR+")\\b(\\s*e\\s*(\\d{1,2})(?![\\d.,])(?:\\s*centavos?)?)?"));
  if(cu){tag=true;if(cu[3])v+=+cu[3]/100}
  c.push({v,tag})}
 if(!c.length)return null;
 const t1=c.filter(x=>x.tag);return (t1.length?t1:c).reduce((a,b)=>b.v>a.v?b:a).v}

function learned(){try{return JSON.parse(localStorage.getItem("lax.learn")||"{}")}catch(e){return{}}}

function classify(t,tipo,conta){
 conta=conta||"pessoal";
 const L=learned();let best=null;
 for(const k in L){if(t.includes(k)&&(!best||k.length+100>best.sc)){const[c,s,tp,ct]=L[k].split("|");if(tp==tipo&&(ct||"pessoal")==conta)best={c,s,sc:k.length+100,kw:k}}}
 if(best)return best;
 const tree=treeOf(tipo,conta);
 for(const c in tree)for(const s in tree[c].s){
  const kws=tree[c].s[s];if(!kws)continue;
  for(const kw of kws.split(",")){
   const ek=kw.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
   if(new RegExp("(^|[^a-z0-9])"+ek+(kw.length<=4?"(s|es)?($|[^a-z0-9])":"")).test(t)&&(!best||kw.length>best.sc))best={c,s,sc:kw.length,kw}}}
 return best||(tipo=="receita"?(conta=="empresa"?{c:"Faturamento",s:"Outras receitas"}:{c:"Receitas",s:"Outras receitas"}):{c:"Outros",s:"A classificar"})}

function describe(orig,fallback){
 let s=" "+orig.toLowerCase().replace(/[!?;:]/g," ").replace(/,(?!\d)|\.(?!\d)/g," ")+" ";
 s=s.replace(/(^|\s)13\s*(º|°|o)(?=\s|$)/g," décimo terceiro ").replace(/r\$\s*/g," ").replace(/\d[\d.,]*\s*[ºª°]?/g," ").replace(new RegExp("\\s("+CUR+"|centavos?|mil|três|"+Object.keys(NUM).join("|")+")(?=\\s)","g")," ");
 s=s.replace(/\s+/g," ");
 const trim=x=>{const w=x.split(" ").filter(Boolean);while(w.length&&STOP.has(norm(w[0])))w.shift();while(w.length&&STOP.has(norm(w[w.length-1])))w.pop();return w.join(" ")};
 const first=s.trim().split(" ")[0]||"";
 const PREP=/\s(?:em|no|na|nos|nas|num|numa|com|ao|à|pro|pra|para|de|do|da)\s/;
 const pre=trim(s.split(PREP)[0]);
 const m=STOP.has(norm(first))&&!pre?s.match(/\s(?:em|no|na|nos|nas|num|numa|com|ao|à|pro|pra|para|de|do|da)\s+(\S.*)/):null;
 let d=trim((m?m[1]:pre&&STOP.has(norm(first))?pre:s).split(/\s(?:e|que|hoje|ontem|anteontem|pra|porque)\s|,/)[0]);
 if(!d)d=trim(s.split(/,/)[0]);if(!d)d=s.split(" ").filter(w=>w&&!STOP.has(norm(w))).join(" ");
 d=d.slice(0,40);return d?d[0].toUpperCase()+d.slice(1):fallback}

function parse(orig,contaPadrao){
 const n=norm(orig).replace(/[!?;:]/g," ").replace(/,(?!\d)|\.(?!\d)/g," ");
 const t=wordsToDigits(n);
 const tipo=tipoDe(" "+t+" ");
 const conta=contaPadrao===false?"pessoal":contaDe(" "+t+" ",contaPadrao);
 const val=findAmount(t);const cl=classify(t.replace(BIZ_MARK," ").replace(PES_MARK," "),tipo,conta);
 const data=/\banteontem\b/.test(t)?today(2):/\bontem\b/.test(t)?today(1):today();
 return{orig,tipo,val,cat:cl.c,sub:cl.s,kw:cl.kw||"",desc:describe(orig.replace(/\b(da|pra|para a|para|na|do|pro) (empresa|firma|loja|escritório|negócio)\b/gi," ").replace(/\b(pessoal|particular)\b/gi," "),cl.s),data,conta}}


/* ---------- conversa: perguntas e papo que não são lançamentos ---------- */
function intent(orig){
 const t=" "+norm(orig).replace(/[!?.,;:]/g," ").replace(/\s+/g," ").trim()+" ";
 const words=t.trim().split(" ").length;
 const period=/ hoje /.test(t)?"hoje":/ ontem /.test(t)?"ontem":/ semana /.test(t)?"semana":/ ano /.test(t)?"ano":"mes";
 const catIn=()=>{const c=classify(wordsToDigits(t.replace(/quanto|gastei|gasto|eu|ja|esse|este|mes|semana|hoje|ontem|ano|com|no|na|em/g," ")),"gasto");return c.c=="Outros"?null:c};
 if(/ quanto (eu )?(ja )?(gastei|gasto|tenho gastado|torrei|paguei) /.test(t))return{kind:"spent",period,cat:catIn()};
 if(/ quanto (eu )?(ja )?(recebi|ganhei|entrou|caiu) /.test(t))return{kind:"earned",period};
 if(/ (meu saldo|qual (e |o )?(o )?saldo|quanto (me )?sobrou|como (estao|tao|anda|andam) (as )?(minhas )?(contas|financas)) /.test(t))return{kind:"balance",period};
 if(/ (maior gasto|onde (eu )?mais gastei|com (o )?que (eu )?mais gastei|no que (eu )?mais gastei) /.test(t))return{kind:"biggest",period};
 if(/\d/.test(t))return null;
 if(/ (o que (voce|vc) faz|como (voce |vc )?funciona|me ajuda|ajuda) /.test(t))return{kind:"help"};
 if(/ (obrigad|valeu|brigad|agradeco)/.test(t))return{kind:"thanks"};
 if(/ (te amo|voce e (fofo|lindo|demais|incrivel)|gosto de voce|lindinho|fofinho) /.test(t))return{kind:"love"};
 if(/ (tchau|ate mais|ate logo|ate amanha|fui) /.test(t)&&words<=4)return{kind:"bye"};
 if(/ (tudo bem|tudo bom|como (voce |vc )?(esta|ta|vai)|beleza) /.test(t)&&words<=6)return{kind:"howareyou"};
 if(/^ (oi|ola|opa|e ai|eai|bom dia|boa tarde|boa noite|hey|salve|oie|oii)/.test(t)&&words<=4)return{kind:"hello"};
 return null}
