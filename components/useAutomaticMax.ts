'use client';
import {useEffect} from 'react';
import {applyMaxReviews,storedMaxReviews} from '../lib/max-offers.mjs';
import {PRICE_CACHE_KEY} from '../lib/price-state.mjs';
export default function useAutomaticMax(setResults:React.Dispatch<React.SetStateAction<any>>){
 useEffect(()=>{let cancelled=false;
  async function load(){try{const r=await fetch('/api/max-feed?request=1',{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)return;const data=await r.json() as {products:any[];updatedAt:string|null};if(cancelled||!Array.isArray(data.products))return;
   setResults((previous:any[])=>{const next=applyMaxReviews(previous.map(p=>p.source==='max'?{...p,status:data.products.length?'ocr':p.status==='ocr'?'flyers':p.status,products:data.products,updatedAt:data.updatedAt,message:'Leitura automática dos encartes. Preços aproximados; atualizações dependem deste computador online.'}:p),storedMaxReviews());try{localStorage.setItem(PRICE_CACHE_KEY,JSON.stringify(next));}catch{}return next;});
  }catch{}}
  load();const timer=setInterval(load,60000);return()=>{cancelled=true;clearInterval(timer);};
 },[setResults]);
}
