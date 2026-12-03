import { collectSource,SOURCES } from '../../../lib/prices.mjs';
import {readMaxFeed,requestMaxRefresh,attachMaxFeed} from '../../../lib/max-feed';
export const dynamic='force-dynamic';
let pending:Promise<unknown>|null=null;
let lastResult:unknown=null;
let lastAt=0;
export async function GET(){
 if(lastResult&&Date.now()-lastAt<60000){const cached=lastResult as {results:any[]};const row=await readMaxFeed().catch(()=>null);return Response.json({results:attachMaxFeed(cached.results,row)},{headers:{'Cache-Control':'no-store'}});}
 if(!pending)pending=Promise.all(Object.keys(SOURCES).map(id=>collectSource(id))).then(results=>{lastResult={results};lastAt=Date.now();return lastResult;}).finally(()=>{pending=null;});
 const result=await pending as {results:any[]};await requestMaxRefresh().catch(()=>{});const row=await readMaxFeed().catch(()=>null);
 return Response.json({results:attachMaxFeed(result.results,row)},{headers:{'Cache-Control':'no-store'}});
}
