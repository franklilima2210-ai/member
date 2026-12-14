import {validSignature,parseEvent,GRANT_EVENTS,REVOKE_EVENTS} from '../../../../lib/webhook';
import {grant,revoke} from '../../../../lib/store';
export async function POST(req){
 const raw=await req.text();
 if(!validSignature(raw,req.headers.get('x-cakto-timestamp'),req.headers.get('x-cakto-signature'),process.env.CAKTO_WEBHOOK_SECRET))
  return Response.json({error:'invalid signature'},{status:401});
 let body; try{body=JSON.parse(raw);}catch{return Response.json({error:'bad json'},{status:400});}
 if(body.secret&&process.env.CAKTO_WEBHOOK_SECRET&&body.secret!==process.env.CAKTO_WEBHOOK_SECRET)
  return Response.json({error:'invalid secret'},{status:401});
 for(const o of parseEvent(body)){
  if(!o.email||!o.items.length)continue;
  if(GRANT_EVENTS.includes(o.event))await grant(o.email,o.items,o.orderId?o.orderId+':grant':null);
  if(REVOKE_EVENTS.includes(o.event))await revoke(o.email,o.items,o.orderId?o.orderId+':revoke':null);
 }
 return Response.json({ok:true});
}
