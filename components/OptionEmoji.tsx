const emojis:Record<string,string>={
 'Glúten':'🌾','Leite e lactose':'🥛','Ovos':'🥚','Amendoim':'🥜','Castanhas e nozes':'🌰','Crustáceos e moluscos':'🦐','Peixe':'🐟','Soja':'🫘','Gergelim':'🌱','Mostarda':'🟡',
 'Coentro':'🌿','Cogumelos':'🍄','Azeitonas':'🫒','Apimentado':'🌶️','Frutos do mar':'🦐','Berinjela':'🍆','Abobrinha':'🥒','Brócolis':'🥦','Espinafre':'🥬','Queijos fortes':'🧀','Carne bovina':'🥩','Cordeiro':'🐑','Tofu':'🫘',
 'Como de tudo':'🍽️','Flexitariano':'🥗','Vegetariano':'🥦','Vegano':'🌱','Pescetariano':'🐟','Sem porco':'🐷',
 'Comida afetiva':'🍲','Carne':'🥩','Peixes e frutos do mar':'🐟','Leve':'🥗','Fibras':'🫘','Batch cooking':'🍱','Preguiça total':'😴',
 'Fogão':'🍳','Forno':'🥘','Air fryer':'🍟','Micro-ondas':'⏲️','Liquidificador':'🥤','Arrozeira':'🍚','Multicooker':'🍲','Slow cooker':'🥘',
 'economia':'💰','ideias':'💡','tempo':'⏱️','equilibrio':'🥗','familia':'🏡','irani':'🛒','muffatao':'❤️','max':'🛍️','ambos':'⚖️',
 'Os clássicos':'🍛','Um pouco dos dois':'🍽️','Cozinha do mundo':'🌎','20':'⚡','30':'⏱️','45':'🍳','120':'🧑‍🍳','Iniciante':'🌱','À vontade':'🍳','Apaixonado por cozinha':'🧑‍🍳'
};
export default function OptionEmoji({value}:{value:string}){const emoji=emojis[value];return emoji?<span className="option-emoji" aria-hidden="true">{emoji}</span>:null;}
