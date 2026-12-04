import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULTS,RECIPES,validateSettings,eligibleRecipes,recipeAmounts,recipeNutrition,ingredientPrices,generatePlan,planTotals} from '../lib/planner.mjs';
import {NUTRITION,isOnTarget} from '../lib/nutrition.mjs';

test('cortes de frango têm porções e cache nutricional independentes',()=>{
 const recipe=RECIPES.find(r=>r.id==='frango-arroz'),sassami={...DEFAULTS,chickenCut:'sassami'},thigh={...DEFAULTS,chickenCut:'thigh'};
 const a=recipeAmounts(recipe,sassami),b=recipeAmounts(recipe,thigh);
 assert.ok(a.chicken>0);assert.equal(a.chickenThigh,undefined);assert.ok(b.chickenThigh>a.chicken);assert.equal(b.chicken,undefined);
 assert.deepEqual(recipeAmounts(recipe,sassami),a);
 for(const config of [sassami,thigh])for(const recipe of eligibleRecipes(config))assert.ok(isOnTarget(recipeNutrition(recipe,config)),recipe.title);
 assert.equal(NUTRITION.beef.protein,21.6);assert.match(NUTRITION.beef.sourceId,/músculo/);
});

test('comparação rejeita carne genérica, outro corte e produtos temperados',()=>{
 const products=[
  {id:'muscle',name:'Músculo Bovino Moído Kg',price:30},
  {id:'ground',name:'Carne Bovina Moída Kg',price:10},
  {id:'patinho',name:'Patinho Moído Kg',price:12},
  {id:'acem',name:'Acém Moído Kg',price:11},
  {id:'sassami',name:'Filézinho de Frango Sassami Kg',price:25},
  {id:'breast',name:'Filé de Peito de Frango Kg',price:10},
  {id:'thigh',name:'Filé de Coxa de Frango Sem Pele Kg',price:20},
  {id:'mix',name:'Filé de Coxa e Sobrecoxa Kg',price:10},
  {id:'skin',name:'Filé de Coxa de Frango com Pele Kg',price:8},
  {id:'seasoned',name:'Filé de Coxa de Frango Temperado Kg',price:5},
 ].map(p=>({...p,source:'irani',unit:'kg'}));
 const prices=ingredientPrices([{source:'irani',status:'ok',products}],DEFAULTS);
 assert.equal(prices.beef.id,'muscle');assert.equal(prices.chicken.id,'sassami');assert.equal(prices.chickenThigh.id,'thigh');
 const fallback=ingredientPrices([{source:'irani',status:'ok',products:products.filter(p=>!['muscle','sassami','thigh'].includes(p.id))}],DEFAULTS);
 assert.equal(fallback.beef,null);assert.equal(fallback.chicken,null);assert.equal(fallback.chickenThigh,null);
});

test('compra e despensa seguem o corte selecionado e mantêm as repetições',()=>{
 const config={...DEFAULTS,chickenCut:'thigh',days:[0,1,2,3,4,5],varietyCount:3,selectedRecipes:['frango-arroz','moida-requeijao','panqueca-aveia-frango'],pantry:{chicken:.5,chickenThigh:.1}};
 const plan=generatePlan(config,[]),totals=planTotals(plan.meals,config,ingredientPrices([],config));
 assert.equal(plan.meals.filter(m=>m.recipeId==='frango-arroz').length,2);
 const thigh=totals.shopping.find(r=>r.id==='chickenThigh');assert.ok(thigh);assert.equal(thigh.available,.1);assert.ok(!totals.shopping.some(r=>r.id==='chicken'));
 assert.ok(totals.shopping.some(r=>r.id==='beef'&&r.label==='Músculo bovino moído'));
 assert.ok(!eligibleRecipes({...config,diet:'Vegetariano'}).some(r=>r.ingredients.chicken));
 assert.ok(eligibleRecipes({...config,dislikes:['sassami']}).some(r=>r.id==='frango-arroz'));
 assert.ok(!eligibleRecipes({...config,dislikes:['coxa']}).some(r=>r.id==='frango-arroz'));
});

test('preferências antigas recebem sassami como padrão e cortes inválidos não passam',()=>{
 const old={...DEFAULTS};delete old.chickenCut;
 assert.equal(validateSettings(old).chickenCut,'sassami');
 assert.throws(()=>validateSettings({...DEFAULTS,chickenCut:'qualquer frango'}),/corte|sassami/);
});
