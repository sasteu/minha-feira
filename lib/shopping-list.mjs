import {normalize,SOURCES} from './prices.mjs';
import {isActiveOffer} from './max-offers.mjs';
import {INGREDIENTS} from './planner.mjs';

const rounded=n=>Math.round((n+Number.EPSILON)*100)/100;
const measure='kg|quilos?|g|gramas?|litros?|l|ml|unidades?|un|ovos|pacotes?|pct|embalagens?|emb|caixas?|cx|garrafas?|latas?';
function unitAndQuantity(number,unit){
 const n=Number(String(number).replace(',','.')),u=normalize(unit||'un');
 if(/^(g|grama)/.test(u))return[n/1000,'kg'];
 if(u==='ml')return[n/1000,'L'];
 if(/^(kg|quilo)/.test(u))return[n,'kg'];
 if(/^(l|litro)$|^litros/.test(u))return[n,'L'];
 if(/^(pacote|pct|emb|caixa|cx|garrafa|lata)/.test(u))return[n,'emb'];
 return[n,'un'];
}
export function parseShoppingList(text){
 const lines=String(text).split(/\n|;|,(?!\d)|(?<!\d),/).map(s=>s.replace(/^\s*(?:[-*•]\s*|\[[ xX]?\]\s*)/,'').trim()).filter(Boolean);
 if(lines.length>200)throw new Error('Cole até 200 itens por vez.');
 const grouped=new Map();
 for(const line of lines){
  let name=line,quantity=1,unit='un';
  let m=line.match(new RegExp('^(-?\\d+(?:[.,]\\d+)?)\\s*('+measure+')\\b\\s*(?:de\\s+)?(.+)$','i'));
  if(m){[quantity,unit]=unitAndQuantity(m[1],m[2]);name=/^ovos$/i.test(m[2])?'Ovos '+m[3]:m[3];}
  else if((m=line.match(/^(-?\d+(?:[.,]\d+)?)\s*[x×]\s*(.+)$/i))){quantity=Number(m[1].replace(',','.'));unit='emb';name=m[2];}
  else if((m=line.match(new RegExp('^(.+?)\\s*[-:]?\\s+(\\d+(?:[.,]\\d+)?)\\s*('+measure+')$','i')))){name=m[1].replace(/\s*[-:]$/,'');[quantity,unit]=unitAndQuantity(m[2],m[3]);}
  else if((m=line.match(/^(-?\d+(?:[.,]\d+)?)\s+(.+)$/))){quantity=Number(m[1].replace(',','.'));name=m[2];}
  // "20 ovos" means twenty eggs, rather than twenty packs.
  if(/^ovos?$/i.test(name))unit='un';
  name=name.trim().replace(/^de\s+/i,'').slice(0,140);
  if(!name)continue;
  const key=normalize(name)+'|'+unit,old=grouped.get(key);
  if(old)old.quantity+=quantity;else grouped.set(key,{id:'item-'+grouped.size,name,quantity,unit});
 }
 return [...grouped.values()];
}
const singular={ovos:'ovo',tomates:'tomate',bananas:'banana',cebolas:'cebola',cenouras:'cenoura',detergentes:'detergente',sabonetes:'sabonete',litros:'l',quilos:'kg'};
const canonical=s=>normalize(s).replace(/(\d+(?:[.,]\d+)?)\s+(kg|g|ml|l)\b/g,'$1$2');
const words=s=>canonical(s).match(/[a-z0-9]+(?:[.,][0-9]+)?/g)?.map(t=>singular[t]||t).filter(t=>!['de','do','da','dos','das','e','para'].includes(t))||[];
const generic={'creme de leite':'cream','requeijao light':'lightSpread','molho de tomate':'tomatoSauce','aveia':'oats','aveia em flocos finos':'oats',arroz:'rice','arroz branco':'rice',feijao:'beans',leite:'milk',oleo:'oil','oleo de cozinha':'oil',macarrao:'pasta',sal:'salt',ovo:'egg',ovos:'egg',tomate:'tomato',alho:'garlic','batata inglesa':'potato',lentilha:'lentil'};
export function matchesShoppingProduct(query,productName){
 const q=canonical(query).trim(),name=canonical(productName),base=generic[q];
 if(base){const ing=INGREDIENTS[base];return new RegExp(ing.match).test(name)&&(!ing.exclude||!new RegExp(ing.exclude).test(name));}
 const wanted=words(query),available=words(productName);
 if(!wanted.length)return false;
 // Plain ingredients must be products themselves, rather than flavored snacks or sauces.
 if(['arroz','feijao','leite','cenoura','cebola','repolho','banana','abobrinha','lentilha','detergente','sabonete','shampoo','cafe','acucar'].includes(wanted[0])&&available[0]!==wanted[0])return false;
 if(wanted[0]==='frango'&&!/^(file|filezinho|peito|coxa|sobrecoxa|frango|sassami|coracao|asa|coxinha asa|meio da asa)\b/.test(name))return false;
 if(['arroz','feijao','leite','macarrao','cafe','frango'].includes(wanted[0]))for(const variant of ['instantaneo','cozido','integral','parboilizado','condensado','fermentado','corporal','racao','capsulas','soluvel','descafeinado'])if(available.includes(variant)&&!wanted.includes(variant))return false;
 return wanted.every(t=>available.includes(t));
}
export function shoppingPack(product,unit,query=''){
 const name=canonical(product.name),soldByKg=normalize(product.unit)==='kg';
 if(unit==='emb')return soldByKg?null:{size:1,variable:false};
 if(unit==='kg'&&soldByKg)return{size:1,variable:true};
 if(unit==='kg'||unit==='L'){
  if(soldByKg)return null;
  const amounts=[...name.matchAll(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l)\b/g)];
  const amount=amounts.at(-1);if(!amount)return null;
  if(unit==='kg'&&!['kg','g'].includes(amount[2])||unit==='L'&&!['l','ml'].includes(amount[2]))return null;
  const size=Number(amount[1].replace(',','.'))/(['g','ml'].includes(amount[2])?1000:1);
  return size>0?{size,variable:false}:null;
 }
 if(soldByKg)return null;
 const count=name.match(/\bc\s*\/?\s*(\d{1,3})\b|\b(\d{1,3})\s*(?:unidades?|un|ovos|rolos)\b|\bpvc\s*(\d{1,3})\b/);
 const eggs=/\bovos?\b/.test(normalize(query));
 if(eggs&&!count)return null;
 return{size:count?Number(count[1]||count[2]||count[3]):1,variable:false};
}
export function compareShoppingList(items,results){
 const products=results.flatMap(r=>r.products.filter(p=>isActiveOffer(p)).map(p=>({...p,stale:!!p.stale||r.status==='error',collectedAt:p.collectedAt||r.updatedAt})));
 const rows=items.map(item=>{
  if(!(Number(item.quantity)>0)||!Number.isFinite(Number(item.quantity))||Number(item.quantity)>10000||!['kg','L','un','emb'].includes(item.unit))return{...item,error:'Confira quantidade e unidade.',cost:null,need:item.quantity,buyQty:item.quantity,price:null,alternatives:[]};
  const choices=products.filter(p=>matchesShoppingProduct(item.name,p.name)).map(p=>{
   const pack=shoppingPack(p,item.unit,item.name);if(!pack||!(p.price>0))return null;
   const packs=pack.variable?null:Math.ceil(item.quantity/pack.size-1e-8),buyQty=pack.variable?Math.ceil(item.quantity*1000-1e-8)/1000:packs*pack.size;
   return{product:p,packs,buyQty,cost:rounded(pack.variable?buyQty*p.price:packs*p.price),rate:p.price/pack.size};
  }).filter(Boolean).sort((a,b)=>a.cost-b.cost||a.rate-b.rate||a.product.name.localeCompare(b.product.name,'pt-BR'));
  const alternatives=Object.keys(SOURCES).map(source=>choices.find(c=>c.product.source===source)).filter(Boolean),best=choices[0];
  return{...item,label:item.name,need:item.quantity,required:item.quantity,buyQty:best?.buyQty||item.quantity,packs:best?.packs??null,cost:best?.cost??null,price:best?.product||null,alternatives};
 });
 const total=rounded(rows.reduce((s,r)=>s+(r.cost||0),0));
 return{rows,total,missing:rows.filter(r=>r.cost===null).length,complete:rows.length>0&&rows.every(r=>r.cost!==null)};
}
export function groupShoppingByMarket(rows){
 const groups=new Map();
 for(const row of rows){
  const key=row.need<=0?'pantry':row.cost===null?'pending':row.price?.manual||row.price?.source==='manual'?'manual':row.price?.source||'pending';
  if(!groups.has(key))groups.set(key,{id:key,rows:[],total:0});
  const group=groups.get(key);group.rows.push(row);group.total=rounded(group.total+(row.cost||0));
 }
 const order=[...Object.keys(SOURCES),'manual','pending','pantry'];
 return [...groups.values()].sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
}
