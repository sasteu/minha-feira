import {FLAVOR_RECIPES} from './flavor-recipes.mjs';
import {BEEF_RECIPES} from './beef-recipes.mjs';
import {isActiveOffer} from './max-offers.mjs';
import {normalize} from './prices.mjs';
import {fitRecipeMacros,macrosForAmounts,isOnTarget} from './nutrition.mjs';
export const DAYS=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
export const ALLERGENS=['Glúten','Leite e lactose','Ovos','Amendoim','Castanhas e nozes','Crustáceos e moluscos','Peixe','Soja','Gergelim','Mostarda'];
export const DEFAULTS={goal:'economia',adults:2,children:0,childPortion:0.5,market:'irani',days:[0,1,2,3,4],meals:['Almoço'],nutritionVersion:1,budget:250,diet:'Como de tudo',allergens:[],dislikes:[],protein:'Equilibrado',chickenCut:'sassami',cuisine:'Um pouco dos dois',wishes:[],favoriteDishes:'',varietyCount:0,selectedRecipes:[],equipment:['Fogão'],time:45,skill:'Iniciante',pantry:{},manualPrices:{}};
const ingredient=(label,unit,pack,match,exclude='',allergens=[],kind='plant')=>({label,unit,pack,match,exclude,allergens,kind});
/** @type {Record<string, ReturnType<typeof ingredient>>} */
export const INGREDIENTS={
 oats:ingredient('Aveia em flocos finos','kg',0.17,'^(aveia.*flocos.*finos|flocos.*finos.*aveia)','farelo|granola|mingau|sabor|acucar',['Glúten']),
 tomatoSauce:ingredient('Molho de tomate pronto','kg',0.3,'^molho.*tomate','extrato|concentrad|bolonhes|bolognes|carne|frango|bacon|queijo|pesto|picant|piment',['Soja']),
 lightSpread:ingredient('Requeijão light','kg',0.2,'^requeijao.*\\blight\\b','sabor|cheddar|culinari|amido|mistura|especialidade',['Leite e lactose'],'dairy'),
 rice:ingredient('Arroz branco cru','kg',1,'^arroz (branco|polido|sabor|rampinelli)','arboreo|risoto|integral|parboilizado'),
 beans:ingredient('Feijão seco','kg',1,'^feijao (preto|carioca)','cozido|pronto'),
 lentil:ingredient('Lentilha seca','kg',0.5,'^lentilha','cozid'),
 chickpea:ingredient('Grão-de-bico seco','kg',0.5,'^grao.?de.?bico','cozid'),
 pasta:ingredient('Macarrão seco','kg',0.5,'^macarrao','instantaneo|maggi|nissin|lamen|lasanha',['Glúten','Ovos']),
 potato:ingredient('Batata inglesa','kg',1,'^batata (branca|monalisa|inglesa)','palha|frita|chips|doce'),
 carrot:ingredient('Cenoura','kg',1,'^cenoura'),
 onion:ingredient('Cebola','kg',1,'^cebola'),
 garlic:ingredient('Alho','kg',0.1,'^alho','poro|pasta|tempero'),
 tomato:ingredient('Tomate','kg',1,'^tomate','molho|extrato|seco|sweet|grape'),
 cabbage:ingredient('Repolho','kg',1,'^repolho'),
 zucchini:ingredient('Abobrinha','kg',1,'^abobrinha|^abobora italia'),
 broccoli:ingredient('Brócolis','kg',0.3,'^brocolis'),
 spinach:ingredient('Espinafre','kg',0.2,'^espinafre'),
 pumpkin:ingredient('Abóbora cabotiá','kg',1,'^abobora caboti'),
 egg:ingredient('Ovos','un',12,'^ovo[s]? ','codorna',['Ovos'],'egg'),
 chicken:ingredient('Sassami de frango','kg',0.8,'^(sassami|filezinho.*sassami|file.*sassami|peito.*sassami|frango.*sassami)','osso|empan|temper|reche|steak|moido|coxa',[],'chicken'),
 chickenThigh:ingredient('Filé de coxa de frango sem pele','kg',0.8,'^(file.*coxa(?: |$)|frango.*file.*coxa(?: |$))','sobrecoxa|coxao|com pele|c/pele|com osso|c/osso|empan|temper|reche|steak|moido',[],'chicken'),
 beefRound:ingredient('Coxão mole bovino sem gordura aparente','kg',0.5,'^(?:(?:carne(?: bovina)?|bife(?: bovino)?|bifes|tiras|iscas|cubos|bandeja) )*coxao mole','mo[ií]d|hamburg|temper|empan|reche|suin|cozid',[],'beef'),
 beefRump:ingredient('Alcatra bovina sem gordura aparente','kg',0.5,'^(?:(?:carne(?: bovina)?|bife(?: bovino)?|bifes|tiras|iscas|cubos|bandeja) )*(?:miolo (?:de )?)?alcatra','mo[ií]d|hamburg|temper|empan|reche|suin|picanha|maminha|cozid',[],'beef'),
 beef:ingredient('Músculo bovino moído','kg',0.5,'^(musculo.*moid|carne.*musculo.*moid|carne.*moid.*musculo)','hamburg|temper|patinho|acem|suin|frango|mistura',[],'beef'),
 porkTenderloin:ingredient('Filé mignon suíno','kg',0.5,'^(file.*mignon.*suin|mignon.*suin|suin.*file.*mignon)','temper|bovin|empan|reche',[],'pork'),
 pork:ingredient('Bisteca suína sem osso','kg',0.5,'^bisteca.*suina.*(sem osso|s/osso)','temper',[],'pork'),
 fish:ingredient('Filé de tilápia','kg',0.4,'^file.*tilapia','empan|temper',['Peixe'],'fish'),
 tofu:ingredient('Tofu','kg',0.25,'^tofu','',['Soja']),
 milk:ingredient('Leite','L',1,'^leite (uht|lv|longa vida)','po |condens|ferment|lactose|vegetal',['Leite e lactose'],'dairy'),
 cheese:ingredient('Muçarela','kg',0.3,'^queijo.*(mussarela|mucarela)','ralado',['Leite e lactose'],'dairy'),
 cream:ingredient('Creme de leite','kg',0.2,'^creme de leite','vegetal',['Leite e lactose'],'dairy'),
 oil:ingredient('Óleo de cozinha','L',0.9,'^oleo.*(soja|girassol|canola|milho)','composto'),
 salt:ingredient('Sal','kg',1,'^sal (refinado|marinho|lebre|cisne|diana)','grosso|tempero|chimichurri'),
 corn:ingredient('Flocão de milho','kg',0.5,'^flocao.*milho|^farinha.*milho.*flocada',''),
 mushroom:ingredient('Cogumelos','kg',0.2,'^cogumelo|^champignon',''),
 peas:ingredient('Ervilha seca','kg',0.5,'^ervilha.*seca','lata|conserva'),
};
/** @returns {{id:string,title:string,ingredients:Record<string,number>,minutes:number,steps:string[],equipment:string[],skill:number,cuisine:string,tags:string[],protein?:boolean}} */
const r=(id,title,ingredients,minutes,steps,extra={})=>({id,title,ingredients,minutes,steps,equipment:['Fogão'],skill:1,cuisine:'Clássicos',tags:[],...extra});
// Quantidades por porção adulta. Cereais e leguminosas são pesados crus.
export const RECIPES=[
 ...FLAVOR_RECIPES,
 ...BEEF_RECIPES,
 r('frango-arroz','Frango acebolado com arroz e cenoura',{chicken:.16,rice:.08,onion:.05,carrot:.08,oil:.01,salt:.002},30,['Cozinhe o arroz em água até ficar macio.','Corte e refogue a cebola e a cenoura com parte do óleo.','Doure o frango em tiras com o restante do óleo e o sal, até cozinhar completamente. Sirva com o arroz e os legumes.'],{tags:['Carne','Batch cooking'],protein:true}),
 r('frango-batata','Frango de frigideira com batata',{chicken:.17,potato:.2,onion:.05,oil:.01,salt:.002},30,['Corte a batata em cubos e cozinhe em água até ficar macia.','Refogue a cebola. Acrescente o frango em cubos e cozinhe completamente.','Junte as batatas, ajuste o sal e doure por mais alguns minutos.'],{tags:['Carne','Comida afetiva'],protein:true}),
 r('strogonoff','Strogonoff de frango com arroz',{chicken:.16,rice:.07,cream:.05,tomato:.08,onion:.04,oil:.008,salt:.002},35,['Cozinhe o arroz em água.','Doure a cebola e o frango em cubos no óleo, até o frango cozinhar completamente.','Junte o tomate picado e cozinhe até desmanchar. Desligue o fogo, incorpore o creme de leite e sirva com arroz.'],{tags:['Carne','Comida afetiva'],protein:true}),
 r('omelete','Omelete de tomate com arroz',{egg:2,tomato:.1,rice:.07,onion:.03,oil:.008,salt:.002},25,['Cozinhe o arroz em água até ficar macio.','Bata os ovos com o sal e misture o tomate e a cebola picados.','Aqueça o óleo, despeje a mistura e cozinhe dos dois lados até firmar completamente. Sirva com o arroz.'],{tags:['Preguiça total'],protein:true}),
 r('ovos-batata','Batata salteada com ovos',{egg:2,potato:.22,onion:.04,oil:.01,salt:.002},25,['Cozinhe a batata em cubos até ficar macia e escorra.','Aqueça o óleo e doure a cebola e a batata.','Acrescente os ovos batidos com sal e mexa até cozinhar completamente.'],{tags:['Preguiça total'],protein:true}),
 r('mexido','Arroz mexido com ovos e legumes',{egg:2,rice:.08,carrot:.07,cabbage:.08,oil:.01,salt:.002},30,['Cozinhe o arroz. Rale a cenoura e corte o repolho fino.','Refogue os legumes em metade do óleo.','Em outra parte da frigideira, cozinhe os ovos com o restante do óleo. Misture o arroz, tempere com sal e aqueça bem.'],{cuisine:'Cozinha do mundo',tags:['Preguiça total'],protein:true}),
 r('massa-tomate','Macarrão ao molho de tomate fresco',{pasta:.1,tomato:.18,onion:.05,oil:.012,salt:.002},25,['Cozinhe o macarrão conforme a embalagem.','Refogue a cebola no óleo, junte o tomate picado e uma pequena quantidade de água. Cozinhe até formar um molho.','Misture a massa escorrida ao molho e ajuste o sal.'],{tags:['Comida afetiva']}),
 r('massa-frango','Macarrão com frango e cenoura',{pasta:.09,chicken:.15,carrot:.08,tomato:.12,oil:.01,salt:.002},30,['Cozinhe o macarrão conforme a embalagem.','Refogue o frango em cubos no óleo até cozinhar completamente.','Junte a cenoura ralada e o tomate, cozinhe até amaciar e misture ao macarrão.'],{tags:['Carne','Comida afetiva'],protein:true}),
 r('massa-queijo','Macarrão cremoso de queijo',{pasta:.1,milk:.1,cheese:.06,onion:.03,oil:.005,salt:.002},25,['Cozinhe o macarrão conforme a embalagem.','Refogue a cebola no óleo e acrescente o leite.','Junte a massa escorrida e o queijo, mexendo em fogo baixo até derreter. Ajuste o sal.'],{tags:['Comida afetiva']}),
 r('lentilha-arroz','Lentilha com arroz e cenoura',{lentil:.08,rice:.07,carrot:.1,onion:.05,oil:.01,salt:.002},40,['Cozinhe a lentilha em água até ficar macia, seguindo as orientações da embalagem.','Cozinhe o arroz em outra panela.','Refogue a cebola e a cenoura no óleo, junte a lentilha cozida e o sal. Sirva com arroz.'],{tags:['Batch cooking','Fibras'],protein:true}),
 r('sopa-lentilha','Sopa de lentilha com abóbora',{lentil:.09,pumpkin:.2,carrot:.07,onion:.04,oil:.01,salt:.002},40,['Refogue a cebola no óleo.','Junte a lentilha, a abóbora e a cenoura em cubos e cubra com água.','Cozinhe até os grãos e os legumes ficarem macios, completando a água se necessário. Ajuste o sal.'],{tags:['Batch cooking','Fibras','Leve'],protein:true}),
 r('arroz-legumes','Arroz de legumes de uma panela',{rice:.09,carrot:.1,zucchini:.12,onion:.04,oil:.01,salt:.002},30,['Refogue a cebola e a cenoura em cubos no óleo.','Junte o arroz, o sal e água suficiente para cozinhar.','Na metade do cozimento, acrescente a abobrinha em cubos e termine de cozinhar até o arroz ficar macio.'],{tags:['Preguiça total','Leve']}),
 r('cuscuz-ovo','Cuscuz de milho com ovos e tomate',{corn:.08,egg:2,tomato:.1,oil:.008,salt:.002},20,['Hidrate o flocão e prepare em recipiente apropriado para micro-ondas, seguindo as instruções da embalagem.','Na frigideira, refogue o tomate no óleo e junte os ovos com sal.','Mexa até os ovos cozinharem completamente e sirva com o cuscuz.'],{equipment:['Fogão','Micro-ondas'],tags:['Preguiça total'],protein:true}),
 r('cuscuz-legumes','Cuscuz com legumes salteados',{corn:.09,carrot:.1,zucchini:.12,onion:.04,oil:.01,salt:.002},25,['Hidrate e cozinhe o flocão em recipiente apropriado para micro-ondas, conforme a embalagem.','Refogue a cebola, a cenoura e a abobrinha em cubos até ficarem macias.','Misture os legumes ao cuscuz e ajuste o sal.'],{equipment:['Fogão','Micro-ondas'],tags:['Leve','Preguiça total']}),
 r('peixe-arroz','Tilápia grelhada com arroz e repolho',{fish:.18,rice:.07,cabbage:.12,oil:.01,salt:.002},30,['Cozinhe o arroz.','Fatie o repolho e refogue com metade do óleo.','Tempere o peixe com sal e cozinhe dos dois lados em frigideira com o restante do óleo, até ficar completamente cozido.'],{tags:['Peixes e frutos do mar','Leve'],protein:true}),
 r('peixe-batata','Tilápia assada com batata',{fish:.18,potato:.22,onion:.05,oil:.01,salt:.002},45,['Preaqueça o forno a 200 °C. Corte a batata em fatias e cozinhe em água por cerca de 8 minutos.','Disponha batata, cebola e peixe numa assadeira. Tempere com óleo e sal.','Asse até o peixe estar completamente cozido e as batatas macias.'],{equipment:['Fogão','Forno'],tags:['Peixes e frutos do mar','Batch cooking'],protein:true}),
 r('mignon-batata','Batata salteada com mignon suíno',{porkTenderloin:.2,potato:.3,onion:.04,garlic:.005,oil:.01,salt:.002},35,['Corte a batata em cubos e cozinhe em água até ficar macia, mas firme. Escorra e deixe secar.','Corte o filé mignon suíno em medalhões ou tiras e tempere com parte do sal. Aqueça metade do óleo e doure a carne, virando até cozinhar completamente por dentro. Reserve.','Na mesma frigideira, aqueça o restante do óleo e doure as batatas. Acrescente a cebola e o alho e salteie até amaciarem.','Volte a carne à frigideira, aqueça tudo e ajuste o sal. Sirva as porções indicadas.'],{tags:['Carne','Comida afetiva'],protein:true}),
 r('bisteca','Bisteca acebolada com arroz',{pork:.22,rice:.08,onion:.08,oil:.008,salt:.002},30,['Cozinhe o arroz.','Tempere a bisteca com sal e cozinhe na frigideira com óleo, dos dois lados, até ficar completamente cozida.','Refogue a cebola na mesma frigideira e sirva sobre a bisteca com o arroz.'],{tags:['Carne'],protein:true}),
 r('carne-abobora','Carne moída com abóbora e arroz',{beef:.16,pumpkin:.15,rice:.07,onion:.04,oil:.01,salt:.002},35,['Cozinhe o arroz em água.','Refogue a cebola e a carne moída até a carne cozinhar completamente.','Junte a abóbora em cubos e uma pequena quantidade de água. Cozinhe até amaciar e sirva com o arroz.'],{tags:['Carne','Batch cooking'],protein:true}),
 r('bolonhesa','Macarrão à bolonhesa simples',{beef:.14,pasta:.09,tomato:.16,onion:.04,oil:.01,salt:.002},35,['Cozinhe o macarrão conforme a embalagem.','Refogue a cebola e a carne até cozinhar completamente.','Acrescente o tomate e uma pequena quantidade de água, deixe formar um molho e misture à massa.'],{tags:['Carne','Comida afetiva'],protein:true}),
 r('tofu-arroz','Tofu dourado com arroz e brócolis',{tofu:.2,rice:.07,broccoli:.13,oil:.012,salt:.002},30,['Cozinhe o arroz e cozinhe o brócolis até amaciar.','Seque e corte o tofu em cubos. Doure no óleo.','Tempere com sal e sirva com o arroz e o brócolis.'],{cuisine:'Cozinha do mundo',tags:['Leve'],protein:true}),
 r('tofu-legumes','Tofu salteado com legumes',{tofu:.22,zucchini:.15,carrot:.1,onion:.04,oil:.012,salt:.002},25,['Corte o tofu em cubos e os legumes em tiras finas.','Doure o tofu em metade do óleo e reserve.','Refogue os legumes no restante do óleo até amaciar. Volte o tofu à panela e ajuste o sal.'],{cuisine:'Cozinha do mundo',tags:['Low carb','Leve'],protein:true}),
 r('frango-legumes','Frango salteado com legumes',{chicken:.18,zucchini:.15,carrot:.1,onion:.04,oil:.012,salt:.002},25,['Corte o frango e os legumes em tiras.','Doure o frango no óleo até cozinhar completamente.','Junte os legumes e um pouco de água. Refogue até ficarem macios e ajuste o sal.'],{cuisine:'Cozinha do mundo',tags:['Carne','Low carb','Leve'],protein:true}),
 r('omelete-espinafre','Omelete de espinafre e tomate',{egg:3,spinach:.1,tomato:.1,oil:.008,salt:.002},20,['Refogue o espinafre no óleo até murchar.','Bata os ovos com sal e misture o tomate picado.','Despeje sobre o espinafre e cozinhe dos dois lados até firmar completamente.'],{tags:['Low carb','Preguiça total'],protein:true}),
 r('sopa-ervilha','Sopa de ervilha com cenoura',{peas:.1,carrot:.1,onion:.05,oil:.01,salt:.002},45,['Lave a ervilha seca. Refogue a cebola no óleo.','Junte a ervilha e água suficiente e cozinhe conforme a embalagem até ficar macia.','Acrescente a cenoura em cubos, cozinhe até amaciar, complete a água se necessário e ajuste o sal.'],{tags:['Fibras','Batch cooking'],protein:true}),
 r('arroz-cogumelos','Arroz cremoso de cogumelos',{rice:.09,mushroom:.14,onion:.05,oil:.012,salt:.002},35,['Refogue a cebola e os cogumelos fatiados no óleo.','Acrescente o arroz e adicione água quente aos poucos, mexendo.','Cozinhe até o arroz ficar macio e cremoso. Ajuste o sal.'],{cuisine:'Cozinha do mundo',tags:['Comida afetiva']}),
 r('batata-forno','Batata e abóbora assadas com ovos',{potato:.16,pumpkin:.15,egg:2,onion:.04,oil:.012,salt:.002},45,['Corte os legumes em pedaços pequenos e misture com óleo e sal.','Asse a 200 °C até ficarem macios.','Abra espaços entre os legumes, acrescente os ovos e volte ao forno até cozinhar completamente.'],{equipment:['Forno'],tags:['Comida afetiva'],protein:true}),
 r('air-frango','Frango na air fryer com batata',{chicken:.18,potato:.22,oil:.01,salt:.002},30,['Corte o frango e a batata em pedaços pequenos e tempere com óleo e sal.','Cozinhe a batata na air fryer a 180 °C, mexendo na metade do tempo.','Acrescente o frango em uma segunda leva e cozinhe até o centro estar completamente cozido. O tempo total varia com a capacidade do aparelho.'],{equipment:['Air fryer'],tags:['Carne','Preguiça total'],protein:true}),
 r('feijao-arroz','Arroz, feijão e repolho refogado',{beans:.09,rice:.07,cabbage:.12,onion:.05,oil:.01,salt:.002},60,['Deixe o feijão de molho conforme as orientações da embalagem; esse período não está incluído no preparo.','Cozinhe o feijão em água até ficar macio. Cozinhe o arroz em outra panela.','Refogue a cebola e o repolho no óleo. Tempere o feijão com parte da cebola refogada e sirva.'],{tags:['Fibras','Batch cooking'],protein:true}),
 r('bowl-lentilha','Bowl de lentilha, cenoura e repolho',{lentil:.1,carrot:.13,cabbage:.15,onion:.04,oil:.012,salt:.002},40,['Cozinhe a lentilha conforme a embalagem e escorra.','Refogue a cebola, a cenoura em tiras e o repolho no óleo.','Misture os legumes à lentilha, tempere com sal e sirva em uma tigela.'],{cuisine:'Cozinha do mundo',tags:['Fibras','Leve'],protein:true}),
 r('repolho-ovos','Repolho de frigideira com ovos',{egg:3,cabbage:.18,carrot:.08,onion:.04,oil:.01,salt:.002},20,['Fatie o repolho e rale a cenoura.','Refogue a cebola e os legumes no óleo até ficarem macios.','Adicione os ovos batidos com sal e mexa até cozinhar completamente.'],{tags:['Low carb','Preguiça total'],protein:true}),
];
export function validateSettings(input={}){
 const c={...DEFAULTS,...input};
 c.nutritionVersion=1;c.protein='Equilibrado';
 if(!['sassami','thigh'].includes(c.chickenCut))throw new Error('Escolha sassami ou filé de coxa para as receitas de frango.');
 const integer=(v,min,max,label)=>{if(!Number.isInteger(Number(v))||Number(v)<min||Number(v)>max)throw new Error(label);return Number(v);};
 c.adults=integer(c.adults,1,12,'Escolha entre 1 e 12 adultos.');c.children=integer(c.children,0,12,'Escolha entre 0 e 12 crianças.');
 if(![0.5,0.75,1].includes(Number(c.childPortion)))throw new Error('Escolha uma porção infantil válida.');c.childPortion=Number(c.childPortion);
 if(!Array.isArray(c.days))throw new Error('Escolha os dias.');
 c.days=[...new Set(c.days)].sort((a,b)=>a-b);if(!c.days.length||c.days.some(d=>!Number.isInteger(d)||d<0||d>6))throw new Error('Escolha pelo menos um dia.');
 c.meals=['Almoço'];
 c.budget=Number(c.budget);if(!Number.isFinite(c.budget)||c.budget<1||c.budget>50000)throw new Error('Informe um orçamento de R$ 1 a R$ 50.000.');
 if(!['irani','muffatao','max','ambos'].includes(c.market))throw new Error('Escolha um mercado.');
 for(const key of ['allergens','dislikes','wishes','equipment'])if(!Array.isArray(c[key]))throw new Error('Revise suas preferências.');
 c.favoriteDishes=typeof c.favoriteDishes==='string'?c.favoriteDishes.slice(0,2000):'';
 c.varietyCount=Number(c.varietyCount)||0;if(!Number.isInteger(c.varietyCount)||c.varietyCount<0||c.varietyCount>7)throw new Error('Escolha até sete pratos diferentes.');
 if(!Array.isArray(c.selectedRecipes)||c.selectedRecipes.some(id=>typeof id!=='string'||!RECIPES.some(r=>r.id===id)))throw new Error('Revise os pratos escolhidos.');c.selectedRecipes=[...new Set(c.selectedRecipes)];
 c.wishes=c.wishes.filter(w=>w!=='Low carb');
 if(!c.equipment.length)throw new Error('Escolha pelo menos um equipamento.');
 for(const [key,allowed] of Object.entries({goal:['economia','ideias','tempo','equilibrio','familia'],diet:['Como de tudo','Flexitariano','Vegetariano','Vegano','Pescetariano','Sem porco'],protein:['Equilibrado','Mais proteína','Porções reforçadas'],cuisine:['Os clássicos','Um pouco dos dois','Cozinha do mundo'],skill:['Iniciante','À vontade','Apaixonado por cozinha']}))if(!allowed.includes(c[key]))throw new Error('Revise a opção de '+key+'.');
 if(![20,30,45,120].includes(Number(c.time)))throw new Error('Escolha um tempo de preparo.');c.time=Number(c.time);
 for(const key of ['pantry','manualPrices']){c[key]={...(c[key]||{})};for(const [id,value] of Object.entries(c[key])){if(!INGREDIENTS[id]||!Number.isFinite(Number(value))||Number(value)<0)throw new Error('Revise os valores dos ingredientes.');c[key][id]=Number(value);}}
 return c;
}
export function eligibleRecipes(config){
 const c=validateSettings(config);const skill={'Iniciante':1,'À vontade':2,'Apaixonado por cozinha':3}[c.skill];
 return RECIPES.filter(r=>{
  const ids=Object.keys(recipeForCut(r,c).ingredients),kinds=ids.map(id=>INGREDIENTS[id].kind);
  if(r.minutes>c.time||r.skill>skill||r.equipment.some(e=>!c.equipment.includes(e)))return false;
  if(c.diet==='Vegano'&&kinds.some(k=>k!=='plant'))return false;
  if(c.diet==='Vegetariano'&&kinds.some(k=>['chicken','beef','pork','fish'].includes(k)))return false;
  if(c.diet==='Pescetariano'&&kinds.some(k=>['chicken','beef','pork'].includes(k)))return false;
  if(c.diet==='Sem porco'&&kinds.includes('pork'))return false;
  if(ids.some(id=>INGREDIENTS[id].allergens.some(a=>c.allergens.includes(a))))return false;
  const text=normalize(r.title+' '+ids.map(id=>INGREDIENTS[id].label).join(' '));
  if(c.dislikes.some(d=>normalize(d)==='carne bovina'?kinds.includes('beef'):normalize(d)==='peixe'?kinds.includes('fish'):normalize(d)==='cogumelos'?ids.includes('mushroom'):text.includes(normalize(d))))return false;
  if(c.cuisine==='Os clássicos'&&r.cuisine!=='Clássicos')return false;
  if(c.cuisine==='Cozinha do mundo'&&r.cuisine!=='Cozinha do mundo')return false;
  if(c.wishes.includes('Low carb')&&!r.tags.includes('Low carb'))return false;
  if(c.protein!=='Equilibrado'&&!r.protein)return false;
  if(!isOnTarget(recipeNutrition(r,c)))return false;
  return true;
 });
}
// Names are matched against the recipe library; unknown dishes are never invented.
export function favoriteDishMatches(config){
 const eligible=new Set(eligibleRecipes(config).map(r=>r.id));
 const normalized=s=>normalize(s).replace(/\bpanquecas\b/g,'panqueca').replace(/cochao/g,'coxao').replace(/\b(?:files?|bifes?)\b/g,'').replace(/suina/g,'suino').replace(/\b(?:de|com|e|ao|a|o|da|do)\b/g,' ').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
 return [...new Set(String(config.favoriteDishes||'').split(/\n|;/).map(s=>s.trim()).filter(Boolean))].slice(0,10).map(text=>{
  const query=normalized(text),tokens=query.split(' ').filter(Boolean);
  const preparation=r=>/\bbifes?\b/.test(normalize(text))&&/\bbifes?\b/.test(normalize(r.steps.join(' ')))?1:0;
  const recipe=RECIPES.filter(r=>tokens.length>0&&tokens.every(t=>normalized(r.title).split(' ').includes(t))).sort((a,b)=>Number(normalized(b.title)===query)-Number(normalized(a.title)===query)||preparation(b)-preparation(a)||normalized(a.title).length-normalized(b.title).length)[0]||null;
  return{text,recipe,eligible:!!recipe&&eligible.has(recipe.id)};
 });
}
function packageSize(p,ingredient){
 if(normalize(p.unit)==='kg')return 1;
 if(ingredient.unit==='un'){
  const m=normalize(p.name).match(/c\s*\/?\s*(\d{1,3})\b|\b(\d{1,3})\s*(?:un|ovos)\b|\bpvc\s*(\d{1,3})\b/);return m?Number(m[1]||m[2]||m[3]):null;
 }
 const m=[...normalize(p.name).matchAll(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l)\b/g)].at(-1);if(!m)return null;
 const number=Number(m[1].replace(',','.'));const unit=m[2];
 if(ingredient.unit==='kg'&&!['kg','g'].includes(unit))return null;if(ingredient.unit==='L'&&!['l','ml'].includes(unit))return null;
 return number/(['g','ml'].includes(unit)?1000:1);
}
export function ingredientPrices(results,config){
 const c=validateSettings(config),products=results.filter(r=>c.market==='ambos'||r.source===c.market).flatMap(r=>r.products.filter(p=>isActiveOffer(p)).map(p=>({...p,updatedAt:p.collectedAt||r.updatedAt,stale:!!p.stale||r.status==='error'})));
 return Object.fromEntries(Object.entries(INGREDIENTS).map(([id,ing])=>{
  const candidates=products.filter(p=>new RegExp(ing.match).test(normalize(p.name))&&(!ing.exclude||!new RegExp(ing.exclude).test(normalize(p.name)))).map(p=>{const pack=packageSize(p,ing);return pack&&p.price>0?{...p,pack,rate:p.price/pack,variable:normalize(p.unit)==='kg'}:null;}).filter(Boolean).sort((a,b)=>a.rate-b.rate);
  const manual=c.manualPrices[id];return [id,manual>0?{rate:manual,pack:ing.pack,price:manual*ing.pack,variable:ing.unit==='kg'&&['potato','carrot','onion','garlic','tomato','cabbage','zucchini','broccoli','spinach','pumpkin'].includes(id),manual:true,name:ing.label,source:'manual',updatedAt:null,stale:false,url:null}:candidates[0]?{...candidates[0],candidates}:null];
 }));
}
// Keep a separate fitting cache entry for each actual chicken cut.
function recipeForCut(recipe,config){
 if(config.chickenCut!=='thigh'||!('chicken' in recipe.ingredients))return recipe;
 const {chicken,...rest}=recipe.ingredients;
 return{...recipe,id:recipe.id+'-cut-thigh',ingredients:{...rest,chickenThigh:chicken}};
}
export function recipeCutNames(recipe,config){
 return Object.keys(recipeForCut(recipe,config).ingredients).filter(id=>['chicken','beef'].includes(INGREDIENTS[id].kind)).map(id=>INGREDIENTS[id].label);
}
export function recipeAmounts(recipe,config){
 const portions=config.adults+config.children*config.childPortion;
 const fitted=fitRecipeMacros(recipeForCut(recipe,config)).amounts;
 return Object.fromEntries(Object.entries(fitted).map(([id,amount])=>{const n=Number(amount)*portions;return[id,id==='egg'?Math.ceil(n-1e-8):Math.round(n*1000)/1000];}));
}
export function recipeNutrition(recipe,config){
 const portions=config.adults+config.children*config.childPortion;
 const total=macrosForAmounts(recipeAmounts(recipe,config));
 return{...total,protein:total.protein/portions,carbs:total.carbs/portions};
}
export function planNutrition(plan){
 const values=plan.meals.map(m=>recipeNutrition(RECIPES.find(r=>r.id===m.recipeId),plan.config));
 return{protein:values.reduce((s,m)=>s+m.protein,0)/(values.length||1),carbs:values.reduce((s,m)=>s+m.carbs,0)/(values.length||1),complete:values.length>0&&values.every(v=>v.complete)};
}
const rounded=n=>Math.round((n+Number.EPSILON)*100)/100;
export function shoppingFor(meals,config,prices){
 const amounts={};for(const meal of meals)for(const [id,qty] of Object.entries(recipeAmounts(RECIPES.find(r=>r.id===meal.recipeId),config)))amounts[id]=(amounts[id]||0)+qty;
 return Object.entries(amounts).map(([id,required])=>{
  const ing=INGREDIENTS[id],available=Number(config.pantry[id])||0,need=Math.max(0,required-available);
  const options=prices[id]?.candidates;
  // Choose the cheapest complete purchase for this week's quantity, not just the lowest unit price.
  const purchaseCost=p=>p.variable?Math.ceil(need*1000)/1000*p.rate:Math.ceil((need-1e-8)/p.pack)*p.price;
  const p=options?.length?[...options].sort((a,b)=>purchaseCost(a)-purchaseCost(b)||a.rate-b.rate)[0]:prices[id];
  const packs=need<1e-8?0:p?(p.variable?null:Math.ceil((need-1e-8)/p.pack)):null;
  const buyQty=need<1e-8?0:p?(p.variable?Math.ceil(need*1000-1e-8)/1000:p.pack*packs):need;
  const cost=need<1e-8?0:p?rounded(p.variable?buyQty*p.rate:packs*p.price):null;
  return{id,label:ing.label,unit:ing.unit,required,available,need,buyQty,packs,cost,consumedCost:p?rounded(required*p.rate):null,price:p};
 });
}
export function planTotals(meals,config,prices){
 const shopping=shoppingFor(meals,config,prices),missing=shopping.filter(row=>row.need>1e-8&&row.cost===null);
 const total=rounded(shopping.reduce((sum,row)=>sum+(row.cost||0),0));return{shopping,total,missing:missing.map(r=>r.id),complete:missing.length===0,withinBudget:missing.length===0&&total<=config.budget,remaining:rounded(config.budget-total)};
}
export function generatePlan(config,results,seed=0){
 const c=validateSettings(config),candidates=eligibleRecipes(c),prices=ingredientPrices(results,c);
 if(!candidates.length)throw new Error('Não encontramos almoços que atendam às restrições e às metas de 50 g de proteína e 100 g de carboidratos (margem de 10%). Revise tempo, equipamentos ou preferências; as metas e restrições não serão reduzidas automaticamente.');
 const slots=c.days.flatMap(day=>c.meals.map(meal=>({day,meal}))),chosen=[],uses=new Map();
 const favoriteIds=[...new Set(favoriteDishMatches(c).filter(m=>m.eligible).map(m=>m.recipe.id))];
 const variety=c.varietyCount||c.selectedRecipes.length;
 if(variety){
  if(variety>slots.length||variety>candidates.length)throw new Error('Há menos dias ou receitas compatíveis que a quantidade de pratos escolhida.');
  if(c.selectedRecipes.length&&c.selectedRecipes.length!==variety)throw new Error('Escolha exatamente '+variety+' pratos ou deixe a seleção vazia para escolher automaticamente.');
  if(c.selectedRecipes.some(id=>!candidates.some(r=>r.id===id)))throw new Error('Um prato escolhido é incompatível com suas preferências. Revise a seleção.');
  const pool=c.selectedRecipes.length?[...c.selectedRecipes]:[];
  if(!pool.length){
   pool.push(...favoriteIds.slice(0,variety));
   while(pool.length<variety){
    const ranked=candidates.filter(r=>!pool.includes(r.id)).map(r=>{const t=planTotals([...pool,r.id].map((recipeId,i)=>({...slots[i],recipeId})),c,prices);return{r,score:t.missing.length*5000+t.total+(c.goal==='tempo'?r.minutes:0)};}).sort((a,b)=>a.score-b.score||a.r.id.localeCompare(b.r.id));pool.push(ranked[0].r.id);
   }
  }
  // Round-robin guarantees every selected dish appears and counts differ by at most one.
  return{config:c,meals:slots.map((slot,i)=>({...slot,recipeId:pool[i%pool.length]})),createdAt:new Date().toISOString(),seed,candidateCount:candidates.length};
 }

 for(let i=0;i<slots.length;i++){
  const preferred=favoriteIds[i];
  const scored=candidates.filter(r=>!preferred||r.id===preferred).map((r,index)=>{
   const test=[...chosen,{...slots[i],recipeId:r.id}],totals=planTotals(test,c,prices),count=uses.get(r.id)||0;
   const requested=c.wishes.filter(w=>w!=='Low carb');const matches=requested.filter(w=>r.tags.includes(w)).length;
   const current=planTotals(chosen,c,prices).total,marginal=totals.total-current;
   const animal=Object.keys(r.ingredients).some(id=>['chicken','beef','pork','fish'].includes(INGREDIENTS[id].kind));
   const flex=c.diet==='Flexitariano'&&animal&&i%2===0?250:0;
   const score=totals.missing.length*5000+count*65+Math.max(0,totals.total-c.budget)*8+marginal*(c.goal==='economia'?2:1)+r.minutes*(c.goal==='tempo'?.8:.08)+flex-matches*25+(c.goal==='equilibrio'&&r.tags.includes('Leve')?-15:0)+(c.goal==='familia'&&r.tags.includes('Comida afetiva')?-20:0)+(c.goal==='ideias'?count*30:0)+((index-seed+candidates.length*10)%candidates.length)*.4;
   return{r,score};
  }).sort((a,b)=>a.score-b.score);
  const recipe=scored[0].r;chosen.push({...slots[i],recipeId:recipe.id});uses.set(recipe.id,(uses.get(recipe.id)||0)+1);
 }
 // Reduce checkout total using whole-plan substitutions rather than recipe cost alone.
 let totals=planTotals(chosen,c,prices);
 for(let round=0;round<3&&totals.total>c.budget;round++){
  let best=null;for(let i=0;i<chosen.length;i++)for(const r of candidates){if(i<favoriteIds.length)continue;if(r.id===chosen[i].recipeId)continue;const test=chosen.map((m,j)=>j===i?{...m,recipeId:r.id}:m);const t=planTotals(test,c,prices);if(t.missing.length>totals.missing.length)continue;if(t.total<totals.total-.01&&(!best||t.total<best.totals.total))best={test,totals:t};}
  if(!best)break;chosen.splice(0,chosen.length,...best.test);totals=best.totals;
 }
 return{config:c,meals:chosen,createdAt:new Date().toISOString(),seed,candidateCount:candidates.length};
}
export function alternativesFor(plan,index,results){
 const prices=ingredientPrices(results,plan.config),current=plan.meals[index];
 const balanced=!!(plan.config.varietyCount||plan.config.selectedRecipes?.length);
 return eligibleRecipes(plan.config).filter(r=>r.id!==current.recipeId&&(!balanced||!plan.meals.some(m=>m.recipeId===r.id))).map(recipe=>{const meals=plan.meals.map((m,i)=>(balanced?m.recipeId===current.recipeId:i===index)?{...m,recipeId:recipe.id}:m);const config=balanced?{...plan.config,selectedRecipes:(plan.config.selectedRecipes||[]).map(id=>id===current.recipeId?recipe.id:id)}:plan.config;return{recipe,meals,config,totals:planTotals(meals,config,prices)};}).sort((a,b)=>a.totals.missing.length-b.totals.missing.length||a.totals.total-b.totals.total);
}
