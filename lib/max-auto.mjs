import {brazilDate,officialFlyer,isActiveOffer} from './max-offers.mjs';
import {categoryFor} from './prices.mjs';

export function automaticMaxProducts(report,now=new Date()){
 if(report?.schemaVersion!==1||report.source!=='max'||report.storeKey!=='max-tito-87'||!Array.isArray(report.pages)||report.pages.length>40)throw new Error('Leitura do Max Tito inválida.');
 const products=new Map();let skipped=0,total=0;
 for(const page of report.pages){
  if(!officialFlyer(page.url)||!Array.isArray(page.candidates)||page.candidates.length>150)throw new Error('Origem do encarte inválida.');
  for(const c of page.candidates){
   if(++total>1000)throw new Error('Leitura excede o limite de produtos.');
   const name=String(c.name||'').trim().replace(/^(\S+)\s+(?=\1\b)/i,'').replace(/\s+/g,' '),price=Number(c.price),score=Number(c.score);
   // Tolerate OCR spelling/price noise; reject wrong-product joins and conditional offers.
   const ambiguous=/\bou\b|nesta embalagem|peso emb|gauchinha.*mel[aã]o|goiabada.*apresuntado|apresuntado.*goiabada/i.test(name);
   const conditional=/clube|clubefato|app\b|atacado|a partir|leve\s+\d|pague\s+\d|m[ií]nimo|\b(?:c\/|acima de)\s*\d/i.test(String(c.contextText||'')+' '+name);
   const packs=[...name.matchAll(/\d+(?:[.,]\d+)?\s*(?:kg|g|ml|l)\b/gi)].map(m=>m[0].replace(/\s/g,'').toLowerCase());
   const validName=/[a-zà-ÿ]{3}/i.test(name)&&name.length>=5&&name.length<=120;
   if(!validName||ambiguous||conditional||new Set(packs).size>1||!(price>=.1&&price<=1000)||!(score>=.88)||!['kg','un'].includes(c.unit)){skipped++;continue;}
   const product={id:'max-auto-'+String(c.id).slice(0,100),source:'max',name,price,regularPrice:null,unit:c.unit,category:categoryFor(name),url:page.url,origin:'flyer-ocr',automatic:true,reviewed:false,priceType:'regular',validFrom:c.validFrom||page.validFrom,validUntil:c.validUntil||page.validUntil,collectedAt:now.toISOString(),stale:false,condition:'Leitura automática do encarte · preço aproximado'};
   if(!isActiveOffer(product,now)){skipped++;continue;}
   product.condition+=' · até '+product.validUntil.split('-').reverse().join('/');
   const key=name.toLocaleLowerCase('pt-BR')+'|'+product.unit;
   if(!products.has(key)||products.get(key).price>price)products.set(key,product);
  }
 }
 return{products:[...products.values()],skipped,total};
}
