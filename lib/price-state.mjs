// Preserve a price's original collection date when only part of a storefront responds.
export function mergePriceResults(previous,incoming){
 return [...previous,...incoming.filter(r=>!previous.some(p=>p.source===r.source))].map(old=>{
  const fresh=incoming.find(r=>r.source===old.source);
  if(!fresh||!Array.isArray(fresh.products))return{...old,status:'error',message:'Sem resposta. Mantidos os últimos preços disponíveis.'};
  if(old.storeKey!==fresh.storeKey||['unavailable','flyers'].includes(fresh.status))return fresh;
  const prior=old.products.map(p=>({...p,collectedAt:p.collectedAt||old.updatedAt,stale:true}));
  if(fresh.status==='error')return{...old,status:'error',checkedAt:fresh.checkedAt,message:fresh.message,products:prior};
  const current=fresh.products.map(p=>({...p,collectedAt:fresh.updatedAt,stale:false}));
  if(fresh.status==='partial'){
   const merged=new Map(prior.map(p=>[p.id,p]));for(const p of current)merged.set(p.id,p);
   return{...fresh,products:[...merged.values()]};
  }
  return{...fresh,products:current};
 });
}
export const PRICE_CACHE_KEY='minha-feira-prices-unidades-v2';
export function restorePriceResults(initial,saved){
 if(!Array.isArray(saved))return initial;
 return initial.map(r=>{const other=saved.find(s=>s.source===r.source&&s.storeKey===r.storeKey);return other?.updatedAt&&Array.isArray(other.products)&&other.updatedAt>String(r.updatedAt||'')?other:r;});
}
