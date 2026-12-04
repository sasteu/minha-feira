const recipe=(id,title,ingredients,minutes,steps,extra={})=>({id,title,ingredients,minutes,steps,equipment:['Fogão'],skill:1,cuisine:'Clássicos',tags:['Comida afetiva','Cremosos'],protein:true,...extra});
const pancakeBase=[
 'Misture a aveia em flocos finos com os ovos da receita, uma pitada do sal e água aos poucos até formar uma massa que escorra da colher. Deixe hidratar por 10 minutos e ajuste a água para espalhar uma camada fina.',
 'Unte levemente uma frigideira antiaderente com parte do óleo. Faça discos pequenos em fogo médio-baixo, virando quando firmarem, até cozinhar dos dois lados. Use toda a massa e reserve as panquecas.',
];
export const FLAVOR_RECIPES=[
 recipe('alcatra-strogonoff','Strogonoff de alcatra com arroz',{beefRump:.18,rice:.09,tomatoSauce:.08,cream:.04,onion:.04,garlic:.004,oil:.006,salt:.002},35,[
  'Cozinhe o arroz em água até ficar macio. Retire a gordura aparente da alcatra e corte em tiras finas contra as fibras.',
  'Aqueça o óleo e doure a carne em pequenas levas até cozinhar. Reserve e refogue a cebola e o alho na mesma panela.',
  'Junte o molho de tomate e um pouco de água. Volte a carne e aqueça. Abaixe bem o fogo, incorpore o creme de leite sem deixar ferver forte e ajuste o sal. Sirva com o arroz.']),
 recipe('coxao-rose','Macarrão com coxão mole ao molho rosé',{beefRound:.18,pasta:.09,tomatoSauce:.1,cream:.035,onion:.04,garlic:.004,oil:.006,salt:.002},35,[
  'Cozinhe o macarrão conforme a embalagem e reserve um pouco da água do cozimento.',
  'Corte o coxão mole em tiras finas contra as fibras. Doure em pequenas levas com o óleo até cozinhar, reserve e refogue a cebola e o alho.',
  'Acrescente o molho de tomate e um pouco da água reservada. Junte a carne, abaixe o fogo e incorpore o creme de leite. Misture ao macarrão e ajuste o sal.']),
 recipe('moida-requeijao','Carne moída cremosa com requeijão light e arroz',{beef:.18,rice:.09,lightSpread:.04,tomatoSauce:.08,zucchini:.08,onion:.04,garlic:.004,oil:.006,salt:.002},30,[
  'Cozinhe o arroz em água até ficar macio.',
  'Refogue a cebola e o alho no óleo. Junte a carne e mexa, desfazendo os grumos, até cozinhar completamente. Acrescente a abobrinha picada, o molho de tomate e um pouco de água e cozinhe até amaciar.',
  'Em fogo baixo, incorpore o requeijão light até ficar cremoso. Ajuste o sal e sirva com o arroz.']),
 recipe('escondidinho-moida','Escondidinho de carne moída com requeijão light na frigideira',{beef:.18,potato:.3,lightSpread:.04,tomatoSauce:.08,onion:.04,garlic:.004,oil:.006,salt:.002},40,[
  'Cozinhe a batata descascada em água até ficar macia. Reserve um pouco da água e amasse a batata ainda quente. Misture o requeijão light e água do cozimento aos poucos até obter um purê macio.',
  'Refogue a cebola e o alho no óleo. Junte a carne moída e cozinhe completamente, desfazendo os grumos. Acrescente o molho de tomate e um pouco de água e cozinhe até encorpar. Ajuste o sal.',
  'Espalhe o recheio em uma frigideira, cubra com o purê e aqueça tampado em fogo baixo. Não precisa de forno nem de leite adicional.']),
 recipe('frango-requeijao','Frango cremoso com requeijão light, brócolis e arroz',{chicken:.18,rice:.09,lightSpread:.04,broccoli:.1,onion:.04,garlic:.004,oil:.006,salt:.002},35,[
  'Cozinhe o arroz. Cozinhe os floretes de brócolis em água até ficarem macios, sem desmanchar, e escorra.',
  'Refogue a cebola e o alho no óleo. Junte o frango em cubos e cozinhe completamente, acrescentando um pouco de água para não ressecar.',
  'Abaixe o fogo, misture o requeijão light e um pouco de água até formar um molho. Incorpore o brócolis, ajuste o sal e sirva com o arroz.']),
 recipe('mignon-cremoso','Mignon suíno ao creme de alho com batata',{porkTenderloin:.2,potato:.3,cream:.04,onion:.04,garlic:.005,oil:.006,salt:.002},35,[
  'Cozinhe a batata em cubos até ficar macia e escorra.',
  'Corte o mignon suíno em medalhões finos e doure com metade do óleo até cozinhar completamente no centro. Reserve.',
  'Refogue a cebola e o alho com o restante do óleo. Junte um pouco de água e as batatas. Em fogo baixo, incorpore o creme de leite, volte a carne e ajuste o sal.']),
 recipe('moida-rose','Macarrão com carne moída ao molho rosé',{beef:.18,pasta:.09,tomatoSauce:.1,cream:.035,carrot:.06,onion:.04,garlic:.004,oil:.006,salt:.002},30,[
  'Cozinhe o macarrão conforme a embalagem e reserve um pouco da água do cozimento.',
  'Refogue a cebola, o alho e a carne moída no óleo, desfazendo os grumos até cozinhar completamente. Junte a cenoura ralada, o molho de tomate e um pouco de água e cozinhe até amaciar.',
  'Abaixe o fogo, misture o creme de leite e ajuste a textura com a água reservada. Incorpore o macarrão e ajuste o sal.']),
 recipe('batata-frango-cremosa','Batata cremosa com frango e brócolis',{chicken:.18,potato:.3,lightSpread:.04,broccoli:.1,onion:.04,garlic:.004,oil:.006,salt:.002},35,[
  'Cozinhe a batata em cubos até ficar macia. Cozinhe o brócolis e escorra os dois.',
  'Refogue a cebola e o alho no óleo. Acrescente o frango em cubos e cozinhe completamente, usando um pouco de água para não ressecar.',
  'Misture o requeijão light e um pouco de água em fogo baixo. Junte a batata e o brócolis, envolva no molho sem desmanchar e ajuste o sal.']),
 recipe('panqueca-aveia-moida','Panqueca de aveia com carne moída ao molho de tomate',{oats:.1,egg:1,beef:.15,tomatoSauce:.1,carrot:.06,onion:.04,garlic:.004,oil:.006,salt:.002},40,[
  ...pancakeBase,
  'Com o restante do óleo, refogue a cebola, o alho e a carne moída, desfazendo os grumos até cozinhar completamente. Junte a cenoura ralada, metade do molho de tomate e um pouco de água e cozinhe até amaciar.',
  'Recheie as panquecas, enrole e cubra com o restante do molho aquecido. Aqueça tampado em fogo baixo, ajuste o sal e sirva todas as panquecas correspondentes à porção calculada.',
 ],{tags:['Panquecas de aveia','Comida afetiva','Carne']}),
 recipe('panqueca-aveia-frango','Panqueca de aveia com frango e requeijão light',{oats:.1,egg:1,chicken:.15,lightSpread:.035,tomatoSauce:.08,carrot:.06,onion:.04,garlic:.004,oil:.006,salt:.002},45,[
  ...pancakeBase,
  'Refogue a cebola e o alho com o restante do óleo. Junte o frango em cubos pequenos e a cenoura ralada e cozinhe completamente, usando um pouco de água. Desfie o frango com dois garfos e misture o requeijão light em fogo baixo.',
  'Recheie e enrole as panquecas. Cubra com o molho de tomate aquecido, aqueça tampado em fogo baixo e ajuste o sal. Sirva a porção calculada.',
 ],{tags:['Panquecas de aveia','Comida afetiva','Cremosos','Carne']}),
 recipe('panqueca-aveia-queijo','Panqueca de aveia com queijo e legumes',{oats:.1,egg:2,cheese:.07,tomatoSauce:.1,zucchini:.1,carrot:.06,onion:.04,garlic:.004,oil:.006,salt:.002},40,[
  ...pancakeBase,
  'Refogue a cebola, o alho e os legumes picados no restante do óleo. Acrescente um pouco de água e cozinhe até amaciarem. Escorra o excesso de líquido e ajuste o sal.',
  'Recheie as panquecas com os legumes e a muçarela picada. Enrole, cubra com o molho de tomate e aqueça tampado em fogo baixo até derreter o queijo. Sirva a porção calculada.',
 ],{tags:['Panquecas de aveia','Comida afetiva','Cremosos']}),
];
