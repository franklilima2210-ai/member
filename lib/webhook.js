import crypto from 'crypto';
import {itemsForProduct} from './catalog.js';
export function validSignature(rawBody,timestamp,signature,secret){
 if(!secret)return process.env.NODE_ENV!=='production'; // producao sem secret: recusa tudo
 if(!timestamp||!signature)return false;
 if(Math.abs(Date.now()/1000-Number(timestamp))>300)return false;
 const expected='v1='+crypto.createHmac('sha256',secret).update(`${timestamp}.${rawBody}`).digest('hex');
 const given=String(signature).split(',').map(x=>x.trim()).find(x=>x.startsWith('v1='))||'';
 const a=Buffer.from(expected),b=Buffer.from(given);
 return a.length===b.length&&crypto.timingSafeEqual(a,b);
}
export function parseEvent(body){
 const orders=Array.isArray(body.data)?body.data:[body.data];
 return orders.filter(Boolean).map(o=>({
  event:body.event, orderId:o.id||o.refId,
  email:o.customer?.email, items:itemsForProduct(o.product),
  status:o.status,
 }));
}
export const GRANT_EVENTS=['purchase_approved'];
export const REVOKE_EVENTS=['refund','chargeback','purchase_refunded','purchase_chargeback'];
