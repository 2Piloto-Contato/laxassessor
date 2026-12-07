// 3 meses de dados de exemplo
module.exports=()=>{localStorage.setItem('lax.retroSeen',JSON.stringify('2099-01'));if(localStorage.getItem('lax.items'))return;
 const R=[['Alimentação','Mercado','Mercado',[60,380]],['Alimentação','Delivery','iFood',[25,90]],['Alimentação','Restaurante','Almoço',[25,70]],['Transporte','Combustível','Gasolina',[80,200]],['Transporte','App de transporte','Uber',[12,45]],['Lazer','Cinema','Cinema',[30,80]],['Saúde','Farmácia','Farmácia',[20,120]],['Compras','Roupas','Camiseta',[50,200]],['Contas & Assinaturas','Streaming','Netflix',[55,56]],['Moradia','Aluguel','Aluguel',[1500,1500]]];
 let s=7,rnd=()=>(s=(s*16807)%2147483647)/2147483647;const I=[];let id=1;const now=new Date();
 for(let m=2;m>=0;m--){const base=new Date(now.getFullYear(),now.getMonth()-m,1);const last=m==0?now.getDate():new Date(base.getFullYear(),base.getMonth()+1,0).getDate();
  const ds=d=>new Date(base.getFullYear(),base.getMonth(),d,12).toISOString().slice(0,10);
  I.push({id:id++,tipo:'receita',val:4500,cat:'Receitas',sub:'Salário',desc:'Salário',data:ds(Math.min(5,last)),orig:''});
  if(last>=20)I.push({id:id++,tipo:'receita',val:600+Math.round(rnd()*400),cat:'Receitas',sub:'Freelance',desc:'Freela',data:ds(20),orig:''});
  for(let d=1;d<=last;d++){const n=rnd()<.35?0:1+Math.floor(rnd()*2);for(let k=0;k<n;k++){const r=R[Math.floor(rnd()*8)];I.push({id:id++,tipo:'gasto',val:Math.round(r[3][0]+rnd()*(r[3][1]-r[3][0])),cat:r[0],sub:r[1],desc:r[2],data:ds(d),orig:''})}}
  if(last>=10)I.push({id:id++,tipo:'gasto',val:1500,cat:'Moradia',sub:'Aluguel',desc:'Aluguel',data:ds(10),orig:''});
  if(last>=15)I.push({id:id++,tipo:'gasto',val:55.9,cat:'Contas & Assinaturas',sub:'Streaming',desc:'Netflix',data:ds(15),orig:''})}
 localStorage.setItem('lax.items',JSON.stringify(I));
 localStorage.setItem('lax.limits',JSON.stringify({'pessoal|Delivery':300,'pessoal|Alimentação':1400}))};
