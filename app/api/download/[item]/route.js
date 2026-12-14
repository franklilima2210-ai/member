import fs from 'fs';import path from 'path';
import {sessionEmail} from '../../../../lib/auth';
import {entitlements,recordEvent} from '../../../../lib/store';
import {ITEMS} from '../../../../lib/catalog';
const ENV={guide:'FILE_URL_GUIDE',bonus1:'FILE_URL_BONUS1',bonus2:'FILE_URL_BONUS2',bonus3:'FILE_URL_BONUS3',bonus4:'FILE_URL_BONUS4','daily-rituals':'FILE_URL_DAILY_RITUALS','healing-teas':'FILE_URL_HEALING_TEAS','village-pantry':'FILE_URL_VILLAGE_PANTRY'};
export async function GET(req,{params}){
 const email=sessionEmail(req);
 if(!email)return new Response('Login required',{status:401});
 const {item}=await params;
 const found=ITEMS.find(i=>i.id===item);
 if(!found)return new Response('Not found',{status:404});
 const owned=await entitlements(email);
 if(!owned.includes(item))return new Response('This item is not unlocked for your email yet.',{status:403});
 const url=process.env[ENV[item]];
 if(url){
  const token=process.env.BLOB_READ_WRITE_TOKEN||process.env.FILE_ACCESS_TOKEN;
  const upstream=await fetch(url,{headers:token?{Authorization:`Bearer ${token}`}:{}});
  if(!upstream.ok||!upstream.body)return new Response('Download temporarily unavailable. Please try again in a minute.',{status:502});
  await recordEvent('download',email,item);
  return new Response(upstream.body,{headers:{'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="${found.file}"`,'Cache-Control':'private, no-store'}});
 }
 if(process.env.PRIVATE_FILES_DIR){
  const file=path.join(process.env.PRIVATE_FILES_DIR,found.file);
  if(fs.existsSync(file)){await recordEvent('download',email,item);return new Response(fs.readFileSync(file),{headers:{'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="${found.file}"`}});}
 }
 return new Response('Download not configured yet. Set FILE_URL_* in the environment.',{status:503});
}
