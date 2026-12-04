import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULTS,eligibleRecipes,recipeNutrition,ingredientPrices,favoriteDishMatches,generatePlan,planTotals} from '../lib/planner.mjs';
import {FLAVOR_RECIPES} from '../lib/flavor-recipes.mjs';
import {isOnTarget} from '../lib/nutrition.mjs';
import {matchesShoppingProduct} from '../lib/shopping-list.mjs';

test('pratos cremosos e panquecas atendem metas em porções individuais e familiares',()=>{
 assert.equal(FLAVOR_RECIPES.length,11);
 for(const config of [{...DEFAULTS,adults:1},{...DEFAULTS,adults:2,children:1,childPortion:.75}]){
  const eligible=eligibleRecipes(config);
  for(const recipe of FLAVOR_RECIPES){assert.ok(eligible.some(r=>r.id===recipe.id),recipe.title);assert.ok(isOnTarget(recipeNutrition(recipe,config)),recipe.title);}
 }
});
test('receitas mantêm restrições de leite, ovo, glúten, soja e alimentação',()=>{
 for(const [allergen,ids] of [['Leite e lactose',['cream','lightSpread','cheese']],['Ovos',['egg']],['Glúten',['oats','pasta']],['Soja',['tomatoSauce']]]){
  const eligible=eligibleRecipes({...DEFAULTS,allergens:[allergen]});
  assert.ok(eligible.every(r=>ids.every(id=>!(id in r.ingredients))));
 }
 assert.ok(eligibleRecipes({...DEFAULTS,diet:'Vegetariano'}).some(r=>r.id==='panqueca-aveia-queijo'));
 assert.ok(!eligibleRecipes({...DEFAULTS,diet:'Vegano'}).some(r=>r.id.startsWith('panqueca-')));
});
test('preços respeitam requeijão light e não trocam molho por extrato nem aveia por farelo',()=>{
 const products=[
  {id:'spread',name:'Requeijão Cremoso Light 200g',price:8},
  {id:'regular',name:'Requeijão Cremoso Tradicional 200g',price:1},
  {id:'sauce',name:'Molho de Tomate Tradicional 300g',price:3},
  {id:'paste',name:'Extrato de Tomate 300g',price:1},
  {id:'oats',name:'Aveia em Flocos Finos 170g',price:4},
  {id:'bran',name:'Farelo de Aveia 170g',price:1},
  {id:'coarse',name:'Aveia em Flocos Grossos 170g',price:1},
 ].map(p=>({...p,source:'irani',unit:'un'}));
 const result=ingredientPrices([{source:'irani',status:'ok',products}],DEFAULTS);
 assert.equal(result.lightSpread.id,'spread');assert.equal(result.tomatoSauce.id,'sauce');assert.equal(result.oats.id,'oats');
 assert.equal(matchesShoppingProduct('requeijão light','Requeijão Cremoso Tradicional 200g'),false);
 assert.equal(matchesShoppingProduct('molho de tomate','Extrato de Tomate 300g'),false);
});
test('panquecas podem ser pedidas por nome e repetidas com compras somadas',()=>{
 const config={...DEFAULTS,days:[0,1,2,3,4,5],favoriteDishes:'panquecas de aveia com carne moída',varietyCount:3,selectedRecipes:['panqueca-aveia-moida','escondidinho-moida','alcatra-strogonoff']};
 assert.equal(favoriteDishMatches(config)[0].recipe.id,'panqueca-aveia-moida');
 const plan=generatePlan(config,[]),totals=planTotals(plan.meals,config,ingredientPrices([],config));
 assert.equal(plan.meals.filter(m=>m.recipeId==='panqueca-aveia-moida').length,2);
 assert.ok(totals.shopping.some(r=>r.id==='oats'&&r.required>0));assert.ok(totals.shopping.some(r=>r.id==='tomatoSauce'&&r.required>0));assert.ok(totals.shopping.some(r=>r.id==='lightSpread'&&r.required>0));
 assert.equal(totals.complete,false);
});
