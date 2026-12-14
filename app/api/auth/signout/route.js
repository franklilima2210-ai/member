export async function POST(req){
 const url=new URL('/login',req.url);
 return new Response(null,{status:303,headers:{Location:url.toString(),'Set-Cookie':'np_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'}});
}
