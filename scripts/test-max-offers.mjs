import test from 'node:test';
import assert from 'node:assert/strict';
import {parseMaxImport,reviewedProducts,isActiveOffer,applyMaxReviews} from '../lib/max-offers.mjs';
import {mergePriceResults} from '../lib/price-state.mjs';
import {ingredientPrices,DEFAULTS} from '../lib/planner.mjs';
const now=new Date('2026-12-02T20:00:00Z');
const url='https://institucional.supermuffato.com.br/webtools/files/ofertas/123/encarte.jpg';
const row={id:'rice',name:'Arroz branco 5kg',price:19.9,unit:'un',validFrom:'2026-12-01',validUntil:'2026-12-02',priceType:'regular',confirmed:true,url};
test('arquivo não pode aprovar o próprio OCR ou carregar links externos',()=>{
 const data={schemaVersion:1,source:'max',storeKey:'max-tito-87',pages:[{id:'p',url,candidates:[row]}]};
 const parsed=parseMaxImport(data);assert.equal(parsed[0].candidates[0].confirmed,false);assert.equal(parsed[0].candidates[0].priceType,'review');
 assert.throws(()=>parseMaxImport({...data,pages:[{url:'https://outro.test/f.jpg',candidates:[row]}]}));
 assert.throws(()=>parseMaxImport({...data,storeKey:'max-floresta'}));
});
test('oferta exige confirmação, preço comum, unidade e validade correta',()=>{
 assert.throws(()=>reviewedProducts([{...row,confirmed:false}],now));
 for(const bad of [{priceType:'conditional'},{price:-1},{validUntil:'2026-02-30'},{validUntil:'2026-12-01'},{validFrom:'2026-12-03'},{unit:'cx'}])assert.throws(()=>reviewedProducts([{...row,...bad}],now));
 const p=reviewedProducts([row],now)[0];assert.equal(p.price,19.9);assert.equal(p.origin,'flyer-ocr');assert.equal(isActiveOffer(p,now),true);
});
test('validade respeita o fim do dia em São Paulo',()=>{
 const p=reviewedProducts([row],now)[0];assert.equal(isActiveOffer(p,new Date('2026-12-03T02:59:59Z')),true);assert.equal(isActiveOffer(p,new Date('2026-12-03T03:00:00Z')),false);
});
test('conferir mercados mantém ofertas revisadas vigentes e exclui encarte removido',()=>{
 const p=reviewedProducts([row],now),old={source:'max',storeKey:'max-tito-87',status:'ocr',products:p,flyers:[{url}]},fresh={...old,status:'flyers',products:[],updatedAt:null};
 const updated=applyMaxReviews(mergePriceResults([old],[fresh]),p,now);assert.equal(updated[0].products.length,1);assert.equal(updated[0].status,'ocr');
 assert.equal(applyMaxReviews([{...fresh,flyers:[{url:url.replace('/123/','/456/')}]}],p,now)[0].products.length,0);
 assert.equal(applyMaxReviews(updated,p,new Date('2026-12-04T12:00:00Z'))[0].products.length,0);
});
test('motor do cardápio nunca usa promoção expirada',()=>{
 const p=reviewedProducts([row],now)[0];
 const prices=ingredientPrices([{source:'max',status:'ocr',products:[{...p,validUntil:'2000-01-01',validFrom:'1999-01-01'}]}],{...DEFAULTS,market:'max'});assert.equal(prices.rice,null);
});
