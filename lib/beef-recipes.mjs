// Quantidades iniciais por adulto; o motor ajusta carne e acompanhamento às metas.
const recipe=(id,title,ingredients,minutes,steps,tags=['Carne','Comida afetiva'])=>({id,title,ingredients,minutes,steps,equipment:['Fogão'],skill:1,cuisine:'Clássicos',tags,protein:true});
export const BEEF_RECIPES=[
 recipe('moida-arroz','Carne moída com arroz e cenoura',{beef:.18,rice:.09,carrot:.08,onion:.04,garlic:.004,oil:.008,salt:.002},30,[
  'Cozinhe o arroz em água até ficar macio.',
  'Refogue a cebola e o alho com o óleo. Junte a carne moída e mexa, desfazendo os grumos, até cozinhar completamente.',
  'Acrescente a cenoura ralada e um pouco de água. Cozinhe até amaciar, ajuste o sal e sirva com o arroz.']),
 recipe('moida-batata','Carne moída com batata salteada',{beef:.18,potato:.3,onion:.04,garlic:.004,oil:.01,salt:.002},30,[
  'Corte a batata em cubos, cozinhe em água até ficar macia e escorra bem.',
  'Refogue a cebola, o alho e a carne com metade do óleo, desfazendo os grumos até cozinhar completamente. Tempere com parte do sal e reserve.',
  'Doure a batata com o restante do óleo. Junte a carne, aqueça tudo e ajuste o sal.']),
 recipe('moida-abobrinha','Carne moída com abobrinha e arroz',{beef:.18,rice:.09,zucchini:.12,onion:.04,garlic:.004,oil:.008,salt:.002},30,[
  'Cozinhe o arroz em água até ficar macio.',
  'Refogue a cebola, o alho e a carne moída no óleo, desfazendo os grumos até cozinhar completamente.',
  'Junte a abobrinha em cubos e um pouco de água. Cozinhe até amaciar, tempere com sal e sirva com o arroz.'],['Carne','Leve','Batch cooking']),
 recipe('almondegas-arroz','Almôndegas ao molho com arroz',{beef:.18,egg:1,rice:.09,tomato:.15,onion:.04,garlic:.004,oil:.008,salt:.002},40,[
  'Cozinhe o arroz. Misture a carne com o ovo, metade da cebola e parte do sal. Modele pequenas almôndegas com as mãos limpas.',
  'Refogue o restante da cebola e o alho no óleo. Acrescente o tomate picado e um pouco de água e cozinhe até formar um molho.',
  'Coloque as almôndegas no molho, tampe e cozinhe, virando com cuidado, até ficarem completamente cozidas no centro. Ajuste o sal e sirva com o arroz.']),
 recipe('coxao-arroz','Coxão mole acebolado com arroz',{beefRound:.18,rice:.09,onion:.08,garlic:.004,oil:.01,salt:.002},30,[
  'Cozinhe o arroz em água até ficar macio.',
  'Corte o coxão mole em bifes finos contra as fibras e tempere com parte do sal. Aqueça o óleo e doure os bifes em pequenas levas, virando até cozinhar.',
  'Reserve os bifes e refogue a cebola e o alho na mesma frigideira. Junte um pouco de água, volte a carne, aqueça tudo e sirva com o arroz.']),
 recipe('coxao-batata','Coxão mole em tiras com batata salteada',{beefRound:.18,potato:.3,onion:.05,garlic:.004,oil:.01,salt:.002},35,[
  'Corte a batata em cubos, cozinhe em água até ficar macia e escorra bem.',
  'Corte o coxão mole em tiras finas contra as fibras. Doure em pequenas levas com metade do óleo e parte do sal, até cozinhar. Reserve.',
  'Doure a batata no restante do óleo. Junte a cebola e o alho, refogue até amaciarem e volte a carne à frigideira. Aqueça tudo e ajuste o sal.']),
 recipe('coxao-legumes','Coxão mole com legumes e arroz',{beefRound:.18,rice:.09,carrot:.07,zucchini:.1,onion:.04,oil:.008,salt:.002},35,[
  'Cozinhe o arroz e corte os legumes em pedaços pequenos.',
  'Corte o coxão mole em tiras finas contra as fibras. Doure em pequenas levas no óleo, tempere com parte do sal e reserve.',
  'Refogue a cebola e os legumes na mesma panela. Acrescente um pouco de água e cozinhe até amaciarem. Junte a carne, aqueça até cozinhar completamente e sirva com o arroz.'],['Carne','Leve']),
 recipe('alcatra-arroz','Alcatra acebolada com arroz',{beefRump:.18,rice:.09,onion:.08,garlic:.004,oil:.01,salt:.002},30,[
  'Cozinhe o arroz em água até ficar macio.',
  'Retire a gordura aparente da alcatra e corte em bifes finos contra as fibras. Tempere com parte do sal e doure dos dois lados em pequenas levas no óleo, até cozinhar. Reserve.',
  'Refogue a cebola e o alho na mesma frigideira, junte um pouco de água e volte os bifes. Aqueça tudo e sirva com o arroz.']),
 recipe('alcatra-batata','Alcatra em tiras com batata salteada',{beefRump:.18,potato:.3,onion:.05,garlic:.004,oil:.01,salt:.002},35,[
  'Corte a batata em cubos, cozinhe em água até ficar macia e escorra bem.',
  'Retire a gordura aparente e corte a alcatra em tiras finas contra as fibras. Doure em pequenas levas com metade do óleo e parte do sal, até cozinhar. Reserve.',
  'Doure a batata com o restante do óleo e refogue a cebola e o alho. Volte a carne à frigideira, aqueça tudo e ajuste o sal.']),
 recipe('alcatra-macarrao','Macarrão com alcatra e tomate',{beefRump:.18,pasta:.09,tomato:.15,onion:.04,garlic:.004,oil:.008,salt:.002},35,[
  'Cozinhe o macarrão conforme a embalagem e reserve um pouco da água do cozimento.',
  'Retire a gordura aparente da alcatra, corte em tiras finas contra as fibras e doure em pequenas levas com metade do óleo, até cozinhar. Reserve.',
  'Refogue a cebola e o alho no restante do óleo. Acrescente o tomate picado e um pouco da água do macarrão e cozinhe até formar um molho.',
  'Junte a carne e o macarrão escorrido. Aqueça tudo, ajuste o sal e sirva.']),
];
