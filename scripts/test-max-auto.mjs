import test from 'node:test';
import assert from 'node:assert/strict';
import {automaticMaxProducts} from '../lib/max-auto.mjs';
import {applyMaxReviews,isActiveOffer} from '../lib/max-offers.mjs';
const now=new Date('2026-12-03T14:00:00Z'),url='https://institucional.supermuffato.com.br/webtools/files/ofertas/123/a.jpg';
const candidate={id:'a',name:'LENTILHA Lentilha Geriba Pacote 500g',price:8.99,unit:'un',score:.97,validFrom:'2026-12-01',validUntil:'2026-12-15'};
const report=candidates=>({schemaVersion:1,source:'max',storeKey:'max-tito-87',pages:[{url,candidates}]});
test('OCR importa sem confirmação e mantém aviso de preço aproximado',()=>{
 const r=automaticMaxProducts(report([candidate]),now);assert.equal(r.products.length,1);const p=r.products[0];assert.equal(p.automatic,true);assert.equal(p.reviewed,false);assert.equal(p.name,'Lentilha Geriba Pacote 500g');assert.match(p.condition,/aproximado/);assert.equal(isActiveOffer(p,now),true);
});
test('descarta oferta vencida, ambígua, de clube e leitura de baixa confiança',()=>{
 const changes=[{validUntil:'2026-12-02'},{name:'Goiabada Bloco Apresuntado Friella Kg'},{name:'Arroz ou Macarrão 500g'},{contextText:'Clube Max'},{contextText:'A partir de 3 unidades'},{score:.5},{price:999999},{name:'Bebida mista 1,9L Choop 1,5L'},{validUntil:''}];
 for(const change of changes){const r=automaticMaxProducts(report([{...candidate,...change}]),now);assert.equal(r.products.length,0,JSON.stringify(change));}
});
test('sem chave ou origem da unidade correta não importa',()=>{
 assert.throws(()=>automaticMaxProducts({...report([candidate]),storeKey:'max-floresta'},now));assert.throws(()=>automaticMaxProducts({...report([]),pages:[{url:'https://outro.test/a.jpg',candidates:[candidate]}]},now));
});
test('rotina do navegador preserva feed automático sem importação manual',()=>{
 const p=automaticMaxProducts(report([candidate]),now).products;
 const result=applyMaxReviews([{source:'max',status:'ocr',products:p,flyers:[{url}]}],[],now);assert.equal(result[0].products.length,1);assert.equal(result[0].products[0].automatic,true);
});
