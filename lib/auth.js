import crypto from 'crypto';
const secret=()=>{const s=process.env.SESSION_SECRET; if(s)return s; if(process.env.NODE_ENV==='production')throw new Error('SESSION_SECRET is required in production'); return 'dev-only-change-me';};
const sign=d=>crypto.createHmac('sha256',secret()).update(d).digest('base64url');
export function makeToken(email,minutes=30){
 const payload=Buffer.from(JSON.stringify({email:email.toLowerCase(),exp:Date.now()+minutes*60000})).toString('base64url');
 return payload+'.'+sign(payload);
}
export function readToken(token){
 if(!token)return null; const [payload,sig]=token.split('.');
 if(!payload||sig!==sign(payload))return null;
 try{const d=JSON.parse(Buffer.from(payload,'base64url').toString()); return d.exp>Date.now()?d.email:null;}catch{return null;}
}
export function sessionEmail(req){
 const cookie=req.headers.get('cookie')||'';
 const m=cookie.match(/np_session=([^;]+)/); return m?readToken(decodeURIComponent(m[1])):null;
}
