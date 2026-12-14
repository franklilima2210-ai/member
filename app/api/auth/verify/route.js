import {readToken,makeToken} from '../../../../lib/auth';
import {recordEvent,isOwner} from '../../../../lib/store';
export async function GET(req){
 const token=new URL(req.url).searchParams.get('token');
 const email=readToken(token);
 if(!email)return new Response('Link expired. Go back and request a new one.',{status:401});
 await recordEvent('login',email);
 const session=makeToken(email,60*24*30);
 return new Response(null,{status:302,headers:{Location:isOwner(email)?'/dashboard':'/library',
  'Set-Cookie':`np_session=${session}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60*60*24*30}${process.env.NODE_ENV==='production'?'; Secure':''}`}});
}
