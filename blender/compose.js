// Monta ícones, splash e post a partir do render do Lax (art/lax-3d.png, gerado pelo próprio Lax 3D do app).
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const dir=path.join(__dirname,'..');const img='data:image/png;base64,'+fs.readFileSync(path.join(dir,'art/lax-3d.png')).toString('base64');
const font='<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Nunito:wght@700&display=swap" rel="stylesheet">';
const bg='radial-gradient(circle at 50% 42%,#ffffff 0%,#eaf7ee 45%,#cfe9d8 100%)';
const jobs=[
 ['icon-1024.png',1024,1024,`<div style="width:1024px;height:1024px;background:${bg};display:grid;place-items:center"><img src="${img}" style="width:900px;margin-top:40px"></div>`],
 ['splash.png',1080,1920,`<div style="width:1080px;height:1920px;background:${bg};display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Baloo 2'"><img src="${img}" style="width:900px;margin-bottom:10px"><div style="font-size:120px;color:#173322;line-height:1">Laxassessor</div><div style="font:700 44px Nunito;color:#4f6b59;margin-top:24px">Seu dinheiro, do seu jeitinho.</div></div>`],
 ['../play/imagens/destaque-1024x500.png',1024,500,`<div style="width:1024px;height:500px;background:${bg};display:flex;align-items:center;justify-content:center;gap:24px;font-family:'Baloo 2'"><img src="${img}" style="width:440px"><div><div style="font-size:68px;color:#173322;line-height:1.02;max-width:520px">Você fala.<br>O Lax organiza.</div><div style="font:700 28px Nunito;color:#4f6b59;margin-top:16px;max-width:470px">Controle seus gastos sem precisar preencher planilhas.</div></div></div>`],
 ['post-1080.png',1080,1080,`<div style="width:1080px;height:1080px;background:${bg};display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Baloo 2'"><img src="${img}" style="width:780px;margin:-20px 0 10px"><div style="font-size:92px;color:#173322;line-height:1">Oi, eu sou o Lax!</div><div style="font:700 38px Nunito;color:#4f6b59;margin-top:18px">Me conta o que você gastou que eu organizo tudo.</div></div>`]];
(async()=>{const b=await chromium.launch();
for(const [f,w,h,html] of jobs){const p=await b.newPage({viewport:{width:w,height:h}});await p.setContent(font+'<body style="margin:0">'+html+'</body>');await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(dir,'art',f)});await p.close();console.log('ok',f)}
await b.close()})();
