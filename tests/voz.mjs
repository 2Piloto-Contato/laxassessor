/* Voz de IA: no app o motor vem de dentro dele (vendor/voz-ia) e os arquivos baixados são conferidos pelo SHA-256.
   Rodar: node tests/voz.mjs */
import fs from "fs"; import vm from "vm"; import crypto from "crypto";
const data=crypto.randomBytes(200000);
let served=data, fetched=0; const store=new Map();
const ctx={console,URL,TextDecoder,Blob,Response,crypto:globalThis.crypto,location:{href:"capacitor://localhost/index.html"},
 window:{LaxNative:{platform:"ios"}},localStorage:{getItem:()=>null},addEventListener(){},document:{head:{appendChild(){}},createElement:()=>({})},
 caches:{open:async()=>({match:async u=>store.has(u)?new Response(store.get(u)):undefined,put:async(u,r)=>store.set(u,new Uint8Array(await r.arrayBuffer())),delete:async u=>store.delete(u)})},
 fetch:async u=>{fetched++;return new Response(served,{headers:{"content-length":String(served.length)}})}};
ctx.window.window=ctx.window;
vm.createContext(ctx);let src=fs.readFileSync(new URL("../laxai.js",import.meta.url),"utf8").replace("window.LaxAI = {","window.LaxAI = { _t:{fetchCached,SHA,PHON_DATA,ORT,PHON},");
vm.runInContext(src.replace(/window\./g,"window."),Object.assign(ctx,{}));
const t=ctx.window.LaxAI._t;t.SHA[t.PHON_DATA]=crypto.createHash("sha256").update(data).digest("hex"); let ok=0,bad=0;const eq=(a,b,m)=>{if(a===b)ok++;else{bad++;console.log("FALHOU",m,a,b)}};
eq(t.ORT,"capacitor://localhost/vendor/voz-ia/","motor local");eq(t.PHON,"capacitor://localhost/vendor/voz-ia/piper_phonemize","fonetizador local");
const b=await t.fetchCached(t.PHON_DATA,null,"",t.SHA[t.PHON_DATA]);eq(b.byteLength,data.length,"arquivo certo passa");eq(store.has(t.PHON_DATA),true,"guardado");
await t.fetchCached(t.PHON_DATA,null,"",t.SHA[t.PHON_DATA]);eq(fetched,1,"segunda vez vem do cache");
store.set(t.PHON_DATA,new Uint8Array([1,2,3]));await t.fetchCached(t.PHON_DATA,null,"",t.SHA[t.PHON_DATA]);eq(fetched,2,"cache adulterado: baixa de novo");
store.clear();served=Buffer.concat([data,Buffer.from("x")]);let err=null;try{await t.fetchCached(t.PHON_DATA,null,"",t.SHA[t.PHON_DATA])}catch(e){err=e}
eq(!!err,true,"arquivo trocado é recusado");eq(store.has(t.PHON_DATA),false,"e não fica guardado");
console.log("voz:",ok,"certos,",bad,"errados");process.exit(bad?1:0);
