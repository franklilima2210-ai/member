// Banco: Neon/Postgres via DATABASE_URL. Sem DATABASE_URL, usa memoria (demo local).
import {ITEMS} from './catalog.js';
const ALL_ITEMS=ITEMS.map(i=>i.id);
let mem=globalThis.__npMem||(globalThis.__npMem={entitlements:new Map(),orders:new Set(),events:[],seeded:false});
async function db(){
 if(!process.env.DATABASE_URL)return null;
 const {Pool}=await import('pg');
 globalThis.__npPool||=new Pool({connectionString:process.env.DATABASE_URL,ssl:{rejectUnauthorized:false}});
 return globalThis.__npPool;
}
export function isOwner(email){
 if(!email)return false;
 const owner=(process.env.OWNER_EMAIL||'').trim().toLowerCase();
 if(owner)return email.toLowerCase()===owner;
 // Demo local sem banco e sem OWNER_EMAIL: o e-mail demo enxerga o dashboard.
 if(!process.env.DATABASE_URL&&process.env.DEMO_EMAIL)
  return email.toLowerCase()===process.env.DEMO_EMAIL.toLowerCase();
 return false;
}
// Eventos do dashboard: login, download, grant (liberacao), revoke (bloqueio/reembolso).
export async function recordEvent(type,email,item=null,detail=null,at=null){
 if(!email)return;
 email=email.toLowerCase();
 const pool=await db();
 if(pool){
  await pool.query('insert into events(type,email,item,detail,created_at) values($1,$2,$3,$4,coalesce($5,now()))',
   [type,email,item,detail,at]);
  return;
 }
 mem.events.push({type,email,item,detail,created_at:at||new Date().toISOString()});
}
export async function grant(email,items,orderId){
 email=email.toLowerCase(); const pool=await db();
 if(pool){
  if(orderId){const r=await pool.query('insert into processed_orders(id) values($1) on conflict do nothing returning id',[orderId]); if(!r.rowCount)return false;}
  for(const item of items){
   await pool.query('insert into entitlements(email,item) values($1,$2) on conflict do nothing',[email,item]);
   await recordEvent('grant',email,item,orderId);
  }
  return true;
 }
 if(orderId){if(mem.orders.has(orderId))return false; mem.orders.add(orderId);}
 const s=mem.entitlements.get(email)||new Map();
 for(const item of items){
  if(!s.has(item))s.set(item,new Date().toISOString());
  await recordEvent('grant',email,item,orderId);
 }
 mem.entitlements.set(email,s); return true;
}
export async function revoke(email,items,orderId){
 email=email.toLowerCase(); const pool=await db();
 if(pool){
  if(orderId){const r=await pool.query('insert into processed_orders(id) values($1) on conflict do nothing returning id',[orderId]); if(!r.rowCount)return false;}
  for(const item of items){
   await pool.query('delete from entitlements where email=$1 and item=$2',[email,item]);
   await recordEvent('revoke',email,item,orderId);
  }
  return true;
 }
 if(orderId){if(mem.orders.has(orderId))return false; mem.orders.add(orderId);}
 const s=mem.entitlements.get(email)||new Map();
 for(const item of items){s.delete(item); await recordEvent('revoke',email,item,orderId);}
 mem.entitlements.set(email,s); return true;
}
export async function entitlements(email){
 if(!email)return[];
 email=email.toLowerCase();
 if(isOwner(email))return ALL_ITEMS; // dono ve tudo liberado
 if(process.env.DEMO_EMAIL&&email===process.env.DEMO_EMAIL.toLowerCase()&&!process.env.DATABASE_URL)
   return ['guide','bonus1','bonus2','bonus3','bonus4','daily-rituals'];
 const pool=await db();
 if(pool){const r=await pool.query('select item from entitlements where email=$1',[email]);return r.rows.map(x=>x.item);}
 return [...(mem.entitlements.get(email)?.keys()||[])];
}
// ---------- Dashboard do dono ----------
function seedDemo(){
 if(mem.seeded||process.env.DATABASE_URL||mem.events.length||mem.entitlements.size)return;
 mem.seeded=true;
 const day=86400000, now=Date.now();
 const iso=t=>new Date(t).toISOString();
 const buyers=[
  {email:'maria.exemplo@email.com',items:['guide','bonus1','bonus2','bonus3','bonus4','daily-rituals'],bought:now-6*day,logins:[now-6*day,now-2*day,now-3*3600000],downloads:['guide','bonus1','daily-rituals']},
  {email:'john.exemplo@email.com',items:['guide','bonus1','bonus2','bonus3','bonus4'],bought:now-4*day,logins:[now-4*day,now-day],downloads:['guide','bonus2']},
  {email:'ana.exemplo@email.com',items:['guide','bonus1','bonus2','bonus3','bonus4','healing-teas','village-pantry'],bought:now-2*day,logins:[now-2*day],downloads:['guide']},
  {email:'carlos.exemplo@email.com',items:['guide','bonus1','bonus2','bonus3','bonus4'],bought:now-9*day,logins:[now-9*day],downloads:[],revoked:'daily-rituals'},
 ];
 for(const b of buyers){
  const s=new Map(b.items.map(i=>[i,iso(b.bought)]));
  mem.entitlements.set(b.email,s);
  for(const i of b.items)mem.events.push({type:'grant',email:b.email,item:i,detail:'demo',created_at:iso(b.bought)});
  if(b.revoked)mem.events.push({type:'revoke',email:b.email,item:b.revoked,detail:'demo',created_at:iso(b.bought+day)});
  for(const t of b.logins)mem.events.push({type:'login',email:b.email,item:null,detail:null,created_at:iso(t)});
  b.downloads.forEach((item,idx)=>mem.events.push({type:'download',email:b.email,item,detail:null,created_at:iso(b.bought+3600000*(idx+1))}));
 }
}
export async function dashboardData(search=''){
 const pool=await db();
 let ents=[],events=[];
 if(pool){
  ents=(await pool.query('select email,item,created_at from entitlements order by created_at')).rows;
  events=(await pool.query('select type,email,item,detail,created_at from events order by created_at desc limit 2000')).rows;
 }else{
  seedDemo();
  for(const [email,items] of mem.entitlements)
   for(const [item,created_at] of items)ents.push({email,item,created_at});
  events=[...mem.events].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
 }
 const byEmail=new Map();
 const buyer=email=>{
  if(!byEmail.has(email))byEmail.set(email,{email,items:[],firstPurchase:null,lastLogin:null,logins:0,downloads:0});
  return byEmail.get(email);
 };
 for(const e of ents){
  const b=buyer(e.email); b.items.push(e.item);
  const t=new Date(e.created_at).toISOString();
  if(!b.firstPurchase||t<b.firstPurchase)b.firstPurchase=t;
 }
 const purchases={},downloads={},revokes={};
 let totalLogins=0,totalDownloads=0,totalRevokes=0;
 for(const ev of events){
  const b=buyer(ev.email);
  if(ev.type==='login'){b.logins++; totalLogins++;
   const t=new Date(ev.created_at).toISOString();
   if(!b.lastLogin||t>b.lastLogin)b.lastLogin=t;}
  if(ev.type==='download'){b.downloads++; totalDownloads++; if(ev.item)downloads[ev.item]=(downloads[ev.item]||0)+1;}
  if(ev.type==='grant'&&ev.item)purchases[ev.item]=(purchases[ev.item]||0)+1;
  if(ev.type==='revoke'){totalRevokes++; if(ev.item)revokes[ev.item]=(revokes[ev.item]||0)+1;}
 }
 const q=(search||'').trim().toLowerCase();
 const buyers=[...byEmail.values()]
  .filter(b=>!q||b.email.includes(q))
  .sort((a,b)=>String(b.lastLogin||b.firstPurchase||'').localeCompare(String(a.lastLogin||a.firstPurchase||'')));
 return {
  demo:!pool,
  totalBuyers:byEmail.size,
  totalLogins,totalDownloads,totalRevokes,
  purchases,downloads,revokes,
  buyers,
  recentEvents:events.slice(0,30),
 };
}
