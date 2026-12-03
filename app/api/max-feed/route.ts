import {automaticMaxProducts} from '../../../lib/max-auto.mjs';
import {readMaxFeed,writeMaxFeed,requestMaxRefresh} from '../../../lib/max-feed';
import {isActiveOffer} from '../../../lib/max-offers.mjs';
import {env} from 'cloudflare:workers';
import {authorizeMaxWrite} from '../../../lib/max-auth.mjs';
export const dynamic='force-dynamic';
// The local launcher supplies a private, randomly generated import credential.
export async function GET(request:Request){
 try{if(new URL(request.url).searchParams.get('request')==='1')await requestMaxRefresh();const row=await readMaxFeed();return Response.json({updatedAt:row?.updated_at||null,requestedAt:row?.requested_at||null,checkedAt:row?.checked_at||null,products:row?JSON.parse(row.payload).filter((p:any)=>isActiveOffer(p)):[]},{headers:{'Cache-Control':'no-store'}});}catch{return Response.json({error:'Armazenamento indisponível'},{status:503});}
}
export async function POST(request:Request){
 if(!authorizeMaxWrite(request,(env as unknown as {MAX_FEED_TOKEN?:string}).MAX_FEED_TOKEN))return Response.json({error:'Importação não autorizada'},{status:403});
 try{
  if(Number(request.headers.get('content-length')||0)>1000000)return Response.json({error:'Leitura grande demais'},{status:413});
  const body=await request.text();if(body.length>1000000)return Response.json({error:'Leitura grande demais'},{status:413});
  const result=automaticMaxProducts(JSON.parse(body));
  // A complete successful read replaces the previous set, including expired/deleted products.
  await writeMaxFeed(result.products,new Date().toISOString());
  return Response.json({accepted:result.products.length,skipped:result.skipped,total:result.total});
 }catch{return Response.json({error:'Não foi possível importar a leitura'},{status:400});}
}
