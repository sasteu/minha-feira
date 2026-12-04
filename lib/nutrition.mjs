// Nutrients in grams per 100 g of the raw edible ingredient (total carbohydrate).
// TACO 4a ed., NEPA/UNICAMP, 2011, table 1. IDs are the source food numbers.
export const TACO_URL='https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf';
export const FISH_URL='https://www.tbca.net.br/base-dados/int_composicao_estatistica.php?n0REd3kv7e86D%2BViXWYUnQ%3D%3D=0WrecZJFwCKFkm8iFwMn7A%3D%3D';
export const PORK_TENDERLOIN_URL='https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg10.pdf';
export const MACRO_TARGETS={protein:50,carbs:100,tolerance:.1};
const food=(protein,carbs,sourceId,gramsPerUnit=1000)=>({protein,carbs,sourceId,gramsPerUnit});
export const LIGHT_SPREAD_URL='https://tbca.net.br/base-dados/int_composicao_estatistica.php?n0REd3kv7e86D%2BViXWYUnQ%3D%3D=reDp%2FuB5UpUCIk9IgpC%2BOw%3D%3D';
export const NUTRITION={
 oats:food(13.9,66.6,'TACO 7, aveia em flocos crua'),tomatoSauce:food(1.4,7.7,'TACO 159, molho de tomate industrializado'),lightSpread:food(13,1.6,'TBCA BRC0040N, requeijão light Danúbio; estimativa de referência, conferir rótulos'),
 rice:food(7.2,78.8,'TACO 4'),beans:food(20,61.2,'TACO 562'),lentil:food(23.2,62,'TACO 578'),chickpea:food(21.2,57.9,'TACO 575'),
 pasta:food(10.3,76.6,'TACO 41'),potato:food(1.8,14.7,'TACO 92'),carrot:food(1.3,7.7,'TACO 110'),onion:food(1.7,8.9,'TACO 107'),garlic:food(7,23.9,'TACO 82'),
 tomato:food(1.1,3.1,'TACO 157'),cabbage:food(.9,3.9,'TACO 149'),zucchini:food(1.1,4.3,'TACO 71'),broccoli:food(3.6,4,'TACO 101'),spinach:food(2,2.6,'TACO 119'),pumpkin:food(1.7,8.4,'TACO 65'),
 egg:food(13,1.6,'TACO 489; hipótese de 50 g comestíveis por ovo',50),chicken:food(21.5,0,'TACO 409, peito sem pele cru como referência para sassami'),chickenThigh:food(17.8,0,'TACO 399, coxa sem pele crua, parte comestível sem osso'),beef:food(21.6,0,'TACO 372, músculo sem gordura cru, moído'),beefRound:food(21.2,0,'TACO 352, coxão mole sem gordura, cru'),beefRump:food(21.6,0,'TACO 369, miolo de alcatra sem gordura, cru'),pork:food(21.5,0,'TACO 427'),porkTenderloin:food(20.95,0,'USDA SR28 10060, cru, sem gordura aparente; proteína também reproduzida na Embrapa 2019, tabela 1'),
 fish:food(18.1,0,'TBCA BRC0031E'),tofu:food(6.6,2.1,'TACO 584'),cheese:food(22.6,3,'TACO 463'),cream:food(1.5,4.5,'TACO 447'),
 oil:food(0,0,'Óleo puro: proteína e carboidrato nulos'),salt:food(0,0,'Sal: proteína e carboidrato nulos'),corn:food(6.9,80.4,'TACO 22'),
 // Milk, mushrooms and dry peas are deliberately unpriced nutritionally until a suitable entry is verified.
};
export function macrosForAmounts(amounts){
 let protein=0,carbs=0;const missing=[];
 for(const [id,amount] of Object.entries(amounts)){
  const food=NUTRITION[id];if(!food){missing.push(id);continue;}
  const factor=Number(amount)*food.gramsPerUnit/100;protein+=food.protein*factor;carbs+=food.carbs*factor;
 }
 return{protein,carbs,complete:missing.length===0,missing};
}
export const isOnTarget=m=>m.complete&&Math.abs(m.protein-50)<=5+1e-8&&Math.abs(m.carbs-100)<=10+1e-8;
const proteinBounds={chickenThigh:[.08,.4],beefRound:[.08,.35],beefRump:[.08,.35],porkTenderloin:[.08,.35],chicken:[.08,.35],beef:[.08,.35],pork:[.08,.35],fish:[.08,.4],egg:[1,8],tofu:[.1,.65],lentil:[.05,.22],beans:[.05,.22],chickpea:[.05,.22],peas:[.05,.22]};
const carbBounds={oats:[.02,.18],rice:[.02,.2],pasta:[.02,.2],corn:[.02,.2],potato:[.08,.7]};
const fitCache=new Map();
export function fitRecipeMacros(recipe){
 if(fitCache.has(recipe.id))return fitCache.get(recipe.id);
 const base={...recipe.ingredients},known=macrosForAmounts(base);
 if(!known.complete){const result={amounts:base,macros:known,onTarget:false};fitCache.set(recipe.id,result);return result;}
 const contribution=(id,nutrient)=>base[id]*NUTRITION[id][nutrient]*NUTRITION[id].gramsPerUnit/100;
 const proteinId=Object.keys(base).filter(id=>proteinBounds[id]).sort((a,b)=>contribution(b,'protein')-contribution(a,'protein'))[0];
 const carbId=Object.keys(base).filter(id=>carbBounds[id]&&id!==proteinId).sort((a,b)=>contribution(b,'carbs')-contribution(a,'carbs'))[0];
 let best={amounts:base,macros:known,score:Infinity};
 const inspect=amounts=>{const m=macrosForAmounts(amounts);const score=((m.protein-50)/50)**2+((m.carbs-100)/100)**2;if(score<best.score)best={amounts,macros:m,score};};
 if(proteinId){
  const [min,max]=proteinBounds[proteinId],steps=proteinId==='egg'?max-min:Math.ceil((max-min)/.001);
  for(let i=0;i<=steps;i++){
   const p=proteinId==='egg'?min+i:min+(max-min)*i/steps;const amounts={...base,[proteinId]:p};
   if(carbId){const fixed={...amounts,[carbId]:0};const needed=100-macrosForAmounts(fixed).carbs;const rate=NUTRITION[carbId].carbs*NUTRITION[carbId].gramsPerUnit/100;const [lo,hi]=carbBounds[carbId];amounts[carbId]=Math.min(hi,Math.max(lo,needed/rate));}
   inspect(amounts);
  }
 }else inspect(base);
 // Round weighed ingredients to 1 g for reproducible portions; eggs are whole units per adult.
 const amounts=Object.fromEntries(Object.entries(best.amounts).map(([id,value])=>[id,id==='egg'?Math.round(Number(value)):Math.round(Number(value)*1000)/1000]));
 const macros=macrosForAmounts(amounts),result={amounts,macros,onTarget:isOnTarget(macros)};fitCache.set(recipe.id,result);return result;
}
