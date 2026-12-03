export type Settings={nutritionVersion:number;goal:string;adults:number;children:number;childPortion:number;market:string;days:number[];meals:string[];budget:number;diet:string;allergens:string[];dislikes:string[];protein:string;cuisine:string;wishes:string[];equipment:string[];time:number;skill:string;pantry:Record<string,number>;manualPrices:Record<string,number>};
export type Plan={config:Settings;meals:{day:number;meal:string;recipeId:string}[];createdAt:string;seed:number;candidateCount:number};
export const money=(n:number)=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
export const stamp=(s:string|null)=>s?new Date(s).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'sem data';
export const qty=(n:number,u:string)=>u==='un'?`${Math.ceil(n)} un`:n<1&&u==='kg'?`${Math.round(n*1000)} g`:n<1&&u==='L'?`${Math.round(n*1000)} ml`:`${Number(n.toFixed(3)).toLocaleString('pt-BR')} ${u}`;
