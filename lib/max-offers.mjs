import {categoryFor,SOURCES} from './prices.mjs';
export const MAX_REVIEW_KEY='minha-feira-max-revisados-v1';
export const brazilDate=(now=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
export function officialFlyer(url){try{const u=new URL(url);return u.protocol==='https:'&&u.hostname==='institucional.supermuffato.com.br'&&u.pathname.startsWith('/webtools/files/ofertas/');}catch{return false;}}
const isoDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export function isActiveOffer(product,now=new Date()){
 if(product.origin!=='flyer-ocr')return true;
 const today=brazilDate(now);
 return (product.reviewed===true||product.automatic===true)&&product.priceType==='regular'&&isoDate(product.validFrom)&&isoDate(product.validUntil)&&product.validFrom<=today&&product.validUntil>=today&&officialFlyer(product.url);
}
export function parseMaxImport(data){
 if(data?.schemaVersion!==1||data.source!=='max'||data.storeKey!=='max-tito-87'||!Array.isArray(data.pages)||data.pages.length>40)throw new Error('Escolha o arquivo de leitura do Max Tito gerado pelo programa Python.');
 let count=0;
 return data.pages.map((page,index)=>{
  if(!officialFlyer(page.url)||!Array.isArray(page.candidates)||page.candidates.length>150)throw new Error('Encarte ou lista de produtos inválidos.');
  const candidates=page.candidates.map((p,i)=>{
   if(++count>1000)throw new Error('O arquivo tem produtos demais para uma única revisão.');
   return{id:String(page.id).slice(0,64)+'-'+i,name:String(p.name||'').slice(0,180),price:Number(p.price)||0,unit:p.unit==='kg'?'kg':'un',validFrom:isoDate(p.validFrom)?p.validFrom:'',validUntil:isoDate(p.validUntil)?p.validUntil:'',priceType:'review',confirmed:false,url:page.url,preview:typeof p.preview==='string'&&p.preview.length<300000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.preview)?p.preview:null};
  });
  return{id:String(page.id).slice(0,64),label:'Página '+(index+1),url:page.url,text:String(page.text||'').slice(0,40000),candidates};
 });
}
export function reviewedProducts(rows,now=new Date()){
 const selected=rows.filter(p=>p.confirmed);
 if(!selected.length)throw new Error('Confira e marque pelo menos uma oferta.');
 return selected.map(p=>{
  const name=String(p.name||'').trim(),price=Number(p.price);
  if(!/[a-zà-ÿ]{3}/i.test(name)||name.length>180||!(price>0&&price<10000)||!['kg','un'].includes(p.unit)||!officialFlyer(p.url))throw new Error('Confira nome, preço e unidade dos produtos marcados.');
  if(p.priceType!=='regular')throw new Error('Confirme que o preço é de varejo, sem exigência de clube ou quantidade mínima.');
  const product={id:'max-'+p.id,source:'max',name,price,regularPrice:null,unit:p.unit,category:categoryFor(name),url:p.url,condition:'Encarte conferido · válido até '+p.validUntil.split('-').reverse().join('/'),origin:'flyer-ocr',priceType:'regular',reviewed:true,validFrom:p.validFrom,validUntil:p.validUntil,collectedAt:now.toISOString(),stale:false};
  if(!isActiveOffer(product,now))throw new Error('Informe a validade completa. Ofertas vencidas ou futuras ficam fora do cálculo.');
  return product;
 });
}
export function applyMaxReviews(results,products,now=new Date()){
 const active=Array.isArray(products)?products.filter(p=>p.source==='max'&&p.origin==='flyer-ocr'&&isActiveOffer(p,now)&&p.price>0&&p.unit&&p.name):[];
 return results.map(r=>{
  if(r.source!=='max')return r;
  const key=url=>decodeURIComponent(new URL(url).pathname);
  const listed=new Set((r.flyers||[]).map(f=>key(f.url)));
  const manual=active.filter(p=>!listed.size||listed.has(key(p.url)));
  const automatic=(r.products||[]).filter(p=>p.automatic&&isActiveOffer(p,now));
  const available=[...automatic,...manual];
  return{...r,storeKey:SOURCES.max.storeKey,status:available.length?'ocr':r.status==='ocr'?'flyers':r.status,products:available,updatedAt:available.length?available.map(p=>p.collectedAt).sort().at(-1):null,message:available.length?(automatic.length?'Ofertas importadas automaticamente do encarte. Preços aproximados; confira no mercado.':'Ofertas de encartes conferidas. A validade é verificada antes de calcular o cardápio.'):r.status==='ocr'?'Nenhuma oferta vigente. O leitor automático atualizará quando este computador estiver online.':r.message};
 });
}

export function storedMaxReviews(){
 try{const rows=JSON.parse(localStorage.getItem(MAX_REVIEW_KEY)||'[]');return Array.isArray(rows)?rows:[];}catch{return [];}
}
