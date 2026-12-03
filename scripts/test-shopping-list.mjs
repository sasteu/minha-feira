import test from 'node:test';
import assert from 'node:assert/strict';
import {parseShoppingList,compareShoppingList,groupShoppingByMarket,matchesShoppingProduct} from '../lib/shopping-list.mjs';
const products=(source,items)=>({source,status:'ok',updatedAt:'2026-12-03T12:00:00Z',products:items.map((p,i)=>({id:source+i,source,unit:'un',url:'https://example.test',...p}))});
test('lista entende medidas, decimais, ovos e pacotes sem perder marcas',()=>{
 const rows=parseShoppingList('2 kg arroz\n1,5 L leite\n20 ovos\n2x café 500g\n500 g cenoura\n2 un detergente');
 assert.deepEqual(rows.map(r=>[r.name,r.quantity,r.unit]),[['arroz',2,'kg'],['leite',1.5,'L'],['ovos',20,'un'],['café 500g',2,'emb'],['cenoura',.5,'kg'],['detergente',2,'un']]);
 assert.equal(parseShoppingList('arroz 2 kg')[0].quantity,2);
 assert.equal(parseShoppingList('1 kg arroz; 2 kg arroz')[0].quantity,3);
 assert.throws(()=>parseShoppingList(Array(201).fill('item').join('\n')));
});
test('menor compra completa pode diferir do menor preço por kg',()=>{
 const results=[products('irani',[{name:'Arroz branco Itasa 1kg',price:5}]),products('muffatao',[{name:'Arroz branco Itasa 5kg',price:20}])];
 const small=compareShoppingList(parseShoppingList('2 kg arroz'),results).rows[0];assert.equal(small.price.source,'irani');assert.equal(small.cost,10);assert.equal(small.packs,2);
 const big=compareShoppingList(parseShoppingList('5 kg arroz'),results).rows[0];assert.equal(big.price.source,'muffatao');assert.equal(big.cost,20);assert.equal(big.alternatives.length,2);
});
test('respeita medidas, peso variável e quantidade de ovos',()=>{
 const results=[products('irani',[{name:'Ovo Galinha Marutani Pvc 20',price:13.99},{name:'Leite UHT Integral Batavo 1L',price:5},{name:'Cenoura Kg',price:4,unit:'kg'}])];
 const r=compareShoppingList(parseShoppingList('21 ovos\n1,5 L leite\n750 g cenoura'),results);
 assert.equal(r.rows[0].cost,27.98);assert.equal(r.rows[0].buyQty,40);assert.equal(r.rows[1].cost,10);assert.equal(r.rows[1].buyQty,2);assert.equal(r.rows[2].cost,3);
});
test('produtos de limpeza podem ser comparados sem forçar ingrediente de receita',()=>{
 const results=[products('irani',[{name:'Detergente Limpol 500ml',price:3.9}]),products('muffatao',[{name:'Detergente Limpol 500ml',price:2.9}])];
 const r=compareShoppingList(parseShoppingList('2 detergente Limpol'),results);assert.equal(r.rows[0].price.source,'muffatao');assert.equal(r.total,5.8);
});
test('não confunde ingrediente com sabor, óleo corporal ou alimento para animais',()=>{
 assert.equal(matchesShoppingProduct('cenoura','Bolo de cenoura 500g'),false);
 assert.equal(matchesShoppingProduct('óleo','Óleo corporal Paixão 100ml'),false);
 assert.equal(matchesShoppingProduct('frango','Ração para gato sabor frango 1kg'),false);
 assert.equal(matchesShoppingProduct('café 500g','Café solúvel 500g'),false);
 assert.equal(matchesShoppingProduct('café solúvel 500g','Café solúvel 500g'),true);
});
test('sem peso ou preço, deixa pendente; oferta vencida não entra',()=>{
 const expired={name:'Arroz branco 1kg',price:1,origin:'flyer-ocr',automatic:true,priceType:'regular',validFrom:'2000-01-01',validUntil:'2000-01-02',url:'https://institucional.supermuffato.com.br/webtools/files/ofertas/123/a.jpg'};
 const r=compareShoppingList(parseShoppingList('1 kg arroz\n1 kg brócolis'),[products('max',[expired,{name:'Brócolis unidade',price:5}])]);assert.equal(r.missing,2);assert.equal(r.complete,false);assert.equal(r.total,0);assert.equal(r.rows[0].cost,null);
});
test('grupos preservam valores e separam pendências, despensa e preço manual',()=>{
 const rows=[{id:'a',need:1,cost:10,price:{source:'irani'}},{id:'b',need:2,cost:4,price:{source:'muffatao'}},{id:'c',need:0,cost:0},{id:'d',need:1,cost:null},{id:'e',need:1,cost:3,price:{source:'manual',manual:true}}];
 const groups=groupShoppingByMarket(rows);assert.deepEqual(groups.map(g=>g.id),['irani','muffatao','manual','pending','pantry']);assert.equal(groups.reduce((s,g)=>s+g.total,0),17);assert.equal(groups.flatMap(g=>g.rows).length,5);
});
