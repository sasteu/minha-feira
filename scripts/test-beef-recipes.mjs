import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULTS,eligibleRecipes,recipeNutrition,ingredientPrices,favoriteDishMatches} from '../lib/planner.mjs';
import {BEEF_RECIPES} from '../lib/beef-recipes.mjs';
import {NUTRITION,isOnTarget} from '../lib/nutrition.mjs';

test('novos pratos bovinos são opções reais dentro das metas e dos filtros',()=>{
 assert.equal(BEEF_RECIPES.length,10);
 const available=eligibleRecipes(DEFAULTS);
 for(const recipe of BEEF_RECIPES){
  assert.ok(available.some(r=>r.id===recipe.id),recipe.title);
  for(const config of [{...DEFAULTS,adults:1},{...DEFAULTS,adults:2,children:1,childPortion:.75}])assert.ok(isOnTarget(recipeNutrition(recipe,config)),recipe.title);
  assert.ok(recipe.steps.length>=3);
 }
 for(const diet of ['Vegano','Vegetariano','Pescetariano'])assert.ok(eligibleRecipes({...DEFAULTS,diet}).every(r=>!BEEF_RECIPES.some(b=>b.id===r.id)));
 assert.ok(eligibleRecipes({...DEFAULTS,dislikes:['Carne bovina']}).every(r=>!BEEF_RECIPES.some(b=>b.id===r.id)));
 assert.ok(!eligibleRecipes({...DEFAULTS,allergens:['Ovos']}).some(r=>r.id==='almondegas-arroz'));
 assert.equal(NUTRITION.beefRound.protein,21.2);assert.equal(NUTRITION.beefRump.protein,21.6);
});

test('coxão mole e alcatra só usam preço do corte correspondente',()=>{
 const products=[
  {id:'ground',name:'Carne Moída Bovina 1kg',price:15},
  {id:'hard',name:'Coxão Duro Bovino Kg',price:20},
  {id:'round',name:'Coxão Mole Bovino Peça ou Pedaço Vácuo',price:30,unit:'kg'},
  {id:'rump',name:'Alcatra Bovina S/Osso Peça ou Pedaço VÁCUO',price:40,unit:'kg'},
  {id:'pig',name:'Alcatra Suína Kg',price:10,unit:'kg'},
  {id:'picanha',name:'Alcatra Maminha Kg',price:11,unit:'kg'},
  {id:'groundRound',name:'Coxão Mole Moído 1kg',price:12},
 ].map(p=>({unit:'un',source:'irani',...p}));
 const prices=ingredientPrices([{source:'irani',status:'ok',products}],DEFAULTS);
 assert.equal(prices.beefRound.id,'round');assert.equal(prices.beefRump.id,'rump');
 const missing=ingredientPrices([{source:'irani',status:'ok',products:products.filter(p=>!['round','rump'].includes(p.id))}],DEFAULTS);
 assert.equal(missing.beefRound,null);assert.equal(missing.beefRump,null);
});

test('pratos pedidos reconhecem os cortes e nomes simples',()=>{
 const matches=favoriteDishMatches({...DEFAULTS,favoriteDishes:'carne moída com batata\nbife de cochao mole com arroz\nalcatra com batata'});
 assert.deepEqual(matches.map(m=>m.recipe?.id),['moida-batata','coxao-arroz','alcatra-batata']);
 assert.ok(matches.every(m=>m.eligible));
});
