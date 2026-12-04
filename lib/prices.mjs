export const SOURCES = {
 irani:{id:'irani',storeKey:'irani-tancredo',name:'Irani',branch:'Tancredo Neves',address:'Av. Pres. Tancredo Neves, 2270',url:'https://www.irani.delivery/alto-alegre',note:'Preços da loja online da Tancredo Neves.'},
 muffatao:{id:'muffatao',storeKey:'muffatao-cancelli-online',name:'Muffatão',branch:'Cancelli',address:'Rua Manaus, 2420',url:'https://muffataosupermercado.instabuy.app.br/',note:'Preços do catálogo online do Cancelli. Podem diferir da loja física da Tito.'},
 max:{id:'max',storeKey:'max-tito-87',name:'Max Atacadista',branch:'Tito Muffato',address:'Av. Tito Muffato, 91',url:'https://www.maxatacadista.com.br/lojas/encartes-e-videos?loja=87',note:'Encartes oficiais da unidade. Ofertas lidas automaticamente no computador. Preços aproximados dos encartes vigentes.'}
};
export const normalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const decode=s=>String(s||'').replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
const strip=s=>decode(s.replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
export function categoryFor(name,dept=''){
 const d=normalize(dept);
 if(/hortifru|feira|frutas|legumes|verduras/.test(d))return 'Hortifrúti';
 if(/acougue|carnes|aves|peix/.test(d))return 'Carnes e peixes';
 if(/latic|frios/.test(d))return 'Frios e laticínios';
 if(/padaria|confeitaria/.test(d))return 'Padaria';
 if(d)return 'Mercearia e outros';
 const s=normalize(dept+' '+name);
 if(/acougue|carnes|frango|bovin|suin|tilapia|peixe|sassami|linguica/.test(s))return 'Carnes e peixes';
 if(/hortifru|feira|frutas|legumes|verduras|banana|batata|cenoura|cebola|tomate|alface|maca |laranja|limao|repolho/.test(s))return 'Hortifrúti';
 if(/latic|frios|leite|queijo|iogurte|manteiga|margarina/.test(s))return 'Frios e laticínios';
 if(/padaria|pao |bolo|biscoito|bolacha/.test(s))return 'Padaria';
 return 'Mercearia e outros';
}
function walk(o,fn){if(!o||typeof o!=='object')return;fn(o);for(const v of Object.values(o))if(v&&typeof v==='object')walk(v,fn);}
export function parseIrani(html,source=SOURCES.irani){
 let flight='';const result=new Map();
 for(const m of html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)){try{flight+=JSON.parse(m[1]);}catch{}}
 for(const line of flight.split('\n')){
  const i=line.indexOf(':');if(i<0)continue;let data;try{data=JSON.parse(line.slice(i+1));}catch{continue;}
  walk(data,p=>{
   if(p.__typename!=='EcommerceProduct'||!p.name||!p.id||!(Number(p.price)>0))return;
   if(p.stock!==null&&p.stock!==undefined&&Number(p.stock)<=0)return;
   const regular=Number(p.price),sale=Number(p.priceWithDiscount);
   const price=!p.clubSale&&sale>0&&sale<regular?sale:regular;
   result.set(String(p.id),{id:'irani-'+p.id,source:source.id,name:p.name,price,regularPrice:regular>price?regular:null,unit:p.unitOfMeasurement?.abbreviation||'un',category:categoryFor(p.name,p.department),url:source.url,slug:p.slug,condition:p.clubSale?'Preço comum; confira condições do clube':regular>price?'Oferta anunciada; confira condições na loja':null});
  });
 }
 const links=[...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)].map(m=>decode(m[1]));
 for(const p of result.values()){const h=links.find(h=>p.slug&&h.includes('/'+p.slug));if(h){const u=new URL(h,source.url);if(u.origin===new URL(source.url).origin)p.url=u.href;}delete p.slug;}
 return [...result.values()];
}
export function parseMuffatao(html,source){
 if(!source)throw new Error('Informe a loja de origem do catálogo');
 const result=new Map();
 for(const m of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
  if(!/\/p\//.test(m[1]))continue;const txt=strip(m[2]);const prices=[...txt.matchAll(/R\$\s*(\d[\d.]*,\d{2})/g)];if(prices.length!==1)continue;
  const heading=/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i.exec(m[2])?.[1];const alt=/<img[^>]+alt=["']([^"']+)["']/i.exec(m[2])?.[1];
  const name=strip(heading||alt||txt.replace(/R\$\s*\d[\d.]*,\d{2}/g,'').replace(/^kg\s*/i,''));const price=Number(prices[0][1].replace(/\./g,'').replace(',','.'));if(!name||!(price>0))continue;
  const url=new URL(decode(m[1]),source.url);if(url.origin!==new URL(source.url).origin)continue;
  result.set(url.href,{id:'muffatao-'+url.pathname.split('/').pop(),source:source.id,name,price,regularPrice:null,unit:/R\$\s*\d[\d.]*,\d{2}\s*kg\b/i.test(txt)?'kg':'un',category:categoryFor(name),url:url.href,condition:'Preço exclusivo da internet'});
 }
 return [...result.values()];
}
export async function collectSource(id,fetcher=fetch){
 const source=SOURCES[id];if(!source)throw new Error('Mercado inválido');
 const empty={source:id,storeKey:source.storeKey,status:'unavailable',checkedAt:new Date().toISOString(),updatedAt:null,products:[],flyers:[],message:source.note};
 if(id==='max'){
  try{
   const r=await fetcher('https://institucional.supermuffato.com.br/webtools/services/api/sm-rds-ofertas.php?action=getOffers&store=87',{signal:AbortSignal.timeout(18000),cache:'no-store'});
   if(!r.ok)throw new Error();const payload=await r.json();
   const flyers=parseMaxFlyers(payload);
   return{...empty,status:flyers.length?'flyers':'unavailable',flyers,message:flyers.length?'Encartes consultados na fonte oficial. Confira a validade dentro de cada imagem. O leitor em Python envia as ofertas automaticamente ao site.':source.note};
  }catch{return{...empty,status:'error',message:'Não foi possível conferir os encartes agora. Acesse a loja pelo link para consultar.'};}
 }
 const pages=id==='irani'?['','/Feira-1485','/acougue-1826','/mercearia-e-alimentos-1905','/busca?q=arroz','/busca?q=feijao','/busca?q=oleo','/busca?q=leite','/busca?q=cebola','/busca?q=cenoura','/busca?q=tomate','/busca?q=ovos','/busca?q=aveia','/busca?q=requeijao%20light','/busca?q=molho%20de%20tomate','/busca?q=creme%20de%20leite','/busca?q=musculo%20moido','/busca?q=sassami','/busca?q=file%20coxa']:[''];const products=new Map();let failures=0;
 for(let offset=0;offset<pages.length;offset+=5)await Promise.all(pages.slice(offset,offset+5).map(async path=>{try{
  const r=await fetcher(source.url+path,{headers:{Accept:'text/html','User-Agent':'MinhaFeira/1.0 (consulta de precos publicos)'},signal:AbortSignal.timeout(18000),redirect:'follow',cache:'no-store'});
  if(!r.ok)throw new Error('HTTP '+r.status);const html=await r.text();if(html.length>5000000)throw new Error('Resposta inesperada');
  const items=id==='irani'?parseIrani(html,source):parseMuffatao(html,source);if(!items.length)throw new Error('Sem preços legíveis');for(const p of items)products.set(p.id,p);
 }catch{failures++;}}));
 const ok=products.size>0;return{source:id,storeKey:source.storeKey,status:ok?(failures?'partial':'ok'):'error',checkedAt:new Date().toISOString(),updatedAt:ok?new Date().toISOString():null,products:[...products.values()],flyers:[],message:ok?(failures?'Algumas categorias não puderam ser consultadas.':'Preços consultados no site do mercado.'):'Não foi possível consultar agora. A loja pode restringir consultas automáticas ou ter alterado o site.'};
}
export function parseMaxFlyers(payload){
 const urls=new Set();
 for(const offer of payload?.offers||[])for(const flyer of offer.flyer||[])for(const item of flyer.item||[]){
  try{const u=new URL(item.image,'https://institucional.supermuffato.com.br');if(u.protocol==='https:'&&u.hostname==='institucional.supermuffato.com.br'&&u.pathname.startsWith('/webtools/files/ofertas/'))urls.add(u.href);}catch{}
 }
 return [...urls].slice(0,40).map((url,i)=>({url,label:'Encarte · página '+(i+1)}));
}
