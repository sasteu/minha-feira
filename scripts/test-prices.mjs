import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseIrani,parseMuffatao,collectSource,categoryFor,parseMaxFlyers,SOURCES} from '../lib/prices.mjs';
const product={__typename:'EcommerceProduct',id:'1',name:'Arroz 5kg',price:22,priceWithDiscount:18,stock:2,unitOfMeasurement:{abbreviation:'un'},slug:'arroz',department:'Mercearia'};
function html(products){return '<script>self.__next_f.push([1,'+JSON.stringify('1:'+JSON.stringify({products})+'\n')+'])</script><a href="/alto-alegre/produto/m/arroz">Arroz</a>';}
test('desconto, condição de clube, estoque e unidade',()=>{
 const p=parseIrani(html([product,{...product,id:'2',stock:0},{...product,id:'3',clubSale:{price:18}}]));
 assert.equal(p.length,2);assert.equal(p[0].price,18);assert.equal(p[0].regularPrice,22);assert.equal(p[1].price,22);assert.equal(p[0].unit,'un');assert.match(p[0].url,/\/produto\/m\/arroz$/);
});
test('categoria do mercado prevalece sobre ingredientes do nome',()=>{assert.equal(categoryFor('Bolo de cenoura','Padaria'),'Padaria');assert.equal(categoryFor('Bala de banana','Mercearia'),'Mercearia e outros');});
test('falha de consulta não inventa preços ou data de atualização',async()=>{const r=await collectSource('irani',async()=>new Response('',{status:403}));assert.equal(r.status,'error');assert.equal(r.updatedAt,null);assert.equal(r.products.length,0);});
const legacyStore={id:'muffatao',url:'https://muffataosupermercado.instabuy.app.br/'};
const parseLegacy=html=>parseMuffatao(html,legacyStore);
test('cartão Muffatão só aceita preço único e link da própria loja',()=>{assert.equal(parseLegacy('<a href="/p/banana"><h3>Banana Caturra</h3>R$ 3,79 kg</a>')[0].price,3.79);assert.equal(parseLegacy('<a href="/p/banana">R$ 4,99 R$ 3,79 Banana</a>').length,0);assert.equal(parseLegacy('<a href="https://outro.test/p/banana">R$ 3,79 Banana</a>').length,0);});
test('coleta inicial tem preços positivos, ids únicos e links oficiais',()=>{const data=JSON.parse(fs.readFileSync(new URL('../data/initial-prices.json',import.meta.url)));const products=data.results.flatMap(r=>r.products);assert.ok(products.length>100);assert.equal(new Set(products.map(p=>p.id)).size,products.length);for(const p of products){assert.ok(p.price>0);assert.ok(['www.irani.delivery','muffataosupermercado.instabuy.app.br'].includes(new URL(p.url).hostname));}});

import {mergePriceResults,restorePriceResults} from '../lib/price-state.mjs';
test('troca de unidade descarta produtos antigos mesmo se a coleta nova falhar',()=>{
 const old={source:'irani',storeKey:'irani-floresta',products:[{id:'old',price:1}],updatedAt:'2099-01-01'};
 const fresh={source:'irani',storeKey:SOURCES.irani.storeKey,status:'error',products:[],updatedAt:null};
 assert.deepEqual(mergePriceResults([old],[fresh])[0].products,[]);
 assert.deepEqual(restorePriceResults([fresh],[old])[0].products,[]);
});
test('Muffatão consulta catálogo Cancelli e mantém origem e unidade do preço',async()=>{
 const r=await collectSource('muffatao',async url=>{assert.equal(url,SOURCES.muffatao.url);return new Response('<a href="/p/banana"><h3>Banana Caturra</h3>R$ 3,79 kg</a>');});
 assert.equal(r.storeKey,'muffatao-cancelli-online');assert.equal(r.status,'ok');assert.equal(r.products.length,1);assert.equal(r.products[0].price,3.79);assert.equal(r.products[0].unit,'kg');assert.ok(r.updatedAt);assert.equal(SOURCES.muffatao.branch,'Cancelli');assert.match(r.products[0].condition,/internet/);
});
test('Max consulta loja 87 e retorna encartes sem inventar produtos ou validade',async()=>{
 const payload={offers:[{flyer:[{item:[{image:'//institucional.supermuffato.com.br/webtools/files/ofertas/123/oferta.jpg'},{image:'https://outro.test/f.jpg'},{image:'javascript:alert(1)'}]}]}]};
 assert.equal(parseMaxFlyers(payload).length,1);
 const r=await collectSource('max',async url=>{assert.match(url,/store=87$/);return Response.json(payload);});
 assert.equal(r.status,'flyers');assert.equal(r.products.length,0);assert.equal(r.updatedAt,null);assert.equal(r.flyers.length,1);
});
test('coleta inicial usa somente as unidades selecionadas',()=>{
 const data=JSON.parse(fs.readFileSync(new URL('../data/initial-prices.json',import.meta.url)));
 assert.equal(data.results.length,3);
 for(const r of data.results){assert.equal(r.storeKey,SOURCES[r.source].storeKey);for(const p of r.products)assert.ok(p.url.startsWith(SOURCES[r.source].url));}
});
