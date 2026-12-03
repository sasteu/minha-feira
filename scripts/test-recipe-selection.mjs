import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULTS,RECIPES,INGREDIENTS,validateSettings,generatePlan,eligibleRecipes,favoriteDishMatches,recipeNutrition,ingredientPrices,planTotals,alternativesFor} from '../lib/planner.mjs';
import {isOnTarget} from '../lib/nutrition.mjs';
const chosen=['mignon-batata','frango-arroz','omelete'];
const config=extra=>validateSettings({...DEFAULTS,adults:1,days:[0,1,2,3,4,5],time:45,...extra});
const counts=plan=>Object.values(plan.meals.reduce((all,m)=>(all[m.recipeId]=(all[m.recipeId]||0)+1,all),{}));
test('três pratos escolhidos se repetem duas vezes em seis almoços',()=>{
 const c=config({varietyCount:3,selectedRecipes:chosen,budget:1});const p=generatePlan(c,[]);
 assert.deepEqual([...new Set(p.meals.map(m=>m.recipeId))],chosen);
 assert.deepEqual(counts(p),[2,2,2]);assert.equal(p.meals.length,6);
 const total=planTotals(p.meals,c,ingredientPrices([],c));assert.equal(total.complete,false);
 for(const m of p.meals)assert.ok(isOnTarget(recipeNutrition(RECIPES.find(r=>r.id===m.recipeId),c)));
});
test('distribuição também funciona com dias ímpares, seleção direta e modo automático',()=>{
 for(const extra of [{varietyCount:3},{selectedRecipes:chosen},{varietyCount:3,selectedRecipes:chosen}]){
  const p=generatePlan(config({...extra,days:[0,1,2,3,4]}),[]);const c=counts(p);
  assert.equal(c.length,3);assert.equal(c.reduce((a,b)=>a+b,0),5);assert.ok(Math.max(...c)-Math.min(...c)<=1);
 }
});
test('seleção explícita nunca ignora restrições nem se completa silenciosamente',()=>{
 assert.throws(()=>generatePlan(config({diet:'Sem porco',varietyCount:3,selectedRecipes:chosen}),[]),/incompatível/);
 assert.throws(()=>generatePlan(config({varietyCount:3,selectedRecipes:['omelete']}),[]),/exatamente 3/);
 assert.throws(()=>generatePlan(config({varietyCount:7}),[]),/menos dias/);
});
test('pedido simples reconhece mignon suíno e respeita cortes e restrições',()=>{
 const c=config({favoriteDishes:'batata salteada com mignon suino\nArroz com frango\nprato que não existe',varietyCount:3});
 const matches=favoriteDishMatches(c);assert.equal(matches[0].recipe.id,'mignon-batata');assert.equal(matches[0].eligible,true);assert.ok(matches[1].eligible);assert.equal(matches[2].recipe,null);
 assert.ok(generatePlan(c,[]).meals.some(m=>m.recipeId==='mignon-batata'));
 assert.equal(favoriteDishMatches({...c,diet:'Sem porco'})[0].eligible,false);
 const regex=new RegExp(INGREDIENTS.porkTenderloin.match);
 assert.ok(regex.test('file mignon suino congelado 1kg'));assert.equal(regex.test('file mignon bovino 1kg'),false);
 const recipe=RECIPES.find(r=>r.id==='mignon-batata');assert.ok(isOnTarget(recipeNutrition(recipe,c)));
});
test('configurações antigas continuam válidas',()=>{
 const old={...DEFAULTS};delete old.favoriteDishes;delete old.selectedRecipes;delete old.varietyCount;
 const c=validateSettings(old);assert.equal(c.varietyCount,0);assert.deepEqual(c.selectedRecipes,[]);assert.ok(eligibleRecipes(c).length);
});
test('trocar um prato mantém três tipos e troca todas as repetições juntas',()=>{
 const c=config({varietyCount:3,selectedRecipes:chosen}),p=generatePlan(c,[]);
 for(const option of alternativesFor(p,0,[])){
  assert.deepEqual(counts({...p,meals:option.meals}),[2,2,2]);
  assert.equal(new Set(option.meals.map(m=>m.recipeId)).size,3);
  assert.ok(option.config.selectedRecipes.includes(option.recipe.id));
  assert.equal(option.config.selectedRecipes.includes(chosen[0]),false);
 }
});
