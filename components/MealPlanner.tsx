'use client';
import AppSidebar,{MobileNav} from './AppSidebar';
import {useEffect,useMemo,useRef,useState} from 'react';
import {ShoppingBasket,CalendarDays,Store,Settings2,AlertCircle,Check,X} from 'lucide-react';
import {DEFAULTS,validateSettings,eligibleRecipes,generatePlan,RECIPES} from '../lib/planner.mjs';
import initial from '../data/initial-prices.json';
import {mergePriceResults,restorePriceResults,PRICE_CACHE_KEY} from '../lib/price-state.mjs';
import {applyMaxReviews,storedMaxReviews} from '../lib/max-offers.mjs';
import {Plan,Settings} from './planner-types';
import PlannerWizard,{STEPS,TITLES} from './PlannerWizard';
import PlannerResult from './PlannerResult';
import useAutomaticMax from './useAutomaticMax';
export default function MealPlanner(){
 const [config,setConfig]=useState<Settings>({...DEFAULTS} as Settings),[step,setStep]=useState(0),[mode,setMode]=useState<'wizard'|'plan'>('wizard'),[plan,setPlan]=useState<Plan|null>(null);
 const [results,setResults]=useState(initial.results),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 useAutomaticMax(setResults);
 const generation=useRef(false),heading=useRef<HTMLHeadingElement>(null),mounted=useRef(false);
 useEffect(()=>{try{const raw=JSON.parse(localStorage.getItem('minha-feira-planner-v1')||'null');if(raw?.config){setConfig(validateSettings(raw.config) as Settings);if(raw.plan?.config?.nutritionVersion===1&&raw.plan?.meals?.length&&raw.plan.meals.length<50){const c=validateSettings(raw.plan.config) as Settings;const eligible=eligibleRecipes(c);if(raw.plan.meals.length===c.days.length*c.meals.length&&raw.plan.meals.every((m:Plan['meals'][number])=>eligible.some(r=>r.id===m.recipeId)&&c.days.includes(m.day)&&c.meals.includes(m.meal))){setPlan({...raw.plan,config:c});setMode('plan');}}if(Number.isInteger(raw.step)&&raw.step>=0&&raw.step<STEPS.length)setStep(raw.step);}
 const saved=JSON.parse(localStorage.getItem(PRICE_CACHE_KEY)||'null');setResults(old=>applyMaxReviews(restorePriceResults(old,saved),storedMaxReviews()));
 }catch{}setReady(true);},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem('minha-feira-planner-v1',JSON.stringify({config,plan,step}));}catch{}},[ready,config,plan,step]);
 useEffect(()=>{if(mounted.current){heading.current?.focus();window.scrollTo({top:0,behavior:'instant'});}mounted.current=true;},[mode,step]);
 const patch=(part:Partial<Settings>)=>{setConfig(c=>({...c,...part}));setError('');};
 const candidateCount=useMemo(()=>{try{return eligibleRecipes(config).length;}catch{return 0;}},[config]);
 async function collect(){try{const r=await fetch('/api/prices',{cache:'no-store',signal:AbortSignal.timeout(85000)});if(!r.ok)throw new Error();const payload=await r.json() as {results:typeof initial.results};if(!Array.isArray(payload.results))throw new Error();const next=applyMaxReviews(mergePriceResults(results,payload.results),storedMaxReviews()) as typeof initial.results;setResults(next);try{localStorage.setItem(PRICE_CACHE_KEY,JSON.stringify(next));}catch{}return next;}catch{const next=results.map(r=>({...r,status:'error',message:'Não foi possível atualizar. Usando a última coleta disponível.'}));setResults(next);return next;}}
 async function create(){if(generation.current)return;setError('');try{validateSettings(config);}catch(e){setError((e as Error).message);return;}generation.current=true;setBusy(true);setNotice('');try{const fresh=await collect();const created=generatePlan(config,fresh,(plan?.seed||0)+1) as Plan;setPlan(created);setMode('plan');setNotice(fresh.filter(r=>config.market==='ambos'||r.source===config.market).some(r=>!['ok','ocr'].includes(r.status))?'Cardápio pronto. Alguns mercados estão sem preços confirmados; confira as pendências na lista.':'Preços conferidos. Seu cardápio está pronto.');}catch(e){setError((e as Error).message);}finally{generation.current=false;setBusy(false);}}
 function next(){setError('');if(step===3&&(!config.days.length||!config.meals.length)){setError('Escolha pelo menos um dia e uma refeição.');return;}if(step===4&&(!Number.isFinite(config.budget)||config.budget<1||config.budget>50000)){setError('Informe um orçamento de R$ 1 a R$ 50.000.');return;}if(step===10&&!config.equipment.length){setError('Escolha pelo menos um equipamento.');return;}setStep(n=>Math.min(STEPS.length-1,n+1));}
 return <div className="app-shell planner-shell"><AppSidebar active="planner"/><main><header className="topbar"><span>Minha Feira <span className="slash">/</span><strong>Meu cardápio</strong></span><a className="top-price-link" href="/precos"><Store size={15}/> Consultar preços</a></header><div className="content planner-content"><div className="heading planner-heading"><div><div className="eyebrow"><span/> SUA CASA, SEU ORÇAMENTO</div><h1 tabIndex={-1} ref={heading}>{mode==='plan'?'Sua semana, resolvida.':'Vamos planejar sua semana.'}</h1><p>{mode==='plan'?'Seus almoços com metas de proteína, carboidratos e orçamento.':'Somente almoços: média de 50 g de proteína e 100 g de carboidratos por adulto.'}</p></div>{mode==='plan'&&<button className="secondary-button" onClick={()=>{setMode('wizard');setStep(0);setNotice('');}}><Settings2 size={17}/> Ajustar preferências</button>}</div><MobileNav active="planner"/>
 {notice&&<div className="notice" role="status"><Check size={18}/>{notice}<button aria-label="Fechar aviso" onClick={()=>setNotice('')}><X size={16}/></button></div>}{error&&<div className="planner-error" role="alert"><AlertCircle size={18}/>{error}</div>}
 {mode==='wizard'?<PlannerWizard config={config} patch={patch} step={step} setStep={n=>{setError('');setStep(n);}} next={next} create={create} busy={busy} candidateCount={candidateCount} previous={plan} backToPlan={()=>{setMode('plan');setError('');}}/>:plan&&<PlannerResult plan={plan} setPlan={setPlan} results={results} regenerate={create} busy={busy} setDraft={patch}/>}
 <footer><span className="footer-brand"><ShoppingBasket size={16}/> minha feira.</span><span>Preferências e cardápio salvos neste navegador.</span></footer></div></main></div>;
}
