import {env} from 'cloudflare:workers';
import {isActiveOffer} from './max-offers.mjs';
type FeedRow={payload:string;updated_at:string|null;requested_at:string|null;checked_at:string|null};
export async function readMaxFeed(){
 if(!env.DB)return null;
 return env.DB.prepare('SELECT payload, updated_at, requested_at, checked_at FROM max_feed WHERE id = 1').first<FeedRow>();
}
export async function requestMaxRefresh(){
 if(!env.DB)return;
 const now=new Date().toISOString();
 await env.DB.prepare("INSERT INTO max_feed (id, payload, requested_at) VALUES (1, '[]', ?) ON CONFLICT(id) DO UPDATE SET requested_at = excluded.requested_at WHERE max_feed.requested_at IS NULL OR max_feed.requested_at < ?").bind(now,new Date(Date.now()-3600000).toISOString()).run();
}
export async function writeMaxFeed(products:unknown[],checkedAt:string){
 if(!env.DB)throw new Error('Armazenamento indisponível');
 await env.DB.prepare("INSERT INTO max_feed (id, payload, updated_at, checked_at) VALUES (1, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at, checked_at = excluded.checked_at").bind(JSON.stringify(products),checkedAt,checkedAt).run();
}
export function attachMaxFeed(results:any[],row:FeedRow|null){
 if(!row)return results;
 let products:any[]=[];try{products=JSON.parse(row.payload).filter((p:any)=>p.automatic&&isActiveOffer(p));}catch{}
 return results.map(r=>r.source!=='max'?r:{...r,status:products.length?'ocr':r.status,products,updatedAt:products.length?row.updated_at:null,message:products.length?'Ofertas importadas automaticamente do encarte. Preços aproximados; confira no mercado.':'Leitor automático aguardando ofertas vigentes ou nova leitura no computador.'});
}
